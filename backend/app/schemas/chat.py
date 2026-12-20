from typing import Any, Dict, List, Optional
from pydantic import Field
from app.models.enums import RoleEnum
from app.schemas.common import BaseSchema
from app.schemas.conversation import MessageResponse


class ChatMessageInput(BaseSchema):
    role: RoleEnum = RoleEnum.USER
    content: str = Field(..., min_length=1)


class ChatRequest(BaseSchema):
    conversation_id: Optional[str] = None
    message: str = Field(..., min_length=1)
    provider: Optional[str] = None
    model: Optional[str] = None
    system_prompt: Optional[str] = None
    enable_genui: bool = True
    context_filters: Optional[Dict[str, Any]] = None


class ChatResponse(BaseSchema):
    conversation_id: str
    user_message: MessageResponse
    assistant_message: MessageResponse
    genui_payload: Optional[Dict[str, Any]] = None
    suggested_actions: List[str] = Field(default_factory=list)

class IntentOutput(BaseSchema):
    intent: str
    description: str = ""
