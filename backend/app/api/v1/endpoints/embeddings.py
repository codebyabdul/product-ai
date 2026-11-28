from typing import List
from fastapi import APIRouter, Depends
from app.api.deps import get_embedding_service, get_retrieval_service
from app.schemas.embedding import EmbeddingRequest, EmbeddingResponse, VectorSearchQuery
from app.schemas.product import ProductResponse
from app.services.embeddings import EmbeddingService
from app.services.retrieval import RetrievalService

router = APIRouter()


@router.post("", response_model=EmbeddingResponse)
async def compute_embeddings(
    request: EmbeddingRequest,
    service: EmbeddingService = Depends(get_embedding_service),
):
    """Compute vector embeddings for a given batch of texts."""
    return await service.generate_embeddings(request)


@router.post("/search", response_model=List[ProductResponse])
async def search_similar_products(
    query: VectorSearchQuery,
    retrieval: RetrievalService = Depends(get_retrieval_service),
):
    """Vector similarity retrieval over indexed products."""
    return await retrieval.search_relevant_products(query)
