from typing import Any, Dict, List, Optional
from pydantic import Field
from app.models.enums import MessageType
from app.schemas.common import BaseSchema


class GenUIComponent(BaseSchema):
    id: str
    type: MessageType
    props: Dict[str, Any] = Field(default_factory=dict)
    children: Optional[List["GenUIComponent"]] = None


class GenUIAction(BaseSchema):
    action_type: str
    payload: Dict[str, Any] = Field(default_factory=dict)
    label: str


class GenUIResponse(BaseSchema):
    component: GenUIComponent
    actions: List[GenUIAction] = Field(default_factory=list)
    fallback_text: str
