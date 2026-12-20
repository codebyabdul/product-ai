from typing import List
from app.core.exceptions import NotFoundException
from app.repositories.tags import tag_repository
from app.schemas.tag import TagCreate, TagResponse, TagUpdate


class TagService:
    """Service layer for managing product tags."""

    def __init__(self):
        self.repo = tag_repository

    async def list_tags(self) -> List[TagResponse]:
        return await self.repo.list_all()

    async def get_tag(self, tag_id: str) -> TagResponse:
        tag = await self.repo.get_by_id(tag_id)
        if not tag:
            raise NotFoundException("Tag", tag_id)
        return tag

    async def get_tags(self, tag_ids: List[str]) -> List[str]:
        if not tag_ids:
            return []
        tags = await self.repo.get_by_ids(tag_ids)
        if not tags:
            raise NotFoundException("Tag", tag_ids)
        return [tag.name for tag in tags]

    async def create_tag(self, data: TagCreate) -> TagResponse:
        return await self.repo.create(data)

    async def update_tag(self, tag_id: str, data: TagUpdate) -> TagResponse:
        updated = await self.repo.update(tag_id, data)
        if not updated:
            raise NotFoundException("Tag", tag_id)
        return updated

    async def delete_tag(self, tag_id: str) -> bool:
        success = await self.repo.delete(tag_id)
        if not success:
            raise NotFoundException("Tag", tag_id)
        return True


tag_service = TagService()
