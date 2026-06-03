"""Pydantic v2 schemas — model_config replaces old Config class (pydantic.mdc)."""

import uuid
from datetime import datetime

from pydantic import BaseModel, EmailStr, Field, model_validator


class UserCreate(BaseModel):
    """Registration request payload."""

    email: EmailStr
    password: str = Field(
        min_length=8,
        max_length=128,
        description="Must be at least 8 characters.",
    )
    password_confirm: str = Field(
        min_length=8,
        max_length=128,
    )

    @model_validator(mode="after")
    def passwords_match(self) -> "UserCreate":
        if self.password != self.password_confirm:
            raise ValueError("Passwords do not match.")
        return self

    model_config = {
        "json_schema_extra": {
            "examples": [
                {
                    "email": "alice@example.com",
                    "password": "s3cure-p@ss!",
                    "password_confirm": "s3cure-p@ss!",
                }
            ]
        }
    }


class UserResponse(BaseModel):
    """Public user representation — never exposes password_hash."""

    id: uuid.UUID
    email: EmailStr
    is_active: bool
    is_verified: bool
    created_at: datetime

    # Pydantic v2: from_attributes replaces orm_mode (pydantic.mdc)
    model_config = {"from_attributes": True}


class RegistrationResponse(BaseModel):
    """Returned on successful registration."""

    user: UserResponse
    message: str = "Registration successful. Please check your email to verify your account."


class VerifyEmailResponse(BaseModel):
    """Returned after successful email verification."""

    message: str = "Email verified successfully. Your account is now active."


class ErrorDetail(BaseModel):
    """Structured error for consistent API responses (fastapi.mdc)."""

    detail: str
