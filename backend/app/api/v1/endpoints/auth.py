from typing import Any, Dict
from pydantic import BaseModel
from fastapi import APIRouter, HTTPException, status
from app.core.security import create_access_token, hash_password, verify_password

router = APIRouter()

# Simple user table for dev auth
USERS_DB: Dict[str, dict] = {
    "demo@productai.com": {
        "email": "demo@productai.com",
        "hashed_password": hash_password("demo1234"),
        "user_id": "usr_demo",
    }
}


class LoginRequest(BaseModel):
    email: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user_id: str


@router.post("/login", response_model=TokenResponse)
async def login(credentials: LoginRequest):
    user = USERS_DB.get(credentials.email)
    if not user or not verify_password(credentials.password, user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
        )
    token = create_access_token(user["user_id"])
    return TokenResponse(access_token=token, user_id=user["user_id"])


@router.post("/register", response_model=TokenResponse)
async def register(credentials: LoginRequest):
    if credentials.email in USERS_DB:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User already registered",
        )
    uid = f"usr_{len(USERS_DB) + 1}"
    USERS_DB[credentials.email] = {
        "email": credentials.email,
        "hashed_password": hash_password(credentials.password),
        "user_id": uid,
    }
    token = create_access_token(uid)
    return TokenResponse(access_token=token, user_id=uid)
