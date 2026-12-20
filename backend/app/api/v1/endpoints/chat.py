from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from app.api.deps import get_chat_service
from app.schemas.chat import ChatRequest, ChatResponse
from app.services.chat import ChatService
from app.streaming.sse import format_sse_stream

router = APIRouter()


@router.post("", response_model=ChatResponse)
async def send_chat_message(
    request: ChatRequest,
    chat_service: ChatService = Depends(get_chat_service),
):
    """Submit a chat message to receive product recommendations and GenUI widgets."""
    return await chat_service.process_chat(request)


# @router.post("/stream")
# async def stream_chat_message(
#     request: ChatRequest,
#     chat_service: ChatService = Depends(get_chat_service),
# ):
#     """Stream AI responses using Server-Sent Events (SSE)."""
#     token_gen = chat_service.stream_chat(request)
#     return StreamingResponse(
#         format_sse_stream(token_gen),
#         media_type="text/event-stream",
#         headers={
#             "Cache-Control": "no-cache",
#             "Connection": "keep-alive",
#             "X-Accel-Buffering": "no",
#         },
#     )
