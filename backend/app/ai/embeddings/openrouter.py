from typing import List, Optional
import httpx
from app.ai.embeddings.base import BaseEmbeddingProvider
from app.core.config import settings


class OpenRouterEmbeddingProvider(BaseEmbeddingProvider):
    """Generates embeddings via OpenRouter's OpenAI-compatible /embeddings endpoint."""

    def __init__(
        self,
        api_key: Optional[str] = None,
        model: Optional[str] = None,
        base_url: Optional[str] = None,
    ):
        self.api_key = api_key if api_key is not None else settings.OPENROUTER_API_KEY
        self.model = model or settings.EMBEDDING_MODEL
        self.base_url = (base_url or settings.OPENROUTER_BASE_URL).rstrip("/")

    async def embed_texts(self, texts: List[str]) -> List[List[float]]:
        api_key = (self.api_key or settings.OPENROUTER_API_KEY or "").strip()
        if not api_key:
            raise ValueError("OPENROUTER_API_KEY is not configured.")

        headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        }
        payload = {
            "model": self.model or settings.EMBEDDING_MODEL,
            "input": texts if len(texts) > 1 else texts[0],
        }

        async with httpx.AsyncClient(timeout=60.0) as client:
            response = await client.post(
                f"{self.base_url}/embeddings",
                headers=headers,
                json=payload,
            )
            response.raise_for_status()
            body = response.json()

        data = body.get("data") or []
        data.sort(key=lambda item: item.get("index", 0))
        return [list(item["embedding"]) for item in data]
