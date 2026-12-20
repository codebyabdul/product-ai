from typing import List
from fastapi import APIRouter, Depends, status
from app.api.deps import get_tag_service
from app.schemas.tag import TagCreate, TagResponse, TagUpdate
from app.services.tags import TagService

router = APIRouter()


@router.get("", response_model=List[TagResponse])
async def list_tags(
    service: TagService = Depends(get_tag_service),
):
    return await service.list_tags()


@router.get("/{tag_id}", response_model=TagResponse)
async def get_tag(
    tag_id: str,
    service: TagService = Depends(get_tag_service),
):
    return await service.get_tag(tag_id)


@router.post("", response_model=TagResponse, status_code=status.HTTP_201_CREATED)
async def create_tag(
    data: TagCreate,
    service: TagService = Depends(get_tag_service),
):
    return await service.create_tag(data)


@router.patch("/{tag_id}", response_model=TagResponse)
async def update_tag(
    tag_id: str,
    data: TagUpdate,
    service: TagService = Depends(get_tag_service),
):
    return await service.update_tag(tag_id, data)


@router.delete("/{tag_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_tag(
    tag_id: str,
    service: TagService = Depends(get_tag_service),
):
    await service.delete_tag(tag_id)
