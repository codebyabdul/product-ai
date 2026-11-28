"use client";

import React from "react";
import { Sparkles } from "lucide-react";

interface FollowUpSuggestionsGenUIProps {
  data: {
    suggestions: string[];
  };
  onAction?: (action: string, payload: unknown) => void;
}

export function FollowUpSuggestionsGenUI({
  data,
  onAction,
}: FollowUpSuggestionsGenUIProps) {
  if (!data.suggestions || data.suggestions.length === 0) return null;

  return (
    <div className="my-3 flex flex-wrap gap-2">
      {data.suggestions.map((suggestion, idx) => (
        <button
          key={idx}
          onClick={() => onAction?.("ask_follow_up", { prompt: suggestion })}
          className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 hover:bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary transition-all hover:scale-[1.02] active:scale-[0.99] text-left shadow-xs"
        >
          <Sparkles className="h-3 w-3 shrink-0" />
          <span>{suggestion}</span>
        </button>
      ))}
    </div>
  );
}
