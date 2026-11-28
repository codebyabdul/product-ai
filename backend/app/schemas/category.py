from typing import Optional
from pydantic import Field
from app.schemas.common import BaseSchema, TimestampSchema


class CategoryBase(BaseSchema):
    name: str = Field(..., min_length=1, max_length=100)
    slug: Optional[str] = None
    description: Optional[str] = None
    parent_id: Optional[str] = None


class CategoryCreate(CategoryBase):
    pass


class CategoryUpdate(BaseSchema):
    name: Optional[str] = None
    slug: Optional[str] = None
    description: Optional[str] = None
    parent_id: Optional[str] = None


class CategoryResponse(CategoryBase, TimestampSchema):
    id: str
