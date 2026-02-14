import uuid
from sqlalchemy import Column, String, Float, Enum, DateTime
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
import enum

from ..database import Base


class PoleStatus(str, enum.Enum):
    PLANNED = "Planned"
    INSTALLED = "Installed"
    ACTIVE = "Active"


class Pole(Base):
    __tablename__ = "poles"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    pole_number = Column(String(100), nullable=False, index=True)
    location_latitude = Column(Float, nullable=True)
    location_longitude = Column(Float, nullable=True)
    status = Column(Enum(PoleStatus), nullable=False, default=PoleStatus.PLANNED)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
