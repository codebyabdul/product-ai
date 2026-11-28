# Product AI Backend

A modular, scalable AI-driven product discovery and conversational shopping backend built with **FastAPI**, **LiteLLM**, **Supabase / pgvector**, and **Server-Sent Events (SSE)**.

## Documentation & Code Architecture

For a detailed, beginner-friendly walkthrough of the codebase, flow diagrams, key concepts, and how to extend it, check out:
- **[DOCUMENTATION.md](file:///Users/abdulrasheed/Projects/product-ai/backend/DOCUMENTATION.md)**: Deep dive into the architecture, request traces (RAG, GenUI, SSE), design patterns, and tutorials.

## Architecture

```text
backend/
├── app/
│   ├── main.py                  # Application entry point & lifespan
│   ├── api/                     # API routers and dependency injection
│   │   ├── deps.py              # Request dependencies & auth checks
│   │   └── v1/
│   │       ├── router.py        # Master v1 router aggregating all endpoints
│   │       └── endpoints/       # auth, products, categories, chat, etc.
│   ├── core/                    # Core configuration, security, exceptions, logging
│   ├── schemas/                 # Pydantic request/response schemas
│   ├── models/                  # Enums and domain models
│   ├── repositories/            # Data access layer (Supabase / In-Memory fallback)
│   ├── services/                # Business logic, retrieval, chat orchestration
│   ├── ai/                      # LLM & Embeddings registry, LiteLLM adapters, prompts
│   ├── streaming/               # SSE event schemas and streaming generators
│   ├── jobs/                    # Asynchronous indexing & maintenance tasks
│   ├── integrations/            # Supabase & Redis clients
│   └── utils/                   # ID generation and text utilities
├── migrations/                  # Database migrations (pgvector schema)
├── scripts/                     # Seeding and utility scripts
├── tests/                       # Unit, integration, and API tests
├── pyproject.toml               # Project metadata & dependencies
└── requirements.txt             # Pip lockfile
```

## Getting Started

### 1. Setup Virtual Environment
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

### 2. Configure Environment Variables
```bash
cp .env.example .env
```

### 3. Run the Development Server
```bash
uvicorn app.main:app --reload --port 8000
```

### 4. Interactive API Documentation
- **Swagger UI**: [http://localhost:8000/docs](http://localhost:8000/docs)
- **ReDoc**: [http://localhost:8000/redoc](http://localhost:8000/redoc)
