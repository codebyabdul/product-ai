from typing import Any, Dict, List, Optional
from pydantic import Field
from app.models.enums import ProductStatus
from app.schemas.brand import BrandResponse
from app.schemas.category import CategoryResponse
from app.schemas.common import BaseSchema, TimestampSchema
from app.schemas.tag import TagResponse


class ProductBase(BaseSchema):
    title: str = Field(..., min_length=1, max_length=255)
    slug: Optional[str] = None

    short_description: Optional[str] = None
    description: str

    price: float = Field(..., ge=0)
    original_price: Optional[float] = Field(None, ge=0)
    currency: str = Field(default="USD", max_length=3)

    category_id: Optional[str] = None
    brand_id: Optional[str] = None
    tag_ids: Optional[List[str]] = None
    sku: Optional[str] = None

    inventory: int = Field(default=0, ge=0)

    images: List[str] = Field(default_factory=list)
    tags: List[str] = Field(default_factory=list)
    attributes: Dict[str, Any] = Field(default_factory=dict)

    is_featured: bool = False
    status: ProductStatus = ProductStatus.ACTIVE

    


class ProductCreate(ProductBase):
    id: Optional[str] = None
    indexing_status: str = "PENDING"
    embedding_id: Optional[str] = None


class ProductUpdate(BaseSchema):
    title: Optional[str] = None
    slug: Optional[str] = None
    short_description: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = Field(None, ge=0)
    original_price: Optional[float] = Field(None, ge=0)
    currency: Optional[str] = Field(None, max_length=3)
    category_id: Optional[str] = None
    brand_id: Optional[str] = None
    sku: Optional[str] = None
    inventory: Optional[int] = Field(None, ge=0)
    images: Optional[List[str]] = None
    attributes: Optional[Dict[str, Any]] = None
    is_featured: Optional[bool] = None
    status: Optional[ProductStatus] = None
    tags: Optional[List[str]] = None
    indexing_status: Optional[str] = None
    embedding_id: Optional[str] = None


class ProductResponse(ProductBase, TimestampSchema):
    id: str
    category: Optional[CategoryResponse] = None
    brand: Optional[BrandResponse] = None
    tags: List[TagResponse] = Field(default_factory=list)
    indexing_status: str = "Pending"
    embedding_id: Optional[str] = None


class ProductFilter(BaseSchema):
    query: Optional[str] = None
    category_id: Optional[str] = None
    brand_id: Optional[str] = None
    tag_ids: Optional[List[str]] = None
    min_price: Optional[float] = None
    max_price: Optional[float] = None
    is_featured: Optional[bool] = None
    status: Optional[ProductStatus] = None
    page: int = Field(default=1, ge=1)
    page_size: int = Field(default=20, ge=1, le=100)
