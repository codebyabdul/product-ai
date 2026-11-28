from typing import Optional
from fastapi import APIRouter, Depends, Query, status
from app.api.deps import get_product_service
from app.models.enums import ProductStatus
from app.schemas.common import PaginatedResponse
from app.schemas.product import ProductCreate, ProductFilter, ProductResponse, ProductUpdate
from app.services.products import ProductService

router = APIRouter()


@router.get("", response_model=PaginatedResponse[ProductResponse])
async def list_products(
    query: Optional[str] = Query(None, description="Search keyword in title or description"),
    category_id: Optional[str] = Query(None, description="Filter by category ID"),
    min_price: Optional[float] = Query(None, ge=0),
    max_price: Optional[float] = Query(None, ge=0),
    status: Optional[ProductStatus] = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    service: ProductService = Depends(get_product_service),
):
    filter_params = ProductFilter(
        query=query,
        category_id=category_id,
        min_price=min_price,
        max_price=max_price,
        status=status,
        page=page,
        page_size=page_size,
    )
    return await service.list_products(filter_params)


@router.get("/{product_id}", response_model=ProductResponse)
async def get_product(
    product_id: str,
    service: ProductService = Depends(get_product_service),
):
    return await service.get_product(product_id)


@router.post("", response_model=ProductResponse, status_code=status.HTTP_201_CREATED)
async def create_product(
    data: ProductCreate,
    service: ProductService = Depends(get_product_service),
):
    return await service.create_product(data)


@router.patch("/{product_id}", response_model=ProductResponse)
async def update_product(
    product_id: str,
    data: ProductUpdate,
    service: ProductService = Depends(get_product_service),
):
    return await service.update_product(product_id, data)


@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_product(
    product_id: str,
    service: ProductService = Depends(get_product_service),
):
    await service.delete_product(product_id)
