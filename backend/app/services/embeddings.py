from typing import List
from app.ai.embeddings.registry import embedding_registry
from app.schemas.embedding import EmbeddingRequest, EmbeddingResponse


class EmbeddingService:
    def __init__(self):
        self.registry = embedding_registry

    async def generate_embeddings(self, request: EmbeddingRequest) -> EmbeddingResponse:
        provider = self.registry.get(request.model)
        embeddings = await provider.embed_texts(request.texts)
        dimensions = len(embeddings[0]) if embeddings else 0
        return EmbeddingResponse(
            model=request.model or "default",
            embeddings=embeddings,
            dimensions=dimensions,
        )


embedding_service = EmbeddingService()
