from typing import List, Optional
from app.models.enums import ModelStatus, ProviderType
from app.schemas.common import BaseSchema


class ModelInfo(BaseSchema):
    id: str
    name: str
    provider: ProviderType
    context_window: int
    is_chat: bool = True
    is_embedding: bool = False
    status: ModelStatus = ModelStatus.ACTIVE


class ProviderInfo(BaseSchema):
    type: ProviderType
    name: str
    is_enabled: bool = True
    default_model: str
    supported_models: List[ModelInfo] = []


class ProviderListResponse(BaseSchema):
    providers: List[ProviderInfo]
