from decimal import Decimal
from typing import Optional
from pydantic import BaseModel


class DashboardSummary(BaseModel):
    project_name: str
    total_material_cost: Decimal
    total_labour_cost: Decimal
    vat_percent: float = 13.0
    vat_amount: Decimal
    grand_total: Decimal
