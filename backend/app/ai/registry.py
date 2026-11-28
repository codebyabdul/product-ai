from typing import Dict, Optional
from app.ai.base import BaseLLMProvider
from app.core.config import settings
from app.core.exceptions import AIProviderException


class ProviderRegistry:
    """Registry managing available LLM providers."""

    def __init__(self):
        self._providers: Dict[str, BaseLLMProvider] = {}

    def register(self, name: str, provider: BaseLLMProvider):
        self._providers[name.lower()] = provider

    def get(self, name: Optional[str] = None) -> BaseLLMProvider:
        provider_name = (name or settings.DEFAULT_LLM_PROVIDER).lower()
        provider = self._providers.get(provider_name)
        if not provider:
            # Fallback to default or any registered provider
            if self._providers:
                return next(iter(self._providers.values()))
            raise AIProviderException(provider_name, "No AI provider configured.")
        return provider

    def list_providers(self) -> list[str]:
        return list(self._providers.keys())


provider_registry = ProviderRegistry()
