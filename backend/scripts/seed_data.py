import asyncio
from app.repositories.brands import brand_repository
from app.repositories.categories import category_repository
from app.repositories.products import product_repository
from app.repositories.tags import tag_repository
from app.schemas.brand import BrandCreate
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

    # Seed brands
    auraglow_brand = await brand_repository.create(
        BrandCreate(
            name="AuraGlow",
            category="Smart Home Devices",
            description="Smart ambient lighting for desks and workspaces",
            website_url="https://auraglow.example.com",
            is_active=True,
        )
    )

    # Seed products
    p1 = await product_repository.create(
        ProductCreate(
            title="Aura Ambient Smart Light Bar",
            short_description="Dynamic RGB ambient backlighting for monitors.",
            description="Dynamic RGB ambient backlighting syncable with monitor and music.",
            price=79.99,
            original_price=99.99,
            brand_id=auraglow_brand.id,
            category_id=iot_cat.id,
            tag_ids=[smart_tag.id, desk_tag.id],
            tags=["Smart Home", "Workspace"],
            inventory=80,
            is_featured=True,
            images=["https://images.unsplash.com/photo-1550745165-9bc0b252726f"],
        )
    )

    print(f"✅ Seeding complete: Created product '{p1.title}' with ID {p1.id}")


if __name__ == "__main__":
    asyncio.run(seed())
