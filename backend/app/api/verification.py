from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Inventory, Verification, User
from ..models import InventoryStatus
from ..schemas import VerificationCreate, VerificationResponse
from ..core.dependencies import get_current_user, require_role
from ..models import UserRole

router = APIRouter(tags=["verification"])


@router.post("/inventory/{inventory_id}/verify", response_model=VerificationResponse, status_code=201)
def verify_inventory(
    inventory_id: UUID,
    data: VerificationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.ENGINEERING)),
):
    inv = db.query(Inventory).filter(Inventory.id == inventory_id).first()
    if not inv:
        raise HTTPException(status_code=404, detail="Inventory not found")
    existing = db.query(Verification).filter(Verification.inventory_id == inventory_id).first()
    if existing:
        existing.remarks = data.remarks
        existing.verified_by = current_user.id
        db.commit()
        db.refresh(existing)
        return existing
    inv.current_status = InventoryStatus.VERIFIED
    inv.last_updated_by = current_user.id
    verification = Verification(
        inventory_id=inventory_id,
        verified_by=current_user.id,
        remarks=data.remarks,
    )
    db.add(verification)
    db.commit()
    db.refresh(verification)
    return verification
