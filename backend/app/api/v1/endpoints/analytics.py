from typing import Any, Dict
from fastapi import APIRouter, Depends
from app.api.deps import get_analytics_service
from app.services.analytics import AnalyticsService

router = APIRouter()


@router.get("/overview", response_model=Dict[str, Any])
async def get_analytics_overview(
    service: AnalyticsService = Depends(get_analytics_service),
):
    return await service.get_overview()
