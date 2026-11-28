import { Product } from "@/features/products/types";

export type StreamEventName =
  | "status"
  | "token"
  | "products"
  | "genui"
  | "sources"
  | "done"
  | "error";

export interface StreamStatusPayload {
  status: "searching_products" | "analyzing_specifications" | "generating" | "filtering" | "ready";
  message?: string;
}

export interface StreamTokenPayload {
  text: string;
}

export interface StreamProductsPayload {
  items: Product[];
}

export interface StreamGenUIPayload {
  components: Array<{
    id: string;
    type: string;
    data: Record<string, unknown>;
  }>;
}

export interface StreamSourcesPayload {
  sources: Array<{
    title: string;
    url?: string;
    snippet?: string;
  }>;
}

export interface StreamDonePayload {
  conversation_id: string;
  total_tokens?: number;
  duration_ms?: number;
}

export interface StreamErrorPayload {
  error: string;
  code?: string;
}

export type StreamEventPayloadMap = {
  status: StreamStatusPayload;
  token: StreamTokenPayload;
  products: StreamProductsPayload;
  genui: StreamGenUIPayload;
  sources: StreamSourcesPayload;
  done: StreamDonePayload;
  error: StreamErrorPayload;
};
