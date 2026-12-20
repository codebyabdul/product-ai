import asyncio
import math
from typing import Dict, List, Optional
from app.core.logging import logger
from app.integrations.supabase import supabase_client
from app.schemas.embedding import VectorSearchResult


class EmbeddingRepository:
    """Vector storage for product embeddings supporting Supabase pgvector with in-memory fallback."""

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

    async def save_embedding(self, product_id: str, vector: List[float], metadata: Optional[dict] = None) -> Optional[str]:
        self._vectors[product_id] = vector
        self._metadata[product_id] = metadata or {}

        if supabase_client.is_connected:
            try:
                client = supabase_client.client
                # Upsert into product_embeddings table
                payload = {
                    "product_id": product_id,
                    "embedding": vector,
                    "metadata": metadata or {},
                }
                res = await asyncio.to_thread(
                    client.table("product_embeddings").upsert(payload, on_conflict="product_id").execute
                )
                if res and res.data:
                    return str(res.data[0]["id"])
            except Exception as exc:
                logger.error(f"Failed to save embedding for '{product_id}' to Supabase: {exc}")
                return None
            return None

        return f"emb_{product_id}"

    async def search_similar(
        self,
        query_vector: List[float],
        top_k: int = 5,
        min_score: float = 0.0,
    ) -> List[VectorSearchResult]:
        if supabase_client.is_connected:
            try:
                client = supabase_client.client
                # Attempt to call pgvector match_products RPC if created in Supabase
                res = await asyncio.to_thread(
                    client.rpc(
                        "match_products",
                        {
                            "query_embedding": query_vector,
                            "match_threshold": min_score,
                            "match_count": top_k,
                        },
                    ).execute
                )
                if res and res.data:
                    return [
                        VectorSearchResult(
                            product_id=row["product_id"],
                            score=round(row.get("similarity", 1.0), 4),
                            metadata=row.get("metadata", {}),
                        )
                        for row in res.data
                    ]
            except Exception:
                pass

        # In-memory fallback search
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

        if supabase_client.is_connected:
            try:
                client = supabase_client.client
                await asyncio.to_thread(
                    client.table("product_embeddings").delete().eq("product_id", product_id).execute
                )
            except Exception:
                pass


embedding_repository = EmbeddingRepository()
