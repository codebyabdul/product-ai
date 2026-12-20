import asyncio
from app.main import app
from app.models.enums import RoleEnum
from app.schemas.chat import ChatRequest
from app.services.chat import chat_service


def test_chat_service():
    async def _test():
        req = ChatRequest(message="Recommend high-end headphones")
        res = await chat_service.process_chat(req)
        assert res.conversation_id is not None
        assert res.assistant_message.content is not None
        assert len(res.suggested_actions) > 0

    asyncio.run(_test())


def test_app_routes():
    schema = app.openapi()
    paths = list(schema["paths"].keys())
    assert "/health" in paths
    assert "/api/v1/products" in paths
    assert "/api/v1/brands" in paths
    assert "/api/v1/chat" in paths
    assert "/api/v1/embeddings" in paths
    assert "/api/v1/analytics/overview" in paths
