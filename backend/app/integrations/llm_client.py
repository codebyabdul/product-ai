from typing import Any, Dict, List, Optional, Union
import httpx
from app.core.config import settings
from app.core.logging import logger


class LLMClientWrapper:
    """OpenAI LLM client wrapper using gpt-4.1-mini by default."""

    def __init__(self):
        self._api_key: str = ""
        self._base_url: str = settings.OPENAI_BASE_URL.rstrip("/")
        self._default_model: str = settings.DEFAULT_LLM_MODEL
        self._is_connected: bool = False
        self._initialize()

    def _initialize(self):
        """Initialize the OpenAI LLM client configuration."""
        api_key = (settings.OPENAI_API_KEY or "").strip()
        if not api_key:
            logger.info("OPENAI_API_KEY is not set. OpenAI LLM client is inactive.")
            return

        self._api_key = api_key
        self._base_url = settings.OPENAI_BASE_URL.rstrip("/")
        self._default_model = settings.DEFAULT_LLM_MODEL
        self._is_connected = True
        logger.info(f"Configured OpenAI LLM client successfully (model: {self._default_model}).")

    @property
    def is_connected(self) -> bool:
        return self._is_connected

    @property
    def client(self) -> Optional[Any]:
        return self if self._is_connected else None

    async def generate_response(
        self,
        text: Union[str, List[Dict[str, Any]]],
        model: Optional[str] = None,
        temperature: float = 0.7,
        max_tokens: Optional[int] = None,
    ) -> str:
        """Generate a text response using OpenAI Chat Completions API."""
        if not self._is_connected:
            raise ValueError("OpenAI LLM client is not connected. Set OPENAI_API_KEY.")

        if isinstance(text, list):
            messages = text
        else:
            messages = [{"role": "user", "content": str(text)}]

        payload: Dict[str, Any] = {
            "model": model or self._default_model,
            "messages": messages,
            "temperature": temperature,
        }
        if max_tokens is not None:
            payload["max_tokens"] = max_tokens

        headers = {
            "Authorization": f"Bearer {self._api_key}",
            "Content-Type": "application/json",
        }

        async with httpx.AsyncClient(timeout=60.0) as http_client:
            response = await http_client.post(
                f"{self._base_url}/chat/completions",
                headers=headers,
                json=payload,
            )
            response.raise_for_status()
            data = response.json()

        choices = data.get("choices") or []
        if not choices:
            return ""
        return choices[0].get("message", {}).get("content") or ""


llm_client = LLMClientWrapper()
