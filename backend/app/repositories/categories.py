import asyncio
from datetime import datetime, timezone
from typing import Dict, List, Optional
from app.integrations.supabase import supabase_client
from app.schemas.category import CategoryCreate, CategoryResponse, CategoryUpdate
from app.utils.ids import generate_prefixed_id
from app.utils.text import slugify


class CategoryRepository:
    def __init__(self):
        self._categories: Dict[str, dict] = {}
        if not supabase_client.is_connected:
            self._categories = {
                "cat_audio": {
                    "id": "cat_audio",
                    "name": "Audio & Sound",
                    "slug": "audio-sound",
                    "description": "Headphones, speakers, and premium audio gear",
                    "parent_id": None,
                    "created_at": datetime.now(timezone.utc),
                    "updated_at": datetime.now(timezone.utc),
                },
                "cat_furniture": {
                    "id": "cat_furniture",
                    "name": "Office Furniture",
                    "slug": "office-furniture",
                    "description": "Ergonomic chairs, standing desks, and accessories",
                    "parent_id": None,
                    "created_at": datetime.now(timezone.utc),
                    "updated_at": datetime.now(timezone.utc),
                },
                "cat_displays": {
                    "id": "cat_displays",
                    "name": "Monitors & Displays",
                    "slug": "monitors-displays",
                    "description": "High-resolution displays, gaming and professional monitors",
                    "parent_id": None,
                    "created_at": datetime.now(timezone.utc),
                    "updated_at": datetime.now(timezone.utc),
                },
            }

    async def list_all(self) -> List[CategoryResponse]:
        if supabase_client.is_connected:
            client = supabase_client.client
            res = await asyncio.to_thread(client.table("categories").select("*").execute)
            return [CategoryResponse(**c) for c in (res.data or [])]
        return [CategoryResponse(**c) for c in self._categories.values()]

    async def get_by_id(self, category_id: str) -> Optional[CategoryResponse]:
        if supabase_client.is_connected:
            client = supabase_client.client
            res = await asyncio.to_thread(
                client.table("categories").select("*").eq("id", category_id).limit(1).execute
            )
            return CategoryResponse(**res.data[0]) if res and res.data else None
        cat = self._categories.get(category_id)
        return CategoryResponse(**cat) if cat else None

    async def create(self, data: CategoryCreate) -> CategoryResponse:
        cid = generate_prefixed_id("cat")
        cat_dict = data.model_dump()
        cat_dict["id"] = cid
        cat_dict["slug"] = data.slug or slugify(data.name)
        cat_dict["created_at"] = datetime.now(timezone.utc)
        cat_dict["updated_at"] = datetime.now(timezone.utc)

        if supabase_client.is_connected:
            client = supabase_client.client
            db_payload = {**cat_dict}
            db_payload["created_at"] = db_payload["created_at"].isoformat()
            db_payload["updated_at"] = db_payload["updated_at"].isoformat()
            await asyncio.to_thread(client.table("categories").insert(db_payload).execute)

        self._categories[cid] = cat_dict
        return CategoryResponse(**cat_dict)

    async def update(self, category_id: str, data: CategoryUpdate) -> Optional[CategoryResponse]:
        update_data = data.model_dump(exclude_unset=True)
        update_data["updated_at"] = datetime.now(timezone.utc)

        if supabase_client.is_connected:
            client = supabase_client.client
            db_payload = {**update_data}
            db_payload["updated_at"] = db_payload["updated_at"].isoformat()
            await asyncio.to_thread(
                client.table("categories").update(db_payload).eq("id", category_id).execute
            )
            return await self.get_by_id(category_id)

        cat = self._categories.get(category_id)
        if not cat:
            return None
        cat.update(update_data)
        return CategoryResponse(**cat)

    async def delete(self, category_id: str) -> bool:
        if supabase_client.is_connected:
            client = supabase_client.client
            await asyncio.to_thread(
                client.table("categories").delete().eq("id", category_id).execute
            )
            return True
        return bool(self._categories.pop(category_id, None))


category_repository = CategoryRepository()
