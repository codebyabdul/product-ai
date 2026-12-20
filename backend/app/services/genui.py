from typing import Any, Dict, List
from app.models.enums import MessageType
from app.schemas.genui import GenUIAction, GenUIComponent, GenUIResponse
from app.schemas.product import ProductResponse
from app.utils.ids import generate_prefixed_id


class GenUIService:
    """Constructs dynamic generative UI component payloads for the frontend."""

    def build_product_list_component(self, products: List[ProductResponse]) -> GenUIResponse:
        component = GenUIComponent(
            id=generate_prefixed_id("ui"),
            type=MessageType.PRODUCT_LIST,
            props={
                "title": "Recommended Products",
                "items": [
                    {
                        "id": p.id,
                        "title": p.title,
                        "slug": p.slug,
                        "short_description": p.short_description,
                        "description": p.description,
                        "price": p.price,
                        "original_price": p.original_price,
                        "currency": p.currency,
                        "category_id": p.category_id,
                        "category": p.category.model_dump(mode="json") if p.category else None,
                        "brand_id": p.brand_id,
                        "brand": p.brand.name if p.brand else None,
                        "brand_obj": p.brand.model_dump(mode="json") if p.brand else None,
                        "inventory": p.inventory,
                        "attributes": p.attributes,
                        "is_featured": p.is_featured,
                        "status": p.status.value if hasattr(p.status, "value") else p.status,
                        "images": p.images,
                        "tags": [t.model_dump(mode="json") for t in p.tags],
                    }
                    for p in products
                ],
            },
        )
        actions = [
            GenUIAction(
                action_type="view_all",
                payload={"count": len(products)},
                label="View all items",
            )
        ]
        return GenUIResponse(
            component=component,
            actions=actions,
            fallback_text=f"Recommended {len(products)} products.",
        )


genui_service = GenUIService()
