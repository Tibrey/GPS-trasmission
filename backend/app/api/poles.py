from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Pole, User
from ..schemas import PoleCreate, PoleResponse
from ..core.dependencies import get_current_user, require_role
from ..models import UserRole

router = APIRouter(prefix="/poles", tags=["poles"])


@router.get("", response_model=list[PoleResponse])
def list_poles(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return db.query(Pole).order_by(Pole.pole_number).all()


@router.post("", response_model=PoleResponse, status_code=201)
def create_pole(
    data: PoleCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.ADMIN)),
):
    pole = Pole(**data.model_dump())
    db.add(pole)
    db.commit()
    db.refresh(pole)
    return pole
