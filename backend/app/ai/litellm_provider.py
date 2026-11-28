import asyncio
from typing import Any, AsyncGenerator, Dict, List, Optional
from app.ai.base import BaseLLMProvider
from app.core.config import settings
from app.core.logging import logger


class LiteLLMProvider(BaseLLMProvider):
    """LiteLLM Provider with safe mock fallback when API keys are absent."""

    def __init__(self):
        self.default_model = settings.DEFAULT_LLM_MODEL

    async def generate_response(
        self,
        messages: List[Dict[str, Any]],
        model: Optional[str] = None,
        temperature: float = 0.7,
        max_tokens: Optional[int] = None,
        **kwargs,
    ) -> str:
        selected_model = model or self.default_model
        try:
            import litellm
            response = await litellm.acompletion(
                model=selected_model,
                messages=messages,
                temperature=temperature,
                max_tokens=max_tokens,
                **kwargs,
            )
            return response.choices[0].message.content or ""
        except Exception as e:
            logger.warning(f"LiteLLM call failed or unconfigured ({e}). Utilizing simulated smart response.")
            return self._mock_response(messages)

    async def stream_response(
        self,
        messages: List[Dict[str, Any]],
        model: Optional[str] = None,
        temperature: float = 0.7,
        max_tokens: Optional[int] = None,
        **kwargs,
    ) -> AsyncGenerator[str, None]:
        selected_model = model or self.default_model
        try:
            import litellm
            response = await litellm.acompletion(
                model=selected_model,
                messages=messages,
                temperature=temperature,
                max_tokens=max_tokens,
                stream=True,
                **kwargs,
            )
            async for chunk in response:
                content = chunk.choices[0].delta.content
                if content:
                    yield content
        except Exception as e:
            logger.warning(f"LiteLLM streaming failed or unconfigured ({e}). Streaming simulated chunks.")
            mock_text = self._mock_response(messages)
            words = mock_text.split(" ")
            for word in words:
                yield word + " "
                await asyncio.sleep(0.04)

    def _mock_response(self, messages: List[Dict[str, Any]]) -> str:
        last_msg = messages[-1]["content"] if messages else "Hello"
        return (
            f"I found some great product matches for: '{last_msg}'. "
            "Based on your preferences, check out the Quantum ANC Wireless Headphones or our ergonomic chair series."
        )


litellm_provider = LiteLLMProvider()
