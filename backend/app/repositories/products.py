import asyncio
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
from app.core.logging import logger
from app.integrations.supabase import supabase_client
from app.models.enums import ProductStatus
from app.schemas.category import CategoryResponse
from app.schemas.product import ProductCreate, ProductFilter, ProductResponse, ProductUpdate
from app.schemas.tag import TagResponse
from app.utils.ids import generate_prefixed_id
from app.utils.text import slugify


class ProductRepository:
    """Product repository supporting Supabase with in-memory fallback for local testing."""

    def __init__(self):
        self._products: Dict[str, dict] = {}
        # Only seed sample products when Supabase is not configured
        if not supabase_client.is_connected:
            self._seed_sample_products()

    def _seed_sample_products(self):
        sample_data = [
            {
                "id": "prod_1",
                "title": "Quantum ANC Wireless Headphones",
                "slug": "quantum-anc-wireless-headphones",
                "description": "High-fidelity active noise-cancelling wireless headphones with 40-hour battery life and spatial audio.",
                "price": 249.99,
                "currency": "USD",
                "brand": "AuraSound",
                "category_id": "cat_audio",
                "inventory": 50,
                "status": ProductStatus.ACTIVE,
                "tags": [TagResponse(id="tag_1", name="Wireless", slug="wireless")],
                "attributes": {"color": "Matte Black", "bluetooth": "5.3", "weight_g": 250},
                "images": ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e"],
                "created_at": datetime.now(timezone.utc),
                "updated_at": datetime.now(timezone.utc),
            },
            {
                "id": "prod_2",
                "title": "ErgoFlex Ergonomic Office Chair",
                "slug": "ergoflex-ergonomic-office-chair",
                "description": "Breathable mesh ergonomic chair with dynamic lumbar support and 4D adjustable armrests.",
                "price": 389.00,
                "currency": "USD",
                "brand": "ZenWorkspace",
                "category_id": "cat_furniture",
                "inventory": 20,
                "status": ProductStatus.ACTIVE,
                "tags": [TagResponse(id="tag_2", name="Office", slug="office")],
                "attributes": {"material": "Mesh & Aluminum", "weight_capacity_kg": 150},
                "images": ["https://images.unsplash.com/photo-1580481077195-c657688fae4b"],
                "created_at": datetime.now(timezone.utc),
                "updated_at": datetime.now(timezone.utc),
            },
            {
                "id": "prod_3",
                "title": "UltraVision 4K 144Hz Monitor",
                "slug": "ultravision-4k-144hz-monitor",
                "description": "27-inch IPS 4K HDR gaming and creative monitor with 99% DCI-P3 coverage and USB-C 90W charging.",
                "price": 549.50,
                "currency": "USD",
                "brand": "ViewMaster",
                "category_id": "cat_displays",
                "inventory": 15,
                "status": ProductStatus.ACTIVE,
                "tags": [TagResponse(id="tag_3", name="Gaming", slug="gaming")],
                "attributes": {"resolution": "3840x2160", "refresh_rate": 144, "panel": "IPS"},
                "images": ["https://images.unsplash.com/photo-1527443224154-c4a3942d3acf"],
                "created_at": datetime.now(timezone.utc),
                "updated_at": datetime.now(timezone.utc),
            },
        ]
        for p in sample_data:
            self._products[p["id"]] = p

    async def list_products(self, filter_params: ProductFilter) -> tuple[List[ProductResponse], int]:
        if supabase_client.is_connected:
            return await self._list_from_supabase(filter_params)
        return await self._list_from_memory(filter_params)

    async def _list_from_supabase(self, filter_params: ProductFilter) -> tuple[List[ProductResponse], int]:
        client = supabase_client.client
        query = client.table("products").select("*, categories(*)", count="exact")

        if filter_params.query:
            query = query.ilike("title", f"%{filter_params.query}%")
        if filter_params.category_id:
            query = query.eq("category_id", filter_params.category_id)
        if filter_params.min_price is not None:
            query = query.gte("price", filter_params.min_price)
        if filter_params.max_price is not None:
            query = query.lte("price", filter_params.max_price)
        if filter_params.status:
            query = query.eq("status", filter_params.status.value)

        start = (filter_params.page - 1) * filter_params.page_size
        end = start + filter_params.page_size - 1
        query = query.range(start, end)

        try:
            response = await asyncio.to_thread(query.execute)
            print("response *************** ", response)
        except Exception as e:
            # Fallback to simple select without join if relationship isn't configured in Supabase yet
            logger.warning(f"Supabase join query failed ({e}), falling back to direct select")
            fallback_query = client.table("products").select("*", count="exact")
            if filter_params.query:
                fallback_query = fallback_query.ilike("title", f"%{filter_params.query}%")
            if filter_params.category_id:
                fallback_query = fallback_query.eq("category_id", filter_params.category_id)
            if filter_params.min_price is not None:
                fallback_query = fallback_query.gte("price", filter_params.min_price)
            if filter_params.max_price is not None:
                fallback_query = fallback_query.lte("price", filter_params.max_price)
            if filter_params.status:
                fallback_query = fallback_query.eq("status", filter_params.status.value)
            fallback_query = fallback_query.range(start, end)
            response = await asyncio.to_thread(fallback_query.execute)

        total = response.count if response.count is not None else len(response.data)

        items = []
        for row in response.data:
            cat_data = row.pop("categories", None)
            if cat_data:
                row["category"] = CategoryResponse(**cat_data)
            items.append(ProductResponse(**row))

        return items, total

    async def _list_from_memory(self, filter_params: ProductFilter) -> tuple[List[ProductResponse], int]:
        items = list(self._products.values())
        if filter_params.query:
            q = filter_params.query.lower()
            items = [
                p for p in items
                if q in p["title"].lower() or q in p["description"].lower()
            ]
        if filter_params.category_id:
            items = [p for p in items if p.get("category_id") == filter_params.category_id]
        if filter_params.min_price is not None:
            items = [p for p in items if p["price"] >= filter_params.min_price]
        if filter_params.max_price is not None:
            items = [p for p in items if p["price"] <= filter_params.max_price]
        if filter_params.status:
            items = [p for p in items if p["status"] == filter_params.status]

        total = len(items)
        start = (filter_params.page - 1) * filter_params.page_size
        end = start + filter_params.page_size
        sliced = items[start:end]
        return [ProductResponse(**item) for item in sliced], total

    async def get_by_id(self, product_id: str) -> Optional[ProductResponse]:
        if supabase_client.is_connected:
            client = supabase_client.client
            try:
                response = await asyncio.to_thread(
                    client.table("products").select("*, categories(*)").eq("id", product_id).single().execute
                )
            except Exception:
                response = await asyncio.to_thread(
                    client.table("products").select("*").eq("id", product_id).single().execute
                )
            if response and response.data:
                row = response.data
                cat_data = row.pop("categories", None)
                if cat_data:
                    row["category"] = CategoryResponse(**cat_data)
                return ProductResponse(**row)
            return None

        item = self._products.get(product_id)
        return ProductResponse(**item) if item else None

    async def create(self, data: ProductCreate) -> ProductResponse:
        prod_id = generate_prefixed_id("prod")
        product_dict = data.model_dump()
        product_dict["id"] = prod_id
        product_dict["slug"] = data.slug or slugify(data.title)
        tags_raw = product_dict.pop("tags", [])
        tags_objs = [
            TagResponse(id=generate_prefixed_id("tag"), name=t, slug=slugify(t))
            for t in tags_raw
        ]
        product_dict["created_at"] = datetime.now(timezone.utc)
        product_dict["updated_at"] = datetime.now(timezone.utc)

        if supabase_client.is_connected:
            client = supabase_client.client
            db_payload = {**product_dict}
            db_payload["created_at"] = db_payload["created_at"].isoformat()
            db_payload["updated_at"] = db_payload["updated_at"].isoformat()
            await asyncio.to_thread(client.table("products").insert(db_payload).execute)

        product_dict["tags"] = tags_objs
        self._products[prod_id] = product_dict
        return ProductResponse(**product_dict)

    async def update(self, product_id: str, data: ProductUpdate) -> Optional[ProductResponse]:
        update_data = data.model_dump(exclude_unset=True)
        update_data["updated_at"] = datetime.now(timezone.utc)

        if supabase_client.is_connected:
            client = supabase_client.client
            db_payload = {**update_data}
            db_payload.pop("tags", None)
            db_payload["updated_at"] = db_payload["updated_at"].isoformat()
            await asyncio.to_thread(
                client.table("products").update(db_payload).eq("id", product_id).execute
            )
            return await self.get_by_id(product_id)

        if product_id not in self._products:
            return None
        current = self._products[product_id]
        if "tags" in update_data and update_data["tags"] is not None:
            update_data["tags"] = [
                TagResponse(id=generate_prefixed_id("tag"), name=t, slug=slugify(t))
                for t in update_data["tags"]
            ]
        current.update(update_data)
        self._products[product_id] = current
        return ProductResponse(**current)

    async def delete(self, product_id: str) -> bool:
        if supabase_client.is_connected:
            client = supabase_client.client
            await asyncio.to_thread(
                client.table("products").delete().eq("id", product_id).execute
            )
            return True
        return bool(self._products.pop(product_id, None))


product_repository = ProductRepository()
