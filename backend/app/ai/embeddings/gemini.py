from typing import List, Optional
from app.ai.embeddings.base import BaseEmbeddingProvider
from app.core.config import settings
from app.integrations.gemini_llm_client import gemini_llm_client


class GeminiEmbeddingProvider(BaseEmbeddingProvider):
    """Generates embeddings using the free Gemini embedding API (768 dims)."""

    def __init__(self, model: Optional[str] = None):
        self.model = model or settings.EMBEDDING_MODEL

    async def embed_texts(self, texts: List[str]) -> List[List[float]]:
        if not gemini_llm_client.is_connected:
            raise ValueError("Gemini LLM client is not connected.")

        vectors: List[List[float]] = []
        for text in texts:
            vectors.append(await gemini_llm_client.embed_text(text, model=self.model))
        return vectors
