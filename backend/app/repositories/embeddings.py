import math
from typing import Dict, List, Optional
from app.schemas.embedding import VectorSearchResult


class EmbeddingRepository:
    """Vector storage for product embeddings with cosine similarity search."""

    def __init__(self):
        self._vectors: Dict[str, List[float]] = {}
        self._metadata: Dict[str, dict] = {}

    def _cosine_similarity(self, vec_a: List[float], vec_b: List[float]) -> float:
        if not vec_a or not vec_b or len(vec_a) != len(vec_b):
            return 0.0
        dot = sum(a * b for a, b in zip(vec_a, vec_b))
        norm_a = math.sqrt(sum(a * a for a in vec_a))
        norm_b = math.sqrt(sum(b * b for b in vec_b))
        if norm_a == 0.0 or norm_b == 0.0:
            return 0.0
        return dot / (norm_a * norm_b)

    async def save_embedding(self, product_id: str, vector: List[float], metadata: Optional[dict] = None):
        self._vectors[product_id] = vector
        self._metadata[product_id] = metadata or {}

    async def search_similar(
        self,
        query_vector: List[float],
        top_k: int = 5,
        min_score: float = 0.0,
    ) -> List[VectorSearchResult]:
        scored: List[VectorSearchResult] = []
        for prod_id, vec in self._vectors.items():
            sim = self._cosine_similarity(query_vector, vec)
            if sim >= min_score:
                scored.append(
                    VectorSearchResult(
                        product_id=prod_id,
                        score=round(sim, 4),
                        metadata=self._metadata.get(prod_id, {}),
                    )
                )
        scored.sort(key=lambda x: x.score, reverse=True)
        return scored[:top_k]

    async def delete_by_product_id(self, product_id: str):
        self._vectors.pop(product_id, None)
        self._metadata.pop(product_id, None)


embedding_repository = EmbeddingRepository()
