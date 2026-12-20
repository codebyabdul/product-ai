from typing import List
from app.repositories.embeddings import embedding_repository
from app.repositories.products import product_repository
from app.schemas.embedding import VectorSearchQuery, VectorSearchResult
from app.schemas.product import ProductResponse
from app.schemas.embedding import EmbeddingRequest
from app.services.embeddings import embedding_service


class RetrievalService:
    """Semantic product search and retrieval service."""

    def __init__(self):
        self.embedding_repo = embedding_repository
        self.product_repo = product_repository
        self.embedding_service = embedding_service

    async def search_relevant_products(self, query: VectorSearchQuery) -> List[ProductResponse]:
        embedding = await self.embedding_service.generate_embeddings(
            EmbeddingRequest(data=query.query)
        )

        if not embedding:
            return []

        search_results: List[VectorSearchResult] = await self.embedding_repo.search_similar(
            query_vector=embedding.embeddings[0],
            top_k=query.top_k,
            min_score=query.min_score,
        )

        matched_products: List[ProductResponse] = []
        for result in search_results:
            prod = await self.product_repo.get_by_id(result.product_id)
            if prod:
                matched_products.append(prod)
        return matched_products


retrieval_service = RetrievalService()
