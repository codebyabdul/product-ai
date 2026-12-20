import asyncio
from app.repositories.brands import brand_repository
from app.repositories.categories import category_repository
from app.repositories.products import product_repository
from app.schemas.brand import BrandCreate
from app.schemas.category import CategoryCreate
from app.schemas.product import ProductCreate, ProductFilter


def test_product_repository_flow():
    async def _test():
        brand = await brand_repository.create(
            BrandCreate(name="KeyCraft", description="Custom mechanical keyboards")
        )

        category = await category_repository.create(
            CategoryCreate(name="Keyboards", description="Mechanical keyboards")
        )

        # 1. Create product
        created = await product_repository.create(
            ProductCreate(
                title="Test Mechanical Keyboard",
                short_description="Hot-swappable 75% mechanical keyboard.",
                description="Hot-swappable tactile RGB keyboard.",
                price=129.99,
                original_price=159.99,
                category_id=category.id,
                brand_id=brand.id,
                tag_ids=["tag_3"],
                is_featured=True,
                tags=["Mechanical", "Gaming"],
            )
        )
        assert created.id.startswith("prod_")
        assert created.price == 129.99
        assert created.original_price == 159.99
        assert created.short_description == "Hot-swappable 75% mechanical keyboard."
        assert created.brand_id == brand.id
        assert created.is_featured is True

        # 2. Get by ID
        fetched = await product_repository.get_by_id(created.id)
        assert fetched is not None
        assert fetched.title == "Test Mechanical Keyboard"

        # 3. Filter query
        items, total = await product_repository.list_products(
            ProductFilter(query="Mechanical", brand_id=brand.id, is_featured=True)
        )
        assert total >= 1
        assert any(p.id == created.id for p in items)

    asyncio.run(_test())
