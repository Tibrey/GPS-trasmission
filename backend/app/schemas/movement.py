from uuid import UUID
from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class MovementCreate(BaseModel):
    latitude: float
    longitude: float
    location_label: Optional[str] = None


class MovementResponse(BaseModel):
    id: UUID
    inventory_id: UUID
    latitude: float
    longitude: float
    location_label: Optional[str] = None
    timestamp: datetime

    class Config:
        from_attributes = True
