from typing import Any, Dict, List, Optional
from datetime import datetime, timezone
from app.models.enums import ProductStatus
from app.schemas.product import ProductCreate, ProductFilter, ProductResponse, ProductUpdate
from app.schemas.tag import TagResponse
from app.utils.ids import generate_prefixed_id
from app.utils.text import slugify


class ProductRepository:
    """Product repository supporting in-memory storage with Supabase bridge readiness."""

    def __init__(self):
        self._products: Dict[str, dict] = {}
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
        item = self._products.get(product_id)
        return ProductResponse(**item) if item else None

    async def create(self, data: ProductCreate) -> ProductResponse:
        prod_id = generate_prefixed_id("prod")
        product_dict = data.model_dump()
        product_dict["id"] = prod_id
        product_dict["slug"] = data.slug or slugify(data.title)
        product_dict["tags"] = [
            TagResponse(id=generate_prefixed_id("tag"), name=t, slug=slugify(t))
            for t in data.tags
        ]
        product_dict["created_at"] = datetime.now(timezone.utc)
        product_dict["updated_at"] = datetime.now(timezone.utc)
        self._products[prod_id] = product_dict
        return ProductResponse(**product_dict)

    async def update(self, product_id: str, data: ProductUpdate) -> Optional[ProductResponse]:
        if product_id not in self._products:
            return None
        current = self._products[product_id]
        update_data = data.model_dump(exclude_unset=True)
        if "tags" in update_data and update_data["tags"] is not None:
            update_data["tags"] = [
                TagResponse(id=generate_prefixed_id("tag"), name=t, slug=slugify(t))
                for t in update_data["tags"]
            ]
        update_data["updated_at"] = datetime.now(timezone.utc)
        current.update(update_data)
        self._products[product_id] = current
        return ProductResponse(**current)

    async def delete(self, product_id: str) -> bool:
        return bool(self._products.pop(product_id, None))


product_repository = ProductRepository()
