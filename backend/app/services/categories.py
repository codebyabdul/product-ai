from typing import List
from app.core.exceptions import NotFoundException
from app.repositories.categories import category_repository
from app.schemas.category import CategoryCreate, CategoryResponse, CategoryUpdate


class CategoryService:
    """Service layer for managing product categories."""

    def __init__(self):
        self.repo = category_repository

    async def list_categories(self) -> List[CategoryResponse]:
        return await self.repo.list_all()

    async def get_category(self, category_id: str) -> CategoryResponse:
        category = await self.repo.get_by_id(category_id)
        if not category:
            raise NotFoundException("Category", category_id)
        return category

    async def create_category(self, data: CategoryCreate) -> CategoryResponse:
        return await self.repo.create(data)

    async def update_category(self, category_id: str, data: CategoryUpdate) -> CategoryResponse:
        updated = await self.repo.update(category_id, data)
        if not updated:
            raise NotFoundException("Category", category_id)
        return updated

    async def delete_category(self, category_id: str) -> bool:
        success = await self.repo.delete(category_id)
        if not success:
            raise NotFoundException("Category", category_id)
        return True


category_service = CategoryService()
