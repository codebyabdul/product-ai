import secrets
import string
import uuid


def generate_uuid() -> str:
    """Generate a standard UUID4 string."""
    return str(uuid.uuid4())


def generate_prefixed_id(prefix: str, length: int = 12) -> str:
    """Generate a prefixed random ID (e.g., prod_8x3f9a2k1m)."""
    alphabet = string.ascii_lowercase + string.digits
    suffix = "".join(secrets.choice(alphabet) for _ in range(length))
    return f"{prefix}_{suffix}"
