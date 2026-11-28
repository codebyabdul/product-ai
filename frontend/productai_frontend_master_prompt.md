# ProductAI — Complete Frontend Development Prompt

## 1. Project Overview

You are a senior frontend architect and product-minded UI engineer. Build the complete frontend for **ProductAI**, a modern AI-powered product discovery and recommendation platform.

ProductAI allows customers to search for products using natural language, ask follow-up questions, compare products, explore recommendations, and interact with rich **Generative UI (GenUI)** components inside an AI chat experience.

The application also includes an admin dashboard where administrators manage products, categories, product data, AI providers/models, embeddings, conversations, and analytics.

Build a polished, production-minded application—not a static mockup. Use realistic sample data where backend endpoints are not yet available, but isolate mock data behind service modules so it can be replaced cleanly by real APIs.

### Core product goals

1. Deliver a fast, intuitive AI product-discovery experience.
2. Support streamed AI responses.
3. Render safe, interactive GenUI components from structured AI output.
4. Support multiple LLM providers without coupling the UI to one provider.
5. Provide a complete admin experience for managing the product catalogue and AI configuration.
6. Keep the frontend modular, accessible, responsive, testable, and maintainable.

---

## 2. Required Technology Stack

Use the following stack unless a strong technical reason requires an alternative. Explain any proposed deviation before implementing it.

### Framework and language

- Next.js using the App Router.
- React.
- TypeScript with strict mode enabled.
- Tailwind CSS.
- shadcn/ui for foundational UI components.
- Radix UI primitives where appropriate.
- Lucide React for icons.

### State and data

- TanStack Query for server state, caching, mutations, and request lifecycle.
- Zustand for small pieces of shared client/UI state only.
- React Hook Form for forms.
- Zod for form and API-payload validation.
- Axios for ordinary REST API requests, unless native `fetch` is more appropriate.
- Use native `fetch` for streaming chat requests so the response body can be consumed with `ReadableStream`.

### UI and visualization

- TanStack Table for data-heavy tables.
- Recharts for charts.
- React Markdown for rendering assistant Markdown.
- Use a safe syntax-highlighting solution only where needed.
- Use date-fns for date formatting.
- Use a toast system compatible with shadcn/ui.

### Backend and integrations

The frontend communicates with a Python/FastAPI backend.
The backend uses Supabase for application data and authentication-related services, and supports multiple LLM providers through a provider abstraction.

Do not call LLM providers directly from the browser. All AI requests must go through the backend.

### Testing

- Vitest for unit and component tests.
- React Testing Library.
- Playwright for critical end-to-end flows.

---

## 3. Product Roles and Access

Support at least these roles:

- **Admin**: full access to administration features.
- **Customer**: access to the customer-facing product discovery and chat experience.

Implement route protection and role-aware navigation. Do not rely on hiding navigation items as the only security control. The backend remains the source of truth for authorization.

If the backend returns `401`, handle authentication expiry and redirect appropriately. If it returns `403`, show a clear access-denied state.

---

## 4. Design Direction

Create a high-quality SaaS interface inspired by the clarity and polish of products such as Linear, Vercel, Perplexity, and ChatGPT. Do not copy their branding or exact layouts.

### Visual principles

- Clean, modern, minimal interface.
- Strong information hierarchy.
- Comfortable whitespace and consistent spacing.
- Subtle borders and restrained shadows.
- Rounded corners, but avoid excessive pill-shaped UI.
- Clear hover, focus, active, disabled, loading, and error states.
- Professional typography.
- Responsive layouts for desktop, tablet, and mobile.
- Light theme as the primary theme; structure the design tokens so dark mode can be added consistently.
- Use a restrained blue/indigo accent palette for primary actions and AI-related highlights.
- Avoid visual clutter, excessive gradients, and unnecessary animation.

### Admin layout

- Fixed or collapsible left sidebar on desktop.
- Main content area with page title, description, breadcrumbs where useful, and primary actions.
- Top bar with global search where relevant, notifications placeholder, theme control, and user menu.
- On mobile, sidebar becomes a drawer.
- Tables and forms must remain usable on smaller screens.

### Customer layout

- Clean public landing page.
- Chat experience should be the main product experience.
- Conversation history in a collapsible side panel on desktop.
- Main chat content should have a readable maximum width.
- Composer fixed or sticky near the bottom of the chat viewport.
- Product cards and comparison components must adapt to narrow screens.

### Design system

Create reusable tokens and shared components for:

- Colors.
- Typography.
- Spacing.
- Border radius.
- Shadows.
- Container widths.
- Breakpoints.
- Focus rings.
- Semantic status colors.

Do not hard-code one-off styling repeatedly across pages.

---

## 5. Application Routes

Use Next.js App Router and route groups where appropriate.

### Public and customer routes

- `/` — ProductAI landing page.
- `/login` — Sign-in page.
- `/signup` — Registration page, if enabled.
- `/chat` — New chat experience.
- `/chat/[conversationId]` — Existing conversation.
- `/products/[productId]` — Product detail page.
- `/account` — Customer account and preferences.

### Admin routes

- `/admin` — Admin dashboard.
- `/admin/products` — Product catalogue.
- `/admin/products/new` — Create product.
- `/admin/products/[productId]` — Product detail/edit.
- `/admin/categories` — Category management.
- `/admin/tags` — Tag management, if tags are managed separately.
- `/admin/embeddings` — Embedding/indexing status and configuration.
- `/admin/ai-providers` — Provider configuration.
- `/admin/models` — Model selection and model configuration.
- `/admin/playground` — AI and retrieval playground, including GenUI preview.
- `/admin/conversations` — Conversation monitoring.
- `/admin/analytics` — Usage and product discovery analytics.
- `/admin/settings` — Application settings.

Create a route map and implement consistent loading, empty, error, and not-found states.

---

## 6. Landing Page

Build a polished landing page that clearly explains ProductAI.

### Required sections

1. Navigation bar with logo, product links, sign-in, and primary CTA.
2. Hero section:
   - Headline explaining natural-language product discovery.
   - Short supporting description.
   - Primary CTA to start exploring.
   - Secondary CTA to learn more, if appropriate.
   - A visually compelling preview of the chat experience.
3. Example prompts:
   - “Find a lightweight laptop for programming under $1,000.”
   - “Compare these two wireless headphones.”
   - “Recommend a monitor for a home office.”
4. Feature section:
   - Natural-language product search.
   - Context-aware recommendations.
   - Product comparisons.
   - Rich interactive responses.
5. How it works section.
6. Footer with relevant links.

The page must be responsive and avoid unsupported claims about the product.

---

## 7. Authentication and Account Experience

Implement the frontend authentication flow using the configured Supabase Auth integration or the backend's agreed authentication contract.

Required screens and states:

- Login form.
- Signup form if registration is enabled.
- Form validation.
- Password visibility toggle.
- Loading and submission states.
- Authentication error feedback.
- Logout.
- Session-aware navigation.
- Protected routes.
- Account menu.

Do not expose Supabase service-role keys or other secrets in client-side code. Use only public client configuration in the browser. Follow the project's agreed session and cookie strategy.

---

## 8. Admin Dashboard

The admin dashboard should provide a useful overview of the system.

### Summary cards

- Total products.
- Active products.
- Total categories.
- Indexed products.
- Pending/failed embedding jobs.
- Total conversations.
- AI request volume, if available.

### Charts and activity

- Product creation over time.
- Chat/conversation activity over time.
- Most searched categories.
- Most frequently recommended products.
- Provider/model usage, if the backend exposes it.

### Recent activity

Show recent product updates, indexing jobs, and relevant system activity.

All metrics must come from API data when available. Use clearly labelled mock data only during development.

---

## 9. Product Catalogue Management

Build a complete product management workflow.

### Product list

Include:

- Search by product name or identifier.
- Filters for category, status, brand, and other useful metadata.
- Sorting.
- Pagination.
- Row selection where bulk actions are supported.
- Product thumbnail.
- Product name.
- Brand.
- Category.
- Price, when available.
- Status.
- Last updated date.
- Actions menu.

Support these states:

- Loading skeleton.
- Empty catalogue.
- No search results.
- API error.
- Normal populated list.

### Create and edit product

Use React Hook Form and Zod.

Suggested fields:

- Product name.
- Slug or product identifier.
- Short description.
- Full description.
- Brand.
- Category.
- Tags.
- Price.
- Currency.
- Product URL.
- Image URL or image upload, depending on backend support.
- Availability/status.
- Product attributes/specifications.
- Additional metadata.

interface Product {
  id: string;
  sku: string;
  slug: string;
  name: string;
  brand: {
    id: string;
    name: string;
  };
  category: {
    id: string;
    name: string;
    slug: string;
  };
  tags: string[];
  short_description: string;
  description: string;
  price: {
    amount: number;
    currency: string;
    original_amount?: number;
    discount_percentage?: number;
  };
  images: ProductImage[];
  specifications: Record<string, unknown>;
  attributes: Record<string, unknown>;
  availability: ProductAvailability;
  rating?: ProductRating;
  product_url: string;
  embedding: EmbeddingStatus;
  search_content?: string;
  status: "active" | "draft" | "archived";
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

Requirements:

- Clear required/optional field indicators.
- Inline validation.
- Useful field descriptions.
- Save and cancel actions.
- Prevent accidental loss of unsaved changes.
- Display API validation errors next to relevant fields where possible.
- Support create, view, edit, and delete/archive flows according to backend capabilities.

### Product detail

Show:

- Product image and core details.
- Description.
- Specifications.
- Category and tags.
- Indexing/embedding status.
- Created and updated timestamps.
- Edit action.
- Re-index action, if supported.
- Related activity, if available.

Confirm destructive actions using a dialog.

---

## 10. Categories and Tags

Build category and tag management screens.

### Categories

- List categories.
- Search categories.
- Create and edit category.
- Delete category only when permitted by backend rules.
- Show product count per category if available.
- Support parent/child categories if the data model supports hierarchy.

### Tags

- List and search tags.
- Create, rename, and delete tags.
- Show usage count if available.
- Support selecting tags from product forms.

Use optimistic updates only where safe and roll back on failure.

---

## 11. Embeddings and Indexing

Create an admin page that explains and exposes indexing status without requiring administrators to understand vector database internals.

### Overview

Display:

- Total products.
- Indexed products.
- Pending products.
- Failed products.
- Last indexing run.
- Current embedding provider/model, if available.

### Product indexing table

Include:

- Product name/ID.
- Indexing status.
- Last indexed timestamp.
- Error summary, if failed.
- Retry/re-index action.

### Actions

- Trigger indexing for one product.
- Trigger bulk indexing, if supported.
- Retry failed jobs.
- Refresh status.

Show progress and meaningful feedback. Do not imply that a job succeeded until the backend confirms success.

---

## 12. AI Providers and Model Configuration

ProductAI must support multiple LLM providers. The frontend must not assume OpenAI is the only provider.

### Provider management

Build a provider configuration page that can display supported providers such as:

- OpenAI.
- Google Gemini.
- DeepSeek.
- Anthropic Claude.
- Other providers exposed by the backend.

Provider availability must be driven by backend configuration/capabilities, not by a hard-coded assumption.

For each provider, display:

- Provider name.
- Connection/configuration status.
- Enabled/disabled state.
- Available models, if returned by the backend.
- Default model, if configured.
- Relevant capability metadata, if available.

### Security requirements

- Never ask the browser to store provider secret keys in local storage or expose them in client-side code.
- Prefer backend-managed secrets.
- If a key-entry workflow is required, submit it directly over HTTPS to a protected backend endpoint and never return the secret value to the UI.
- After saving, show only a masked value or configured status.
- Do not log secrets.

### Model selection

Allow an administrator to configure the model used for supported tasks, such as:

- Chat generation.
- Query rewriting, if supported.
- Embedding generation.
- Reranking, if supported.

Keep embedding-model configuration separate from chat-generation-model configuration because they may have different providers and capabilities.

The UI should display the active configuration and clearly communicate when a model is unavailable or misconfigured.

---

## 13. AI Playground

Build an admin playground for testing retrieval and model behavior.

### Playground layout

A useful three-part layout:

1. Configuration panel:
   - Provider.
   - Model.
   - Retrieval settings exposed by the backend.
   - Optional category or metadata filters.
2. Prompt/chat area:
   - User query input.
   - Submit button.
   - Streaming response.
   - Clear conversation action.
3. Inspection panel:
   - Retrieved products.
   - Similarity/relevance metadata if exposed.
   - Sources used.
   - Timing and token usage if available.
   - Structured GenUI payload and validation result.

### Playground requirements

- Allow the admin to test natural-language product questions.
- Show the selected provider/model.
- Show retrieval results separately from the generated answer.
- Show loading, streaming, error, and cancellation states.
- Provide a way to inspect the structured GenUI response.
- Provide a rendered preview of supported GenUI components.
- Do not expose hidden chain-of-thought or private internal reasoning. Show only appropriate diagnostics such as retrieved records, model configuration, timings, and validation outcomes.

---

## 14. Customer Chat Experience

This is the most important customer-facing feature. Give it the highest level of UI polish.

### Chat layout

Desktop:

- Collapsible left sidebar for conversation history.
- Main conversation panel.
- Optional product/context panel when useful.
- Composer anchored near the bottom.

Mobile:

- Conversation history accessible through a drawer.
- Main chat takes full width.
- Composer remains easy to reach and does not cover messages.
- Product cards and comparison tables adapt to mobile.

### Conversation history

Include:

- New chat button.
- List of past conversations.
- Conversation title.
- Last activity time.
- Active conversation state.
- Rename conversation, if supported.
- Delete conversation, if supported, with confirmation.
- Search history, if supported.

### Chat messages

Support:

- User messages.
- Assistant messages.
- Assistant Markdown.
- Product recommendations.
- Product cards.
- Comparison tables.
- Follow-up questions.
- Sources/references.
- Error messages.
- Streaming state.
- Retry action where supported.

### Composer

Include:

- Multiline text input.
- Send button.
- Enter to send and Shift+Enter for newline.
- Disabled state while a request cannot be submitted.
- Stop-generation button while streaming.
- Character/length handling if the backend has a limit.
- Suggested prompts when the conversation is empty.
- Clear focus and keyboard accessibility.

Do not clear the user's text if a request fails.

### Chat interaction behavior

1. User submits a question.
2. Create or identify the conversation.
3. Add the user message immediately.
4. Add an assistant placeholder with a loading/status state.
5. Send the request to the FastAPI backend.
6. Consume the streamed response.
7. Update the assistant message incrementally as events arrive.
8. Render product results and GenUI components when complete, validated payloads arrive.
9. Persist or refresh conversation state using the backend contract.
10. On completion, enable the composer and show appropriate actions.

Support cancellation with `AbortController`. When the user stops generation, cancel the request and leave the conversation in a consistent state.

---

## 15. Streaming Response Implementation

Use Server-Sent Events (SSE) over a `fetch()` request with a readable response body, unless the backend contract specifies another compatible streaming protocol.

A POST-based `fetch` stream is preferred over native `EventSource` because the frontend may need to send a request body and authentication headers.

### Suggested request

`POST /api/v1/chat/stream`

Example request body:

```json
{
  "conversation_id": "optional-conversation-id",
  "message": "Find me a laptop for software development under $1500",
  "model": "configured-model-id",
  "filters": {
    "category_ids": [],
    "brand_ids": []
  }
}
```

The actual API contract must be confirmed with the backend. Keep request/response types in one shared frontend API-types area.

### Suggested event types

The backend may emit events such as:

- `status`
- `token`
- `products`
- `genui`
- `sources`
- `done`
- `error`

Example conceptual events:

```text
event: status
data: {"status":"searching_products"}

event: products
data: {"items":[{"id":"product-123","name":"Example product"}]}

event: token
data: {"text":"I found a few options..."}

event: genui
data: {"components":[{"type":"product_grid","data":{"product_ids":["product-123"]}}]}

event: done
data: {"conversation_id":"conversation-123"}
```

These are illustrative. Align the final parser and TypeScript types with the actual FastAPI event contract.

### Stream parser requirements

Implement a reusable streaming utility that:

- Reads from `response.body` using `ReadableStream`.
- Uses `TextDecoder` with streaming mode.
- Buffers incomplete chunks.
- Handles multiple events in one network chunk.
- Handles one event split across multiple chunks.
- Parses event names and JSON data safely.
- Flushes the decoder at the end.
- Handles malformed events without crashing the entire chat.
- Handles empty chunks and stream termination.
- Handles HTTP errors before reading the stream.
- Handles network failures.
- Handles abort/cancellation.
- Avoids adding duplicate content.
- Exposes typed callbacks or typed events to the chat layer.

Do not assume that one network chunk equals one SSE event or one token.

### UI streaming behavior

- Show a subtle “Searching products…” status while retrieval is in progress.
- Show “Generating response…” when generation begins.
- Append text incrementally.
- Keep the view scrolled to the bottom while the user is already following the latest response.
- Do not force-scroll if the user has manually scrolled up to read earlier messages.
- Display retrieved products in a dedicated section or inline component.
- Render GenUI only after the payload has been fully received and validated.
- Show a recoverable error state if the stream fails.
- Preserve any already received response text when appropriate.

---

## 16. Generative UI (GenUI) — Required Feature

Generative UI is a core feature of ProductAI. The assistant should be able to return both normal conversational text and structured UI components that the frontend renders.

### Critical architecture rule

**Do not allow the LLM to generate arbitrary React, JavaScript, HTML, CSS, or executable code.**

The model must return structured JSON describing which approved component to render and the data needed by that component.

The frontend owns the component registry, layout, styling, validation, and interactions.

### Supported component registry

Build a typed, allow-listed component registry. Start with components such as:

1. `product_grid` — Grid of product cards.
2. `product_carousel` — Horizontal product carousel.
3. `product_card` — Single product card.
4. `product_comparison` — Product comparison table.
5. `product_specs` — Product specifications.
6. `category_filter` — Category filter.
7. `brand_filter` — Brand selector.
8. `budget_filter` — Price/budget range control.
9. `sort_selector` — Sort options.
10. `price_summary` — Price summary or range.
11. `price_chart` — Price visualization when trusted data exists.
12. `follow_up_suggestions` — Suggested next questions.
13. `clarification_form` — Structured clarification questions.
14. `availability_badge` — Availability display, when the backend supplies availability.
15. `source_list` — Sources or product references.

Do not implement every component as one large conditional in the chat page. Keep each component in its own module and register it in a central GenUI registry.

### Suggested structured response

Use a schema conceptually similar to:

```json
{
  "message": "Here are some laptops that match your requirements.",
  "ui": [
    {
      "id": "recommended-products",
      "type": "product_grid",
      "data": {
        "title": "Recommended laptops",
        "product_ids": ["product-101", "product-102"]
      }
    },
    {
      "id": "next-steps",
      "type": "follow_up_suggestions",
      "data": {
        "suggestions": [
          "Compare battery life",
          "Show lightweight options",
          "Find options under $1000"
        ]
      }
    }
  ]
}
```

The backend may use a different schema, but the frontend contract must remain typed, versioned, and validated.

### GenUI validation and rendering

- Define TypeScript types for every supported component.
- Validate incoming payloads with Zod.
- Reject unknown component types.
- Validate required fields and field types.
- Enforce reasonable array lengths and string limits.
- Treat all incoming model-generated text as untrusted content.
- Never use `dangerouslySetInnerHTML` for model output.
- Never use `eval`, dynamic code execution, or runtime imports based on model output.
- Render only components in the allow-list.
- If one component is invalid, show a safe fallback or omit that component without crashing the full conversation.
- Log non-sensitive validation diagnostics for development/admin inspection.

### Grounding and trusted product data

Product IDs, prices, availability, URLs, specifications, and other factual product fields must come from trusted backend/product records.

Do not trust the LLM to invent product IDs, prices, ratings, specifications, or availability.

Prefer receiving product IDs from the GenUI payload and resolving them against product data already returned by the backend or fetching them through an authorized product endpoint.

If the backend returns a product object directly, validate it against the frontend product schema and treat the backend as the source of truth.

### GenUI interactions

Interactive components must use predefined action types. Examples:

- `view_product`
- `compare_products`
- `filter_products`
- `sort_products`
- `ask_follow_up`
- `open_product_url`

The frontend should translate approved actions into normal application actions or API requests.

Never execute arbitrary action names or arbitrary URLs supplied by the model. Validate IDs and action parameters. External links should be restricted to safe protocols and handled with appropriate link security.

### GenUI in the admin playground

The admin playground must show:

- Raw structured payload.
- Schema validation status.
- Rendered component preview.
- Unknown or invalid component errors.
- Product IDs referenced by the payload.
- Optional copy-payload action.

This allows developers/admins to inspect and debug GenUI output.

### GenUI in the customer chat

- Render components inline within the assistant message.
- Maintain visual consistency between normal chat content and rich UI.
- Support multiple GenUI components in one response.
- Support responsive layouts.
- Keep component interactions accessible by keyboard.
- Preserve component state where sensible.
- Ensure a component failure does not break the rest of the conversation.

### Streaming GenUI

The backend may emit a `genui` SSE event.

Do not attempt to render incomplete JSON fragments. Buffer the complete event payload, parse it, validate it, and only then render the component(s).

If the backend later introduces incremental structured UI streaming, implement it only against an explicit versioned protocol.

---

## 17. Product UI Components

Create reusable product-focused components.

### Product card

Display, when available:

- Product image.
- Product name.
- Brand.
- Price and currency.
- Short description.
- Key attributes.
- Availability.
- Rating/review information only if supplied by trusted data.
- View details action.
- Add to comparison action.

Do not show fabricated ratings, discounts, prices, or availability.

### Product comparison

- Compare two or more products.
- Use aligned specification rows.
- Highlight meaningful differences without declaring an unsupported “winner.”
- Support horizontal scrolling on small screens.
- Provide a clear mobile layout.
- Allow users to open product details.

### Product details

- Image gallery if multiple images exist.
- Name, brand, price, description.
- Specifications.
- Category/tags.
- Availability when known.
- Related products if returned by the backend.

### Filters

Support category, brand, price range, and other filters only when supported by the API.

Keep filter state in the URL or query state where that improves shareability and navigation.

---

## 18. Conversations and Chat Data

Create typed frontend models for:

- Conversation.
- Message.
- Message role.
- Message status.
- Product reference.
- Source reference.
- GenUI component.
- Streaming event.

Suggested message status values:

- `pending`
- `streaming`
- `complete`
- `error`
- `cancelled`

The exact types must match the backend contract. Avoid duplicating incompatible message representations across pages.

Support loading conversation history, pagination where needed, retrying supported failed messages, and deleting conversations only if the API permits it.

---

## 19. API Client and Frontend Service Architecture

Create a central API layer.

### Requirements

- Read API base URL from environment variables.
- Centralize ordinary HTTP requests.
- Add authentication headers/cookies according to the backend contract.
- Handle common errors consistently.
- Normalize error messages for UI use.
- Avoid leaking internal server details to customers.
- Use typed request and response models.
- Keep API functions separate from components.
- Use TanStack Query for fetching, caching, invalidation, and mutations.
- Use `fetch` directly for streaming endpoints.

### Suggested API modules

- `auth.api.ts`
- `products.api.ts`
- `categories.api.ts`
- `tags.api.ts`
- `chat.api.ts`
- `conversations.api.ts`
- `embeddings.api.ts`
- `providers.api.ts`
- `models.api.ts`
- `analytics.api.ts`

### Suggested endpoint contract

Treat these as proposed contracts to align with the backend—not as permission to invent backend behavior.

```text
POST   /api/v1/auth/login
POST   /api/v1/auth/logout
GET    /api/v1/auth/me

GET    /api/v1/products
POST   /api/v1/products
GET    /api/v1/products/{product_id}
PATCH  /api/v1/products/{product_id}
DELETE /api/v1/products/{product_id}

GET    /api/v1/categories
POST   /api/v1/categories
PATCH  /api/v1/categories/{category_id}
DELETE /api/v1/categories/{category_id}

GET    /api/v1/tags
POST   /api/v1/tags
PATCH  /api/v1/tags/{tag_id}
DELETE /api/v1/tags/{tag_id}

GET    /api/v1/embeddings/status
GET    /api/v1/embeddings/jobs
POST   /api/v1/embeddings/index
POST   /api/v1/embeddings/retry

GET    /api/v1/ai/providers
GET    /api/v1/ai/models
GET    /api/v1/ai/config
PATCH  /api/v1/ai/config

POST   /api/v1/chat/stream
GET    /api/v1/conversations
POST   /api/v1/conversations
GET    /api/v1/conversations/{conversation_id}
PATCH  /api/v1/conversations/{conversation_id}
DELETE /api/v1/conversations/{conversation_id}

GET    /api/v1/analytics/overview
GET    /api/v1/analytics/conversations
```

Use the actual backend's route naming and payloads once agreed. Do not silently assume all endpoints exist.

---

## 20. Suggested Folder Structure

Organize the project by features and shared infrastructure.

```text
src/
  app/
    (public)/
      page.tsx
      login/
      signup/
    (customer)/
      chat/
      products/
      account/
    admin/
      layout.tsx
      page.tsx
      products/
      categories/
      tags/
      embeddings/
      ai-providers/
      models/
      playground/
      conversations/
      analytics/
      settings/
    api/
    layout.tsx
    globals.css

  components/
    ui/
    layout/
    feedback/
    data-display/

  features/
    auth/
      components/
      hooks/
      schemas/
      services/
      types/
    products/
      components/
      hooks/
      schemas/
      services/
      types/
    categories/
    tags/
    chat/
      components/
      hooks/
      services/
      types/
      utils/
    genui/
      components/
      registry/
      schemas/
      types/
      utils/
    conversations/
    embeddings/
    ai-providers/
    models/
    playground/
    analytics/

  hooks/
  lib/
    api/
    auth/
    query/
    utils/
    constants/

  stores/
  types/
  config/
```

Adjust the structure where necessary, but maintain clear separation between:

- Route/page composition.
- Reusable UI.
- Feature-specific components.
- API/service code.
- Validation schemas.
- Shared types.
- Client state.
- Server state.

Avoid giant page components and avoid putting all business logic inside React components.

---

## 21. State Management Rules

Use the right state tool for each job.

### TanStack Query

Use for:

- Product lists and details.
- Categories and tags.
- Conversations and history.
- Embedding/indexing status.
- Provider/model configuration.
- Analytics.

Define stable query keys and invalidate related queries after successful mutations.

### Zustand

Use only for cross-component client state such as:

- Sidebar open/closed state.
- Temporary chat UI state where shared access is useful.
- Comparison selection.
- User interface preferences that are not already managed by the URL or server.

Do not mirror all TanStack Query data into Zustand.

### Local React state

Use component state for local form, modal, tab, and disclosure state.

---

## 22. Accessibility and Responsive Requirements

- Use semantic HTML.
- Ensure keyboard navigation.
- Provide visible focus indicators.
- Label all form controls.
- Use accessible dialog, menu, tooltip, and popover primitives.
- Provide alt text for meaningful images.
- Do not communicate status using color alone.
- Respect reduced-motion preferences.
- Ensure sufficient color contrast.
- Make tables and charts usable on smaller screens.
- Ensure the chat composer is accessible and does not obscure content.
- Provide accessible announcements for important streaming status changes without announcing every token.

---

## 23. Performance Requirements

- Use Next.js server components by default where practical.
- Use client components only where interactivity is required.
- Avoid unnecessary client-side JavaScript.
- Use dynamic imports for heavy components when appropriate.
- Optimize images with the Next.js image system where compatible.
- Paginate large datasets.
- Debounce search inputs.
- Avoid refetching unchanged data.
- Use stable React keys.
- Prevent unnecessary re-renders in streaming chat.
- Consider batching or throttling visual updates if token-by-token rendering becomes expensive.
- Do not block the entire application while a background request is running.

---

## 24. Error, Empty, and Loading States

Every data-driven page must include:

- Loading skeletons.
- Empty states with useful next actions.
- Search-no-results states.
- API error states.
- Retry actions where appropriate.
- Permission-denied states.
- Not-found states.

Use consistent toast notifications for successful or failed mutations. Avoid relying on toast messages alone for important errors; show inline feedback where the user needs to act.

---

## 25. Security Requirements

- Never expose secret API keys in browser code.
- Never call model-provider APIs directly from the frontend.
- Never execute LLM-generated code.
- Validate all data received from the backend.
- Validate all GenUI payloads.
- Treat user-generated and model-generated text as untrusted.
- Avoid unsafe HTML rendering.
- Do not trust client-side role checks for authorization.
- Do not put sensitive data in URLs.
- Do not log tokens, credentials, or private user data.
- Use secure session handling according to the backend/Supabase setup.
- Restrict external navigation to validated URLs.
- Do not store provider secrets in local storage, session storage, or browser-readable configuration.

---

## 26. Environment Configuration

Provide an `.env.example` with placeholders only.

Example:

```env
NEXT_PUBLIC_APP_NAME=ProductAI
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

Only expose values that are safe for the browser. Never include service-role keys, LLM provider keys, or backend secrets in the frontend environment.

Document how to configure local development.

---

## 27. Testing Requirements

Write tests for critical functionality.

### Unit tests

- Zod schemas.
- API error normalization.
- SSE parser.
- GenUI registry resolution.
- GenUI payload validation.
- Utility functions.

### Component tests

- Product card.
- Product comparison.
- Product form.
- Chat composer.
- Chat message rendering.
- GenUI component rendering.
- Loading, empty, and error states.

### End-to-end tests

At minimum:

1. Customer can sign in.
2. Customer can start a new conversation.
3. Customer can submit a product question.
4. Assistant response streams into the chat.
5. Product results render correctly.
6. A valid GenUI payload renders an approved component.
7. An invalid/unknown GenUI component is handled safely.
8. Customer can open a product detail page.
9. Admin can access the dashboard.
10. Admin can create and edit a product.
11. Admin can inspect indexing status.
12. Unauthorized users cannot access admin routes.

Mock network calls in tests where appropriate. Keep tests deterministic.

---

## 28. Implementation Phases

Build incrementally. Do not attempt to implement the entire application in one giant component or one unreviewable change.

### Phase 1 — Foundation

- Initialize Next.js App Router + TypeScript.
- Configure Tailwind and shadcn/ui.
- Configure linting and formatting.
- Establish design tokens.
- Create shared layout and navigation.
- Create API client and environment configuration.
- Set up TanStack Query.
- Set up authentication/session integration.
- Create route protection and role-aware layouts.

### Phase 2 — Customer experience

- Landing page.
- Login/signup.
- Chat layout.
- Conversation history.
- Chat composer.
- Message rendering.
- Product card and product detail components.

### Phase 3 — Streaming

- Implement typed SSE event definitions.
- Implement robust stream parser.
- Connect chat to FastAPI streaming endpoint.
- Add incremental rendering.
- Add abort/cancel support.
- Add error and reconnect/retry behavior where supported.

### Phase 4 — Generative UI

- Define GenUI schemas and types.
- Implement Zod validation.
- Build component registry.
- Implement product grid, product carousel, comparison table, filters, specs, and follow-up suggestions.
- Add safe action handling.
- Integrate the `genui` SSE event.
- Add admin playground preview.

### Phase 5 — Admin catalogue

- Admin dashboard.
- Product list.
- Product create/edit/detail.
- Categories.
- Tags.
- Empty/loading/error states.
- Mutations and query invalidation.

### Phase 6 — AI administration

- Embeddings/indexing page.
- Provider configuration.
- Model configuration.
- AI playground.
- Conversation monitoring.

### Phase 7 — Analytics and polish

- Analytics charts.
- Responsive refinements.
- Accessibility pass.
- Performance pass.
- Unit/component/E2E tests.
- Documentation and final QA.

At the end of each phase, ensure the application builds and the completed functionality works before proceeding.

---

## 29. Code Quality Rules

- Use strict TypeScript.
- Avoid `any`; use `unknown` and validate at boundaries.
- Avoid oversized components.
- Extract reusable hooks and components.
- Keep API calls out of presentation components.
- Use consistent naming conventions.
- Keep types close to the feature that owns them, promoting shared types when appropriate.
- Use Zod at untrusted data boundaries.
- Avoid duplicated API and validation logic.
- Use accessible shadcn/ui components.
- Keep dependencies purposeful; do not add packages without a clear need.
- Add comments for non-obvious logic, not for self-explanatory code.
- Ensure all controls perform real actions; do not leave decorative buttons that appear functional.
- Avoid placeholder links such as `href="#"`.
- Do not silently swallow errors.

---

## 30. Expected Deliverables

Produce:

1. Complete Next.js frontend project.
2. Responsive public landing page.
3. Customer authentication and account experience.
4. Customer chat interface.
5. Conversation history.
6. Streaming chat integration.
7. Safe GenUI component registry and renderer.
8. Product cards, product details, and comparison UI.
9. Admin dashboard.
10. Product CRUD.
11. Category and tag management.
12. Embedding/indexing management UI.
13. AI provider/model configuration UI.
14. AI playground with GenUI preview.
15. Conversation monitoring and analytics screens.
16. Shared API client and typed service modules.
17. Reusable design system and components.
18. Tests for critical workflows.
19. `.env.example`.
20. README with setup, scripts, architecture, environment variables, and integration notes.

---

## 31. How You Must Work as the Coding Agent

Before writing substantial code:

1. Inspect the existing repository and identify its current framework, dependencies, and conventions.
2. Do not overwrite working code without understanding it.
3. Summarize the proposed implementation plan.
4. Identify backend contracts that are unknown.
5. Separate assumptions from confirmed requirements.
6. Create a phased task checklist.

During implementation:

- Work phase by phase.
- Keep the project runnable.
- Prefer small, coherent changes.
- Reuse existing components and dependencies where sensible.
- Do not invent backend endpoints or payloads and present them as confirmed.
- If an endpoint is unavailable, create a typed service interface and isolated mock implementation.
- Keep mock data out of production paths.
- Do not fabricate product facts, ratings, prices, or availability.
- Make every visible interactive control functional.
- Add tests for important parsing, validation, and interaction behavior.

After each phase:

1. Run TypeScript checks.
2. Run linting.
3. Run relevant tests.
4. Run a production build when practical.
5. Fix errors before moving on.
6. Summarize files created/changed and any remaining backend dependencies.

### Final acceptance criteria

The frontend is considered complete when:

- All listed routes render correctly.
- Admin and customer layouts are distinct and responsive.
- Authentication and route protection work against the agreed contract.
- Product catalogue workflows work against real APIs or clearly isolated mocks.
- Chat requests reach the backend.
- Streaming is robust to chunk boundaries, malformed events, cancellation, and network errors.
- GenUI renders only validated allow-listed components.
- Model-generated content cannot execute code or arbitrary actions.
- Product facts are grounded in trusted backend data.
- Loading, empty, error, and permission states are implemented.
- Critical flows have automated tests.
- The project builds successfully and has clear setup documentation.

**Start by inspecting the repository, then propose the implementation plan and begin with Phase 1.**
