from uuid import UUID
from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class VerificationCreate(BaseModel):
    remarks: Optional[str] = None


class VerificationResponse(BaseModel):
    id: UUID
    inventory_id: UUID
    verified_by: UUID
    verified_at: datetime
    remarks: Optional[str] = None

    class Config:
        from_attributes = True
