import uuid
from sqlalchemy import Column, String, Numeric, Enum, DateTime
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
import enum

from ..database import Base


class MaterialUnit(str, enum.Enum):
    NOS = "Nos"
    METER = "Meter"
    KG = "Kg"
    SETS = "Sets"


class Material(Base):
    __tablename__ = "materials"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(255), nullable=False, index=True)
    unit = Column(Enum(MaterialUnit), nullable=False)
    unit_rate = Column(Numeric(14, 2), nullable=False, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
