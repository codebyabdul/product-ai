from typing import List, Optional
from app.core.exceptions import NotFoundException
from app.repositories.conversations import conversation_repository
from app.repositories.messages import message_repository
from app.schemas.conversation import (
    ConversationCreate,
    ConversationResponse,
    ConversationUpdate,
    MessageCreate,
    MessageResponse,
)


class ConversationService:
    def __init__(self):
        self.conv_repo = conversation_repository
        self.msg_repo = message_repository

    async def list_conversations(self, user_id: Optional[str] = None) -> List[ConversationResponse]:
        return await self.conv_repo.list_conversations(user_id)

    async def get_conversation(self, conversation_id: str) -> ConversationResponse:
        conv = await self.conv_repo.get_by_id(conversation_id)
        if not conv:
            raise NotFoundException("Conversation", conversation_id)
        messages = await self.msg_repo.get_messages_by_conversation(conversation_id)
        conv.messages = messages
        return conv

    async def create_conversation(self, data: ConversationCreate) -> ConversationResponse:
        return await self.conv_repo.create(data)

    async def update_conversation(self, conversation_id: str, data: ConversationUpdate) -> ConversationResponse:
        conv = await self.conv_repo.update(conversation_id, data)
        if not conv:
            raise NotFoundException("Conversation", conversation_id)
        return conv

    async def delete_conversation(self, conversation_id: str) -> bool:
        deleted = await self.conv_repo.delete(conversation_id)
        if not deleted:
            raise NotFoundException("Conversation", conversation_id)
        return True

    async def add_message(self, data: MessageCreate) -> MessageResponse:
        return await self.msg_repo.create_message(data)


conversation_service = ConversationService()
