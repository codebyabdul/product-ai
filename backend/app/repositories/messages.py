import asyncio
from datetime import datetime, timezone
from typing import Dict, List, Optional
from app.integrations.supabase import supabase_client
from app.repositories.conversations import conversation_repository
from app.schemas.conversation import MessageCreate, MessageResponse
from app.utils.ids import generate_prefixed_id


class MessageRepository:
    def __init__(self):
        self._messages: Dict[str, dict] = {}

    async def get_messages_by_conversation(self, conversation_id: str) -> List[MessageResponse]:
        if supabase_client.is_connected:
            try:
                client = supabase_client.client
                res = await asyncio.to_thread(
                    client.table("messages")
                    .select("*")
                    .eq("conversation_id", conversation_id)
                    .order("created_at", desc=False)
                    .execute
                )
                if res and res.data:
                    return [MessageResponse(**m) for m in res.data]
            except Exception:
                pass

        msgs = [m for m in self._messages.values() if m["conversation_id"] == conversation_id]
        msgs.sort(key=lambda x: x["created_at"])
        return [MessageResponse(**m) for m in msgs]

    async def create_message(self, data: MessageCreate) -> MessageResponse:
        mid = generate_prefixed_id("msg")
        msg_dict = data.model_dump()
        msg_dict["id"] = mid
        msg_dict["created_at"] = datetime.now(timezone.utc)
        msg_dict["updated_at"] = datetime.now(timezone.utc)

        if supabase_client.is_connected:
            try:
                client = supabase_client.client
                db_payload = {**msg_dict}
                db_payload["created_at"] = db_payload["created_at"].isoformat()
                db_payload["updated_at"] = db_payload["updated_at"].isoformat()
                await asyncio.to_thread(client.table("messages").insert(db_payload).execute)
            except Exception:
                pass

        self._messages[mid] = msg_dict

        # Sync to conversation cache
        if data.conversation_id in conversation_repository._conversations:
            conv = conversation_repository._conversations[data.conversation_id]
            conv["messages"].append(msg_dict)
            conv["updated_at"] = datetime.now(timezone.utc)

        return MessageResponse(**msg_dict)


message_repository = MessageRepository()
