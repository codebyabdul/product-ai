from typing import List
from fastapi import APIRouter
from app.models.enums import ModelStatus, ProviderType
from app.schemas.provider import ModelInfo

router = APIRouter()


@router.get("", response_model=List[ModelInfo])
async def list_models():
    return [
        ModelInfo(id="gpt-4.1-mini", name="GPT-4.1 Mini", provider=ProviderType.OPENAI, context_window=1047576, status=ModelStatus.ACTIVE),
        ModelInfo(id="gpt-4o-mini", name="GPT-4o Mini", provider=ProviderType.OPENAI, context_window=128000, status=ModelStatus.ACTIVE),
        ModelInfo(id="gpt-4o", name="GPT-4o", provider=ProviderType.OPENAI, context_window=128000, status=ModelStatus.ACTIVE),
        ModelInfo(id="claude-3-5-sonnet", name="Claude 3.5 Sonnet", provider=ProviderType.ANTHROPIC, context_window=200000, status=ModelStatus.ACTIVE),
        ModelInfo(id="gemini-1.5-flash", name="Gemini 1.5 Flash", provider=ProviderType.GEMINI, context_window=1000000, status=ModelStatus.ACTIVE),
        ModelInfo(id="gemini-embedding-2", name="Gemini Embedding 2 (768d)", provider=ProviderType.GEMINI, context_window=8192, is_chat=False, is_embedding=True, status=ModelStatus.ACTIVE),
    ]
