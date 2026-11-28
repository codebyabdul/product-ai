from typing import Any, Dict, List, Optional
from pydantic import Field
from app.models.enums import MessageType, RoleEnum
from app.schemas.common import BaseSchema, TimestampSchema


class MessageBase(BaseSchema):
    role: RoleEnum
    content: str
    message_type: MessageType = MessageType.TEXT
    metadata: Dict[str, Any] = Field(default_factory=dict)


class MessageCreate(MessageBase):
    conversation_id: str


class MessageResponse(MessageBase, TimestampSchema):
    id: str
    conversation_id: str


class ConversationBase(BaseSchema):
    title: Optional[str] = None
    user_id: Optional[str] = None
    metadata: Dict[str, Any] = Field(default_factory=dict)


class ConversationCreate(ConversationBase):
    pass


class ConversationUpdate(BaseSchema):
    title: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = None


class ConversationResponse(ConversationBase, TimestampSchema):
    id: str
    messages: List[MessageResponse] = Field(default_factory=list)
