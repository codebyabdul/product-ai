from fastapi import APIRouter
from app.ai.registry import provider_registry
from app.models.enums import ProviderType
from app.schemas.provider import ModelInfo, ProviderInfo, ProviderListResponse

router = APIRouter()


@router.get("", response_model=ProviderListResponse)
async def list_providers():
    registered = provider_registry.list_providers()
    providers = [
        ProviderInfo(
            type=ProviderType.OPENAI,
            name="OpenAI",
            is_enabled="openai" in registered,
            default_model="gpt-4.1-mini",
            supported_models=[
                ModelInfo(id="gpt-4.1-mini", name="GPT-4.1 Mini", provider=ProviderType.OPENAI, context_window=1047576),
                ModelInfo(id="gpt-4o", name="GPT-4o", provider=ProviderType.OPENAI, context_window=128000),
                ModelInfo(id="gpt-4o-mini", name="GPT-4o Mini", provider=ProviderType.OPENAI, context_window=128000),
            ],
        ),
        ProviderInfo(
            type=ProviderType.ANTHROPIC,
            name="Anthropic",
            is_enabled="anthropic" in registered,
            default_model="claude-3-5-sonnet-20240620",
            supported_models=[
                ModelInfo(id="claude-3-5-sonnet-20240620", name="Claude 3.5 Sonnet", provider=ProviderType.ANTHROPIC, context_window=200000),
            ],
        ),
        ProviderInfo(
            type=ProviderType.GEMINI,
            name="Google Gemini",
            is_enabled="gemini" in registered,
            default_model="gemini-1.5-flash",
            supported_models=[
                ModelInfo(id="gemini-1.5-pro", name="Gemini 1.5 Pro", provider=ProviderType.GEMINI, context_window=1000000),
                ModelInfo(id="gemini-1.5-flash", name="Gemini 1.5 Flash", provider=ProviderType.GEMINI, context_window=1000000),
            ],
        ),
    ]
    return ProviderListResponse(providers=providers)
