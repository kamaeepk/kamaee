from fastapi import APIRouter, HTTPException, Depends, Query, status
from typing import List, Optional
from uuid import uuid4
from datetime import datetime

from app.models import (
    Order, OrderCreate, OrderUpdate, User, MessageResponse,
    OrderStatus, UserRole
)
from app.database import supabase
from app.auth import get_current_active_user

router = APIRouter()


@router.get("/", response_model=List[Order])
async def get_orders(
    current_user: User = Depends(get_current_active_user),
    skip: int = Query(0, ge=0),
    limit: int = Query(10, ge=1, le=100),
    status_filter: Optional[OrderStatus] = None
):
    """Get orders for current user"""
    try:
        query = supabase.table("orders").select("""
            *,
            gig:gigs!orders_gig_id_fkey(*),
            buyer:users!orders_buyer_id_fkey(id, name, email, role, created_at),
            seller:users!orders_seller_id_fkey(id, name, email, role, created_at)
        """)

        # Filter based on user role
        if current_user.role == UserRole.BUYER:
            query = query.eq("buyer_id", current_user.id)
        elif current_user.role == UserRole.SELLER:
            query = query.eq("seller_id", current_user.id)
        # Admins can see all orders

        if status_filter:
            query = query.eq("status", status_filter)

        response = query.range(skip, skip + limit -
                               1).order("created_at", desc=True).execute()

        return response.data
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch orders: {str(e)}"
        )


@router.get("/{order_id}", response_model=Order)
async def get_order(
    order_id: str,
    current_user: User = Depends(get_current_active_user)
):
    """Get a specific order"""
    try:
        response = supabase.table("orders").select("""
            *,
            gig:gigs!orders_gig_id_fkey(*),
            buyer:users!orders_buyer_id_fkey(id, name, email, role, created_at),
            seller:users!orders_seller_id_fkey(id, name, email, role, created_at)
        """).eq("id", order_id).single().execute()

        if not response.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Order not found"
            )

        order = response.data

        # Check if user has permission to view this order
        if (current_user.role != UserRole.ADMIN and
            order["buyer_id"] != current_user.id and
                order["seller_id"] != current_user.id):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not authorized to view this order"
            )

        return order
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch order: {str(e)}"
        )


@router.post("/", response_model=Order)
async def create_order(
    order: OrderCreate,
    current_user: User = Depends(get_current_active_user)
):
    """Create a new order (buyers only)"""
    try:
        # Get gig details
        gig_response = supabase.table("gigs").select(
            "*").eq("id", order.gig_id).single().execute()

        if not gig_response.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Gig not found"
            )

        gig = gig_response.data

        # Prevent sellers from ordering their own gigs
        if gig["seller_id"] == current_user.id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot order your own gig"
            )

        order_data = {
            "id": str(uuid4()),
            "gig_id": order.gig_id,
            "buyer_id": current_user.id,
            "seller_id": gig["seller_id"],
            "price": gig["price"],
            "status": OrderStatus.PENDING,
            "created_at": datetime.utcnow().isoformat()
        }

        response = supabase.table("orders").insert(order_data).execute()

        if not response.data:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to create order"
            )

        return response.data[0]
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create order: {str(e)}"
        )


@router.put("/{order_id}", response_model=Order)
async def update_order(
    order_id: str,
    order_update: OrderUpdate,
    current_user: User = Depends(get_current_active_user)
):
    """Update order status"""
    try:
        # Get existing order
        existing_order = supabase.table("orders").select(
            "*").eq("id", order_id).single().execute()

        if not existing_order.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Order not found"
            )

        order = existing_order.data

        # Check permissions - only seller, buyer, or admin can update
        if (current_user.role != UserRole.ADMIN and
            order["buyer_id"] != current_user.id and
                order["seller_id"] != current_user.id):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not authorized to update this order"
            )

        # Update data
        update_data = {k: v for k, v in order_update.dict(
            exclude_unset=True).items()}

        response = supabase.table("orders").update(
            update_data).eq("id", order_id).execute()

        if not response.data:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to update order"
            )

        return response.data[0]
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update order: {str(e)}"
        )


@router.delete("/{order_id}", response_model=MessageResponse)
async def cancel_order(
    order_id: str,
    current_user: User = Depends(get_current_active_user)
):
    """Cancel an order (buyer or admin only)"""
    try:
        # Get existing order
        existing_order = supabase.table("orders").select(
            "*").eq("id", order_id).single().execute()

        if not existing_order.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Order not found"
            )

        order = existing_order.data

        # Only buyer or admin can cancel
        if (current_user.role != UserRole.ADMIN and order["buyer_id"] != current_user.id):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not authorized to cancel this order"
            )

        # Update status to cancelled
        supabase.table("orders").update(
            {"status": OrderStatus.CANCELLED}).eq("id", order_id).execute()

        return {"message": "Order cancelled successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to cancel order: {str(e)}"
        )
