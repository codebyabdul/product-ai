from typing import List, Optional
from app.core.exceptions import NotFoundException
from app.repositories.products import product_repository
from app.schemas.common import PaginatedResponse
from app.schemas.product import ProductCreate, ProductFilter, ProductResponse, ProductUpdate


class ProductService:
    def __init__(self):
        self.repo = product_repository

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
        return await self.repo.create(data)

    async def update_product(self, product_id: str, data: ProductUpdate) -> ProductResponse:
        updated = await self.repo.update(product_id, data)
        if not updated:
            raise NotFoundException("Product", product_id)
        return updated

    async def delete_product(self, product_id: str) -> bool:
        success = await self.repo.delete(product_id)
        if not success:
            raise NotFoundException("Product", product_id)
        return True


product_service = ProductService()
