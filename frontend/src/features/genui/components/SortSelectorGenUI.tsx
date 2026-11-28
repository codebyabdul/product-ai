"use client";

import React from "react";
import { ArrowUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SortSelectorGenUIProps {
  data: {
    options: Array<{ id: string; label: string }>;
    selected_id?: string;
  };
  onAction?: (action: string, payload: unknown) => void;
}

export function SortSelectorGenUI({ data, onAction }: SortSelectorGenUIProps) {
  return (
    <div className="my-2 flex items-center gap-1.5 text-xs">
      <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground" />
      <span className="text-muted-foreground">Sort:</span>
      {data.options.map((opt) => (
        <Button
          key={opt.id}
          variant={data.selected_id === opt.id ? "secondary" : "ghost"}
          size="sm"
          className="h-7 px-2.5 text-xs"
          onClick={() => onAction?.("ask_follow_up", { prompt: `Sort products by ${opt.label}` })}
        >
          {opt.label}
        </Button>
      ))}
    </div>
  );
}
