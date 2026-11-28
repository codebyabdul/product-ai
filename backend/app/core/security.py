from datetime import datetime, timedelta, timezone
from typing import Any, Optional
import hashlib
import hmac

from app.core.config import settings


def hash_password(password: str) -> str:
    """Create a secure SHA-256 hash with salt for demonstration/dev auth."""
    salt = settings.SECRET_KEY[:16]
    return hmac.new(salt.encode(), password.encode(), hashlib.sha256).hexdigest()


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify password hash match."""
    return hmac.compare_digest(hash_password(plain_password), hashed_password)


def create_access_token(subject: str | Any, expires_delta: Optional[timedelta] = None) -> str:
    """Create lightweight signed bearer token for authentication."""
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    
    payload = f"{subject}:{int(expire.timestamp())}"
    signature = hmac.new(settings.SECRET_KEY.encode(), payload.encode(), hashlib.sha256).hexdigest()
    return f"{payload}:{signature}"


def verify_access_token(token: str) -> Optional[str]:
    """Verify and decode lightweight signed bearer token."""
    try:
        parts = token.split(":")
        if len(parts) != 3:
            return None
        subject, exp_str, signature = parts
        payload = f"{subject}:{exp_str}"
        expected_sig = hmac.new(settings.SECRET_KEY.encode(), payload.encode(), hashlib.sha256).hexdigest()
        if not hmac.compare_digest(signature, expected_sig):
            return None
        if int(exp_str) < int(datetime.now(timezone.utc).timestamp()):
            return None
        return subject
    except Exception:
        return None
