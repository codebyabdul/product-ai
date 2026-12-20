"use client";

import React, { Suspense, useState, useEffect, useRef } from "react";
import { useSearchParams, useRouter, useParams } from "next/navigation";
import { Bot, Sparkles, Loader2, PanelLeft, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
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
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth >= 768) {
      setSidebarOpen(true);
    }
  }, []);

  const abortControllerRef = useRef<AbortController | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const initialPromptHandledRef = useRef<string | null>(null);

  // Load catalog products for GenUI grounding
  useEffect(() => {
    productsService
      .getProducts()
      .then((res) => {
        setCatalogProducts(res.items || []);
      })
      .catch((err) => {
        console.warn("Failed to load catalog products:", err);
      });
  }, []);

  // Load conversations from backend on mount
  useEffect(() => {
    let cancelled = false;

    const loadConversations = async () => {
      try {
        const list = await chatService.fetchConversations();
        if (cancelled) return;
        setConversations(list);

        if (conversationIdFromUrl) {
          try {
            const fullConv = await chatService.fetchConversation(conversationIdFromUrl);
            if (!cancelled && fullConv) {
              setActiveConv(fullConv);
              return;
            }
          } catch {
            // Fall back to list lookup below
          }
          const found = list.find((c) => c.id === conversationIdFromUrl);
          if (found) {
            setActiveConv(found);
            return;
          }
        }

        if (initialPrompt) {
          const draftConv: Conversation = {
            id: `draft-${Date.now()}`,
            title: initialPrompt.slice(0, 32) + (initialPrompt.length > 32 ? "..." : ""),
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            messages: [],
          };
          setActiveConv(draftConv);
          return;
        }

        if (list.length > 0) {
          const first = list[0];
          setActiveConv(first);
          if (first.messages.length === 0) {
            try {
              const fullFirst = await chatService.fetchConversation(first.id);
              if (!cancelled && fullFirst) {
                setActiveConv(fullFirst);
                setConversations((prev) =>
                  prev.map((c) => (c.id === fullFirst.id ? fullFirst : c))
                );
              }
            } catch {
              // Keep summary conversation if detail fetch fails
            }
          }
        }
      } catch (err) {
        if (!cancelled) {
          console.warn("Failed to load conversations:", err);
        }
      }
    };

    loadConversations();
    return () => {
      cancelled = true;
    };
  }, [conversationIdFromUrl]);

  // Handle incoming initial prompt from URL parameter (e.g. from Landing Page chips)
  useEffect(() => {
    if (
      initialPrompt &&
      initialPromptHandledRef.current !== initialPrompt &&
      !isStreaming
    ) {
      initialPromptHandledRef.current = initialPrompt;
      handleSendMessage(initialPrompt);
      router.replace("/chat");
    }
  }, [initialPrompt]);

  // Auto scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [activeConv?.messages, isStreaming]);

  const handleNewChat = () => {
    const newConv: Conversation = {
      id: `draft-${Date.now()}`,
      title: "New Discovery",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      messages: [],
    };
    setConversations((prev) => [newConv, ...prev]);
    setActiveConv(newConv);
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      setSidebarOpen(false);
    }
  };

  const handleSelectChat = async (id: string) => {
    const found = conversations.find((c) => c.id === id);
    if (found) {
      setActiveConv(found);
    }
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      setSidebarOpen(false);
    }
    if (!id.startsWith("draft-")) {
      try {
        const fullConv = await chatService.fetchConversation(id);
        if (fullConv) {
          setActiveConv(fullConv);
          setConversations((prev) =>
            prev.map((c) => (c.id === fullConv.id ? fullConv : c))
          );
        }
      } catch (err) {
        console.warn("Failed to load conversation messages:", err);
      }
    }
  };

  const handleDeleteChat = async (id: string) => {
    try {
      await chatService.removeConversation(id);
      const updated = conversations.filter((c) => c.id !== id);
      setConversations(updated);
      if (activeConv?.id === id) {
        setActiveConv(updated[0] || null);
      }
      toast.success("Conversation deleted");
    } catch (err) {
      toast.error("Failed to delete conversation");
    }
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

    const existingConv = activeConv;
    const isFreshConv = !existingConv || existingConv.messages.length === 0;
    const derivedTitle = text.slice(0, 32) + (text.length > 32 ? "..." : "");

    let conv: Conversation = existingConv
      ? {
          ...existingConv,
          title: isFreshConv ? derivedTitle : existingConv.title,
        }
      : {
          id: `draft-${Date.now()}`,
          title: derivedTitle,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          messages: [],
        };

    const currentConvId = conv.id;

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
    setConversations((prev) => {
      const exists = prev.some((c) => c.id === currentConvId);
      return exists
        ? prev.map((c) => (c.id === currentConvId ? conv : c))
        : [conv, ...prev];
    });
    chatService.saveConversation(conv);

    setIsStreaming(true);
    abortControllerRef.current = new AbortController();

    try {
      await chatService.sendChat(
        {
          conversation_id: currentConvId,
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
          onDone: (donePayload) => {
            const resolvedConvId = donePayload?.conversation_id || currentConvId;
            setActiveConv((prev) => {
              if (!prev) return null;
              const msgs = prev.messages.map((m) =>
                m.id === assistantPlaceholderId ? { ...m, status: "complete" as const } : m
              );
              const updated: Conversation = {
                ...prev,
                id: resolvedConvId,
                messages: msgs,
                updated_at: new Date().toISOString(),
              };
              if (currentConvId !== resolvedConvId) {
                chatService.deleteConversation(currentConvId);
              }
              chatService.saveConversation(updated);
              setConversations((listPrev) => {
                const withoutOld = listPrev.filter(
                  (c) => c.id !== currentConvId && c.id !== resolvedConvId
                );
                return [updated, ...withoutOld];
              });
              return updated;
            });
            setIsStreaming(false);
          },
          onError: (err) => {
            toast.error(err.error || "Failed to generate response");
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
    <div className="flex h-[calc(100dvh-57px)] max-h-[calc(100dvh-57px)] w-full overflow-hidden relative">
      {/* History Sidebar */}
      <ConversationSidebar
        conversations={conversations}
        activeId={activeConv?.id}
        onSelect={handleSelectChat}
        onNew={handleNewChat}
        onDelete={handleDeleteChat}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
      />

      {/* Main Chat Viewport */}
      <div className="flex-1 flex flex-col h-full min-h-0 min-w-0 bg-background relative overflow-hidden">
        {/* Mobile Chat Sub-header */}
        <div className="flex md:hidden items-center justify-between gap-2 px-3 py-2 border-b bg-background/95 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="h-8 w-8 shrink-0"
              title="Toggle chat history"
            >
              <PanelLeft className="h-4 w-4" />
            </Button>
            <span className="text-xs font-semibold truncate">
              {activeConv?.title || "AI Discovery"}
            </span>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleNewChat}
            className="h-7 px-2.5 text-xs gap-1 shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New</span>
          </Button>
        </div>

        {/* Messages Scroll Area — ONLY this section scrolls */}
        <div className="flex-1 min-h-0 overflow-y-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6">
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
                  products={
                    message.products && message.products.length > 0
                      ? [
                          ...message.products,
                          ...catalogProducts.filter(
                            (cp) => !message.products?.some((mp) => mp.id === cp.id)
                          ),
                        ]
                      : catalogProducts
                  }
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
