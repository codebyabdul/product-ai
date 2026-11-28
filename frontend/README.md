# ProductAI — Frontend Application

ProductAI is a modern AI-powered product discovery and conversational recommendation platform built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and **Radix UI / shadcn/ui**.

It delivers conversational e-commerce search with low-latency streaming responses (Server-Sent Events) and safe, interactive **Generative UI (GenUI)** components, alongside a comprehensive administrative suite for managing catalog inventory, vector embeddings, multi-provider LLMs, and retrieval diagnostics.

---

## 🚀 Key Features

1. **Conversational Product Discovery (`/chat`, `/chat/[conversationId]`)**:
   - Natural language queries, hardware spec filters, and contextual comparisons.
   - Streamed assistant responses via Server-Sent Events (SSE) with `AbortController` cancellation.
   - Grounded product facts directly mapped to verified catalog records.
   - Conversation history panel with local and server persistence.

2. **Generative UI (GenUI) Component Registry**:
   - Strictly allow-listed, validated interactive components generated from structured JSON.
   - **Zero arbitrary code execution**: No `eval`, no runtime code injection, no `dangerouslySetInnerHTML`.
   - 15 Allow-listed components: `product_grid`, `product_carousel`, `product_card`, `product_comparison`, `product_specs`, `category_filter`, `brand_filter`, `budget_filter`, `sort_selector`, `price_summary`, `price_chart`, `follow_up_suggestions`, `clarification_form`, `availability_badge`, `source_list`.

3. **Complete Administration Console (`/admin`)**:
   - **Dashboard (`/admin`)**: Catalog stats, active embedding ratios, conversation throughput, and system health.
   - **Product Catalogue (`/admin/products`, `/admin/products/new`, `/admin/products/[productId]`)**: Full CRUD with search, category filtering, status switches, and image previews.
   - **Categories & Tags (`/admin/categories`, `/admin/tags`)**: Taxonomy management with usage metrics.
   - **Embeddings & Vector Index (`/admin/embeddings`)**: Monitor vector embeddings, trigger single or bulk re-indexing.
   - **AI Providers (`/admin/ai-providers`)**: Multi-provider support (OpenAI, Google Gemini, Anthropic Claude, DeepSeek) with secure backend secret delegation.
   - **Model Configuration (`/admin/models`)**: Separate configuration for Chat Generation, Vector Embeddings, Query Rewriting, and Reranking.
   - **AI & Retrieval Playground (`/admin/playground`)**: Test natural language queries with live SSE streaming, inspect retrieved products, inspect raw GenUI payloads, verify Zod schema validation, and render live component previews.
   - **Conversation Monitoring (`/admin/conversations`)**: Dialogue inspector for auditing customer sessions.
   - **Usage & Discovery Analytics (`/admin/analytics`)**: Recharts data visualizations for discovery trends, latency, and click-through metrics.
   - **System Settings (`/admin/settings`)**: Retrieval cosine similarity thresholds and safety guardrails.

4. **Public & Customer Experience**:
   - **Landing Page (`/`)**: Feature showcases, interactive chat preview, and one-click prompt chips.
   - **Product Details (`/products/[productId]`)**: Comprehensive specs table, gallery, and "Ask AI about this" direct action.
   - **Authentication (`/login`, `/signup`, `/account`)**: Role-based access control with one-click Customer and Admin demo switcher.

---

## 🛠️ Technology Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript (Strict Mode)
- **Styling**: Tailwind CSS, CSS variables design tokens (Linear / Vercel modern SaaS aesthetic)
- **Primitives**: Radix UI, Lucide React
- **State Management**: TanStack Query (server state), Zustand (client/comparison/auth state)
- **Forms & Validation**: React Hook Form, Zod
- **Data Visualizations**: Recharts
- **Streaming**: Native `fetch` with `ReadableStream`, `TextDecoder`, and custom SSE chunk parser
- **Testing**: Vitest, React Testing Library, jsdom

---

## 📁 Project Structure

```text
frontend/
├── src/
│   ├── app/
│   │   ├── (customer)/
│   │   │   ├── account/page.tsx
│   │   │   ├── chat/
│   │   │   │   ├── [conversationId]/page.tsx
│   │   │   │   └── page.tsx
│   │   │   └── products/[productId]/page.tsx
│   │   ├── (public)/
│   │   │   ├── login/page.tsx
│   │   │   └── signup/page.tsx
│   │   ├── admin/
│   │   │   ├── ai-providers/page.tsx
│   │   │   ├── analytics/page.tsx
│   │   │   ├── categories/page.tsx
│   │   │   ├── conversations/page.tsx
│   │   │   ├── embeddings/page.tsx
│   │   │   ├── models/page.tsx
│   │   │   ├── playground/page.tsx
│   │   │   ├── products/
│   │   │   │   ├── [productId]/page.tsx
│   │   │   │   ├── new/page.tsx
│   │   │   │   └── page.tsx
│   │   │   ├── settings/page.tsx
│   │   │   ├── tags/page.tsx
│   │   │   ├── layout.tsx
│   │   │   └── page.tsx
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── layout/       # Navbar, AdminSidebar, AdminTopbar, ProtectedRoute
│   │   └── ui/           # Radix/shadcn UI primitives (button, dialog, card, etc.)
│   ├── features/
│   │   ├── auth/         # Auth services, types
│   │   ├── chat/         # SSE parser, chat composer, chat messages, stream service
│   │   ├── genui/        # 15 GenUI components, Zod schemas, registry
│   │   └── products/     # ProductCard, ProductComparison, product services, types
│   ├── lib/
│   │   ├── api/          # Axios client, error normalization, fallback toggle
│   │   ├── query/        # TanStack Query client & provider
│   │   └── utils.ts      # Tailwind class merger & formatting
│   ├── stores/           # Zustand stores (authStore, comparisonStore)
│   └── test/             # Vitest test setup and test suites
├── vitest.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── package.json
└── .env.example
```

---

## ⚡ Getting Started

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Environment Configuration

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Environment variables:
- `NEXT_PUBLIC_APP_NAME`: Application title (default `ProductAI`)
- `NEXT_PUBLIC_API_BASE_URL`: FastAPI backend base URL (default `http://localhost:8000`)
- `NEXT_PUBLIC_ENABLE_MOCK_FALLBACK`: `true` permits mock simulation when backend is offline

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Running Tests

```bash
# Run unit & component test suite
npm run test

# Run TypeScript checks
npm run type-check

# Run production build
npm run build
```

---

## 🛡️ Security & Grounding Guarantees

1. **Client Security**: No LLM secret keys or Supabase service-role keys are stored on or exposed to the client.
2. **Generative UI Guardrails**: Model output cannot inject raw HTML or execute arbitrary scripts. Components are validated strictly with Zod against allow-listed schemas.
3. **Data Grounding**: Product prices, stock availability, ratings, and IDs are grounded in backend catalog records.
