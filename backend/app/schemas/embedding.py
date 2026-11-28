from typing import Any, Dict, List, Optional
from pydantic import Field
from app.schemas.common import BaseSchema


class EmbeddingRequest(BaseSchema):
    texts: List[str] = Field(..., min_length=1)
    model: Optional[str] = None


class EmbeddingResponse(BaseSchema):
    model: str
    embeddings: List[List[float]]
    dimensions: int


class VectorSearchQuery(BaseSchema):
    query: str
    top_k: int = Field(default=5, ge=1, le=50)
    category_id: Optional[str] = None
    min_score: float = Field(default=0.0, ge=0.0, le=1.0)


class VectorSearchResult(BaseSchema):
    product_id: str
    score: float
    metadata: Dict[str, Any] = Field(default_factory=dict)
