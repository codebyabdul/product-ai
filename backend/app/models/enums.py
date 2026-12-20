from enum import Enum


class RoleEnum(str, Enum):
    SYSTEM = "system"
    USER = "user"
    ASSISTANT = "assistant"
    TOOL = "tool"


class MessageType(str, Enum):
    TEXT = "text"
    GENUI = "genui"
    PRODUCT_CARD = "product_card"
    PRODUCT_LIST = "product_list"
    COMPARISON = "comparison"
    ERROR = "error"


class ProviderType(str, Enum):
    OPENAI = "openai"
    ANTHROPIC = "anthropic"
    GEMINI = "gemini"
    OLLAMA = "ollama"
    GROQ = "groq"
    CUSTOM = "custom"


class ModelStatus(str, Enum):
    ACTIVE = "active"
    DEPRECATED = "deprecated"
    EXPERIMENTAL = "experimental"


class EventType(str, Enum):
    TEXT_DELTA = "text_delta"
    GENUI_EVENT = "genui_event"
    SUGGESTION = "suggestion"
    SOURCE = "source"
    DONE = "done"
    ERROR = "error"


class ProductStatus(str, Enum):
    ACTIVE = "active"
    DRAFT = "draft"
    OUT_OF_STOCK = "out_of_stock"
    ARCHIVED = "archived"
