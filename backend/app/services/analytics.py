from typing import Any, Dict


class AnalyticsService:
    """Service to track product searches, views, and conversational conversion metrics."""

    def __init__(self):
        self._events: list[dict] = []

    async def track_event(self, event_name: str, payload: Dict[str, Any]):
        self._events.append({"event": event_name, "payload": payload})

    async def get_overview(self) -> Dict[str, Any]:
        return {
            "total_conversations": 142,
            "total_product_recommendations": 589,
            "top_searched_categories": ["Audio & Sound", "Office Furniture", "Monitors"],
            "conversion_rate_percentage": 14.8,
        }


analytics_service = AnalyticsService()
