import asyncio
from types import SimpleNamespace
from unittest.mock import patch
import pytest

from app.core.exceptions import ConflictException, NotFoundException
from app.repositories import brands as brands_mod
from app.repositories import categories as categories_mod
from app.repositories import embeddings as embeddings_repo_mod
from app.repositories import products as products_mod
from app.repositories import tags as tags_mod
from app.schemas.brand import BrandCreate, BrandUpdate
from app.schemas.category import CategoryCreate, CategoryUpdate
from app.schemas.product import ProductCreate
from app.schemas.tag import TagCreate, TagUpdate
from app.services import embeddings as embeddings_mod
from app.services.brands import BrandService
from app.services.categories import CategoryService
from app.services.products import ProductService
from app.services.tags import TagService


def test_brand_category_tag_services_crud_and_not_found():
    async def _run():
        offline_client = SimpleNamespace(is_connected=False)
        with (
            patch.object(brands_mod, "supabase_client", offline_client),
            patch.object(categories_mod, "supabase_client", offline_client),
            patch.object(tags_mod, "supabase_client", offline_client),
        ):
            brand_svc = BrandService()
            brand_svc.repo = brands_mod.BrandRepository()

            category_svc = CategoryService()
            category_svc.repo = categories_mod.CategoryRepository()

            tag_svc = TagService()
            tag_svc.repo = tags_mod.TagRepository()

            # Brand CRUD
            created_brand = await brand_svc.create_brand(BrandCreate(name="KeyCraft", category="Peripherals"))
            assert (await brand_svc.get_brand(created_brand.id)).name == "KeyCraft"
            updated_brand = await brand_svc.update_brand(created_brand.id, BrandUpdate(is_active=False))
            assert updated_brand.is_active is False
            assert await brand_svc.delete_brand(created_brand.id) is True
            with pytest.raises(NotFoundException):
                await brand_svc.get_brand(created_brand.id)
            with pytest.raises(NotFoundException):
                await brand_svc.delete_brand("brand_missing")

            # Category CRUD
            created_cat = await category_svc.create_category(CategoryCreate(name="Keyboards"))
            assert (await category_svc.get_category(created_cat.id)).name == "Keyboards"
            updated_cat = await category_svc.update_category(created_cat.id, CategoryUpdate(name="Mechanical Keyboards"))
            assert updated_cat.name == "Mechanical Keyboards"
            assert await category_svc.delete_category(created_cat.id) is True
            with pytest.raises(NotFoundException):
                await category_svc.get_category(created_cat.id)
            with pytest.raises(NotFoundException):
                await category_svc.update_category("cat_missing", CategoryUpdate(name="X"))

            # Tag CRUD
            created_tag = await tag_svc.create_tag(TagCreate(name="Hot-Swappable"))
            assert await tag_svc.get_tags([created_tag.id]) == ["Hot-Swappable"]
            updated_tag = await tag_svc.update_tag(created_tag.id, TagUpdate(name="Tactile"))
            assert updated_tag.name == "Tactile"
            assert await tag_svc.delete_tag(created_tag.id) is True
            with pytest.raises(NotFoundException):
                await tag_svc.get_tags([created_tag.id])
            with pytest.raises(NotFoundException):
                await tag_svc.delete_tag("tag_missing")

    asyncio.run(_run())


def test_product_repository_duplicate_check():
    async def _run():
        offline_client = SimpleNamespace(is_connected=False)
        with (
            patch.object(brands_mod, "supabase_client", offline_client),
            patch.object(tags_mod, "supabase_client", offline_client),
            patch.object(products_mod, "supabase_client", offline_client),
        ):
            tag_repo = tags_mod.TagRepository()
            with patch.object(products_mod, "tag_repository", tag_repo):
                repo = products_mod.ProductRepository()
                await repo.create(
                    ProductCreate(
                        title="Unique Studio Mic",
                        slug="unique-studio-mic",
                        sku="MIC-001",
                        description="Broadcast condenser mic.",
                        price=199.0,
                        category_id="cat_audio",
                        brand_id="brand_aurasound",
                        tag_ids=["tag_1"],
                    )
                )

                # Duplicate slug (derived or explicit)
                with pytest.raises(ConflictException, match="slug"):
                    await repo.create(
                        ProductCreate(
                            title="Different Title",
                            slug="unique-studio-mic",
                            description="Another mic.",
                            price=99.0,
                            category_id="cat_audio",
                            brand_id="brand_aurasound",
                            tag_ids=["tag_1"],
                        )
                    )

                # Duplicate SKU (case-insensitive)
                with pytest.raises(ConflictException, match="SKU"):
                    await repo.create(
                        ProductCreate(
                            title="Another Mic",
                            sku="mic-001",
                            description="Another mic.",
                            price=99.0,
                            category_id="cat_audio",
                            brand_id="brand_aurasound",
                            tag_ids=["tag_1"],
                        )
                    )

                # Duplicate title (case-insensitive) with a different slug
                with pytest.raises(ConflictException, match="title"):
                    await repo.create(
                        ProductCreate(
                            title="unique studio mic",
                            slug="unique-studio-mic-v2",
                            description="Another mic.",
                            price=99.0,
                            category_id="cat_audio",
                            brand_id="brand_aurasound",
                            tag_ids=["tag_1"],
                        )
                    )

    asyncio.run(_run())


def test_product_service_requires_brand_category_tags_before_embedding():
    async def _run():
        offline_client = SimpleNamespace(is_connected=False)
        with (
            patch.object(brands_mod, "supabase_client", offline_client),
            patch.object(categories_mod, "supabase_client", offline_client),
            patch.object(tags_mod, "supabase_client", offline_client),
            patch.object(products_mod, "supabase_client", offline_client),
            patch.object(embeddings_repo_mod, "supabase_client", offline_client),
            patch.object(embeddings_mod, "gemini_llm_client", offline_client),
        ):
            brand_repo = brands_mod.BrandRepository()
            cat_repo = categories_mod.CategoryRepository()
            tag_repo = tags_mod.TagRepository()

            with (
                patch.object(products_mod, "brand_repository", brand_repo),
                patch.object(products_mod, "category_repository", cat_repo),
                patch.object(products_mod, "tag_repository", tag_repo),
            ):
                svc = ProductService()
                svc.repo = products_mod.ProductRepository()
                svc.brand_service = BrandService()
                svc.brand_service.repo = brand_repo
                svc.category_service = CategoryService()
                svc.category_service.repo = cat_repo
                svc.tag_service = TagService()
                svc.tag_service.repo = tag_repo

                # Missing tag_id should fail before embedding generation
                with pytest.raises(NotFoundException):
                    await svc.create_product(
                        ProductCreate(
                            title="Valid Audio Product",
                            description="Noise cancelling headphones",
                            price=299.0,
                            brand_id="brand_aurasound",
                            category_id="cat_audio",
                            tag_ids=["tag_missing"],
                        )
                    )

                created = await svc.create_product(
                    ProductCreate(
                        title="Valid Audio Product",
                        description="Noise cancelling headphones",
                        price=299.0,
                        brand_id="brand_aurasound",
                        category_id="cat_audio",
                        tag_ids=["tag_1"],
                    )
                )
                assert created.brand is not None and created.brand.name == "AuraSound"
                assert created.category is not None and created.category.name == "Audio & Sound"
                assert [t.name for t in created.tags] == ["Wireless"]
                assert created.indexing_status == "INDEXED"
                assert created.embedding_id == f"emb_{created.id}"
                assert created.id in svc.embedding_repository._vectors

                # Deleting product also cleans up its embedding
                assert await svc.delete_product(created.id) is True
                assert created.id not in svc.embedding_repository._vectors

    asyncio.run(_run())


def test_openrouter_embedding_and_openai_llm_clients():
    from unittest.mock import AsyncMock, MagicMock
    from app.ai.embeddings.openrouter import OpenRouterEmbeddingProvider
    from app.integrations.gemini_llm_client import gemini_llm_client
    from app.integrations.llm_client import LLMClientWrapper
    from app.schemas.embedding import EmbeddingRequest

    async def _run():
        # 1. Gemini client moved to gemini_llm_client
        assert hasattr(gemini_llm_client, "generate_response")

        # 2. OpenRouterEmbeddingProvider calls /embeddings with nvidia/nemotron-3-embed-1b:free
        fake_vec = [0.01] * 2048
        mock_emb_resp = MagicMock()
        mock_emb_resp.raise_for_status = MagicMock()
        mock_emb_resp.json.return_value = {
            "data": [{"index": 0, "embedding": fake_vec}]
        }

        mock_http = AsyncMock()
        mock_http.__aenter__.return_value = mock_http
        mock_http.post.return_value = mock_emb_resp

        with patch("app.ai.embeddings.openrouter.httpx.AsyncClient", return_value=mock_http):
            provider = OpenRouterEmbeddingProvider(
                api_key="or-test-key",
                model="nvidia/nemotron-3.5-embed-1b:free",
                base_url="https://openrouter.ai/api/v1",
            )
            vectors = await provider.embed_texts(["Wireless headphones"])
            assert len(vectors) == 1
            assert len(vectors[0]) == 2048
            call_kwargs = mock_http.post.call_args
            assert call_kwargs.args[0] == "https://openrouter.ai/api/v1/embeddings"
            assert call_kwargs.kwargs["json"]["model"] == "nvidia/nemotron-3.5-embed-1b:free"

        # 3. EmbeddingService routes to Gemini (768 dims) when gemini_llm_client is connected
        gemini_vec = [0.02] * 768
        mock_provider = AsyncMock()
        mock_provider.embed_texts.return_value = [gemini_vec]
        svc = embeddings_mod.EmbeddingService()
        svc.config = SimpleNamespace(
            EMBEDDING_MODEL="gemini-embedding-2",
        )
        online_gemini = SimpleNamespace(is_connected=True)
        with (
            patch.object(embeddings_mod, "gemini_llm_client", online_gemini),
            patch.object(svc.registry, "get", return_value=mock_provider),
        ):
            res = await svc.generate_embeddings(EmbeddingRequest(data="Headphones"))
            assert res.model == "gemini-embedding-2"
            assert res.dimensions == 768
            assert len(res.embeddings[0]) == 768

        # 4. OpenAI LLMClientWrapper defaults to gpt-4.1-mini
        mock_chat_resp = MagicMock()
        mock_chat_resp.raise_for_status = MagicMock()
        mock_chat_resp.json.return_value = {
            "choices": [{"message": {"content": "OpenAI reply"}}]
        }
        mock_chat_http = AsyncMock()
        mock_chat_http.__aenter__.return_value = mock_chat_http
        mock_chat_http.post.return_value = mock_chat_resp

        with patch("app.integrations.llm_client.httpx.AsyncClient", return_value=mock_chat_http):
            openai_client = LLMClientWrapper()
            openai_client._api_key = "sk-test"
            openai_client._is_connected = True
            openai_client._default_model = "gpt-4.1-mini"
            reply = await openai_client.generate_response("Hello")
            assert reply == "OpenAI reply"
            chat_call = mock_chat_http.post.call_args
            assert chat_call.args[0] == "https://api.openai.com/v1/chat/completions"
            assert chat_call.kwargs["json"]["model"] == "gpt-4.1-mini"

    asyncio.run(_run())


def test_chat_service_intent_and_rag_flow():
    from unittest.mock import AsyncMock
    from app.repositories import conversations as conv_mod
    from app.repositories import messages as msg_mod
    from app.schemas.chat import ChatRequest, ChatResponse
    from app.schemas.product import ProductResponse
    from app.services.chat import ChatService
    from app.services.conversations import ConversationService

    async def _run():
        offline_client = SimpleNamespace(is_connected=False)
        with (
            patch.object(conv_mod, "supabase_client", offline_client),
            patch.object(msg_mod, "supabase_client", offline_client),
        ):
            conv_repo = conv_mod.ConversationRepository()
            msg_repo = msg_mod.MessageRepository()
            conv_svc = ConversationService()
            conv_svc.conv_repo = conv_repo
            conv_svc.msg_repo = msg_repo

            svc = ChatService()
            svc.conv_service = conv_svc

            sample_product = ProductResponse(
                id="prod_1",
                title="Sony WH-1000XM5",
                description="Wireless noise-canceling headphones",
                price=349.99,
            )
            svc.retrieval_service = SimpleNamespace(
                search_relevant_products=AsyncMock(return_value=[sample_product])
            )

            # 1. PRODUCT_QUERY with markdown-fenced JSON intent output
            mock_llm = SimpleNamespace(
                is_connected=True,
                generate_response=AsyncMock(
                    side_effect=[
                        '```json\n{"intent": "PRODUCT_QUERY", "description": "wireless ANC headphones"}\n```',
                        "Check out the Sony WH-1000XM5 for $349.99.",
                    ]
                ),
            )
            svc.llm_client = mock_llm

            res = await svc.process_chat(ChatRequest(message="Suggest good headphones"))
            assert isinstance(res, ChatResponse)
            assert res.assistant_message.content == "Check out the Sony WH-1000XM5 for $349.99."
            assert res.genui_payload is not None
            assert res.genui_payload["component"]["props"]["items"][0]["id"] == "prod_1"
            svc.retrieval_service.search_relevant_products.assert_awaited_once()

            # 2. NOT_PRODUCT_QUERY skips retrieval and GenUI
            svc.retrieval_service.search_relevant_products.reset_mock()
            mock_llm.generate_response = AsyncMock(
                side_effect=[
                    '{"intent": "NOT_PRODUCT_QUERY", "description": ""}',
                    "Hello! How can I help you today?",
                ]
            )
            res2 = await svc.process_chat(
                ChatRequest(conversation_id=res.conversation_id, message="Hi there!")
            )
            assert res2.assistant_message.content == "Hello! How can I help you today?"
            assert res2.genui_payload is None
            svc.retrieval_service.search_relevant_products.assert_not_called()

    asyncio.run(_run())

