from typing import Any, AsyncGenerator, Dict, List, Optional
from app.ai.prompts.system import DEFAULT_SYSTEM_PROMPT
from app.ai.registry import provider_registry
from app.models.enums import MessageType, RoleEnum
from app.schemas.chat import ChatRequest, ChatResponse
from app.schemas.conversation import ConversationCreate, MessageCreate
from app.schemas.embedding import VectorSearchQuery
from app.services.conversations import conversation_service
from app.services.genui import genui_service
from app.services.retrieval import retrieval_service


class ChatService:
    """Orchestrates RAG, conversation state, LLM generation, and GenUI composition."""

    def __init__(self):
        self.conv_service = conversation_service
        self.retrieval_service = retrieval_service
        self.genui_service = genui_service

    async def process_chat(self, request: ChatRequest) -> ChatResponse:
        # 1. Get or create conversation
        if not request.conversation_id:
            conv = await self.conv_service.create_conversation(
                ConversationCreate(title=request.message[:40])
            )
            conv_id = conv.id
        else:
            conv_id = request.conversation_id
            await self.conv_service.get_conversation(conv_id)

        # 2. Record user message
        user_msg = await self.conv_service.add_message(
            MessageCreate(
                conversation_id=conv_id,
                role=RoleEnum.USER,
                content=request.message,
                message_type=MessageType.TEXT,
            )
        )

        # 3. Retrieve relevant product context
        products = await self.retrieval_service.search_relevant_products(
            VectorSearchQuery(query=request.message, top_k=3)
        )

        # 4. Compose LLM messages
        system_content = request.system_prompt or DEFAULT_SYSTEM_PROMPT
        if products:
            product_context = "\n".join(
                [f"- {p.title} (${p.price}): {p.description}" for p in products]
            )
            system_content += f"\n\nContext Products in Store:\n{product_context}"

        llm_messages = [
            {"role": "system", "content": system_content},
            {"role": "user", "content": request.message},
        ]

        # 5. Generate assistant response
        llm = provider_registry.get(request.provider)
        reply_text = await llm.generate_response(llm_messages, model=request.model)

        # 6. Compose GenUI if relevant
        genui_data = None
        if request.enable_genui and products:
            genui_data = self.genui_service.build_product_list_component(products).model_dump()

        assistant_msg = await self.conv_service.add_message(
            MessageCreate(
                conversation_id=conv_id,
                role=RoleEnum.ASSISTANT,
                content=reply_text,
                message_type=MessageType.GENUI if genui_data else MessageType.TEXT,
                metadata={"genui": genui_data} if genui_data else {},
            )
        )

        suggested = ["Compare features", "View top deals", "Filter by price"]

        return ChatResponse(
            conversation_id=conv_id,
            user_message=user_msg,
            assistant_message=assistant_msg,
            genui_payload=genui_data,
            suggested_actions=suggested,
        )

    async def stream_chat(self, request: ChatRequest) -> AsyncGenerator[str, None]:
        llm = provider_registry.get(request.provider)
        messages = [
            {"role": "system", "content": request.system_prompt or DEFAULT_SYSTEM_PROMPT},
            {"role": "user", "content": request.message},
        ]
        async for chunk in llm.stream_response(messages, model=request.model):
            yield chunk


chat_service = ChatService()
