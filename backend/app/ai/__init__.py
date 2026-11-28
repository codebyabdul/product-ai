from app.ai.base import BaseLLMProvider
from app.ai.litellm_provider import litellm_provider
from app.ai.registry import provider_registry

# Register default provider
provider_registry.register("openai", litellm_provider)
provider_registry.register("anthropic", litellm_provider)
provider_registry.register("gemini", litellm_provider)

__all__ = ["BaseLLMProvider", "provider_registry", "litellm_provider"]
