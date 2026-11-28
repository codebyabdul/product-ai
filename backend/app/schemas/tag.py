from typing import Optional
from pydantic import Field
from app.schemas.common import BaseSchema, TimestampSchema


class TagBase(BaseSchema):
    name: str = Field(..., min_length=1, max_length=50)
    slug: Optional[str] = None


class TagCreate(TagBase):
    pass


class TagUpdate(BaseSchema):
    name: Optional[str] = None
    slug: Optional[str] = None


class TagResponse(TagBase, TimestampSchema):
    id: str
