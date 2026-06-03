"""Registration business logic — separated from route handlers (fastapi.mdc).

Thin routes delegate to services; services own validation, side effects, and
error semantics. This makes the logic testable without HTTP.
"""

import secrets
from datetime import datetime, timezone

import bcrypt
from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from .models import User
from .schemas import UserCreate


def _hash_password(password: str) -> str:
    """Hash with bcrypt — never store plaintext (security.mdc)."""
    salt = bcrypt.gensalt(rounds=12)
    return bcrypt.hashpw(password.encode(), salt).decode()


def _generate_verification_token() -> str:
    """Cryptographically secure token for email verification."""
    return secrets.token_urlsafe(48)


async def register_user(db: AsyncSession, payload: UserCreate) -> User:
    """Create a new user with a pending verification token.

    Raises:
        HTTPException 409: If the email is already registered.
    """
    # Check for existing user first for a friendly error message
    existing = await db.execute(
        select(User).where(User.email == payload.email)
    )
    if existing.scalar_one_or_none() is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    user = User(
        email=payload.email,
        password_hash=_hash_password(payload.password),
        verification_token=_generate_verification_token(),
        verification_sent_at=datetime.now(timezone.utc),
    )
    db.add(user)

    try:
        await db.flush()  # Catch race condition on unique constraint
    except IntegrityError:
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    # In production, enqueue an async email task here (e.g. Celery, SAQ)
    # await email_queue.enqueue("send_verification", user_id=str(user.id))

    return user


async def verify_email(db: AsyncSession, token: str) -> User:
    """Activate a user account via their email verification token.

    Raises:
        HTTPException 400: If the token is invalid or already used.
    """
    result = await db.execute(
        select(User).where(User.verification_token == token)
    )
    user = result.scalar_one_or_none()

    if user is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired verification token.",
        )

    if user.is_verified:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email is already verified.",
        )

    user.is_verified = True
    user.is_active = True
    user.verification_token = None  # Invalidate token after use
    await db.flush()

    return user
