from typing import Optional
from fastapi import Depends, Header, HTTPException, status
from app.core.exceptions import UnauthorizedException
from app.core.security import verify_access_token
from app.services.analytics import analytics_service
from app.services.brands import brand_service
from app.services.categories import category_service
from app.services.chat import chat_service
from app.services.conversations import conversation_service
from app.services.embeddings import embedding_service
from app.services.products import product_service
from app.services.retrieval import retrieval_service
from app.services.tags import tag_service


async def get_current_user_optional(
    authorization: Optional[str] = Header(None)
) -> Optional[str]:
    """Extract current user from Bearer token if provided."""
    if not authorization:
        return None
    scheme, _, token = authorization.partition(" ")
    if scheme.lower() != "bearer":
        return None
    user_id = verify_access_token(token)
    return user_id


async def get_current_user(
    user_id: Optional[str] = Depends(get_current_user_optional)
) -> str:
    """Enforce authentication requirement."""
    if not user_id:
        raise UnauthorizedException("Authentication token required.")
    return user_id


def get_product_service():
    return product_service


def get_brand_service():
    return brand_service


def get_category_service():
    return category_service


def get_tag_service():
    return tag_service


def get_chat_service():
    return chat_service


def get_conversation_service():
    return conversation_service


def get_embedding_service():
    return embedding_service


def get_retrieval_service():
    return retrieval_service


def get_analytics_service():
    return analytics_service
