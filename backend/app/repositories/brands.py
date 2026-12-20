import asyncio
from datetime import datetime, timezone
from typing import Dict, List, Optional
from app.integrations.supabase import supabase_client
from app.schemas.brand import BrandCreate, BrandResponse, BrandUpdate
from app.utils.ids import generate_prefixed_id
from app.utils.text import slugify


class BrandRepository:
    def __init__(self):
        self._brands: Dict[str, dict] = {}
        if not supabase_client.is_connected:
            now = datetime.now(timezone.utc)
            self._brands = {
                "brand_aurasound": {
                    "id": "brand_aurasound",
                    "name": "AuraSound",
                    "slug": "aurasound",
                    "category": "Audio & Sound",
                    "description": "High-fidelity wireless headphones and spatial audio gear",
                    "logo_url": None,
                    "website_url": "https://aurasound.example.com",
                    "is_active": True,
                    "created_at": now,
                    "updated_at": now,
                },
                "brand_zenworkspace": {
                    "id": "brand_zenworkspace",
                    "name": "ZenWorkspace",
                    "slug": "zenworkspace",
                    "category": "Office Furniture",
                    "description": "Ergonomic office chairs, desks, and precision peripherals",
                    "logo_url": None,
                    "website_url": "https://zenworkspace.example.com",
                    "is_active": True,
                    "created_at": now,
                    "updated_at": now,
                },
                "brand_viewmaster": {
                    "id": "brand_viewmaster",
                    "name": "ViewMaster",
                    "slug": "viewmaster",
                    "category": "Monitors & Displays",
                    "description": "Professional 4K HDR monitors and studio displays",
                    "logo_url": None,
                    "website_url": "https://viewmaster.example.com",
                    "is_active": True,
                    "created_at": now,
                    "updated_at": now,
                },
                "brand_auraglow": {
                    "id": "brand_auraglow",
                    "name": "AuraGlow",
                    "slug": "auraglow",
                    "category": "Smart Home Devices",
                    "description": "Smart ambient lighting for desks and workspaces",
                    "logo_url": None,
                    "website_url": "https://auraglow.example.com",
                    "is_active": True,
                    "created_at": now,
                    "updated_at": now,
                },
            }

    def _to_response(self, row: dict) -> BrandResponse:
        data = {**row}
        if data.get("is_active") is None:
            data["is_active"] = True
        return BrandResponse(**data)

    async def list_all(
        self,
        is_active: Optional[bool] = None,
        category: Optional[str] = None,
    ) -> List[BrandResponse]:
        if supabase_client.is_connected:
            client = supabase_client.client
            query = client.table("brands").select("*")
            if is_active is not None:
                query = query.eq("is_active", is_active)
            if category:
                query = query.eq("category", category)
            res = await asyncio.to_thread(query.execute)
            return [self._to_response(b) for b in (res.data or [])]

        brands = list(self._brands.values())
        if is_active is not None:
            brands = [b for b in brands if bool(b.get("is_active", True)) == is_active]
        if category:
            cat_lower = category.lower()
            brands = [b for b in brands if (b.get("category") or "").lower() == cat_lower]
        return [self._to_response(b) for b in brands]

    async def get_by_id(self, brand_id: str) -> Optional[BrandResponse]:
        if supabase_client.is_connected:
            client = supabase_client.client
            res = await asyncio.to_thread(
                client.table("brands").select("*").eq("id", brand_id).limit(1).execute
            )
            return self._to_response(res.data[0]) if res and res.data else None
        brand = self._brands.get(brand_id)
        return self._to_response(brand) if brand else None

    async def create(self, data: BrandCreate) -> BrandResponse:
        bid = generate_prefixed_id("brand")
        brand_dict = data.model_dump()
        brand_dict["id"] = bid
        brand_dict["slug"] = data.slug or slugify(data.name)
        brand_dict["created_at"] = datetime.now(timezone.utc)
        brand_dict["updated_at"] = datetime.now(timezone.utc)

        if supabase_client.is_connected:
            client = supabase_client.client
            db_payload = {**brand_dict}
            db_payload["created_at"] = db_payload["created_at"].isoformat()
            db_payload["updated_at"] = db_payload["updated_at"].isoformat()
            db_payload = {k: v for k, v in db_payload.items() if v is not None}
            await asyncio.to_thread(client.table("brands").insert(db_payload).execute)

        self._brands[bid] = brand_dict
        return self._to_response(brand_dict)

    async def update(self, brand_id: str, data: BrandUpdate) -> Optional[BrandResponse]:
        update_data = data.model_dump(exclude_unset=True)
        update_data["updated_at"] = datetime.now(timezone.utc)

        if supabase_client.is_connected:
            client = supabase_client.client
            db_payload = {**update_data}
            db_payload["updated_at"] = db_payload["updated_at"].isoformat()
            await asyncio.to_thread(
                client.table("brands").update(db_payload).eq("id", brand_id).execute
            )
            return await self.get_by_id(brand_id)

        brand = self._brands.get(brand_id)
        if not brand:
            return None
        brand.update(update_data)
        return self._to_response(brand)

    async def delete(self, brand_id: str) -> bool:
        if supabase_client.is_connected:
            client = supabase_client.client
            await asyncio.to_thread(
                client.table("brands").delete().eq("id", brand_id).execute
            )
            return True
        return bool(self._brands.pop(brand_id, None))


brand_repository = BrandRepository()
