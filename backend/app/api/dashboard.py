from decimal import Decimal
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from ..database import get_db
from ..models import User, Inventory, Material, Project
from ..schemas import DashboardSummary
from ..core.dependencies import get_current_user

router = APIRouter(prefix="/dashboard", tags=["dashboard"])
VAT_PERCENT = Decimal("13")


@router.get("/summary", response_model=DashboardSummary)
def get_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    project_name: str | None = Query(None),
):
    project = db.query(Project).first()
    if not project:
        project_name_val = project_name or "11 Kv line extension work at Manohara Planning, Kathmandu-32"
        labour_cost = Decimal("262409.40")
    else:
        project_name_val = project.name
        labour_cost = project.labour_cost

    if project_name:
        project_name_val = project_name

    # Material cost: sum(quantity * unit_rate) for inventory matching project
    total_material = (
        db.query(func.coalesce(func.sum(Inventory.quantity * Material.unit_rate), 0))
        .select_from(Inventory)
        .join(Material, Inventory.material_id == Material.id)
        .filter(Inventory.project_name == project_name_val)
        .scalar()
    ) or Decimal("0")

    vat_amount = (VAT_PERCENT / 100) * labour_cost
    grand_total = total_material + labour_cost + vat_amount

    return DashboardSummary(
        project_name=project_name_val,
        total_material_cost=total_material,
        total_labour_cost=labour_cost,
        vat_percent=13.0,
        vat_amount=vat_amount,
        grand_total=grand_total,
    )
