import { apiClient, API_BASE_URL, IS_MOCK_FALLBACK_ENABLED } from "@/lib/api/client";
import { parseSSEStream, SSECallbacks } from "../utils/sse-parser";
import { ChatMessage, Conversation, SendMessagePayload } from "../types/chat.types";
import { MOCK_PRODUCTS } from "@/features/products/services/products.service";
import { Product } from "@/features/products/types";
import { GenUIComponentEnvelope } from "@/features/genui/schemas";

const STORAGE_KEY = "productai_conversations";

function normalizeGenUIProduct(raw: any): Product {
  const brand =
    raw?.brand_obj && typeof raw.brand_obj === "object"
      ? raw.brand_obj
      : typeof raw?.brand === "string"
        ? { id: raw?.brand_id || raw.brand, name: raw.brand }
        : raw?.brand;

  return {
    ...raw,
    id: String(raw?.id || ""),
    title: raw?.title || "Product",
    description: raw?.description || raw?.short_description || "",
    price: Number(raw?.price ?? 0),
    currency: raw?.currency || "USD",
    inventory: typeof raw?.inventory === "number" ? raw.inventory : 1,
    images: Array.isArray(raw?.images) ? raw.images : [],
    status: raw?.status || "active",
    brand,
    category: raw?.category && typeof raw.category === "object" ? raw.category : undefined,
    attributes: raw?.attributes && typeof raw.attributes === "object" ? raw.attributes : undefined,
    tags: Array.isArray(raw?.tags) ? raw.tags : undefined,
  };
}

function extractGenUIAndProducts(
  genuiPayload: any,
  suggestedActions?: unknown,
  idSeed = Date.now()
): { products: Product[]; genui: GenUIComponentEnvelope[] } {
  const components: GenUIComponentEnvelope[] = [];
  let products: Product[] = [];

  if (genuiPayload?.components && Array.isArray(genuiPayload.components)) {
    components.push(...genuiPayload.components);
  } else if (Array.isArray(genuiPayload?.component?.props?.items)) {
    products = genuiPayload.component.props.items.map(normalizeGenUIProduct);
    if (products.length > 0) {
      components.push({
        id: genuiPayload.component.id || `genui-grid-${idSeed}`,
        type: "product_grid",
        data: {
          title: genuiPayload.component.props.title || "Recommended Products",
          product_ids: products.map((p) => p.id),
        },
      });
    }
  }

  if (Array.isArray(suggestedActions) && suggestedActions.length > 0) {
    components.push({
      id: `genui-followup-${idSeed}`,
      type: "follow_up_suggestions",
      data: {
        suggestions: suggestedActions.filter((s): s is string => typeof s === "string"),
      },
    });
  }

  return { products, genui: components };
}

function mapBackendMessage(raw: any): ChatMessage {
  const { products, genui } = extractGenUIAndProducts(
    raw?.metadata?.genui,
    raw?.metadata?.suggested_actions,
    raw?.id || Date.now()
  );

  return {
    id: String(raw?.id || `msg-${Date.now()}`),
    role: raw?.role || "assistant",
    content: raw?.content || "",
    status: "complete",
    created_at: raw?.created_at || new Date().toISOString(),
    ...(products.length > 0 ? { products } : {}),
    ...(genui.length > 0 ? { genui } : {}),
  };
}

function mapBackendConversation(raw: any): Conversation {
  return {
    id: String(raw?.id || ""),
    title: raw?.title || "Untitled Chat",
    created_at: raw?.created_at || new Date().toISOString(),
    updated_at: raw?.updated_at || raw?.created_at || new Date().toISOString(),
    messages: Array.isArray(raw?.messages) ? raw.messages.map(mapBackendMessage) : [],
  };
}

export const chatService = {
  async fetchConversations(): Promise<Conversation[]> {
    try {
      const response = await apiClient.get("/api/v1/conversations");
      const list = Array.isArray(response.data)
        ? response.data.map(mapBackendConversation)
        : [];
      if (typeof window !== "undefined") {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
      }
      return list;
    } catch (error) {
      if (IS_MOCK_FALLBACK_ENABLED) {
        return this.getConversations();
      }
      throw error;
    }
  },

  async fetchConversation(id: string): Promise<Conversation | null> {
    if (!id || id.startsWith("draft-") || id === "conv-sample-1") {
      return null;
    }
    try {
      const response = await apiClient.get(`/api/v1/conversations/${id}`);
      const conv = mapBackendConversation(response.data);
      this.saveConversation(conv);
      return conv;
    } catch (error) {
      if (IS_MOCK_FALLBACK_ENABLED) {
        return this.getConversation(id) || null;
      }
      throw error;
    }
  },

  async removeConversation(id: string): Promise<void> {
    if (id && !id.startsWith("draft-") && id !== "conv-sample-1") {
      try {
        await apiClient.delete(`/api/v1/conversations/${id}`);
      } catch (error) {
        if (!IS_MOCK_FALLBACK_ENABLED) {
          throw error;
        }
      }
    }
    this.deleteConversation(id);
  },

  getConversations(): Conversation[] {
    if (typeof window === "undefined") return [];
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) return JSON.parse(stored);
    } catch (e) {
      console.warn("Failed to read conversations from localStorage", e);
    }
    if (!IS_MOCK_FALLBACK_ENABLED) {
      return [];
    }
    // Return sample conversation only in offline mock mode
    const defaultConv: Conversation = {
      id: "conv-sample-1",
      title: "Laptops under $1,000 for programming",
      created_at: new Date(Date.now() - 3600000).toISOString(),
      updated_at: new Date(Date.now() - 3600000).toISOString(),
      messages: [
        {
          id: "msg-1",
          role: "user",
          content: "Find me a lightweight laptop for software engineering under $1,000.",
          status: "complete",
          created_at: new Date(Date.now() - 3600000).toISOString(),
        },
        {
          id: "msg-2",
          role: "assistant",
          content: "I recommend the **Dell XPS 13** with Qualcomm Snapdragon X Elite processor. It is lightweight at 2.6 lbs, provides multi-day battery life (up to 22 hours), and stays comfortably within your $1,000 budget at $999.",
          status: "complete",
          created_at: new Date(Date.now() - 3550000).toISOString(),
          products: [MOCK_PRODUCTS[2]],
          genui: [
            {
              id: "genui-card-1",
              type: "product_card",
              data: { product_id: "prod-dell-xps-13", highlight: "Best Value Under $1,000" },
            },
            {
              id: "genui-followup-1",
              type: "follow_up_suggestions",
              data: {
                suggestions: [
                  "Compare Dell XPS 13 with ThinkPad X1",
                  "What is the RAM upgrade limit?",
                  "Show MacBook options instead",
                ],
              },
            },
          ],
        },
      ],
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify([defaultConv]));
    return [defaultConv];
  },

  getConversation(id: string): Conversation | undefined {
    return this.getConversations().find((c) => c.id === id);
  },

  saveConversation(conv: Conversation): void {
    if (typeof window === "undefined") return;
    const list = this.getConversations();
    const index = list.findIndex((c) => c.id === conv.id);
    if (index >= 0) {
      list[index] = { ...conv, updated_at: new Date().toISOString() };
    } else {
      list.unshift(conv);
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  },

  deleteConversation(id: string): void {
    if (typeof window === "undefined") return;
    const list = this.getConversations().filter((c) => c.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  },

  async sendChat(
    payload: SendMessagePayload,
    callbacks: SSECallbacks,
    signal?: AbortSignal
  ): Promise<void> {
    const token = typeof window !== "undefined" ? localStorage.getItem("productai_token") : null;
    let requestSucceeded = false;

    const cleanConversationId =
      payload.conversation_id &&
      !payload.conversation_id.startsWith("draft-") &&
      payload.conversation_id !== "conv-sample-1"
        ? payload.conversation_id
        : undefined;

    const requestBody: SendMessagePayload = {
      ...payload,
      conversation_id: cleanConversationId,
    };

    try {
      callbacks.onStatus?.({ status: "generating" });

      const response = await fetch(`${API_BASE_URL}/api/v1/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(requestBody),
        signal,
      });

      if (response.ok) {
        requestSucceeded = true;
        const data = await response.json();

        const replyText = data?.assistant_message?.content || "";
        if (replyText) {
          callbacks.onToken?.({ text: replyText });
        }

        const { products, genui } = extractGenUIAndProducts(
          data?.genui_payload,
          data?.suggested_actions
        );

        if (products.length > 0) {
          callbacks.onProducts?.({ items: products });
        }

        if (genui.length > 0) {
          callbacks.onGenUI?.({ components: genui });
        }

        callbacks.onDone?.({
          conversation_id: data?.conversation_id || cleanConversationId || "",
        });
        return;
      }

      if (!IS_MOCK_FALLBACK_ENABLED) {
        const errData = await response.json().catch(() => ({}));
        callbacks.onError?.({
          error: errData?.detail || errData?.message || `Request failed with status ${response.status}`,
        });
        return;
      }
    } catch (err: any) {
      if (signal?.aborted) return;
      if (!IS_MOCK_FALLBACK_ENABLED) {
        callbacks.onError?.({ error: err.message || "Network request failed" });
        return;
      }
    }

    if (IS_MOCK_FALLBACK_ENABLED && !requestSucceeded) {
      await simulateMockStream(payload, callbacks, signal);
    }
  },

  async streamChat(
    payload: SendMessagePayload,
    callbacks: SSECallbacks,
    signal?: AbortSignal
  ): Promise<void> {
    const token = typeof window !== "undefined" ? localStorage.getItem("productai_token") : null;
    let streamSucceeded = false;

    // Try real FastAPI backend first
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/chat/stream`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
        signal,
      });

      if (response.ok && response.body) {
        streamSucceeded = true;
        await parseSSEStream(response.body, callbacks, signal);
        return;
      }
    } catch (err: any) {
      if (signal?.aborted) return;
      // If backend is unreachable and mock fallback is not enabled, rethrow
      if (!IS_MOCK_FALLBACK_ENABLED) {
        callbacks.onError?.({ error: err.message || "Network request failed" });
        return;
      }
    }

    // Mock Stream Generator Fallback (realistic incremental SSE simulation)
    if (IS_MOCK_FALLBACK_ENABLED && !streamSucceeded) {
      await simulateMockStream(payload, callbacks, signal);
    }
  },
};

/**
 * Realistic Mock Stream Simulator with incremental delay, statuses,
 * products matching, and Generative UI emission.
 */
async function simulateMockStream(
  payload: SendMessagePayload,
  callbacks: SSECallbacks,
  signal?: AbortSignal
): Promise<void> {
  const query = payload.message.toLowerCase();

  const sleep = (ms: number) =>
    new Promise((resolve, reject) => {
      const timer = setTimeout(resolve, ms);
      signal?.addEventListener("abort", () => {
        clearTimeout(timer);
        reject(new DOMException("Aborted", "AbortError"));
      });
    });

  try {
    // 1. Searching products status
    callbacks.onStatus?.({ status: "searching_products" });
    await sleep(400);

    // 2. Determine relevant products
    let matched = MOCK_PRODUCTS;
    if (query.includes("headphone") || query.includes("audio") || query.includes("sony") || query.includes("bose")) {
      matched = MOCK_PRODUCTS.filter((p) => p.category?.slug === "audio-headphones");
    } else if (query.includes("monitor") || query.includes("display") || query.includes("4k")) {
      matched = MOCK_PRODUCTS.filter((p) => p.category?.slug === "monitors-displays");
    } else if (query.includes("1000") || query.includes("under 1000") || query.includes("cheap")) {
      matched = [MOCK_PRODUCTS[2], MOCK_PRODUCTS[1]];
    } else {
      matched = [MOCK_PRODUCTS[0], MOCK_PRODUCTS[1], MOCK_PRODUCTS[2]];
    }

    callbacks.onProducts?.({ items: matched });

    // 3. Analyzing status
    callbacks.onStatus?.({ status: "analyzing_specifications" });
    await sleep(350);

    // 4. Generating status
    callbacks.onStatus?.({ status: "generating" });

    // Build synthesized response text
    let responseText = "";
    if (query.includes("compare")) {
      responseText = `I have analyzed the technical specifications and user benchmarks for your comparison. Here is a side-by-side breakdown highlighting noise cancellation, sound signature, battery runtime, and comfort.`;
    } else if (query.includes("headphone")) {
      responseText = `For premium wireless audio, both the **Sony WH-1000XM5** and **Bose QuietComfort Ultra** lead the category with top-tier active noise cancellation and multi-device Bluetooth connectivity.`;
    } else if (query.includes("monitor") || query.includes("display")) {
      responseText = `For software development and home office setups, the **Dell UltraSharp 32" 4K (U3223QE)** is an exceptional choice, featuring an IPS Black 2000:1 contrast ratio, 90W USB-C charging, and integrated KVM hub for multiple workstations.`;
    } else {
      responseText = `Based on your request, I identified ${matched.length} top candidates in our catalogue. The **${matched[0].title}** offers an ideal balance of performance, thermal efficiency, and hardware reliability for professional workloads.`;
    }

    // Stream tokens word-by-word
    const words = responseText.split(" ");
    for (let i = 0; i < words.length; i++) {
      if (signal?.aborted) return;
      callbacks.onToken?.({ text: (i === 0 ? "" : " ") + words[i] });
      await sleep(30);
    }

    // 5. Emit GenUI components
    if (signal?.aborted) return;
    const isComparison = query.includes("compare") || matched.length >= 2;

    const genuiComponents: any[] = [];

    if (query.includes("compare") && matched.length >= 2) {
      genuiComponents.push({
        id: `genui-comp-${Date.now()}`,
        type: "product_comparison",
        data: {
          title: "Side-by-Side Comparison",
          product_ids: matched.slice(0, 3).map((p) => p.id),
        },
      });
    } else if (matched.length > 1) {
      genuiComponents.push({
        id: `genui-grid-${Date.now()}`,
        type: "product_grid",
        data: {
          title: "Recommended Hardware",
          product_ids: matched.map((p) => p.id),
        },
      });
      genuiComponents.push({
        id: `genui-price-chart-${Date.now()}`,
        type: "price_chart",
        data: {
          title: "Price Comparison ($ USD)",
          data: matched.map((p) => ({
            name: (p.brand?.name ? `${p.brand.name} ` : "") + p.title.split(" ")[0],
            price: p.price,
          })),
        },
      });
    } else if (matched.length === 1) {
      genuiComponents.push({
        id: `genui-card-${Date.now()}`,
        type: "product_card",
        data: {
          product_id: matched[0].id,
          highlight: "Top Recommendation",
        },
      });
    }

    // Always include follow-up suggestions
    genuiComponents.push({
      id: `genui-followup-${Date.now()}`,
      type: "follow_up_suggestions",
      data: {
        suggestions: [
          `Compare battery life and thermals`,
          `Which option has the best display quality?`,
          `Show alternatives under $800`,
        ],
      },
    });

    callbacks.onGenUI?.({ components: genuiComponents });

    // 6. Emit verified sources
    callbacks.onSources?.({
      sources: [
        {
          title: "Manufacturer Technical Documentation",
          snippet: "Official hardware specifications and benchmark sheets verified by ProductAI.",
        },
        {
          title: "Developer Community Hardware Survey",
          snippet: "User satisfaction ratings for Linux compatibility, thermal throttling, and battery endurance.",
        },
      ],
    });

    // 7. Done
    callbacks.onDone?.({
      conversation_id: payload.conversation_id || `conv-${Date.now()}`,
      total_tokens: words.length * 2,
    });
  } catch (e: any) {
    if (signal?.aborted || e?.name === "AbortError") return;
    callbacks.onError?.({ error: e?.message || "Stream simulation error" });
  }
}
