from typing import Optional
from fastapi import APIRouter, Depends, Query, status
from app.api.deps import get_brand_service, get_category_service, get_product_service
from app.models.enums import ProductStatus
from app.schemas.common import PaginatedResponse
from app.schemas.product import ProductCreate, ProductFilter, ProductResponse, ProductUpdate
from app.services.brands import BrandService
from app.services.categories import CategoryService
from app.services.products import ProductService

router = APIRouter()


@router.get("", response_model=PaginatedResponse[ProductResponse])
async def list_products(
    query: Optional[str] = Query(None, description="Search keyword in title or description"),
    search: Optional[str] = Query(None, description="Alias for query"),
    category_id: Optional[str] = Query(None, description="Filter by category ID"),
    category: Optional[str] = Query(None, description="Filter by category ID or slug ('all' for no filter)"),
    brand_id: Optional[str] = Query(None, description="Filter by brand ID"),
    brand: Optional[str] = Query(None, description="Filter by brand ID or slug ('all' for no filter)"),
    min_price: Optional[float] = Query(None, ge=0),
    max_price: Optional[float] = Query(None, ge=0),
    is_featured: Optional[bool] = Query(None, description="Filter featured products"),
    status: Optional[str] = Query(None, description="Filter by status ('all' for no filter)"),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    limit: Optional[int] = Query(None, ge=1, le=100, description="Alias for page_size"),
    service: ProductService = Depends(get_product_service),
    category_service: CategoryService = Depends(get_category_service),
    brand_service: BrandService = Depends(get_brand_service),
):
    resolved_query = (query if query is not None else search) or None
    if resolved_query is not None:
        resolved_query = resolved_query.strip() or None

    resolved_category_id = category_id
    if not resolved_category_id and category and category.lower() != "all":
        # Support either category ID or category slug from frontend dropdown
        categories = await category_service.list_categories()
        matched = next(
            (c for c in categories if c.id == category or c.slug == category),
            None,
        )
        resolved_category_id = matched.id if matched else category

    resolved_brand_id = brand_id
    if not resolved_brand_id and brand and brand.lower() != "all":
        brands = await brand_service.list_brands()
        matched_brand = next(
            (b for b in brands if b.id == brand or b.slug == brand),
            None,
        )
        resolved_brand_id = matched_brand.id if matched_brand else brand

    resolved_status: Optional[ProductStatus] = None
    if status and status.strip().lower() not in ("", "all"):
        try:
            resolved_status = ProductStatus(status.strip().lower())
        except ValueError:
            resolved_status = None

    resolved_page_size = limit if limit is not None else page_size

    filter_params = ProductFilter(
        query=resolved_query,
        category_id=resolved_category_id,
        brand_id=resolved_brand_id,
        min_price=min_price,
        max_price=max_price,
        is_featured=is_featured,
        status=resolved_status,
        page=page,
        page_size=resolved_page_size,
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
