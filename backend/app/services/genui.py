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
                        "price": p.price,
                        "currency": p.currency,
                        "brand": p.brand,
                        "images": p.images,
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
