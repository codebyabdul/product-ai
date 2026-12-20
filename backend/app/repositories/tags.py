import asyncio
from datetime import datetime, timezone
from typing import Dict, List, Optional
from app.integrations.supabase import supabase_client
from app.schemas.tag import TagCreate, TagResponse, TagUpdate
from app.utils.ids import generate_prefixed_id
from app.utils.text import slugify


class TagRepository:
    def __init__(self):
        self._tags: Dict[str, dict] = {}
        if not supabase_client.is_connected:
            self._tags = {
                "tag_1": {
                    "id": "tag_1",
                    "name": "Wireless",
                    "slug": "wireless",
                    "created_at": datetime.now(timezone.utc),
                    "updated_at": datetime.now(timezone.utc),
                },
                "tag_2": {
                    "id": "tag_2",
                    "name": "Office",
                    "slug": "office",
                    "created_at": datetime.now(timezone.utc),
                    "updated_at": datetime.now(timezone.utc),
                },
                "tag_3": {
                    "id": "tag_3",
                    "name": "Gaming",
                    "slug": "gaming",
                    "created_at": datetime.now(timezone.utc),
                    "updated_at": datetime.now(timezone.utc),
                },
            }

    async def list_all(self) -> List[TagResponse]:
        if supabase_client.is_connected:
            client = supabase_client.client
            res = await asyncio.to_thread(client.table("tags").select("*").execute)
            return [TagResponse(**t) for t in (res.data or [])]
        return [TagResponse(**t) for t in self._tags.values()]

    async def get_by_id(self, tag_id: str) -> Optional[TagResponse]:
        if supabase_client.is_connected:
            client = supabase_client.client
            res = await asyncio.to_thread(
                client.table("tags").select("*").eq("id", tag_id).limit(1).execute
            )
            return TagResponse(**res.data[0]) if res and res.data else None
        t = self._tags.get(tag_id)
        return TagResponse(**t) if t else None

    async def get_by_ids(self, tag_ids: List[str]) -> List[TagResponse]:
        if not tag_ids:
            return []
        if supabase_client.is_connected:
            client = supabase_client.client
            res = await asyncio.to_thread(
                client.table("tags").select("*").in_("id", tag_ids).execute
            )
            return [TagResponse(**t) for t in (res.data or [])]
        return [TagResponse(**t) for t in (self._tags.get(tid) for tid in tag_ids) if t]

    async def create(self, data: TagCreate) -> TagResponse:
        tid = generate_prefixed_id("tag")
        tag_dict = data.model_dump()
        tag_dict["id"] = tid
        tag_dict["slug"] = data.slug or slugify(data.name)
        tag_dict["created_at"] = datetime.now(timezone.utc)
        tag_dict["updated_at"] = datetime.now(timezone.utc)

        if supabase_client.is_connected:
            client = supabase_client.client
            db_payload = {**tag_dict}
            db_payload["created_at"] = db_payload["created_at"].isoformat()
            db_payload["updated_at"] = db_payload["updated_at"].isoformat()
            await asyncio.to_thread(client.table("tags").insert(db_payload).execute)

        self._tags[tid] = tag_dict
        return TagResponse(**tag_dict)

    async def update(self, tag_id: str, data: TagUpdate) -> Optional[TagResponse]:
        update_data = data.model_dump(exclude_unset=True)
        update_data["updated_at"] = datetime.now(timezone.utc)

        if supabase_client.is_connected:
            client = supabase_client.client
            db_payload = {**update_data}
            db_payload["updated_at"] = db_payload["updated_at"].isoformat()
            await asyncio.to_thread(
                client.table("tags").update(db_payload).eq("id", tag_id).execute
            )
            return await self.get_by_id(tag_id)

        t = self._tags.get(tag_id)
        if not t:
            return None
        t.update(update_data)
        return TagResponse(**t)

    async def delete(self, tag_id: str) -> bool:
        if supabase_client.is_connected:
            client = supabase_client.client
            await asyncio.to_thread(
                client.table("tags").delete().eq("id", tag_id).execute
            )
            return True
        return bool(self._tags.pop(tag_id, None))


tag_repository = TagRepository()
