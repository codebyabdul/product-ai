from typing import Any, Dict, List, Optional
from pydantic import Field
from app.models.enums import ProductStatus
from app.schemas.category import CategoryResponse
from app.schemas.common import BaseSchema, TimestampSchema
from app.schemas.tag import TagResponse


class ProductBase(BaseSchema):
    title: str = Field(..., min_length=1, max_length=255)
    slug: Optional[str] = None
    description: str
    price: float = Field(..., ge=0)
    currency: str = Field(default="USD", max_length=3)
    category_id: Optional[str] = None
    brand: Optional[str] = None
    sku: Optional[str] = None
    inventory: int = Field(default=0, ge=0)
    images: List[str] = Field(default_factory=list)
    attributes: Dict[str, Any] = Field(default_factory=dict)
    status: ProductStatus = ProductStatus.ACTIVE


class ProductCreate(ProductBase):
    tags: List[str] = Field(default_factory=list)


class ProductUpdate(BaseSchema):
    title: Optional[str] = None
    slug: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    currency: Optional[str] = None
    category_id: Optional[str] = None
    brand: Optional[str] = None
    sku: Optional[str] = None
    inventory: Optional[int] = None
    images: Optional[List[str]] = None
    attributes: Optional[Dict[str, Any]] = None
    status: Optional[ProductStatus] = None
    tags: Optional[List[str]] = None


class ProductResponse(ProductBase, TimestampSchema):
    id: str
    category: Optional[CategoryResponse] = None
    tags: List[TagResponse] = Field(default_factory=list)


class ProductFilter(BaseSchema):
    query: Optional[str] = None
    category_id: Optional[str] = None
    tag_ids: Optional[List[str]] = None
    min_price: Optional[float] = None
    max_price: Optional[float] = None
    status: Optional[ProductStatus] = None
    page: int = Field(default=1, ge=1)
    page_size: int = Field(default=20, ge=1, le=100)
