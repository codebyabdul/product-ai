from typing import Any, AsyncGenerator, Dict, List
from app.models.enums import EventType
from app.streaming.events import StreamEvent


async def format_sse_stream(
    token_generator: AsyncGenerator[str, None],
    genui_data: Optional[Dict[str, Any]] = None,
    suggestions: Optional[List[str]] = None,
) -> AsyncGenerator[str, None]:
    """Wraps token generator into standardized Server-Sent Events."""
    async for token in token_generator:
        event = StreamEvent(
            event=EventType.TEXT_DELTA,
            data={"text": token},
        )
        yield event.to_sse()

    if genui_data:
        yield StreamEvent(
            event=EventType.GENUI_EVENT,
            data=genui_data,
        ).to_sse()

    if suggestions:
        yield StreamEvent(
            event=EventType.SUGGESTION,
            data={"suggestions": suggestions},
        ).to_sse()

    yield StreamEvent(
        event=EventType.DONE,
        data={"status": "completed"},
    ).to_sse()
