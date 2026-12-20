from typing import Optional
from pydantic import Field
from app.schemas.common import BaseSchema, TimestampSchema


class BrandBase(BaseSchema):
    name: str = Field(..., min_length=1, max_length=255)
    slug: Optional[str] = None
    category: Optional[str] = None
    description: Optional[str] = None
    logo_url: Optional[str] = None
    website_url: Optional[str] = None
    is_active: bool = True


class BrandCreate(BrandBase):
    pass


class BrandUpdate(BaseSchema):
    name: Optional[str] = None
    slug: Optional[str] = None
    category: Optional[str] = None
    description: Optional[str] = None
    logo_url: Optional[str] = None
    website_url: Optional[str] = None
    is_active: Optional[bool] = None


class BrandResponse(BrandBase, TimestampSchema):
    id: str
