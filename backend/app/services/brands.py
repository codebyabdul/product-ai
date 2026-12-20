from typing import List, Optional
from app.core.exceptions import NotFoundException
from app.repositories.brands import brand_repository
from app.schemas.brand import BrandCreate, BrandResponse, BrandUpdate


class BrandService:
    """Service layer for managing product brands."""

    def __init__(self):
        self.repo = brand_repository

    async def list_brands(
        self,
        is_active: Optional[bool] = None,
        category: Optional[str] = None,
    ) -> List[BrandResponse]:
        return await self.repo.list_all(is_active=is_active, category=category)

    async def get_brand(self, brand_id: str) -> BrandResponse:
        brand = await self.repo.get_by_id(brand_id)
        if not brand:
            raise NotFoundException("Brand", brand_id)
        return brand

    async def create_brand(self, data: BrandCreate) -> BrandResponse:
        return await self.repo.create(data)

    async def update_brand(self, brand_id: str, data: BrandUpdate) -> BrandResponse:
        updated = await self.repo.update(brand_id, data)
        if not updated:
            raise NotFoundException("Brand", brand_id)
        return updated

    async def delete_brand(self, brand_id: str) -> bool:
        success = await self.repo.delete(brand_id)
        if not success:
            raise NotFoundException("Brand", brand_id)
        return True


brand_service = BrandService()
