from typing import List, Optional
from fastapi import APIRouter, Depends, Query, status
from app.api.deps import get_conversation_service, get_current_user_optional
from app.schemas.conversation import (
    ConversationCreate,
    ConversationResponse,
    ConversationUpdate,
    MessageCreate,
    MessageResponse,
)
from app.services.conversations import ConversationService

router = APIRouter()


@router.get("", response_model=List[ConversationResponse])
async def list_conversations(
    user_id: Optional[str] = Depends(get_current_user_optional),
    service: ConversationService = Depends(get_conversation_service),
):
    return await service.list_conversations(user_id=user_id)


@router.post("", response_model=ConversationResponse, status_code=status.HTTP_201_CREATED)
async def create_conversation(
    data: ConversationCreate,
    user_id: Optional[str] = Depends(get_current_user_optional),
    service: ConversationService = Depends(get_conversation_service),
):
    if user_id:
        data.user_id = user_id
    return await service.create_conversation(data)


@router.get("/{conversation_id}", response_model=ConversationResponse)
async def get_conversation(
    conversation_id: str,
    service: ConversationService = Depends(get_conversation_service),
):
    return await service.get_conversation(conversation_id)


@router.patch("/{conversation_id}", response_model=ConversationResponse)
async def update_conversation(
    conversation_id: str,
    data: ConversationUpdate,
    service: ConversationService = Depends(get_conversation_service),
):
    return await service.update_conversation(conversation_id, data)


@router.delete("/{conversation_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_conversation(
    conversation_id: str,
    service: ConversationService = Depends(get_conversation_service),
):
    await service.delete_conversation(conversation_id)


@router.post("/{conversation_id}/messages", response_model=MessageResponse, status_code=status.HTTP_201_CREATED)
async def add_message(
    conversation_id: str,
    data: MessageCreate,
    service: ConversationService = Depends(get_conversation_service),
):
    data.conversation_id = conversation_id
    return await service.add_message(data)
