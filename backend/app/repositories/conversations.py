import asyncio
from datetime import datetime, timezone
from typing import Dict, List, Optional
from app.integrations.supabase import supabase_client
from app.schemas.conversation import ConversationCreate, ConversationResponse, ConversationUpdate
from app.utils.ids import generate_prefixed_id


class ConversationRepository:
    def __init__(self):
        self._conversations: Dict[str, dict] = {}

    @staticmethod
    def _sort_messages(conv_data: dict) -> dict:
        data = {**conv_data}
        msgs = data.get("messages")
        if isinstance(msgs, list):
            data["messages"] = sorted(msgs, key=lambda m: m.get("created_at") or "")
        return data

    async def list_conversations(self, user_id: Optional[str] = None) -> List[ConversationResponse]:
        if supabase_client.is_connected:
            try:
                client = supabase_client.client
                query = client.table("conversations").select("*, messages(*)").order("updated_at", desc=True)
                if user_id:
                    query = query.eq("user_id", user_id)
                res = await asyncio.to_thread(query.execute)
                return [ConversationResponse(**self._sort_messages(c)) for c in (res.data or [])]
            except Exception:
                try:
                    client = supabase_client.client
                    query = client.table("conversations").select("*").order("updated_at", desc=True)
                    if user_id:
                        query = query.eq("user_id", user_id)
                    res = await asyncio.to_thread(query.execute)
                    return [ConversationResponse(**c) for c in (res.data or [])]
                except Exception:
                    pass

        items = list(self._conversations.values())
        if user_id:
            items = [c for c in items if c.get("user_id") == user_id]
        items.sort(key=lambda x: x["updated_at"], reverse=True)
        return [ConversationResponse(**c) for c in items]

    async def get_by_id(self, conversation_id: str) -> Optional[ConversationResponse]:
        if supabase_client.is_connected:
            try:
                client = supabase_client.client
                res = await asyncio.to_thread(
                    client.table("conversations").select("*, messages(*)").eq("id", conversation_id).limit(1).execute
                )
                if res and res.data:
                    return ConversationResponse(**self._sort_messages(res.data[0]))
            except Exception:
                try:
                    client = supabase_client.client
                    res = await asyncio.to_thread(
                        client.table("conversations").select("*").eq("id", conversation_id).limit(1).execute
                    )
                    if res and res.data:
                        return ConversationResponse(**res.data[0])
                except Exception:
                    pass

        c = self._conversations.get(conversation_id)
        return ConversationResponse(**c) if c else None

    async def create(self, data: ConversationCreate) -> ConversationResponse:
        cid = generate_prefixed_id("conv")
        conv_dict = data.model_dump()
        conv_dict["id"] = cid
        conv_dict["messages"] = []
        conv_dict["created_at"] = datetime.now(timezone.utc)
        conv_dict["updated_at"] = datetime.now(timezone.utc)

        if supabase_client.is_connected:
            try:
                client = supabase_client.client
                db_payload = {**conv_dict}
                db_payload.pop("messages", None)
                db_payload["created_at"] = db_payload["created_at"].isoformat()
                db_payload["updated_at"] = db_payload["updated_at"].isoformat()
                await asyncio.to_thread(client.table("conversations").insert(db_payload).execute)
            except Exception:
                pass

        self._conversations[cid] = conv_dict
        return ConversationResponse(**conv_dict)

    async def update(self, conversation_id: str, data: ConversationUpdate) -> Optional[ConversationResponse]:
        update_data = data.model_dump(exclude_unset=True)
        update_data["updated_at"] = datetime.now(timezone.utc)

        if supabase_client.is_connected:
            try:
                client = supabase_client.client
                db_payload = {**update_data}
                db_payload["updated_at"] = db_payload["updated_at"].isoformat()
                await asyncio.to_thread(
                    client.table("conversations").update(db_payload).eq("id", conversation_id).execute
                )
                return await self.get_by_id(conversation_id)
            except Exception:
                pass

        c = self._conversations.get(conversation_id)
        if not c:
            return None
        c.update(update_data)
        return ConversationResponse(**c)

    async def delete(self, conversation_id: str) -> bool:
        deleted_in_db = False
        if supabase_client.is_connected:
            try:
                client = supabase_client.client
                existing = await asyncio.to_thread(
                    client.table("conversations").select("id").eq("id", conversation_id).limit(1).execute
                )
                if existing and existing.data:
                    await asyncio.to_thread(
                        client.table("messages").delete().eq("conversation_id", conversation_id).execute
                    )
                    await asyncio.to_thread(
                        client.table("conversations").delete().eq("id", conversation_id).execute
                    )
                    deleted_in_db = True
            except Exception:
                pass
        deleted_in_mem = bool(self._conversations.pop(conversation_id, None))
        return deleted_in_db or deleted_in_mem


conversation_repository = ConversationRepository()
