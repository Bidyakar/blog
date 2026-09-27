import uuid
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status, Response, Request
from fastapi.security import (
    HTTPBearer,
    HTTPAuthorizationCredentials,
    OAuth2PasswordBearer,
    OAuth2PasswordRequestForm,
)
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.admin_user import AdminUser
from app.schemas.auth import LoginRequest, TokenResponse, AdminUserResponse
from app.core.security import verify_password, create_access_token, decode_access_token
from app.core.config import settings

router = APIRouter(prefix="/auth", tags=["Authentication"])

oauth2_scheme = OAuth2PasswordBearer(
    tokenUrl=f"{settings.API_V1_STR}/auth/token",
    auto_error=False,
)


def get_current_admin(
    request: Request,
    bearer_token: Optional[str] = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
) -> AdminUser:
    """Dependency that validates authentication token from OAuth2 Bearer, Authorization header, or cookie."""
    token: Optional[str] = None
    if bearer_token:
        token = bearer_token
    elif "access_token" in request.cookies:
        token = request.cookies.get("access_token")
    else:
        raw_auth = request.headers.get("Authorization")
        if raw_auth:
            token = raw_auth

    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required. Please click 'Authorize' at the top of Swagger and enter your credentials.",
        )

    # Strip 'Bearer ' prefix if user pasted it in Swagger modal or header
    if token.lower().startswith("bearer "):
        token = token[7:].strip()

    user_id = decode_access_token(token)
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired session",
        )

    try:
        user_uuid = uuid.UUID(str(user_id))
    except (ValueError, TypeError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token identifier",
        )

    user = db.query(AdminUser).filter(AdminUser.id == user_uuid, AdminUser.is_active == True).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found or inactive",
        )
    return user


@router.post("/login", response_model=TokenResponse)
def login(
    login_data: LoginRequest,
    response: Response,
    db: Session = Depends(get_db),
):
    """Authenticate administrator and set secure HTTP-only cookie."""
    clean_email = login_data.email.lower().strip()
    user = db.query(AdminUser).filter(AdminUser.email == clean_email).first()
    if not user or not verify_password(login_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials",
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is inactive",
        )

    token = create_access_token(subject=str(user.id))

    # Secure HTTP-only cookie
    response.set_cookie(
        key="access_token",
        value=token,
        httponly=True,
        secure=settings.ENVIRONMENT == "production",
        samesite="lax",
        max_age=settings.effective_access_token_expire_minutes * 60,
    )

    return TokenResponse(
        access_token=token,
        token_type="bearer",
        user=AdminUserResponse.model_validate(user),
    )


@router.post("/token", response_model=TokenResponse, summary="OAuth2 Login (Used by Swagger UI Authorize)")
def login_for_swagger(
    response: Response,
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db),
):
    """Authenticate administrator using OAuth2 form data (for Swagger UI Authorize button)."""
    clean_username = form_data.username.lower().strip()
    user = db.query(AdminUser).filter(AdminUser.email == clean_username).first()
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is inactive",
        )

    token = create_access_token(subject=str(user.id))

    # Also set the secure HTTP-only cookie
    response.set_cookie(
        key="access_token",
        value=token,
        httponly=True,
        secure=settings.ENVIRONMENT == "production",
        samesite="lax",
        max_age=settings.effective_access_token_expire_minutes * 60,
    )

    return TokenResponse(
        access_token=token,
        token_type="bearer",
        user=AdminUserResponse.model_validate(user),
    )


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(response: Response):
    """Clear the HTTP-only authentication cookie."""
    response.delete_cookie(
        key="access_token",
        httponly=True,
        secure=settings.ENVIRONMENT == "production",
        samesite="lax",
    )
    return None


@router.get("/me", response_model=AdminUserResponse)
def read_current_admin(current_user: AdminUser = Depends(get_current_admin)):
    """Return profile of currently logged-in administrator."""
    return current_user
