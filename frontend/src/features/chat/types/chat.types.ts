import { Product } from "@/features/products/types";
import { GenUIComponentEnvelope } from "@/features/genui/schemas";

export type MessageRole = "user" | "assistant" | "system";

export type MessageStatus =
  | "pending"
  | "streaming"
  | "complete"
  | "error"
  | "cancelled";

export interface MessageSource {
  title: string;
  url?: string;
  snippet?: string;
}

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  status: MessageStatus;
  created_at: string;
  products?: Product[];
  genui?: GenUIComponentEnvelope[];
  sources?: MessageSource[];
  error?: string;
}

export interface Conversation {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
  messages: ChatMessage[];
  model?: string;
}

export interface SendMessagePayload {
  conversation_id?: string;
  message: string;
  model?: string;
  filters?: {
    category_ids?: string[];
    brand_ids?: string[];
  };
}
