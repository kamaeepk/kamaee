from fastapi import APIRouter, HTTPException, Depends, Query, status
from typing import List, Optional
from uuid import uuid4
from datetime import datetime

from app.models import (
    User, UserUpdate, Gig, Order, Dispute, MessageResponse,
    UserRole, GigStatus, OrderStatus
)
from app.database import supabase
from app.auth import require_admin

router = APIRouter()

# User Management


@router.get("/users", response_model=List[User])
async def get_all_users(
    current_user: User = Depends(require_admin),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    role: Optional[UserRole] = None,
    suspended: Optional[bool] = None
):
    """Get all users (admin only)"""
    try:
        query = supabase.table("users").select("*")

        if role:
            query = query.eq("role", role)
        if suspended is not None:
            query = query.eq("suspended", suspended)

        response = query.range(skip, skip + limit -
                               1).order("created_at", desc=True).execute()

        return response.data
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch users: {str(e)}"
        )


@router.get("/users/{user_id}", response_model=User)
async def get_user(
    user_id: str,
    current_user: User = Depends(require_admin)
):
    """Get specific user (admin only)"""
    try:
        response = supabase.table("users").select(
            "*").eq("id", user_id).single().execute()

        if not response.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )

        return response.data
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch user: {str(e)}"
        )


@router.put("/users/{user_id}", response_model=User)
async def update_user(
    user_id: str,
    user_update: UserUpdate,
    current_user: User = Depends(require_admin)
):
    """Update user (admin only)"""
    try:
        # Check if user exists
        existing_user = supabase.table("users").select(
            "*").eq("id", user_id).single().execute()

        if not existing_user.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )

        # Update data
        update_data = {k: v for k, v in user_update.dict(
            exclude_unset=True).items()}

        response = supabase.table("users").update(
            update_data).eq("id", user_id).execute()

        if not response.data:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to update user"
            )

        return response.data[0]
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update user: {str(e)}"
        )


@router.post("/users/{user_id}/suspend", response_model=MessageResponse)
async def suspend_user(
    user_id: str,
    current_user: User = Depends(require_admin)
):
    """Suspend a user (admin only)"""
    try:
        supabase.table("users").update(
            {"suspended": True}).eq("id", user_id).execute()
        return {"message": "User suspended successfully"}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to suspend user: {str(e)}"
        )


@router.post("/users/{user_id}/unsuspend", response_model=MessageResponse)
async def unsuspend_user(
    user_id: str,
    current_user: User = Depends(require_admin)
):
    """Unsuspend a user (admin only)"""
    try:
        supabase.table("users").update(
            {"suspended": False}).eq("id", user_id).execute()
        return {"message": "User unsuspended successfully"}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to unsuspend user: {str(e)}"
        )

# Gig Management


@router.get("/gigs", response_model=List[Gig])
async def get_all_gigs(
    current_user: User = Depends(require_admin),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    status_filter: Optional[GigStatus] = None
):
    """Get all gigs (admin only)"""
    try:
        query = supabase.table("gigs").select("""
            *,
            seller:users!gigs_seller_id_fkey(id, name, email, role, created_at)
        """)

        if status_filter:
            query = query.eq("status", status_filter)

        response = query.range(skip, skip + limit -
                               1).order("created_at", desc=True).execute()

        return response.data
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch gigs: {str(e)}"
        )


@router.post("/gigs/{gig_id}/approve", response_model=MessageResponse)
async def approve_gig(
    gig_id: str,
    current_user: User = Depends(require_admin)
):
    """Approve a gig (admin only)"""
    try:
        supabase.table("gigs").update(
            {"status": GigStatus.ACTIVE.value}).eq("id", gig_id).execute()
        return {"message": "Gig approved successfully"}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to approve gig: {str(e)}"
        )


@router.post("/gigs/{gig_id}/reject", response_model=MessageResponse)
async def reject_gig(
    gig_id: str,
    current_user: User = Depends(require_admin)
):
    """Reject a gig (admin only)"""
    try:
        supabase.table("gigs").update(
            {"status": GigStatus.PAUSED.value}).eq("id", gig_id).execute()
        return {"message": "Gig rejected successfully"}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to reject gig: {str(e)}"
        )

# Order Management


@router.get("/orders", response_model=List[Order])
async def get_all_orders(
    current_user: User = Depends(require_admin),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    status_filter: Optional[OrderStatus] = None
):
    """Get all orders (admin only)"""
    try:
        query = supabase.table("orders").select("""
            *,
            gig:gigs!orders_gig_id_fkey(*),
            buyer:users!orders_buyer_id_fkey(id, name, email, role, created_at),
            seller:users!orders_seller_id_fkey(id, name, email, role, created_at)
        """)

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


@router.post("/orders/{order_id}/resolve", response_model=MessageResponse)
async def resolve_order(
    order_id: str,
    current_user: User = Depends(require_admin)
):
    """Mark order as completed (admin only)"""
    try:
        supabase.table("orders").update(
            {"status": OrderStatus.COMPLETED}).eq("id", order_id).execute()
        return {"message": "Order resolved successfully"}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to resolve order: {str(e)}"
        )

# Dispute Management


@router.get("/disputes", response_model=List[Dispute])
async def get_all_disputes(
    current_user: User = Depends(require_admin),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100)
):
    """Get all disputes (admin only)"""
    try:
        response = supabase.table("disputes").select("""
            *,
            order:orders!disputes_order_id_fkey(*),
            opener:users!disputes_opener_id_fkey(id, name, email, role, created_at)
        """).range(skip, skip + limit - 1).order("created_at", desc=True).execute()

        return response.data
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch disputes: {str(e)}"
        )

# Dashboard Stats


@router.get("/stats")
async def get_admin_stats(current_user: User = Depends(require_admin)):
    """Get admin dashboard statistics"""
    try:
        # Get counts for various entities
        users_count = supabase.table("users").select(
            "id", count="exact").execute().count
        gigs_count = supabase.table("gigs").select(
            "id", count="exact").execute().count
        orders_count = supabase.table("orders").select(
            "id", count="exact").execute().count
        disputes_count = supabase.table("disputes").select(
            "id", count="exact").execute().count

        # Get active counts
        active_gigs = supabase.table("gigs").select("id", count="exact").eq(
            "status", GigStatus.ACTIVE.value).execute().count
        pending_orders = supabase.table("orders").select("id", count="exact").eq(
            "status", OrderStatus.PENDING.value).execute().count
        open_disputes = supabase.table("disputes").select(
            "id", count="exact").eq("status", "open").execute().count

        return {
            "total_users": users_count,
            "total_gigs": gigs_count,
            "active_gigs": active_gigs,
            "total_orders": orders_count,
            "pending_orders": pending_orders,
            "total_disputes": disputes_count,
            "open_disputes": open_disputes
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch stats: {str(e)}"
        )
