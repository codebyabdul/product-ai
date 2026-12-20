import hashlib
import math
from typing import Dict, List, Optional
from app.ai.embeddings.base import BaseEmbeddingProvider
from app.ai.embeddings.gemini import GeminiEmbeddingProvider
from app.ai.embeddings.openrouter import OpenRouterEmbeddingProvider
from app.core.config import settings
from app.core.logging import logger


class DeterministicEmbeddingProvider(BaseEmbeddingProvider):
    """Generates normalized deterministic pseudo-embeddings for development & testing."""

    def __init__(self, dimension: int = 1536):
        self.dimension = dimension

    async def embed_texts(self, texts: List[str]) -> List[List[float]]:
        embeddings = []
        for text in texts:
            # Hash tokens to generate reproducible pseudo-vectors
            vector = []
            seed = hashlib.sha256(text.encode("utf-8")).digest()
            for i in range(self.dimension):
                b = seed[i % len(seed)]
                val = math.sin((b + i) * 0.1)
                vector.append(val)
            norm = math.sqrt(sum(v * v for v in vector))
            normalized = [v / norm for v in vector] if norm > 0 else vector
            embeddings.append(normalized)
        return embeddings


class EmbeddingRegistry:
    def __init__(self):
        self._providers: Dict[str, BaseEmbeddingProvider] = {
            "default": DeterministicEmbeddingProvider(dimension=settings.EMBEDDING_DIMENSION),
            "gemini": GeminiEmbeddingProvider(),
            "openrouter": OpenRouterEmbeddingProvider(),
        }

    def register(self, name: str, provider: BaseEmbeddingProvider):
        self._providers[name] = provider

    def get(self, name: Optional[str] = None) -> BaseEmbeddingProvider:
        return self._providers.get(name or "default", self._providers["default"])


embedding_registry = EmbeddingRegistry()
