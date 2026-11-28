from typing import Dict, List, Optional
from datetime import datetime, timezone
from app.schemas.conversation import MessageCreate, MessageResponse
from app.repositories.conversations import conversation_repository
from app.utils.ids import generate_prefixed_id


class MessageRepository:
    def __init__(self):
        self._messages: Dict[str, dict] = {}

    async def get_messages_by_conversation(self, conversation_id: str) -> List[MessageResponse]:
        msgs = [m for m in self._messages.values() if m["conversation_id"] == conversation_id]
        msgs.sort(key=lambda x: x["created_at"])
        return [MessageResponse(**m) for m in msgs]

    async def create_message(self, data: MessageCreate) -> MessageResponse:
        mid = generate_prefixed_id("msg")
        msg_dict = data.model_dump()
        msg_dict["id"] = mid
        msg_dict["created_at"] = datetime.now(timezone.utc)
        msg_dict["updated_at"] = datetime.now(timezone.utc)
        self._messages[mid] = msg_dict

        # Sync to conversation cache
        if data.conversation_id in conversation_repository._conversations:
            conv = conversation_repository._conversations[data.conversation_id]
            conv["messages"].append(msg_dict)
            conv["updated_at"] = datetime.now(timezone.utc)

        return MessageResponse(**msg_dict)


message_repository = MessageRepository()
