from typing import List
from fastapi import APIRouter, Depends, status
from app.api.deps import get_category_service
from app.schemas.category import CategoryCreate, CategoryResponse, CategoryUpdate
from app.services.categories import CategoryService

router = APIRouter()


@router.get("", response_model=List[CategoryResponse])
async def list_categories(
    service: CategoryService = Depends(get_category_service),
):
    return await service.list_categories()


@router.get("/{category_id}", response_model=CategoryResponse)
async def get_category(
    category_id: str,
    service: CategoryService = Depends(get_category_service),
):
    return await service.get_category(category_id)


@router.post("", response_model=CategoryResponse, status_code=status.HTTP_201_CREATED)
async def create_category(
    data: CategoryCreate,
    service: CategoryService = Depends(get_category_service),
):
    return await service.create_category(data)


@router.patch("/{category_id}", response_model=CategoryResponse)
async def update_category(
    category_id: str,
    data: CategoryUpdate,
    service: CategoryService = Depends(get_category_service),
):
    return await service.update_category(category_id, data)


@router.delete("/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_category(
    category_id: str,
    service: CategoryService = Depends(get_category_service),
):
    await service.delete_category(category_id)
