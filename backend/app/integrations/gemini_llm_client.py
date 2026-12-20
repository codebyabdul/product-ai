import asyncio
from typing import Any, List, Optional
from app.core.config import settings
from app.core.logging import logger


class GeminiLLMClientWrapper:
    """Gemini LLM client wrapper preserved from the original llm_client."""

    def __init__(self):
        self._client: Optional[Any] = None
        self._is_connected = False
        self.client_embed_config: Any = {}
        self.client_generate_config: Optional[Any] = None
        self._initialize()

    def _initialize(self):
        """Initialize the Gemini LLM client with the API key."""
        api_key = settings.GEMINI_API_KEY
        if not api_key:
            logger.info("GEMINI_API_KEY is not set. Gemini client inactive.")
            return

        try:
            from google import genai
            from google.genai import types

            self._client = genai.Client(
                api_key=api_key,
                http_options=types.HttpOptions(api_version="v1beta"),
            )
            self._is_connected = True
            self.client_embed_config = types.EmbedContentConfig(
                output_dimensionality=settings.EMBEDDING_DIMENSION
            )
            self.client_generate_config = types.GenerateContentConfig()
            logger.info("Connected to Gemini LLM client successfully.")
        except Exception as e:
            logger.warning(f"Failed to initialize Gemini LLM client: {e}.")
            self._client = None
            self._is_connected = False

    @property
    def is_connected(self) -> bool:
        return self._is_connected

    @property
    def client(self) -> Optional[Any]:
        return self._client

    @property
    def embedding_config(self) -> Any:
        return self.client_embed_config

    async def generate_response(self, text: str) -> str:
        """Generate a text response for the given prompt using Gemini."""
        if not self._is_connected:
            raise ValueError("Gemini LLM client is not connected.")

        response = await asyncio.to_thread(
            self._client.models.generate_content,
            model="gemini-2.0-flash",
            contents=text,
            config=self.client_generate_config,
        )
        return response.text or ""

    async def embed_text(self, text: str, model: Optional[str] = None) -> List[float]:
        """Generate an embedding vector for the given text using Gemini."""
        if not self._is_connected:
            raise ValueError("Gemini LLM client is not connected.")

        embed_res = await asyncio.to_thread(
            self._client.models.embed_content,
            model=model or settings.EMBEDDING_MODEL,
            contents=text,
            config=self.client_embed_config,
        )
        return list(embed_res.embeddings[0].values)


gemini_llm_client = GeminiLLMClientWrapper()
LLMClientWrapper = GeminiLLMClientWrapper
