import uuid
from sqlalchemy import Column, String, Enum, DateTime
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
import enum

from ..database import Base


class UserRole(str, enum.Enum):
    NORMAL_USER = "NORMAL_USER"
    ENGINEERING = "ENGINEERING"
    ADMIN = "ADMIN"


class User(Base):
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    role = Column(Enum(UserRole), nullable=False, default=UserRole.NORMAL_USER)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
