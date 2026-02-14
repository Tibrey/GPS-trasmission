from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Inventory, Material, Pole, User
from ..schemas import InventoryCreate, InventoryUpdate, InventoryResponse
from ..core.dependencies import get_current_user, require_role
from ..models import UserRole

router = APIRouter(prefix="/inventory", tags=["inventory"])


def _inventory_to_response(inv: Inventory) -> InventoryResponse:
    return InventoryResponse(
        id=inv.id,
        material_id=inv.material_id,
        material_name=inv.material.name,
        material_unit=inv.material.unit.value,
        material_unit_rate=inv.material.unit_rate,
        project_name=inv.project_name,
        quantity=inv.quantity,
        current_status=inv.current_status,
        assigned_pole_id=inv.assigned_pole_id,
        assigned_pole_number=inv.assigned_pole.pole_number if inv.assigned_pole else None,
    )


@router.get("", response_model=list[InventoryResponse])
def list_inventory(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    project_name: str | None = Query(None),
):
    q = db.query(Inventory).join(Inventory.material)
    if project_name:
        q = q.filter(Inventory.project_name == project_name)
    items = q.order_by(Inventory.created_at.desc()).all()
    return [_inventory_to_response(i) for i in items]


@router.post("", response_model=InventoryResponse, status_code=201)
def create_inventory(
    data: InventoryCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.ADMIN)),
):
    material = db.query(Material).filter(Material.id == data.material_id).first()
    if not material:
        raise HTTPException(status_code=404, detail="Material not found")
    if data.assigned_pole_id:
        pole = db.query(Pole).filter(Pole.id == data.assigned_pole_id).first()
        if not pole:
            raise HTTPException(status_code=404, detail="Pole not found")
    inv = Inventory(
        material_id=data.material_id,
        project_name=data.project_name,
        quantity=data.quantity,
        current_status=data.current_status,
        assigned_pole_id=data.assigned_pole_id,
        last_updated_by=current_user.id,
    )
    db.add(inv)
    db.commit()
    db.refresh(inv)
    inv.material = material
    inv.assigned_pole = db.query(Pole).filter(Pole.id == data.assigned_pole_id).first() if data.assigned_pole_id else None
    return _inventory_to_response(inv)


@router.get("/{inventory_id}", response_model=InventoryResponse)
def get_inventory(
    inventory_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    inv = db.query(Inventory).filter(Inventory.id == inventory_id).first()
    if not inv:
        raise HTTPException(status_code=404, detail="Inventory not found")
    return _inventory_to_response(inv)


@router.put("/{inventory_id}", response_model=InventoryResponse)
def update_inventory(
    inventory_id: UUID,
    data: InventoryUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.ADMIN)),
):
    inv = db.query(Inventory).filter(Inventory.id == inventory_id).first()
    if not inv:
        raise HTTPException(status_code=404, detail="Inventory not found")
    for k, v in data.model_dump(exclude_unset=True).items():
        setattr(inv, k, v)
    inv.last_updated_by = current_user.id
    db.commit()
    db.refresh(inv)
    return _inventory_to_response(inv)


@router.delete("/{inventory_id}", status_code=204)
def delete_inventory(
    inventory_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.ADMIN)),
):
    inv = db.query(Inventory).filter(Inventory.id == inventory_id).first()
    if not inv:
        raise HTTPException(status_code=404, detail="Inventory not found")
    db.delete(inv)
    db.commit()
    return None
