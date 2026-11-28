"use client";

import React from "react";
import { Filter } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface CategoryFilterGenUIProps {
  data: {
    categories: Array<{ id: string; name: string; count?: number }>;
    selected_id?: string;
  };
  onAction?: (action: string, payload: unknown) => void;
}

export function CategoryFilterGenUI({ data, onAction }: CategoryFilterGenUIProps) {
  return (
    <div className="my-3 flex flex-wrap items-center gap-1.5">
      <span className="text-xs text-muted-foreground mr-1 flex items-center gap-1">
        <Filter className="h-3 w-3" />
        <span>Category:</span>
      </span>
      {data.categories.map((cat) => (
        <Badge
          key={cat.id}
          variant={data.selected_id === cat.id ? "default" : "secondary"}
          onClick={() => onAction?.("ask_follow_up", { prompt: `Filter by ${cat.name}` })}
          className="cursor-pointer text-xs transition-transform hover:scale-105"
        >
          {cat.name} {cat.count !== undefined && `(${cat.count})`}
        </Badge>
      ))}
    </div>
  );
}
