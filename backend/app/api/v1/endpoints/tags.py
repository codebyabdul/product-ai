from typing import List
from fastapi import APIRouter, HTTPException, status
from app.repositories.tags import tag_repository
from app.schemas.tag import TagCreate, TagResponse, TagUpdate

router = APIRouter()


@router.get("", response_model=List[TagResponse])
async def list_tags():
    return await tag_repository.list_all()


@router.get("/{tag_id}", response_model=TagResponse)
async def get_tag(tag_id: str):
    t = await tag_repository.get_by_id(tag_id)
    if not t:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Tag not found")
    return t


@router.post("", response_model=TagResponse, status_code=status.HTTP_201_CREATED)
async def create_tag(data: TagCreate):
    return await tag_repository.create(data)


@router.patch("/{tag_id}", response_model=TagResponse)
async def update_tag(tag_id: str, data: TagUpdate):
    t = await tag_repository.update(tag_id, data)
    if not t:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Tag not found")
    return t


@router.delete("/{tag_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_tag(tag_id: str):
    success = await tag_repository.delete(tag_id)
    if not success:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Tag not found")
