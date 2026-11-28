from typing import List
from app.ai.embeddings.registry import embedding_registry
from app.repositories.embeddings import embedding_repository
from app.repositories.products import product_repository
from app.schemas.embedding import VectorSearchQuery, VectorSearchResult
from app.schemas.product import ProductResponse


class RetrievalService:
    """Semantic product search and retrieval service."""

    def __init__(self):
        self.embedding_repo = embedding_repository
        self.product_repo = product_repository
        self.embedding_registry = embedding_registry

    async def search_relevant_products(self, query: VectorSearchQuery) -> List[ProductResponse]:
        provider = self.embedding_registry.get()
        embeddings = await provider.embed_texts([query.query])
        if not embeddings:
            return []

        search_results: List[VectorSearchResult] = await self.embedding_repo.search_similar(
            query_vector=embeddings[0],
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
