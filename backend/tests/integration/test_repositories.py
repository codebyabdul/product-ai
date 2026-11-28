import asyncio
from app.repositories.categories import category_repository
from app.repositories.products import product_repository
from app.schemas.category import CategoryCreate
from app.schemas.product import ProductCreate, ProductFilter


def test_product_repository_flow():
    async def _test():
        # 1. Create product
        created = await product_repository.create(
            ProductCreate(
                title="Test Mechanical Keyboard",
                description="Hot-swappable tactile RGB keyboard.",
                price=129.99,
                brand="KeyCraft",
                tags=["Mechanical", "Gaming"],
            )
        )
        assert created.id.startswith("prod_")
        assert created.price == 129.99

        # 2. Get by ID
        fetched = await product_repository.get_by_id(created.id)
        assert fetched is not None
        assert fetched.title == "Test Mechanical Keyboard"

        # 3. Filter query
        items, total = await product_repository.list_products(
            ProductFilter(query="Mechanical")
        )
        assert total >= 1
        assert any(p.id == created.id for p in items)

    asyncio.run(_test())
