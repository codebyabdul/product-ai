import asyncio
from typing import Any, Dict, List, Optional, Union
from app.core.exceptions import NotFoundException
from app.repositories.embeddings import embedding_repository
from app.repositories.products import product_repository
from app.schemas.common import PaginatedResponse
from app.schemas.embedding import EmbeddingRequest
from app.schemas.product import ProductBase, ProductCreate, ProductFilter, ProductResponse, ProductUpdate
from app.services.brands import brand_service
from app.services.categories import category_service
from app.services.embeddings import embedding_service
from app.services.tags import tag_service
from app.utils.ids import generate_prefixed_id


async def _noop(value: Any = None) -> Any:
    return value


class ProductService:
    def __init__(self):
        self.repo = product_repository
        self.brand_service = brand_service
        self.category_service = category_service
        self.tag_service = tag_service
        self.embedding_repository = embedding_repository

    @staticmethod
    def build_product_text(
        product: Union[ProductBase, ProductResponse, Dict[str, Any]],
        brand_name: Optional[str] = None,
        category_name: Optional[str] = None,
        tags: Optional[List[str]] = None,
    ) -> str:
        """Format product fields into a clean text representation for embeddings."""
        if isinstance(product, dict):
            title = product.get("title", "")
            slug = product.get("slug")
            short_description = product.get("short_description")
            description = product.get("description", "")
            attributes = product.get("attributes") or {}
            raw_brand = product.get("brand")
            raw_category = product.get("category")
            raw_tags = product.get("tags") or []
        else:
            title = product.title
            slug = product.slug
            short_description = product.short_description
            description = product.description
            attributes = product.attributes or {}
            raw_brand = getattr(product, "brand", None)
            raw_category = getattr(product, "category", None)
            raw_tags = getattr(product, "tags", None) or []

        resolved_brand = brand_name or (getattr(raw_brand, "name", None) if raw_brand else None)
        resolved_category = category_name or (getattr(raw_category, "name", None) if raw_category else None)
        resolved_tags = tags if tags is not None else [
            t.name if hasattr(t, "name") else str(t) for t in raw_tags
        ]

        lines = [f"Product: {title}"]
        if resolved_brand:
            lines.append(f"Brand: {resolved_brand}")
        if resolved_category:
            lines.append(f"Category: {resolved_category}")
        if short_description:
            lines.append(f"Summary: {short_description}")
        if description:
            lines.append(f"Description: {description}")
        if attributes:
            attr_str = ", ".join(f"{k}: {v}" for k, v in attributes.items())
            lines.append(f"Attributes: {attr_str}")
        if slug:
            lines.append(f"Slug: {slug}")
        lines.append(f"Tags: {', '.join(resolved_tags) if resolved_tags else 'None'}")
        return "\n".join(lines)

    async def list_products(self, filter_params: ProductFilter) -> PaginatedResponse[ProductResponse]:
        items, total = await self.repo.list_products(filter_params)
        total_pages = (total + filter_params.page_size - 1) // filter_params.page_size if total > 0 else 1
        return PaginatedResponse(
            items=items,
            total=total,
            page=filter_params.page,
            page_size=filter_params.page_size,
            total_pages=total_pages,
        )

    async def get_product(self, product_id: str) -> ProductResponse:
        item = await self.repo.get_by_id(product_id)
        if not item:
            raise NotFoundException("Product", product_id)
        return item

    async def create_product(self, data: ProductCreate) -> ProductResponse:

        brand, category, tag_names = await asyncio.gather(
            self.brand_service.get_brand(data.brand_id) if data.brand_id else _noop(),
            self.category_service.get_category(data.category_id) if data.category_id else _noop(),
            self.tag_service.get_tags(data.tag_ids) if data.tag_ids else _noop(data.tags),
        )

        # Validate uniqueness before incurring embedding calls or persisting an embedding row
        await self.repo.ensure_no_duplicate(data)

        prod_id = data.id or generate_prefixed_id("prod")
        resolved_tags = tag_names or data.tags or []
        product_text = self.build_product_text(
            data,
            brand_name=brand.name if brand else None,
            category_name=category.name if category else None,
            tags=resolved_tags,
        )

        print(f"********** product embedding started for prod_id ********** -: {prod_id}")

        embedding = await embedding_service.generate_embeddings(
            EmbeddingRequest(data=product_text)
        )

        print(f"********** product embedding started for prod_id ********** -: {prod_id}")

        embedding_id: Optional[str] = None
        indexing_status = "PENDING"
        if embedding and embedding.embeddings:
            embedding_id = await self.embedding_repository.save_embedding(
                prod_id,
                embedding.embeddings[0],
                {"model": embedding.model, "title": data.title, "price": data.price},
            )
            if embedding_id:
                indexing_status = "INDEXED"

        create_updates: Dict[str, Any] = {
            "id": prod_id,
            "indexing_status": indexing_status,
            "embedding_id": embedding_id,
        }
        if data.tag_ids and tag_names and not data.tags:
            create_updates["tags"] = tag_names

        create_data = data.model_copy(update=create_updates)
        try:
            return await self.repo.create(create_data)
        except Exception:
            if embedding_id:
                await self.embedding_repository.delete_by_product_id(prod_id)
            raise

    async def update_product(self, product_id: str, data: ProductUpdate) -> ProductResponse:
        updated = await self.repo.update(product_id, data)
        if not updated:
            raise NotFoundException("Product", product_id)
        return updated

    async def delete_product(self, product_id: str) -> bool:
        success = await self.repo.delete(product_id)
        if not success:
            raise NotFoundException("Product", product_id)
        await self.embedding_repository.delete_by_product_id(product_id)
        return True


product_service = ProductService()
