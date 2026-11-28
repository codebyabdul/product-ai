"use client";

import React from "react";
import { Tag } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface BrandFilterGenUIProps {
  data: {
    brands: Array<{ id: string; name: string; count?: number }>;
    selected_id?: string;
  };
  onAction?: (action: string, payload: unknown) => void;
}

export function BrandFilterGenUI({ data, onAction }: BrandFilterGenUIProps) {
  return (
    <div className="my-3 flex flex-wrap items-center gap-1.5">
      <span className="text-xs text-muted-foreground mr-1 flex items-center gap-1">
        <Tag className="h-3 w-3" />
        <span>Brand:</span>
      </span>
      {data.brands.map((b) => (
        <Badge
          key={b.id}
          variant={data.selected_id === b.id ? "default" : "secondary"}
          onClick={() => onAction?.("ask_follow_up", { prompt: `Show only ${b.name} products` })}
          className="cursor-pointer text-xs transition-transform hover:scale-105"
        >
          {b.name}
        </Badge>
      ))}
    </div>
  );
}
