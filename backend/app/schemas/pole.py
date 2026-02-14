from uuid import UUID
from typing import Optional
from pydantic import BaseModel
from ..models import PoleStatus


class PoleCreate(BaseModel):
    pole_number: str
    location_latitude: Optional[float] = None
    location_longitude: Optional[float] = None
    status: PoleStatus = PoleStatus.PLANNED


class PoleResponse(BaseModel):
    id: UUID
    pole_number: str
    location_latitude: Optional[float] = None
    location_longitude: Optional[float] = None
    status: PoleStatus

    class Config:
        from_attributes = True
