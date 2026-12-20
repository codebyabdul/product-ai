from app.ai.embeddings.registry import embedding_registry
from app.core.config import settings
from app.core.logging import logger
from app.integrations.gemini_llm_client import gemini_llm_client
from app.schemas.embedding import EmbeddingRequest, EmbeddingResponse


class EmbeddingService:
    def __init__(self):
        self.registry = embedding_registry
        self.config = settings

    async def generate_embeddings(self, request: EmbeddingRequest) -> EmbeddingResponse:
        if gemini_llm_client.is_connected:
            try:
                provider = self.registry.get("gemini")
                vectors = await provider.embed_texts([request.data])
                dimensions = len(vectors[0]) if vectors else 0
                return EmbeddingResponse(
                    model=self.config.EMBEDDING_MODEL,
                    embeddings=vectors,
                    dimensions=dimensions,
                )
            except Exception as e:
                logger.warning(
                    f"Gemini embedding call failed ({e}). Falling back to default embedding provider."
                )

        provider = self.registry.get("default")
        vectors = await provider.embed_texts([request.data])
        dimensions = len(vectors[0]) if vectors else 0
        return EmbeddingResponse(
            model="default",
            embeddings=vectors,
            dimensions=dimensions,
        )


embedding_service = EmbeddingService()
