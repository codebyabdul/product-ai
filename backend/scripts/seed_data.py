import asyncio
from app.repositories.categories import category_repository
from app.repositories.products import product_repository
from app.repositories.tags import tag_repository
from app.schemas.category import CategoryCreate
from app.schemas.product import ProductCreate
from app.schemas.tag import TagCreate


async def seed():
    print("🌱 Starting database seed...")
    # Seed tags
    smart_tag = await tag_repository.create(TagCreate(name="Smart Home"))
    audio_tag = await tag_repository.create(TagCreate(name="Hi-Res Audio"))
    desk_tag = await tag_repository.create(TagCreate(name="Workspace"))

    # Seed categories
    iot_cat = await category_repository.create(
        CategoryCreate(name="Smart Devices", description="Connected smart home gadgets")
    )

    # Seed products
    p1 = await product_repository.create(
        ProductCreate(
            title="Aura Ambient Smart Light Bar",
            description="Dynamic RGB ambient backlighting syncable with monitor and music.",
            price=79.99,
            brand="AuraGlow",
            category_id=iot_cat.id,
            tags=["Smart Home", "Workspace"],
            inventory=80,
            images=["https://images.unsplash.com/photo-1550745165-9bc0b252726f"],
        )
    )

    print(f"✅ Seeding complete: Created product '{p1.title}' with ID {p1.id}")


if __name__ == "__main__":
    asyncio.run(seed())
