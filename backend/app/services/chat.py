import json
import re
from typing import Any, AsyncGenerator, Dict, List, Optional, Tuple
from app.ai.prompts.system import DEFAULT_SYSTEM_PROMPT
from app.ai.registry import provider_registry
from app.constants import GET_PRODUCT_DETAILS_FROM_QUERY
from app.core import settings
from app.core.exceptions import NotFoundException
from app.core.logging import logger
from app.integrations.llm_client import llm_client
from app.models.enums import MessageType, RoleEnum
from app.schemas.chat import ChatRequest, ChatResponse, IntentOutput
from app.schemas.conversation import ConversationCreate, MessageCreate
from app.schemas.embedding import VectorSearchQuery
from app.schemas.product import ProductResponse
from app.services.conversations import conversation_service
from app.services.embeddings import embedding_service
from app.services.genui import genui_service
from app.services.retrieval import retrieval_service


class ChatService:
    """Orchestrates RAG, conversation state, LLM generation, and GenUI composition."""

    def __init__(self):
        self.conv_service = conversation_service
        self.retrieval_service = retrieval_service
        self.genui_service = genui_service
        self.embedding_service = embedding_service
        self.settings = settings
        self.llm_client = llm_client

    @staticmethod
    def _parse_intent_output(raw_text: str, fallback_query: str) -> IntentOutput:
        """Parse JSON intent classification from LLM output, stripping optional code fences."""
        cleaned = (raw_text or "").strip()
        cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned, flags=re.IGNORECASE)
        cleaned = re.sub(r"\s*```$", "", cleaned).strip()

        try:
            return IntentOutput.model_validate_json(cleaned)
        except Exception:
            match = re.search(r"\{.*\}", cleaned, flags=re.DOTALL)
            if match:
                try:
                    data = json.loads(match.group(0))
                    return IntentOutput.model_validate(data)
                except Exception:
                    pass

        logger.warning("Failed to parse IntentOutput JSON from LLM response; defaulting to PRODUCT_QUERY.")
        return IntentOutput(intent="PRODUCT_QUERY", description=fallback_query)

    async def fetch_required_details_from_query(self, msg: str) -> IntentOutput:
        """Classify user intent and rewrite product queries for semantic search."""
        prompt = GET_PRODUCT_DETAILS_FROM_QUERY.replace("{{user_query}}", msg)

        if not self.llm_client.is_connected:
            return IntentOutput(intent="PRODUCT_QUERY", description=msg)

        try:
            reply_text = await self.llm_client.generate_response(prompt)
            return self._parse_intent_output(reply_text, fallback_query=msg)
        except Exception as exc:
            logger.warning(f"Intent classification failed ({exc}); falling back to PRODUCT_QUERY.")
            return IntentOutput(intent="PRODUCT_QUERY", description=msg)

    async def compose_llm_msg(
        self,
        messages: List[Dict[str, Any]],
        provider: Optional[str] = None,
        model: Optional[str] = None,
    ) -> str:
        """Generate the final assistant reply from structured chat messages."""
        if self.llm_client.is_connected and (not provider or provider.lower() == "openai"):
            try:
                return await self.llm_client.generate_response(messages, model=model)
            except Exception as exc:
                logger.warning(f"OpenAI llm_client failed ({exc}); falling back to provider registry.")

        llm = provider_registry.get(provider)
        return await llm.generate_response(messages, model=model)

    async def find_products_from_db(self, query: str) -> List[ProductResponse]:
        """Search relevant products from vector storage."""
        if not query or not query.strip():
            return []

        return await self.retrieval_service.search_relevant_products(
            VectorSearchQuery(query=query.strip(), top_k=3, min_score=0.8)
        )

    async def rag_helper(
        self,
        request: ChatRequest,
        query: str,
        history_messages: Optional[List[Dict[str, str]]] = None,
    ) -> Tuple[List[Dict[str, Any]], List[ProductResponse]]:
        """Retrieve relevant products and build RAG-augmented LLM messages."""
        search_query = (query or "").strip() or request.message
        products = await self.find_products_from_db(search_query)

        print(f"rag_helper products ----> ********** ------> ", products)
        print(f"rag_helper products count ----> ********** ------> ", len(products))

        system_content = request.system_prompt or DEFAULT_SYSTEM_PROMPT
        if products:
            product_context = "\n".join(
                [f"- {p.title} (${p.price}): {p.description}" for p in products]
            )
            system_content += f"\n\nContext Products in Store:\n{product_context}"

        messages: List[Dict[str, Any]] = [
            {"role": "system", "content": system_content},
        ]
        if history_messages:
            messages.extend(history_messages)
        messages.append({"role": "user", "content": request.message})
        return messages, products

    async def process_chat(self, request: ChatRequest) -> ChatResponse:
        # 1. Get existing conversation or create a new one cleanly
        conv = None
        if request.conversation_id:
            try:
                conv = await self.conv_service.get_conversation(request.conversation_id)
            except NotFoundException:
                conv = None

        if not conv:
            conv = await self.conv_service.create_conversation(
                ConversationCreate(title=request.message[:60])
            )
        conv_id = conv.id

        history_messages: List[Dict[str, str]] = [
            {
                "role": m.role.value if hasattr(m.role, "value") else str(m.role),
                "content": m.content,
            }
            for m in (conv.messages or [])[-6:]
            if (m.role.value if hasattr(m.role, "value") else str(m.role)) in ("user", "assistant")
        ]

        # 2. Record user message
        user_msg = await self.conv_service.add_message(
            MessageCreate(
                conversation_id=conv_id,
                role=RoleEnum.USER,
                content=request.message,
                message_type=MessageType.TEXT,
            )
        )

        # 3. Classify intent & rewrite query if product-related
        product_details = await self.fetch_required_details_from_query(request.message)

        print(f"product_details from fetch_required_details_from_query are ----> ********** ------> ", product_details)

        products: List[ProductResponse] = []
        if product_details.intent == "PRODUCT_QUERY":
            llm_messages, products = await self.rag_helper(
                request,
                product_details.description or request.message,
                history_messages=history_messages,
            )
        else:
            llm_messages = [
                {"role": "system", "content": request.system_prompt or DEFAULT_SYSTEM_PROMPT},
                *history_messages,
                {"role": "user", "content": request.message},
            ]

        # 4. Generate assistant response
        reply_text = await self.compose_llm_msg(
            llm_messages,
            provider=request.provider,
            model=request.model,
        )

        # 5. Compose GenUI & follow-up suggestions
        genui_data = None
        if request.enable_genui and products:
            genui_data = self.genui_service.build_product_list_component(products).model_dump()

        if len(products) >= 2:
            suggested = [
                f"Compare {products[0].title} and {products[1].title}",
                f"Tell me more about {products[0].title}",
                "Show more budget-friendly options",
            ]
        elif len(products) == 1:
            suggested = [
                f"Tell me more about {products[0].title}",
                f"What are alternatives to {products[0].title}?",
                "Filter by price",
            ]
        else:
            suggested = ["Show featured products", "Compare top audio gear", "Find 4K monitors"]

        msg_metadata: Dict[str, Any] = {}
        if genui_data:
            msg_metadata["genui"] = genui_data
        if suggested:
            msg_metadata["suggested_actions"] = suggested

        assistant_msg = await self.conv_service.add_message(
            MessageCreate(
                conversation_id=conv_id,
                role=RoleEnum.ASSISTANT,
                content=reply_text,
                message_type=MessageType.GENUI if genui_data else MessageType.TEXT,
                metadata=msg_metadata,
            )
        )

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
