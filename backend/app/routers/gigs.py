from fastapi import APIRouter, HTTPException, Depends, Query, status
from typing import List, Optional
from uuid import uuid4
from datetime import datetime

from app.models import (
    Gig, GigCreate, GigUpdate, User, MessageResponse,
    GigStatus, UserRole
)
from app.database import supabase
from app.auth import get_current_active_user, require_seller_or_admin

router = APIRouter()


@router.get("/", response_model=List[Gig])
async def get_gigs(
    skip: int = Query(0, ge=0),
    limit: int = Query(10, ge=1, le=100),
    search: Optional[str] = None,
    category: Optional[str] = None,
    seller_id: Optional[str] = None
):
    """Get all active gigs with optional filtering"""
    try:
        query = supabase.table("gigs").select("""
            *,
            seller:users!gigs_seller_id_fkey(id, name, email, role, created_at)
        """).eq("status", GigStatus.ACTIVE.value)

        if search:
            query = query.or_(
                f"title.ilike.%{search}%,description.ilike.%{search}%")

        if category:
            query = query.eq("category", category)

        if seller_id:
            query = query.eq("seller_id", seller_id)

        response = query.range(skip, skip + limit -
                               1).order("created_at", desc=True).execute()

        return response.data
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch gigs: {str(e)}"
        )


@router.get("/my-gigs", response_model=List[Gig])
async def get_my_gigs(
    current_user: User = Depends(require_seller_or_admin)
):
    """Get current user's gigs (sellers only)"""
    try:
        response = supabase.table("gigs").select("""
            *,
            seller:users!gigs_seller_id_fkey(id, name, email, role, created_at)
        """).eq("seller_id", current_user.id).order("created_at", desc=True).execute()

        return response.data
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch your gigs: {str(e)}"
        )


@router.get("/{gig_id}", response_model=Gig)
async def get_gig(gig_id: str):
    """Get a specific gig by ID"""
    try:
        response = supabase.table("gigs").select("""
            *,
            seller:users!gigs_seller_id_fkey(id, name, email, role, created_at)
        """).eq("id", gig_id).single().execute()

        if not response.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Gig not found"
            )

        return response.data
    except Exception as e:
        if "not found" in str(e).lower():
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Gig not found"
            )
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch gig: {str(e)}"
        )


@router.post("/", response_model=Gig)
async def create_gig(
    gig: GigCreate,
    current_user: User = Depends(require_seller_or_admin)
):
    """Create a new gig (sellers and admins only)"""
    try:
        gig_data = {
            "id": str(uuid4()),
            "seller_id": current_user.id,
            "title": gig.title,
            "description": gig.description,
            "price": gig.price,
            "delivery_days": gig.delivery_days,
            "category": gig.category,
            "images": gig.images,
            "status": GigStatus.PENDING.value,
            "created_at": datetime.utcnow().isoformat()
        }

        response = supabase.table("gigs").insert(gig_data).execute()

        if not response.data:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to create gig"
            )

        return response.data[0]
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create gig: {str(e)}"
        )


@router.put("/{gig_id}", response_model=Gig)
async def update_gig(
    gig_id: str,
    gig_update: GigUpdate,
    current_user: User = Depends(get_current_active_user)
):
    """Update a gig (owner or admin only)"""
    try:
        # Check if gig exists and user has permission
        existing_gig = supabase.table("gigs").select(
            "*").eq("id", gig_id).single().execute()

        if not existing_gig.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Gig not found"
            )

        # Only allow owner or admin to update
        if (existing_gig.data["seller_id"] != current_user.id and
                current_user.role != UserRole.ADMIN):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not authorized to update this gig"
            )

        # Prepare update data
        update_data = {k: v for k, v in gig_update.dict(
            exclude_unset=True).items()}

        response = supabase.table("gigs").update(
            update_data).eq("id", gig_id).execute()

        if not response.data:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to update gig"
            )

        return response.data[0]
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update gig: {str(e)}"
        )


@router.delete("/{gig_id}", response_model=MessageResponse)
async def delete_gig(
    gig_id: str,
    current_user: User = Depends(get_current_active_user)
):
    """Delete a gig (owner or admin only)"""
    try:
        # Check if gig exists and user has permission
        existing_gig = supabase.table("gigs").select(
            "*").eq("id", gig_id).single().execute()

        if not existing_gig.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Gig not found"
            )

        # Only allow owner or admin to delete
        if (existing_gig.data["seller_id"] != current_user.id and
                current_user.role != UserRole.ADMIN):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not authorized to delete this gig"
            )

        supabase.table("gigs").delete().eq("id", gig_id).execute()

        return {"message": "Gig deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to delete gig: {str(e)}"
        )


@router.get("/seller/{seller_id}", response_model=List[Gig])
async def get_seller_gigs(
    seller_id: str,
    current_user: User = Depends(get_current_active_user)
):
    """Get all gigs for a specific seller (including pending/draft)"""
    try:
        # Only allow seller to see their own gigs or admin to see any
        if current_user.id != seller_id and current_user.role != UserRole.ADMIN:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not authorized to view these gigs"
            )

        response = supabase.table("gigs").select("""
            *,
            seller:users!gigs_seller_id_fkey(id, name, email, role, created_at)
        """).eq("seller_id", seller_id).order("created_at", desc=True).execute()

        return response.data
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch seller gigs: {str(e)}"
        )
