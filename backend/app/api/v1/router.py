from fastapi import APIRouter
from app.api.v1.endpoints import (
    analytics,
    auth,
    brands,
    categories,
    chat,
    conversations,
    embeddings,
    models,
    products,
    providers,
    tags,
)

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["Auth"])
api_router.include_router(products.router, prefix="/products", tags=["Products"])
api_router.include_router(categories.router, prefix="/categories", tags=["Categories"])
api_router.include_router(brands.router, prefix="/brands", tags=["Brands"])
api_router.include_router(tags.router, prefix="/tags", tags=["Tags"])
api_router.include_router(chat.router, prefix="/chat", tags=["Chat"])
api_router.include_router(conversations.router, prefix="/conversations", tags=["Conversations"])
api_router.include_router(embeddings.router, prefix="/embeddings", tags=["Embeddings"])
api_router.include_router(providers.router, prefix="/providers", tags=["Providers"])
api_router.include_router(models.router, prefix="/models", tags=["Models"])
api_router.include_router(analytics.router, prefix="/analytics", tags=["Analytics"])
