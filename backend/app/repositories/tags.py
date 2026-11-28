from typing import Dict, List, Optional
from datetime import datetime, timezone
from app.schemas.tag import TagCreate, TagResponse, TagUpdate
from app.utils.ids import generate_prefixed_id
from app.utils.text import slugify


class TagRepository:
    def __init__(self):
        self._tags: Dict[str, dict] = {
            "tag_1": {
                "id": "tag_1",
                "name": "Wireless",
                "slug": "wireless",
                "created_at": datetime.now(timezone.utc),
                "updated_at": datetime.now(timezone.utc),
            },
            "tag_2": {
                "id": "tag_2",
                "name": "Office",
                "slug": "office",
                "created_at": datetime.now(timezone.utc),
                "updated_at": datetime.now(timezone.utc),
            },
            "tag_3": {
                "id": "tag_3",
                "name": "Gaming",
                "slug": "gaming",
                "created_at": datetime.now(timezone.utc),
                "updated_at": datetime.now(timezone.utc),
            },
        }

    async def list_all(self) -> List[TagResponse]:
        return [TagResponse(**t) for t in self._tags.values()]

    async def get_by_id(self, tag_id: str) -> Optional[TagResponse]:
        t = self._tags.get(tag_id)
        return TagResponse(**t) if t else None

    async def create(self, data: TagCreate) -> TagResponse:
        tid = generate_prefixed_id("tag")
        tag_dict = data.model_dump()
        tag_dict["id"] = tid
        tag_dict["slug"] = data.slug or slugify(data.name)
        tag_dict["created_at"] = datetime.now(timezone.utc)
        tag_dict["updated_at"] = datetime.now(timezone.utc)
        self._tags[tid] = tag_dict
        return TagResponse(**tag_dict)

    async def update(self, tag_id: str, data: TagUpdate) -> Optional[TagResponse]:
        t = self._tags.get(tag_id)
        if not t:
            return None
        update_data = data.model_dump(exclude_unset=True)
        update_data["updated_at"] = datetime.now(timezone.utc)
        t.update(update_data)
        return TagResponse(**t)

    async def delete(self, tag_id: str) -> bool:
        return bool(self._tags.pop(tag_id, None))


tag_repository = TagRepository()
