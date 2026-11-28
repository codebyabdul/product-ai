from typing import Dict, List, Optional
from datetime import datetime, timezone
from app.schemas.conversation import ConversationCreate, ConversationResponse, ConversationUpdate
from app.utils.ids import generate_prefixed_id


class ConversationRepository:
    def __init__(self):
        self._conversations: Dict[str, dict] = {}

    async def list_conversations(self, user_id: Optional[str] = None) -> List[ConversationResponse]:
        items = list(self._conversations.values())
        if user_id:
            items = [c for c in items if c.get("user_id") == user_id]
        items.sort(key=lambda x: x["updated_at"], reverse=True)
        return [ConversationResponse(**c) for c in items]

    async def get_by_id(self, conversation_id: str) -> Optional[ConversationResponse]:
        c = self._conversations.get(conversation_id)
        return ConversationResponse(**c) if c else None

    async def create(self, data: ConversationCreate) -> ConversationResponse:
        cid = generate_prefixed_id("conv")
        conv_dict = data.model_dump()
        conv_dict["id"] = cid
        conv_dict["messages"] = []
        conv_dict["created_at"] = datetime.now(timezone.utc)
        conv_dict["updated_at"] = datetime.now(timezone.utc)
        self._conversations[cid] = conv_dict
        return ConversationResponse(**conv_dict)

    async def update(self, conversation_id: str, data: ConversationUpdate) -> Optional[ConversationResponse]:
        c = self._conversations.get(conversation_id)
        if not c:
            return None
        update_data = data.model_dump(exclude_unset=True)
        update_data["updated_at"] = datetime.now(timezone.utc)
        c.update(update_data)
        return ConversationResponse(**c)

    async def delete(self, conversation_id: str) -> bool:
        return bool(self._conversations.pop(conversation_id, None))


conversation_repository = ConversationRepository()
