from uuid import UUID
from decimal import Decimal
from pydantic import BaseModel
from ..models import MaterialUnit


class MaterialCreate(BaseModel):
    name: str
    unit: MaterialUnit
    unit_rate: Decimal


class MaterialResponse(BaseModel):
    id: UUID
    name: str
    unit: MaterialUnit
    unit_rate: Decimal

    class Config:
        from_attributes = True
