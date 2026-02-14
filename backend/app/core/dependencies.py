from typing import Annotated, Optional
from uuid import UUID
from fastapi import Depends, HTTPException, Request, status
from fastapi.security import HTTPBearer
from sqlalchemy.orm import Session

from ..config import get_settings
from ..database import get_db
from ..models import User, UserRole
from .security import decode_access_token

security_bearer = HTTPBearer(auto_error=False)


async def get_current_user_optional(
    request: Request,
    db: Annotated[Session, Depends(get_db)],
    bearer: Optional[HTTPBearer] = Depends(security_bearer),
) -> Optional[User]:
    cookie_name = get_settings().JWT_COOKIE_NAME
    token = request.cookies.get(cookie_name) or (bearer.credentials if bearer else None)
    if not token:
        return None
    payload = decode_access_token(token)
    if not payload or "sub" not in payload:
        return None
    user_id = payload.get("sub")
    if not user_id:
        return None
    user = db.query(User).filter(User.id == UUID(user_id)).first()
    return user


async def get_current_user(
    user: Annotated[Optional[User], Depends(get_current_user_optional)],
) -> User:
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated",
        )
    return user


def require_role(*allowed: UserRole):
    async def role_check(
        current_user: Annotated[User, Depends(get_current_user)],
    ) -> User:
        if current_user.role not in allowed:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Insufficient permissions",
            )
        return current_user
    return role_check


RequireAdmin = Depends(require_role(UserRole.ADMIN))
RequireEngineering = Depends(require_role(UserRole.ENGINEERING))
RequireAdminOrEngineering = Depends(require_role(UserRole.ADMIN, UserRole.ENGINEERING))
