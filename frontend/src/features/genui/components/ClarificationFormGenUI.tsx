"use client";

import React from "react";
import { HelpCircle, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ClarificationFormGenUIProps {
  data: {
    question: string;
    options: Array<{
      id: string;
      label: string;
      value: string;
    }>;
  };
  onAction?: (action: string, payload: unknown) => void;
}

export function ClarificationFormGenUI({
  data,
  onAction,
}: ClarificationFormGenUIProps) {
  return (
    <div className="my-3 rounded-xl border bg-muted/20 p-4 shadow-xs">
      <div className="flex items-center gap-2 mb-3">
        <HelpCircle className="h-4 w-4 text-primary" />
        <h5 className="font-semibold text-xs text-foreground">{data.question}</h5>
      </div>
      <div className="flex flex-wrap gap-2">
        {data.options.map((opt) => (
          <Button
            key={opt.id}
            variant="outline"
            size="sm"
            onClick={() => onAction?.("ask_follow_up", { prompt: opt.value })}
            className="text-xs h-8 gap-1.5 bg-background hover:border-primary/40"
          >
            <span>{opt.label}</span>
            <ChevronRight className="h-3 w-3 text-muted-foreground" />
          </Button>
        ))}
      </div>
    </div>
  );
}
