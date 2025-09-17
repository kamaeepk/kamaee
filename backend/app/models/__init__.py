from pydantic import BaseModel, EmailStr
from typing import Optional, List, Literal
from datetime import datetime
from enum import Enum


class UserRole(str, Enum):
    BUYER = "buyer"
    SELLER = "seller"
    ADMIN = "admin"


class GigStatus(str, Enum):
    ACTIVE = "active"
    PAUSED = "paused"
    DRAFT = "draft"
    PENDING = "pending"


class OrderStatus(str, Enum):
    PENDING = "pending"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    CANCELLED = "cancelled"
    DISPUTED = "disputed"


class DisputeStatus(str, Enum):
    OPEN = "open"
    RESOLVED = "resolved"
    ESCALATED = "escalated"

# User Models


class UserBase(BaseModel):
    name: str
    email: EmailStr
    role: UserRole


class UserCreate(UserBase):
    password: str


class UserUpdate(BaseModel):
    name: Optional[str] = None
    suspended: Optional[bool] = None


class User(UserBase):
    id: str
    suspended: bool = False
    created_at: datetime

    class Config:
        from_attributes = True

# Gig Models


class GigBase(BaseModel):
    title: str
    description: str
    price: float
    delivery_days: int
    category: str
    images: List[str] = []


class GigCreate(GigBase):
    pass


class GigUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    delivery_days: Optional[int] = None
    category: Optional[str] = None
    images: Optional[List[str]] = None
    status: Optional[GigStatus] = None


class Gig(GigBase):
    id: str
    seller_id: str
    status: GigStatus = GigStatus.PENDING
    created_at: datetime
    seller: Optional[User] = None

    class Config:
        from_attributes = True

# Order Models


class OrderBase(BaseModel):
    gig_id: str


class OrderCreate(OrderBase):
    pass


class OrderUpdate(BaseModel):
    status: Optional[OrderStatus] = None


class Order(OrderBase):
    id: str
    buyer_id: str
    seller_id: str
    price: float
    status: OrderStatus = OrderStatus.PENDING
    created_at: datetime
    gig: Optional[Gig] = None
    buyer: Optional[User] = None
    seller: Optional[User] = None

    class Config:
        from_attributes = True

# Dispute Models


class DisputeBase(BaseModel):
    order_id: str
    reason: str


class DisputeCreate(DisputeBase):
    pass


class DisputeUpdate(BaseModel):
    status: Optional[DisputeStatus] = None


class Dispute(DisputeBase):
    id: str
    opener_id: str
    status: DisputeStatus = DisputeStatus.OPEN
    created_at: datetime
    order: Optional[Order] = None
    opener: Optional[User] = None

    class Config:
        from_attributes = True

# Auth Models


class Token(BaseModel):
    access_token: str
    token_type: str
    user: User


class TokenData(BaseModel):
    email: Optional[str] = None

# Response Models


class MessageResponse(BaseModel):
    message: str


class PaginatedResponse(BaseModel):
    items: List
    total: int
    page: int
    limit: int
    pages: int
