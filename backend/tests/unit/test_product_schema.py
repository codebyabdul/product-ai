import asyncio
from types import SimpleNamespace
from unittest.mock import patch
from app.models.enums import ProductStatus
from app.repositories import brands as brands_mod
from app.repositories import products as products_mod
from app.repositories import tags as tags_mod
from app.schemas.brand import BrandCreate, BrandUpdate
from app.schemas.product import ProductCreate, ProductFilter, ProductResponse, ProductUpdate
from app.services.genui import genui_service
from app.services.products import ProductService


def test_brand_schemas_and_defaults():
    brand_create = BrandCreate(
        name="KeyCraft",
        category="Peripherals",
        description="Custom mechanical keyboards",
        logo_url="https://example.com/logo.png",
        website_url="https://keycraft.example.com",
    )
    assert brand_create.is_active is True
    assert brand_create.category == "Peripherals"
    assert brand_create.logo_url == "https://example.com/logo.png"
    assert brand_create.website_url == "https://keycraft.example.com"

    brand_update = BrandUpdate(is_active=False, website_url="https://new.example.com")
    assert brand_update.model_dump(exclude_unset=True) == {
        "is_active": False,
        "website_url": "https://new.example.com",
    }


def test_product_schemas_and_defaults():
    create_payload = ProductCreate(
        title="Studio Monitor",
        short_description="Compact 4K reference display",
        description="Full description of the 4K studio monitor.",
        price=499.0,
        original_price=599.0,
        category_id="cat_displays",
        brand_id="brand_viewmaster",
        tag_ids=["tag_3"],
        tags=["4K", "Creator"],
        is_featured=True,
    )
    assert create_payload.short_description == "Compact 4K reference display"
    assert create_payload.original_price == 599.0
    assert create_payload.brand_id == "brand_viewmaster"
    assert create_payload.tags == ["4K", "Creator"]
    assert create_payload.is_featured is True
    assert create_payload.status == ProductStatus.ACTIVE

    update_payload = ProductUpdate(
        short_description="Updated short summary",
        original_price=549.0,
        brand_id="brand_new",
        is_featured=False,
    )
    dumped = update_payload.model_dump(exclude_unset=True)
    assert dumped == {
        "short_description": "Updated short summary",
        "original_price": 549.0,
        "brand_id": "brand_new",
        "is_featured": False,
    }


def test_in_memory_product_and_brand_repository_flow():
    async def _run():
        offline_client = SimpleNamespace(is_connected=False)
        with (
            patch.object(brands_mod, "supabase_client", offline_client),
            patch.object(tags_mod, "supabase_client", offline_client),
            patch.object(products_mod, "supabase_client", offline_client),
        ):
            brand_repo = brands_mod.BrandRepository()
            tag_repo = tags_mod.TagRepository()
            product_repo = products_mod.ProductRepository()

            with (
                patch.object(products_mod, "brand_repository", brand_repo),
                patch.object(products_mod, "tag_repository", tag_repo),
            ):
                new_brand = await brand_repo.create(
                    BrandCreate(
                        name="KeyCraft",
                        category="Peripherals",
                        description="Mechanical keyboards",
                        logo_url="https://example.com/keycraft.png",
                        website_url="https://keycraft.example.com",
                        is_active=True,
                    )
                )
                assert new_brand.category == "Peripherals"
                assert new_brand.is_active is True
                active_peripherals = await brand_repo.list_all(is_active=True, category="Peripherals")
                assert any(b.id == new_brand.id for b in active_peripherals)
                created = await product_repo.create(
                    ProductCreate(
                        title="KeyCraft Pro 75",
                        short_description="Gasket-mounted wireless keyboard",
                        description="Tactile hot-swappable wireless mechanical keyboard.",
                        price=149.0,
                        original_price=179.0,
                        category_id="cat_furniture",
                        brand_id=new_brand.id,
                        tag_ids=["tag_1"],
                        tags=["Mechanical", "Wireless"],
                        is_featured=True,
                    )
                )
                assert created.brand is not None
                assert created.brand.name == "KeyCraft"
                assert created.original_price == 179.0
                assert created.is_featured is True
                assert [t.name for t in created.tags] == ["Mechanical", "Wireless"]

                # Filter by brand_id and short_description
                filtered, count = await product_repo.list_products(
                    ProductFilter(query="Gasket-mounted", brand_id=new_brand.id, is_featured=True)
                )
                assert count == 1
                assert filtered[0].id == created.id

                # Update new fields
                updated = await product_repo.update(
                    created.id,
                    ProductUpdate(is_featured=False, original_price=169.0),
                )
                assert updated is not None
                assert updated.is_featured is False
                assert updated.original_price == 169.0

                # GenUI payload serialization works with BrandResponse
                genui_resp = genui_service.build_product_list_component([updated])
                item = genui_resp.component.props["items"][0]
                assert item["brand"] == "KeyCraft"
                assert item["original_price"] == 169.0
                assert item["is_featured"] is False

                # build_product_text works for both ProductCreate and ProductResponse
                create_text = ProductService.build_product_text(
                    ProductCreate(
                        title="KeyCraft Pro 75",
                        short_description="Gasket-mounted wireless keyboard",
                        description="Tactile hot-swappable wireless mechanical keyboard.",
                        price=149.0,
                        brand_id=new_brand.id,
                        category_id="cat_accessories",
                        tag_ids=["tag_1"],
                        attributes={"layout": "75%", "wireless": True},
                        tags=["Mechanical", "Wireless"],
                    ),
                    brand_name="KeyCraft",
                    category_name="Accessories",
                    tags=["Mechanical", "Wireless"],
                )
                assert "Product: KeyCraft Pro 75" in create_text
                assert "Brand: KeyCraft" in create_text
                assert "Category: Accessories" in create_text
                assert "Tags: Mechanical, Wireless" in create_text

                response_text = ProductService.build_product_text(
                    updated,
                    brand_name="KeyCraft",
                    category_name="Accessories",
                    tags=["Mechanical", "Wireless"],
                )
                assert "Product: KeyCraft Pro 75" in response_text
                assert "Brand: KeyCraft" in response_text
                assert "Tags: Mechanical, Wireless" in response_text

    asyncio.run(_run())
