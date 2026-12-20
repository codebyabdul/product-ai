import asyncio
import json
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
from app.core.exceptions import ConflictException
from app.integrations.supabase import supabase_client
from app.models.enums import ProductStatus
from app.repositories.brands import brand_repository
from app.repositories.categories import category_repository
from app.repositories.tags import tag_repository
from app.schemas.brand import BrandResponse
from app.schemas.category import CategoryResponse
from app.schemas.product import ProductCreate, ProductFilter, ProductResponse, ProductUpdate
from app.schemas.tag import TagResponse
from app.utils.ids import generate_prefixed_id
from app.utils.text import slugify


class ProductRepository:
    """Product repository supporting Supabase with in-memory fallback for local testing."""

    def __init__(self):
        self._products: Dict[str, dict] = {}
            
    def _hydrate_relations(
        self,
        data: dict,
        category_map: Optional[Dict[str, CategoryResponse]] = None,
        brand_map: Optional[Dict[str, BrandResponse]] = None,
    ) -> dict:
        cat_data = data.pop("categories", None)
        if isinstance(cat_data, dict):
            data["category"] = CategoryResponse(**cat_data)
        elif category_map and data.get("category_id") in category_map:
            data["category"] = category_map[data["category_id"]]

        brand_data = data.pop("brands", None)
        if isinstance(brand_data, dict):
            data["brand"] = BrandResponse(**brand_data)
        elif isinstance(data.get("brand"), dict):
            data["brand"] = BrandResponse(**data["brand"])
        else:
            # Drop legacy plain-string brand values so ProductResponse validation succeeds
            if isinstance(data.get("brand"), str):
                data.pop("brand", None)
            if brand_map and data.get("brand_id") in brand_map:
                data["brand"] = brand_map[data["brand_id"]]

        return data

    def _parse_row_to_product(
        self,
        row: dict,
        category_map: Optional[Dict[str, CategoryResponse]] = None,
        brand_map: Optional[Dict[str, BrandResponse]] = None,
    ) -> ProductResponse:
        """Parse raw database row into ProductResponse, normalizing CSV/JSON fields."""
        data = {**row}

        for field in ("tags", "images", "attributes"):
            val = data.get(field)
            if isinstance(val, str):
                try:
                    data[field] = json.loads(val)
                except Exception:
                    pass

        raw_tags = data.get("tags") or []
        normalized_tags: List[TagResponse] = []
        for t in raw_tags:
            if isinstance(t, dict):
                normalized_tags.append(TagResponse(**t))
            elif isinstance(t, str):
                normalized_tags.append(
                    TagResponse(id=generate_prefixed_id("tag"), name=t, slug=slugify(t))
                )
        data["tags"] = normalized_tags

        if not isinstance(data.get("images"), list):
            data["images"] = []
        if not isinstance(data.get("attributes"), dict):
            data["attributes"] = {}

        if data.get("is_featured") is None:
            data["is_featured"] = False

        if isinstance(data.get("status"), str):
            data["status"] = data["status"].lower()

        self._hydrate_relations(data, category_map, brand_map)
        return ProductResponse(**data)

    async def _get_category_map(self) -> Dict[str, CategoryResponse]:
        try:
            categories = await category_repository.list_all()
            return {c.id: c for c in categories}
        except Exception:
            return {}

    async def _get_brand_map(self) -> Dict[str, BrandResponse]:
        try:
            brands = await brand_repository.list_all()
            return {b.id: b for b in brands}
        except Exception:
            return {}

    async def list_products(self, filter_params: ProductFilter) -> tuple[List[ProductResponse], int]:
        if supabase_client.is_connected:
            return await self._list_from_supabase(filter_params)
        return await self._list_from_memory(filter_params)

    async def _list_from_supabase(self, filter_params: ProductFilter) -> tuple[List[ProductResponse], int]:
        client = supabase_client.client
        query = client.table("products").select("*", count="exact")

        if filter_params.query:
            query = query.ilike("title", f"%{filter_params.query}%")
        if filter_params.category_id:
            query = query.eq("category_id", filter_params.category_id)
        if filter_params.brand_id:
            query = query.eq("brand_id", filter_params.brand_id)
        if filter_params.min_price is not None:
            query = query.gte("price", filter_params.min_price)
        if filter_params.max_price is not None:
            query = query.lte("price", filter_params.max_price)
        if filter_params.is_featured is not None:
            query = query.eq("is_featured", filter_params.is_featured)
        if filter_params.status:
            query = query.eq("status", filter_params.status.value)

        start = (filter_params.page - 1) * filter_params.page_size
        end = start + filter_params.page_size - 1
        query = query.range(start, end)

        response = await asyncio.to_thread(query.execute)
        total = response.count if response.count is not None else len(response.data)

        category_map, brand_map = await asyncio.gather(
            self._get_category_map(), self._get_brand_map()
        )
        items = [self._parse_row_to_product(row, category_map, brand_map) for row in response.data]
        return items, total

    async def _list_from_memory(self, filter_params: ProductFilter) -> tuple[List[ProductResponse], int]:
        items = list(self._products.values())
        if filter_params.query:
            q = filter_params.query.lower()
            items = [
                p for p in items
                if q in p["title"].lower()
                or q in p["description"].lower()
                or q in (p.get("short_description") or "").lower()
            ]
        if filter_params.category_id:
            items = [p for p in items if p.get("category_id") == filter_params.category_id]
        if filter_params.brand_id:
            items = [p for p in items if p.get("brand_id") == filter_params.brand_id]
        if filter_params.min_price is not None:
            items = [p for p in items if p["price"] >= filter_params.min_price]
        if filter_params.max_price is not None:
            items = [p for p in items if p["price"] <= filter_params.max_price]
        if filter_params.is_featured is not None:
            items = [p for p in items if bool(p.get("is_featured", False)) == filter_params.is_featured]
        if filter_params.status:
            items = [p for p in items if p["status"] == filter_params.status]

        total = len(items)
        start = (filter_params.page - 1) * filter_params.page_size
        end = start + filter_params.page_size
        sliced = items[start:end]

        category_map, brand_map = await asyncio.gather(
            self._get_category_map(), self._get_brand_map()
        )
        results = [
            ProductResponse(**self._hydrate_relations({**item}, category_map, brand_map))
            for item in sliced
        ]
        return results, total

    async def get_by_id(self, product_id: str) -> Optional[ProductResponse]:
        category_map, brand_map = await asyncio.gather(
            self._get_category_map(), self._get_brand_map()
        )
        if supabase_client.is_connected:
            client = supabase_client.client
            response = await asyncio.to_thread(
                client.table("products").select("*").eq("id", product_id).limit(1).execute
            )
            if not response or not response.data:
                # Fallback to slug lookup if caller passed a product slug
                response = await asyncio.to_thread(
                    client.table("products").select("*").eq("slug", product_id).limit(1).execute
                )
            if response and response.data:
                return self._parse_row_to_product(response.data[0], category_map, brand_map)
            return None

        item = self._products.get(product_id) or next(
            (p for p in self._products.values() if p.get("slug") == product_id),
            None,
        )
        if not item:
            return None
        return ProductResponse(**self._hydrate_relations({**item}, category_map, brand_map))

    async def _check_duplicate(
        self,
        slug: str,
        sku: Optional[str] = None,
        title: Optional[str] = None,
    ) -> Optional[str]:
        """Return conflict reason if a product with matching slug, sku, or title already exists."""
        norm_slug = slug.strip().lower()
        norm_sku = sku.strip().lower() if sku and sku.strip() else None
        norm_title = title.strip().lower() if title and title.strip() else None

        if supabase_client.is_connected:
            client = supabase_client.client
            slug_res = await asyncio.to_thread(
                client.table("products").select("id").eq("slug", slug).limit(1).execute
            )
            if slug_res and slug_res.data:
                return f"Product with slug '{slug}' already exists."

            if norm_sku:
                sku_res = await asyncio.to_thread(
                    client.table("products").select("id").eq("sku", sku.strip()).limit(1).execute
                )
                if sku_res and sku_res.data:
                    return f"Product with SKU '{sku.strip()}' already exists."

            if norm_title:
                title_res = await asyncio.to_thread(
                    client.table("products").select("id").ilike("title", title.strip()).limit(1).execute
                )
                if title_res and title_res.data:
                    return f"Product with title '{title.strip()}' already exists."
            return None

        for existing in self._products.values():
            if (existing.get("slug") or "").strip().lower() == norm_slug:
                return f"Product with slug '{slug}' already exists."
            if norm_sku and (existing.get("sku") or "").strip().lower() == norm_sku:
                return f"Product with SKU '{sku.strip()}' already exists."
            if norm_title and (existing.get("title") or "").strip().lower() == norm_title:
                return f"Product with title '{title.strip()}' already exists."
        return None

    async def ensure_no_duplicate(self, data: ProductCreate) -> None:
        """Raise ConflictException if a product with matching slug, sku, or title already exists."""
        slug = data.slug or slugify(data.title)
        duplicate_reason = await self._check_duplicate(slug=slug, sku=data.sku, title=data.title)
        if duplicate_reason:
            raise ConflictException(duplicate_reason)

    async def create(self, data: ProductCreate) -> ProductResponse:
        slug = data.slug or slugify(data.title)
        await self.ensure_no_duplicate(data)

        prod_id = data.id or generate_prefixed_id("prod")
        product_dict = data.model_dump()
        product_dict["id"] = prod_id
        product_dict["slug"] = slug
        tag_ids = product_dict.pop("tag_ids", [])
        tags_raw = product_dict.pop("tags", [])
        if tag_ids and not tags_raw:
            tags_objs = await tag_repository.get_by_ids(tag_ids) or []
        else:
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
            db_payload["tags"] = [t.model_dump() for t in tags_objs]
            db_payload = {k: v for k, v in db_payload.items() if v is not None}
            try:
                await asyncio.to_thread(client.table("products").insert(db_payload).execute)
            except Exception as exc:
                # Retry without indexing columns if migration 002 has not been applied yet
                if "PGRST204" in str(exc):
                    for col in ("indexing_status", "embedding_id"):
                        db_payload.pop(col, None)
                    await asyncio.to_thread(client.table("products").insert(db_payload).execute)
                else:
                    raise

        product_dict["tags"] = tags_objs
        self._products[prod_id] = product_dict

        category_map, brand_map = await asyncio.gather(
            self._get_category_map(), self._get_brand_map()
        )
        return ProductResponse(**self._hydrate_relations({**product_dict}, category_map, brand_map))

    async def update(self, product_id: str, data: ProductUpdate) -> Optional[ProductResponse]:
        update_data = data.model_dump(exclude_unset=True)
        update_data["updated_at"] = datetime.now(timezone.utc)

        if supabase_client.is_connected:
            client = supabase_client.client
            db_payload = {**update_data}
            if "tags" in db_payload and db_payload["tags"] is not None:
                db_payload["tags"] = [
                    TagResponse(id=generate_prefixed_id("tag"), name=t, slug=slugify(t)).model_dump()
                    for t in db_payload["tags"]
                ]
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

        category_map, brand_map = await asyncio.gather(
            self._get_category_map(), self._get_brand_map()
        )
        return ProductResponse(**self._hydrate_relations({**current}, category_map, brand_map))

    async def delete(self, product_id: str) -> bool:
        if supabase_client.is_connected:
            client = supabase_client.client
            await asyncio.to_thread(
                client.table("products").delete().eq("id", product_id).execute
            )
            return True
        return bool(self._products.pop(product_id, None))


product_repository = ProductRepository()
