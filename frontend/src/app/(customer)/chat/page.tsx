"use client";

import React, { Suspense, useState, useEffect, useRef } from "react";
import { useSearchParams, useRouter, useParams } from "next/navigation";
import { Bot, Sparkles, Loader2 } from "lucide-react";
import { chatService } from "@/features/chat/services/chat.service";
import { productsService } from "@/features/products/services/products.service";
import { ChatMessage as ChatMessageType, Conversation } from "@/features/chat/types/chat.types";
import { Product } from "@/features/products/types";
import { ChatComposer } from "@/features/chat/components/ChatComposer";
import { ChatMessage } from "@/features/chat/components/ChatMessage";
import { ConversationSidebar } from "@/features/chat/components/ConversationSidebar";
import { toast } from "sonner";

function ChatContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const params = useParams();
  const conversationIdFromUrl = params?.conversationId as string | undefined;
  const initialPrompt = searchParams.get("prompt");

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConv, setActiveConv] = useState<Conversation | null>(null);
  const [catalogProducts, setCatalogProducts] = useState<Product[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const abortControllerRef = useRef<AbortController | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load catalog products for GenUI grounding
  useEffect(() => {
    productsService.getProducts().then((res) => {
      setCatalogProducts(res.items);
    });
  }, []);

  // Load conversations on mount
  useEffect(() => {
    const list = chatService.getConversations();
    setConversations(list);

    if (conversationIdFromUrl) {
      const found = list.find((c) => c.id === conversationIdFromUrl);
      if (found) {
        setActiveConv(found);
        return;
      }
    }

    if (list.length > 0 && !activeConv) {
      setActiveConv(list[0]);
    }
  }, [conversationIdFromUrl]);

  // Handle incoming initial prompt from URL parameter (e.g. from Landing Page chips)
  useEffect(() => {
    if (initialPrompt && catalogProducts.length > 0 && !isStreaming) {
      handleSendMessage(initialPrompt);
      // Clean query parameter after trigger
      router.replace("/chat");
    }
  }, [initialPrompt, catalogProducts.length]);

  // Auto scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [activeConv?.messages, isStreaming]);

  const handleNewChat = () => {
    const newConv: Conversation = {
      id: `conv-${Date.now()}`,
      title: "New Discovery",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      messages: [],
    };
    chatService.saveConversation(newConv);
    setConversations([newConv, ...conversations]);
    setActiveConv(newConv);
  };

  const handleDeleteChat = (id: string) => {
    chatService.deleteConversation(id);
    const updated = conversations.filter((c) => c.id !== id);
    setConversations(updated);
    if (activeConv?.id === id) {
      setActiveConv(updated[0] || null);
    }
    toast.success("Conversation deleted");
  };

  const handleStop = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsStreaming(false);
      toast.info("Generation stopped");
    }
  };

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isStreaming) return;

    let conv = activeConv;
    if (!conv) {
      conv = {
        id: `conv-${Date.now()}`,
        title: text.slice(0, 32) + (text.length > 32 ? "..." : ""),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        messages: [],
      };
    } else if (conv.messages.length === 0) {
      conv.title = text.slice(0, 32) + (text.length > 32 ? "..." : "");
    }

    const userMessage: ChatMessageType = {
      id: `usr-${Date.now()}`,
      role: "user",
      content: text,
      status: "complete",
      created_at: new Date().toISOString(),
    };

    const assistantPlaceholderId = `asst-${Date.now()}`;
    const assistantMessage: ChatMessageType = {
      id: assistantPlaceholderId,
      role: "assistant",
      content: "",
      status: "streaming",
      created_at: new Date().toISOString(),
      products: [],
      genui: [],
    };

    const updatedMessages = [...conv.messages, userMessage, assistantMessage];
    conv = { ...conv, messages: updatedMessages };
    setActiveConv({ ...conv });
    chatService.saveConversation(conv);

    setIsStreaming(true);
    abortControllerRef.current = new AbortController();

    try {
      await chatService.streamChat(
        {
          conversation_id: conv.id,
          message: text,
        },
        {
          onStatus: (status) => {
            // Update status indicator
          },
          onToken: (token) => {
            setActiveConv((prev) => {
              if (!prev) return null;
              const msgs = prev.messages.map((m) =>
                m.id === assistantPlaceholderId
                  ? { ...m, content: m.content + token.text }
                  : m
              );
              const updated = { ...prev, messages: msgs };
              chatService.saveConversation(updated);
              return updated;
            });
          },
          onProducts: (productsPayload) => {
            setActiveConv((prev) => {
              if (!prev) return null;
              const msgs = prev.messages.map((m) =>
                m.id === assistantPlaceholderId
                  ? { ...m, products: productsPayload.items }
                  : m
              );
              const updated = { ...prev, messages: msgs };
              chatService.saveConversation(updated);
              return updated;
            });
          },
          onGenUI: (genuiPayload) => {
            setActiveConv((prev) => {
              if (!prev) return null;
              const msgs = prev.messages.map((m) =>
                m.id === assistantPlaceholderId
                  ? { ...m, genui: genuiPayload.components as any }
                  : m
              );
              const updated = { ...prev, messages: msgs };
              chatService.saveConversation(updated);
              return updated;
            });
          },
          onDone: () => {
            setActiveConv((prev) => {
              if (!prev) return null;
              const msgs = prev.messages.map((m) =>
                m.id === assistantPlaceholderId ? { ...m, status: "complete" as const } : m
              );
              const updated = { ...prev, messages: msgs };
              chatService.saveConversation(updated);
              return updated;
            });
            setIsStreaming(false);
          },
          onError: (err) => {
            setActiveConv((prev) => {
              if (!prev) return null;
              const msgs = prev.messages.map((m) =>
                m.id === assistantPlaceholderId
                  ? { ...m, status: "error" as const, error: err.error }
                  : m
              );
              const updated = { ...prev, messages: msgs };
              chatService.saveConversation(updated);
              return updated;
            });
            setIsStreaming(false);
          },
        },
        abortControllerRef.current.signal
      );
    } catch (e: any) {
      if (e?.name !== "AbortError") {
        toast.error("Stream connection failed");
      }
      setIsStreaming(false);
    }
  };

  const handleAction = (action: string, payload: any) => {
    if (action === "ask_follow_up" && payload?.prompt) {
      handleSendMessage(payload.prompt);
    }
  };

  return (
    <div className="flex flex-1 h-[calc(100dvh-3.5rem)] max-h-[calc(100dvh-3.5rem)] w-full overflow-hidden">
      {/* History Sidebar */}
      <ConversationSidebar
        conversations={conversations}
        activeId={activeConv?.id}
        onSelect={(id) => {
          const found = conversations.find((c) => c.id === id);
          if (found) setActiveConv(found);
        }}
        onNew={handleNewChat}
        onDelete={handleDeleteChat}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
      />

      {/* Main Chat Viewport */}
      <div className="flex-1 flex flex-col h-full min-h-0 bg-background relative overflow-hidden">
        {/* Messages Scroll Area — ONLY this section scrolls */}
        <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-8 py-6">
          <div className="max-w-4xl mx-auto space-y-4">
            {(!activeConv || activeConv.messages.length === 0) ? (
              <div className="flex flex-col items-center justify-center min-h-[50vh] text-center px-4">
                <div className="h-12 w-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-4 shadow-xs">
                  <Bot className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold tracking-tight">How can I assist your product search?</h3>
                <p className="mt-2 text-xs text-muted-foreground max-w-md leading-relaxed">
                  Ask about laptop specs, noise-cancelling headphones, 4K developer monitors, or compare multiple models.
                </p>
              </div>
            ) : (
              activeConv.messages.map((message) => (
                <ChatMessage
                  key={message.id}
                  message={message}
                  products={catalogProducts}
                  onAction={handleAction}
                  onRetry={() => {
                    const lastUser = activeConv.messages.filter((m) => m.role === "user").pop();
                    if (lastUser) handleSendMessage(lastUser.content);
                  }}
                />
              ))
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Anchored Bottom Composer - Always visible & docked */}
        <div className="shrink-0 z-10 w-full bg-gradient-to-t from-background via-background/95 to-transparent pt-2 border-t border-border/30">
          <ChatComposer
            onSend={handleSendMessage}
            onStop={handleStop}
            isStreaming={isStreaming}
            suggestions={
              !activeConv || activeConv.messages.length === 0
                ? [
                    "Find laptops for programming under $1,000",
                    "Compare Sony WH-1000XM5 vs Bose QC Ultra",
                    "Best 4K monitor for developer desk setup",
                  ]
                : []
            }
          />
        </div>
      </div>
    </div>
  );
}

export default function ChatPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-1 items-center justify-center min-h-[50vh]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      }
    >
      <ChatContent />
    </Suspense>
  );
}
