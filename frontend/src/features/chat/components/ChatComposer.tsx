"use client";

import React, { useState, useRef, useEffect } from "react";
import { Send, Square, Sparkles, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ChatComposerProps {
  onSend: (message: string) => void;
  onStop?: () => void;
  isStreaming: boolean;
  disabled?: boolean;
  suggestions?: string[];
}

export function ChatComposer({
  onSend,
  onStop,
  isStreaming,
  disabled = false,
  suggestions = [],
}: ChatComposerProps) {
  const [input, setInput] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
    }
  }, [input]);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isStreaming || disabled) return;
    onSend(input.trim());
    setInput("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-3 sm:px-4 pb-3 sm:pb-4">
      {/* Suggestions if provided */}
      {suggestions.length > 0 && (
        <div className="mb-2.5 sm:mb-3 flex flex-wrap gap-1.5 sm:gap-2 justify-center">
          {suggestions.map((s, i) => (
            <button
              key={i}
              type="button"
              onClick={() => onSend(s)}
              className="rounded-full border bg-background/80 hover:bg-muted px-2.5 sm:px-3 py-1 text-[11px] sm:text-xs text-muted-foreground hover:text-foreground transition-all shadow-xs flex items-center gap-1.5 text-left max-w-full"
            >
              <Sparkles className="h-3 w-3 text-primary shrink-0" />
              <span className="truncate">{s}</span>
            </button>
          ))}
        </div>
      )}

      {/* Composer Input Box */}
      <div className="relative rounded-2xl border bg-background/95 shadow-lg backdrop-blur focus-within:ring-2 focus-within:ring-primary/40 focus-within:border-primary transition-all p-2 sm:p-3">
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask anything about products, specs, comparisons, or recommendations..."
          rows={1}
          disabled={disabled}
          className="w-full resize-none bg-transparent px-2 py-1 text-sm outline-none placeholder:text-muted-foreground/70 max-h-44 text-foreground"
        />

        <div className="flex items-center justify-between pt-2 px-1 border-t border-border/40 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-block">Press</span>
            <kbd className="hidden sm:inline-block rounded border bg-muted px-1.5 py-0.5 text-[10px] font-mono">
              Enter ↵
            </kbd>
            <span className="hidden sm:inline-block">to send,</span>
            <kbd className="hidden sm:inline-block rounded border bg-muted px-1.5 py-0.5 text-[10px] font-mono">
              Shift + Enter
            </kbd>
            <span className="hidden sm:inline-block">for newline</span>
          </div>

          <div className="flex items-center gap-2">
            {isStreaming ? (
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={onStop}
                className="h-8 px-3 gap-1.5 rounded-xl text-xs font-semibold shadow-xs"
              >
                <Square className="h-3.5 w-3.5 fill-current" />
                <span>Stop</span>
              </Button>
            ) : (
              <Button
                type="button"
                size="sm"
                onClick={() => handleSubmit()}
                disabled={!input.trim() || disabled}
                className="h-8 px-3.5 gap-1.5 rounded-xl text-xs font-semibold shadow-xs transition-transform active:scale-95"
              >
                <span>Send</span>
                <Send className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
