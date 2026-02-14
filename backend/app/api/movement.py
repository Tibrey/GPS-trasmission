from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Inventory, InventoryMovementHistory, User
from ..schemas import MovementCreate, MovementResponse
from ..core.dependencies import get_current_user, require_role
from ..models import UserRole

router = APIRouter(tags=["movement"])


@router.get("/inventory/{inventory_id}/movement", response_model=list[MovementResponse])
def get_movement_history(
    inventory_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    inv = db.query(Inventory).filter(Inventory.id == inventory_id).first()
    if not inv:
        raise HTTPException(status_code=404, detail="Inventory not found")
    movements = db.query(InventoryMovementHistory).filter(
        InventoryMovementHistory.inventory_id == inventory_id
    ).order_by(InventoryMovementHistory.timestamp).all()
    return movements


@router.post("/inventory/{inventory_id}/movement", response_model=MovementResponse, status_code=201)
def add_movement(
    inventory_id: UUID,
    data: MovementCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.ADMIN)),
):
    inv = db.query(Inventory).filter(Inventory.id == inventory_id).first()
    if not inv:
        raise HTTPException(status_code=404, detail="Inventory not found")
    movement = InventoryMovementHistory(
        inventory_id=inventory_id,
        latitude=data.latitude,
        longitude=data.longitude,
        location_label=data.location_label,
        updated_by=current_user.id,
    )
    db.add(movement)
    db.commit()
    db.refresh(movement)
    return movement
