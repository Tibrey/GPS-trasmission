from uuid import UUID
from pydantic import BaseModel, EmailStr
from ..models import UserRole


class UserCreate(BaseModel):
    email: EmailStr
    password: str
    role: UserRole = UserRole.NORMAL_USER


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: UUID
    email: str
    role: UserRole

    class Config:
        from_attributes = True


class TokenPayload(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse
