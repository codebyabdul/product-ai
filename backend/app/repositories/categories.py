from typing import Dict, List, Optional
from datetime import datetime, timezone
from app.schemas.category import CategoryCreate, CategoryResponse, CategoryUpdate
from app.utils.ids import generate_prefixed_id
from app.utils.text import slugify


class CategoryRepository:
    def __init__(self):
        self._categories: Dict[str, dict] = {
            "cat_audio": {
                "id": "cat_audio",
                "name": "Audio & Sound",
                "slug": "audio-sound",
                "description": "Headphones, speakers, and premium audio gear",
                "parent_id": None,
                "created_at": datetime.now(timezone.utc),
                "updated_at": datetime.now(timezone.utc),
            },
            "cat_furniture": {
                "id": "cat_furniture",
                "name": "Office Furniture",
                "slug": "office-furniture",
                "description": "Ergonomic chairs, standing desks, and accessories",
                "parent_id": None,
                "created_at": datetime.now(timezone.utc),
                "updated_at": datetime.now(timezone.utc),
            },
            "cat_displays": {
                "id": "cat_displays",
                "name": "Monitors & Displays",
                "slug": "monitors-displays",
                "description": "High-resolution displays, gaming and professional monitors",
                "parent_id": None,
                "created_at": datetime.now(timezone.utc),
                "updated_at": datetime.now(timezone.utc),
            },
        }

    async def list_all(self) -> List[CategoryResponse]:
        return [CategoryResponse(**c) for c in self._categories.values()]

    async def get_by_id(self, category_id: str) -> Optional[CategoryResponse]:
        cat = self._categories.get(category_id)
        return CategoryResponse(**cat) if cat else None

    async def create(self, data: CategoryCreate) -> CategoryResponse:
        cid = generate_prefixed_id("cat")
        cat_dict = data.model_dump()
        cat_dict["id"] = cid
        cat_dict["slug"] = data.slug or slugify(data.name)
        cat_dict["created_at"] = datetime.now(timezone.utc)
        cat_dict["updated_at"] = datetime.now(timezone.utc)
        self._categories[cid] = cat_dict
        return CategoryResponse(**cat_dict)

    async def update(self, category_id: str, data: CategoryUpdate) -> Optional[CategoryResponse]:
        cat = self._categories.get(category_id)
        if not cat:
            return None
        update_data = data.model_dump(exclude_unset=True)
        update_data["updated_at"] = datetime.now(timezone.utc)
        cat.update(update_data)
        return CategoryResponse(**cat)

    async def delete(self, category_id: str) -> bool:
        return bool(self._categories.pop(category_id, None))


category_repository = CategoryRepository()
