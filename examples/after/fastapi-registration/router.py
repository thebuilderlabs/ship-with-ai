"""Registration routes — thin handlers that delegate to service layer (fastapi.mdc).

Routes handle HTTP concerns (status codes, response models) only.
Business logic lives in service.py for testability.
"""

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from .dependencies import get_db
from .schemas import (
    ErrorDetail,
    RegistrationResponse,
    UserCreate,
    UserResponse,
    VerifyEmailResponse,
)
from .service import register_user, verify_email

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post(
    "/register",
    response_model=RegistrationResponse,
    status_code=status.HTTP_201_CREATED,
    responses={
        409: {"model": ErrorDetail, "description": "Email already registered"},
        422: {"description": "Validation error"},
    },
)
async def handle_register(
    payload: UserCreate,
    db: AsyncSession = Depends(get_db),
) -> RegistrationResponse:
    """Register a new user and send a verification email."""
    user = await register_user(db, payload)
    return RegistrationResponse(user=UserResponse.model_validate(user))


@router.get(
    "/verify-email",
    response_model=VerifyEmailResponse,
    responses={
        400: {"model": ErrorDetail, "description": "Invalid or expired token"},
    },
)
async def handle_verify_email(
    token: str = Query(..., min_length=1, description="Email verification token"),
    db: AsyncSession = Depends(get_db),
) -> VerifyEmailResponse:
    """Verify a user's email address via the token sent during registration."""
    await verify_email(db, token)
    return VerifyEmailResponse()
