import json
from typing import Any, Dict, Optional
from app.models.enums import EventType
from app.schemas.common import BaseSchema


class StreamEvent(BaseSchema):
    event: EventType
    data: Dict[str, Any]
    id: Optional[str] = None

    def to_sse(self) -> str:
        payload = f"event: {self.event.value}\ndata: {json.dumps(self.data)}\n"
        if self.id:
            payload += f"id: {self.id}\n"
        return payload + "\n"
