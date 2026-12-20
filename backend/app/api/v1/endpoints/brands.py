from typing import List, Optional
from fastapi import APIRouter, Depends, Query, status
from app.api.deps import get_brand_service
from app.schemas.brand import BrandCreate, BrandResponse, BrandUpdate
from app.services.brands import BrandService

router = APIRouter()


@router.get("", response_model=List[BrandResponse])
async def list_brands(
    is_active: Optional[bool] = Query(None, description="Filter by active status"),
    category: Optional[str] = Query(None, description="Filter by brand category"),
    service: BrandService = Depends(get_brand_service),
):
    return await service.list_brands(is_active=is_active, category=category)


@router.get("/{brand_id}", response_model=BrandResponse)
async def get_brand(
    brand_id: str,
    service: BrandService = Depends(get_brand_service),
):
    return await service.get_brand(brand_id)


@router.post("", response_model=BrandResponse, status_code=status.HTTP_201_CREATED)
async def create_brand(
    data: BrandCreate,
    service: BrandService = Depends(get_brand_service),
):
    return await service.create_brand(data)


@router.patch("/{brand_id}", response_model=BrandResponse)
async def update_brand(
    brand_id: str,
    data: BrandUpdate,
    service: BrandService = Depends(get_brand_service),
):
    return await service.update_brand(brand_id, data)


@router.delete("/{brand_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_brand(
    brand_id: str,
    service: BrandService = Depends(get_brand_service),
):
    await service.delete_brand(brand_id)
