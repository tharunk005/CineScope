from typing import Annotated

from fastapi import APIRouter, Depends, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.dependencies import get_current_user

from app.core.exceptions import AppError
from app.core.security import hash_password, verify_password
from app.core.tokens import create_access_token
from app.database.session import get_db
from app.models.user import User
from app.schemas.auth import (
    TokenResponse,
    UserLogin,
    UserRegister,
    UserResponse,
)

router = APIRouter(prefix="/auth", tags=["authentication"])


@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
)
async def register_user(
    user_data: UserRegister,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> UserResponse:

    existing_user = await db.scalar(
        select(User).where(User.email == user_data.email)
    )

    if existing_user:
        raise AppError(
            status_code=409,
            code="EMAIL_ALREADY_REGISTERED",
            message="An account with this email already exists.",
        )

    new_user = User(
        name=user_data.name,
        email=user_data.email,
        password_hash=hash_password(user_data.password),
    )

    db.add(new_user)

    try:
        await db.flush()
        await db.refresh(new_user)
    except IntegrityError:
        await db.rollback()
        raise AppError(
            status_code=409,
            code="EMAIL_ALREADY_REGISTERED",
            message="An account with this email already exists.",
        )

    return new_user


@router.post(
    "/login",
    response_model=TokenResponse,
)
async def login_user(
    credentials: UserLogin,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> TokenResponse:

    # Find the registered user.
    user = await db.scalar(
        select(User).where(User.email == credentials.email)
    )

    # Verify credentials.
    if not user or not verify_password(
        credentials.password,
        user.password_hash,
    ):
        raise AppError(
            status_code=401,
            code="INVALID_CREDENTIALS",
            message="Incorrect email or password.",
        )

    if not user.is_active:
        raise AppError(
            status_code=403,
            code="ACCOUNT_DISABLED",
            message="This account is currently disabled.",
        )

    # Generate JWT access token.
    access_token = create_access_token(user.id)

    return TokenResponse(access_token=access_token)
@router.get("/me", response_model=UserResponse)
async def get_me(
    current_user: Annotated[User, Depends(get_current_user)],
) -> UserResponse:
    return current_user