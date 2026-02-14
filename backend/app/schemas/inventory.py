from uuid import UUID
from typing import Optional
from decimal import Decimal
from pydantic import BaseModel
from ..models import InventoryStatus


class InventoryCreate(BaseModel):
    material_id: UUID
    project_name: str
    quantity: int
    current_status: InventoryStatus = InventoryStatus.WAREHOUSE
    assigned_pole_id: Optional[UUID] = None


class InventoryUpdate(BaseModel):
    project_name: Optional[str] = None
    quantity: Optional[int] = None
    current_status: Optional[InventoryStatus] = None
    assigned_pole_id: Optional[UUID] = None


class InventoryResponse(BaseModel):
    id: UUID
    material_id: UUID
    material_name: str
    material_unit: str
    material_unit_rate: Decimal
    project_name: str
    quantity: int
    current_status: InventoryStatus
    assigned_pole_id: Optional[UUID] = None
    assigned_pole_number: Optional[str] = None

    class Config:
        from_attributes = True
