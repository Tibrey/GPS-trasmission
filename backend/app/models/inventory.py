import uuid
from sqlalchemy import Column, String, Integer, Enum, DateTime, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum

from ..database import Base


class InventoryStatus(str, enum.Enum):
    WAREHOUSE = "Warehouse"
    IN_TRANSIT = "In Transit"
    INSTALLED = "Installed"
    VERIFIED = "Verified"


class Inventory(Base):
    __tablename__ = "inventory"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    material_id = Column(UUID(as_uuid=True), ForeignKey("materials.id"), nullable=False)
    project_name = Column(String(500), nullable=False)
    quantity = Column(Integer, nullable=False, default=0)
    current_status = Column(Enum(InventoryStatus), nullable=False, default=InventoryStatus.WAREHOUSE)
    assigned_pole_id = Column(UUID(as_uuid=True), ForeignKey("poles.id"), nullable=True)
    last_updated_by = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    material = relationship("Material", backref="inventory_items")
    assigned_pole = relationship("Pole", backref="assigned_inventory")
    movements = relationship("InventoryMovementHistory", back_populates="inventory", order_by="InventoryMovementHistory.timestamp")
    verification = relationship("Verification", back_populates="inventory", uselist=False)
