from fastapi import APIRouter, HTTPException, status
from app.models import User, MessageResponse
from app.database import supabase

router = APIRouter()


@router.get("/me", response_model=User)
async def get_current_user_profile():
    """Get current user profile - handled by frontend auth"""
    return {"message": "Use frontend auth to get user profile"}


@router.post("/verify", response_model=MessageResponse)
async def verify_token():
    """Verify JWT token - handled by auth middleware"""
    return {"message": "Token verified"}


@router.post("/refresh", response_model=MessageResponse)
async def refresh_token():
    """Refresh JWT token - handled by Supabase client"""
    return {"message": "Use Supabase client to refresh token"}
