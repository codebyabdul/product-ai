from app.services.analytics import analytics_service
from app.services.brands import brand_service
from app.services.categories import category_service
from app.services.chat import chat_service
from app.services.conversations import conversation_service
from app.services.embeddings import embedding_service
from app.services.products import product_service
from app.services.retrieval import retrieval_service
from app.services.tags import tag_service


def get_product_service():
    return product_service


def get_brand_service():
    return brand_service


def get_category_service():
    return category_service


def get_tag_service():
    return tag_service


def get_chat_service():
    return chat_service


def get_conversation_service():
    return conversation_service


def get_embedding_service():
    return embedding_service


def get_retrieval_service():
    return retrieval_service


def get_analytics_service():
    return analytics_service
