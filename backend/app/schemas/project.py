from uuid import UUID
from decimal import Decimal
from pydantic import BaseModel


class ProjectResponse(BaseModel):
    id: UUID
    name: str
    labour_cost: Decimal

    class Config:
        from_attributes = True
