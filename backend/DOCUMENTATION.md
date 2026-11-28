# Product AI Backend: Beginner-Friendly Code & Architecture Guide

Welcome! If you are new to FastAPI, clean architecture, or AI-powered backend systems, this guide is designed specifically for you. It explains **what** each part of this codebase does, **why** it was designed this way, and **how data flows** through the system from start to finish.

---

## Table of Contents

1. [The Big Picture (The Restaurant Analogy)](#1-the-big-picture-the-restaurant-analogy)
2. [Why Are the Folders Organized This Way?](#2-why-are-the-folders-organized-this-way)
3. [End-to-End Code Flows (Tracing Real Requests)](#3-end-to-end-code-flows-tracing-real-requests)
   - [Flow A: Fetching Products (`GET /api/v1/products`)](#flow-a-fetching-products-get-apiv1products)
   - [Flow B: Asking the AI for Recommendations (`POST /api/v1/chat`)](#flow-b-asking-the-ai-for-recommendations-post-apiv1chat)
   - [Flow C: Live Streaming Answers (`POST /api/v1/chat/stream`)](#flow-c-live-streaming-answers-post-apiv1chatstream)
4. [Key Concepts Demystified](#4-key-concepts-demystified)
   - [What is Pydantic and Schema Validation?](#what-is-pydantic-and-schema-validation)
   - [What is Dependency Injection (`Depends`)?](#what-is-dependency-injection-depends)
   - [What is the Repository Pattern?](#what-is-the-repository-pattern)
   - [What is Vector Search (Embeddings & Cosine Similarity)?](#what-is-vector-search-embeddings--cosine-similarity)
   - [What is Generative UI (GenUI)?](#what-is-generative-ui-genui)
5. [Directory & File Breakdown](#5-directory--file-breakdown)
6. [How to Add a New Feature (Step-by-Step Tutorial)](#6-how-to-add-a-new-feature-step-by-step-tutorial)

---

## 1. The Big Picture (The Restaurant Analogy)

Think of our backend as a **high-end restaurant**:

```
[Customer (Frontend / Browser)]
              │
              ▼ 1. Request
    ┌───────────────────┐
    │  Waiter (API)     │  app/api/
    └─────────┬─────────┘
              │ 2. Orders order prepared
              ▼
    ┌───────────────────┐
    │  Head Chef        │  app/services/
    │ (Business Logic)  │
    └────┬─────────┬────┘
         │         │ 3. Gets ingredients / asks AI
         ▼         ▼
  ┌────────────┐ ┌────────────────┐
  │   Pantry   │ │ Guest Chef     │  app/ai/ (LiteLLM)
  │ (Database) │ │ (AI Providers) │
  └────────────┘ └────────────────┘
   app/repositories/
```

1. **The Customer**: Sends an HTTP request (like clicking a button on a web page).
2. **The Waiter (`app/api/`)**: Welcomes the request, checks if the customer is allowed in, checks the order format, and hands it over to the chef.
3. **The Head Chef (`app/services/`)**: Knows the recipes! They decide how to combine database records with AI recommendations.
4. **The Pantry Keeper (`app/repositories/`)**: Manages the storage shelves (tables, databases, or memory).
5. **The Guest Specialist (`app/ai/`)**: An external AI expert (like OpenAI GPT-4o, Anthropic Claude, or Google Gemini) who writes natural language responses.

---

## 2. Why Are the Folders Organized This Way?

In simple scripts, people often put routes, database queries, and AI calls all in one 2,000-line file. That quickly becomes messy, hard to test, and easy to break.

Instead, we use **Separation of Concerns (Layered Architecture)**:

| Folder | Name / Layer | Responsibility | Simple Question It Answers |
| :--- | :--- | :--- | :--- |
| `app/models/` | **Domain Enums** | Core constant definitions (roles, statuses, types). | *"What valid states exist?"* |
| `app/schemas/` | **Data Contracts** | Pydantic classes defining incoming and outgoing JSON. | *"What shape must the data be in?"* |
| `app/api/` | **Transport Layer** | FastAPI routers, URL paths, HTTP query/body parsing. | *"Which URL maps to which function?"* |
| `app/services/` | **Business Logic** | Rules, calculations, combining databases with AI. | *"How do we fulfill this business goal?"* |
| `app/repositories/` | **Data Access Layer** | Fetching, storing, updating records (DB / In-Memory). | *"How do we read or write to storage?"* |
| `app/ai/` | **AI & LLM Layer** | Communicating with models, prompt engineering, embeddings. | *"How do we ask the AI model?"* |
| `app/streaming/` | **Streaming Engine** | Server-Sent Events (SSE) for word-by-word streaming. | *"How do we stream tokens live?"* |
| `app/core/` | **Infrastructure** | Settings, secrets, auth tokens, logging, custom errors. | *"What are the system configuration & rules?"* |
| `app/integrations/` | **External Clients** | Connection wrappers for Supabase (DB) and Redis (Cache). | *"How do we talk to external infrastructure?"* |
| `app/utils/` | **Helper Tools** | ID generation (`prod_...`), string cleanup, slugify. | *"What reusable utilities do we need?"* |

---

## 3. End-to-End Code Flows (Tracing Real Requests)

Let's walk through exactly what lines of code run when real requests happen.

### Flow A: Fetching Products (`GET /api/v1/products`)

```mermaid
sequenceDiagram
    autonumber
    actor User as Client / Browser
    participant Main as app/main.py
    participant Router as app/api/v1/endpoints/products.py
    participant Service as app/services/products.py
    participant Repo as app/repositories/products.py

    User->>Main: GET /api/v1/products?query=wireless
    Main->>Router: Forward to list_products()
    Router->>Service: product_service.list_products(filter_params)
    Service->>Repo: product_repository.list_products(filter_params)
    Repo-->>Service: Return matching product list + total count
    Service-->>Router: Format into PaginatedResponse[ProductResponse]
    Router-->>User: 200 OK (JSON with items, total, pages)
```

1. **Request arrives**: The browser calls `GET /api/v1/products?query=wireless`.
2. **`app/main.py`**:
   - The request hits `RequestLoggingMiddleware` (measures elapsed time).
   - Routes through `app.include_router(api_router, prefix="/api/v1")`.
3. **`app/api/v1/endpoints/products.py`**:
   - The function `list_products(...)` receives query parameters (`query`, `min_price`, etc.).
   - Converts them into a clean, typed `ProductFilter` Pydantic object.
4. **`app/services/products.py`**:
   - Calls `product_service.list_products(...)`.
   - Calculates pagination metadata: `total_pages = (total + page_size - 1) // page_size`.
5. **`app/repositories/products.py`**:
   - Filters the internal product storage by title/description matching `"wireless"`.
   - Returns only the requested slice (e.g., page 1, limit 20).
6. **Response sent**: The items are serialized into a `PaginatedResponse` JSON and returned with HTTP 200.

---

### Flow B: Asking the AI for Recommendations (`POST /api/v1/chat`)

This is where the intelligence lives (RAG: Retrieval-Augmented Generation):

```mermaid
sequenceDiagram
    autonumber
    actor User as Client
    participant ChatEndpoint as endpoints/chat.py
    participant ChatService as services/chat.py
    participant Retrieval as services/retrieval.py
    participant EmbedRepo as repositories/embeddings.py
    participant AIProvider as ai/litellm_provider.py
    participant GenUI as services/genui.py

    User->>ChatEndpoint: POST /api/v1/chat {"message": "I need headphones"}
    ChatEndpoint->>ChatService: process_chat(request)
    ChatService->>ChatService: 1. Get or create Conversation ID
    ChatService->>Retrieval: 2. search_relevant_products("I need headphones")
    Retrieval->>EmbedRepo: 3. Cosine similarity against catalog vectors
    EmbedRepo-->>Retrieval: Top matching products (Quantum ANC Headphones)
    Retrieval-->>ChatService: Return ProductResponse objects
    ChatService->>AIProvider: 4. generate_response(system_prompt + product_context, user_msg)
    AIProvider-->>ChatService: Generated advice text
    ChatService->>GenUI: 5. build_product_list_component(products)
    GenUI-->>ChatService: GenUI JSON widget (carousel/cards)
    ChatService-->>ChatEndpoint: ChatResponse (text + GenUI + suggestions)
    ChatEndpoint-->>User: 200 OK (Full structured AI answer)
```

**Step-by-step breakdown**:
1. **User asks**: *"I need headphones with noise cancelling."*
2. **Find or create a conversation**:
   - If `conversation_id` was passed, load it.
   - If not, create a new conversation in `app/repositories/conversations.py`.
3. **Save the user's message**:
   - Added to `app/repositories/messages.py` with `role = "user"`.
4. **Retrieve Relevant Products (RAG)**:
   - Instead of asking the AI about random products it might hallucinate, we convert the user's question into a mathematical vector.
   - `retrieval_service.search_relevant_products()` compares that vector to our catalog's embeddings using **cosine similarity**.
   - It finds our *Quantum ANC Wireless Headphones*!
5. **Prompt Injection**:
   - We inject the real product details (title, price, description) directly into the system prompt:
     ```text
     You are ProductAI...
     Context Products in Store:
     - Quantum ANC Wireless Headphones ($249.99): High-fidelity active noise-cancelling...
     ```
6. **AI Generates Answer**:
   - `LiteLLMProvider` calls OpenAI/Gemini/Anthropic (or falls back to the smart simulator if offline).
7. **Generative UI (GenUI) Payload Creation**:
   - Alongside text, the frontend needs rich interactive UI widgets (product cards, add-to-cart buttons).
   - `genui_service.build_product_list_component()` generates a structured `product_list` widget.
8. **Save & Return**:
   - Assistant's message is saved in history.
   - The final `ChatResponse` with text, UI widget, and follow-up suggestions is sent to the user.

---

### Flow C: Live Streaming Answers (`POST /api/v1/chat/stream`)

When users chat with AI (like ChatGPT), they do not want to wait 5 seconds for the entire response to finish before seeing anything. They want to see tokens **stream in real-time**.

Here is how our SSE (Server-Sent Events) pipeline works:

1. The client opens an HTTP request to `POST /api/v1/chat/stream`.
2. The response header is set to `Content-Type: text/event-stream`.
3. An asynchronous generator in `app/ai/litellm_provider.py` yields words as soon as they arrive from the model.
4. `app/streaming/sse.py` wraps each word into a standard SSE event:
   ```text
   event: text_delta
   data: {"text": "I "}

   event: text_delta
   data: {"text": "recommend "}

   event: text_delta
   data: {"text": "Quantum "}

   event: genui_event
   data: {"type": "product_list", "props": {...}}

   event: done
   data: {"status": "completed"}
   ```
5. The frontend displays the words dynamically without refreshing the page!

---

## 4. Key Concepts Demystified

### What is Pydantic and Schema Validation?
FastAPI uses **Pydantic** to guarantee that data coming in and going out is correct.

- **`ProductCreate`**: What the user sends when adding a product (they don't provide an `id` or `created_at` because the server creates those).
- **`ProductUpdate`**: All fields are optional (users only send what they want to change).
- **`ProductResponse`**: What the server returns to the public (includes `id`, formatted dates, and computed categories).

If someone sends a string for `price`, Pydantic immediately catches it and returns a clean error message without the app crashing.

---

### What is Dependency Injection (`Depends`)?

In `app/api/v1/endpoints/products.py`:
```python
@router.get("")
async def list_products(
    service: ProductService = Depends(get_product_service)
):
```

**Why do we do this?**
Instead of hardcoding `service = ProductService()` inside every endpoint function:
1. **Easy testing**: In tests, we can swap `get_product_service` with a fake mock service without changing any router code.
2. **Reusability**: Shared logic (like checking user authentication tokens in `get_current_user`) can be injected into any endpoint with one line.

---

### What is the Repository Pattern?

Notice that endpoints **never write database queries directly**. They call the **Service**, and the Service calls the **Repository**.

- **Without Repository Pattern**: If we change from in-memory lists to Supabase, we would have to rewrite 15 endpoint files.
- **With Repository Pattern**: We only change `app/repositories/products.py`. The endpoints and services don't care where data is stored!

---

### What is Vector Search (Embeddings & Cosine Similarity)?

Normal search looks for exact keyword matches:
> Query: *"Something for my ears to block sound"*
> Keyword search: Looks for the exact words *"ears"* and *"block"* (and might find nothing).

**Vector Search (Semantic Search)**:
1. An AI model converts the sentence into a list of 1,536 numbers (an **embedding vector**).
2. Words with similar meanings point in similar directions in mathematical space.
3. **Cosine Similarity** measures the angle between two vectors:
   - Score `1.0` = Identical meaning.
   - Score `0.0` = Completely unrelated.
4. The system calculates that *"block sound for ears"* is 89% similar to *"Active Noise-Cancelling Headphones"*, even without matching words!

---

### What is Generative UI (GenUI)?

Traditional chatbots return plain markdown text:
> *"Here is the Quantum Headphone for $249."*

**Generative UI (GenUI)** allows the backend to tell the frontend:
> *"Render an interactive component with ID `prod_1`, a photo gallery, star rating, and a 1-click 'Add to Cart' button."*

Our schemas in `app/schemas/genui.py` provide structured JSON specs that modern frontend frameworks (React, Next.js) can immediately render into interactive UI widgets.

---

## 5. Directory & File Breakdown

| File Path | Description |
| :--- | :--- |
| **`app/main.py`** | FastAPI app initialization, middleware, CORS setup, startup lifespan, health checks. |
| **`app/core/config.py`** | Environment variable management (loads from `.env` using `pydantic-settings`). |
| **`app/core/security.py`** | Password hashing (`hmac + sha256`) and bearer token generation/verification. |
| **`app/core/logging.py`** | Centralized logger configuration (`product_ai` logger). |
| **`app/core/exceptions.py`** | Custom exceptions (`NotFoundException`, `UnauthorizedException`) & JSON error handlers. |
| **`app/core/middleware.py`** | Middleware that tracks request processing time (`X-Process-Time` header). |
| **`app/models/enums.py`** | Standard enum definitions (`RoleEnum`, `MessageType`, `ProductStatus`, etc.). |
| **`app/schemas/`** | Pydantic data schemas: `product.py`, `category.py`, `chat.py`, `genui.py`, etc. |
| **`app/repositories/`** | Data access layer: `products.py`, `categories.py`, `embeddings.py`, `conversations.py`. |
| **`app/services/`** | Business logic: `products.py`, `retrieval.py`, `chat.py`, `genui.py`, `analytics.py`. |
| **`app/ai/base.py`** | Abstract base class defining what any LLM provider must implement. |
| **`app/ai/registry.py`** | Allows switching between providers (`openai`, `anthropic`, `gemini`) dynamically. |
| **`app/ai/litellm_provider.py`** | LiteLLM wrapper that speaks to 100+ LLMs with offline fallback simulation. |
| **`app/ai/prompts/`** | System prompts for persona, product recommendations, and GenUI output formats. |
| **`app/streaming/`** | `events.py` and `sse.py` for Server-Sent Events token streaming. |
| **`app/jobs/indexing.py`** | Background task that iterates over products and computes vector embeddings. |
| **`app/integrations/`** | `supabase.py` and `redis.py` connection clients with graceful fallbacks. |
| **`app/utils/`** | `ids.py` for unique IDs (`prod_abc123`) and `text.py` for slugifying/text cleaning. |
| **`migrations/`** | PostgreSQL/Supabase schema script (`001_initial_schema.sql`) with pgvector extensions. |
| **`tests/`** | Automated tests (`unit/test_utils.py`, `integration/`, `api/test_endpoints.py`). |
| **`scripts/`** | CLI utility scripts (`seed_data.py`, `run_indexing.py`). |

---

## 6. How to Add a New Feature (Step-by-Step Tutorial)

Let's say you want to add a new **Product Reviews** feature:

### Step 1: Create the Schema (`app/schemas/review.py`)
Define what a review looks like:
```python
from pydantic import BaseModel, Field

class ReviewCreate(BaseModel):
    product_id: str
    rating: int = Field(..., ge=1, le=5)
    comment: str

class ReviewResponse(ReviewCreate):
    id: str
```

### Step 2: Create the Repository (`app/repositories/reviews.py`)
Define how reviews are saved and retrieved:
```python
class ReviewRepository:
    def __init__(self):
        self._reviews = {}

    async def add_review(self, review_dict: dict):
        self._reviews[review_dict["id"]] = review_dict
        return review_dict

review_repository = ReviewRepository()
```

### Step 3: Create the Service (`app/services/reviews.py`)
Add business logic (e.g., verifying product exists):
```python
from app.repositories.reviews import review_repository
from app.utils.ids import generate_prefixed_id

class ReviewService:
    async def create_review(self, data):
        review_dict = data.model_dump()
        review_dict["id"] = generate_prefixed_id("rev")
        return await review_repository.add_review(review_dict)

review_service = ReviewService()
```

### Step 4: Create the API Endpoint (`app/api/v1/endpoints/reviews.py`)
Expose it to HTTP:
```python
from fastapi import APIRouter
from app.services.reviews import review_service

router = APIRouter()

@router.post("")
async def create_review(data: ReviewCreate):
    return await review_service.create_review(data)
```

### Step 5: Mount in Router (`app/api/v1/router.py`)
Add one line to `router.py`:
```python
from app.api.v1.endpoints import reviews
api_router.include_router(reviews.router, prefix="/reviews", tags=["Reviews"])
```

That's it! Your new feature automatically gets validation, OpenAPI documentation in `/docs`, error handling, and request logging.
