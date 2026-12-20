"use client";

import React from "react";
import ReactMarkdown from "react-markdown";
import { Bot, User, AlertCircle, RefreshCw, Sparkles, Loader2 } from "lucide-react";
import { ChatMessage as ChatMessageType } from "../types/chat.types";
import { GenUIRenderer } from "@/features/genui/registry";
import { Product } from "@/features/products/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface ChatMessageProps {
  message: ChatMessageType;
  products?: Product[];
  onAction?: (action: string, payload: unknown) => void;
  onRetry?: () => void;
}

export function ChatMessage({
  message,
  products = [],
  onAction,
  onRetry,
}: ChatMessageProps) {
  const isUser = message.role === "user";

  if (isUser) {
    return (
      <div className="flex justify-end my-3 sm:my-4">
        <div className="flex items-start gap-2 sm:gap-3 max-w-[90%] sm:max-w-[75%] min-w-0">
          <div className="rounded-2xl rounded-tr-xs bg-primary px-3.5 sm:px-4 py-2 sm:py-2.5 text-sm text-primary-foreground shadow-xs leading-relaxed break-words min-w-0">
            {message.content}
          </div>
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/20 text-primary text-xs font-bold mt-1">
            <User className="h-3.5 w-3.5" />
          </div>
        </div>
      </div>
    );
  }

  // Assistant Message
  return (
    <div className="flex items-start gap-2.5 sm:gap-3.5 my-4 sm:my-6 max-w-full min-w-0">
      <div className="flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary text-xs font-bold mt-0.5 shadow-xs">
        <Bot className="h-4 w-4" />
      </div>

      <div className="flex-1 min-w-0 space-y-3 overflow-hidden">
        {/* Header with status badge */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-foreground">ProductAI Assistant</span>
          {message.status === "streaming" && (
            <Badge variant="outline" className="h-5 px-1.5 text-[10px] bg-primary/5 text-primary border-primary/20 gap-1 animate-pulse">
              <Loader2 className="h-2.5 w-2.5 animate-spin" />
              <span>Generating response...</span>
            </Badge>
          )}
        </div>

        {/* Markdown Content */}
        {message.content && (
          <div className="prose prose-sm dark:prose-invert max-w-none text-foreground/90 leading-relaxed break-words font-normal">
            <ReactMarkdown>{message.content}</ReactMarkdown>
          </div>
        )}

        {/* Error state */}
        {message.status === "error" && (
          <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-xs text-destructive flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{message.error || "An error occurred while generating this response."}</span>
            </div>
            {onRetry && (
              <Button size="sm" variant="outline" onClick={onRetry} className="h-7 text-xs gap-1 border-destructive/30">
                <RefreshCw className="h-3 w-3" />
                <span>Retry</span>
              </Button>
            )}
          </div>
        )}

        {/* Generative UI Components */}
        {message.genui && message.genui.length > 0 && (
          <div className="space-y-4 pt-1">
            {message.genui.map((component) => (
              <GenUIRenderer
                key={component.id}
                component={component}
                products={message.products || products}
                onAction={onAction}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
