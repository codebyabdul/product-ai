"use client";

import React, { useState } from "react";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";

interface BudgetFilterGenUIProps {
  data: {
    min_price: number;
    max_price: number;
    current_max?: number;
    currency: string;
  };
  onAction?: (action: string, payload: unknown) => void;
}

export function BudgetFilterGenUI({ data, onAction }: BudgetFilterGenUIProps) {
  const [val, setVal] = useState([data.current_max || data.max_price]);

  return (
    <div className="my-3 rounded-xl border bg-card p-4 shadow-xs max-w-sm">
      <div className="flex justify-between items-center mb-3">
        <span className="text-xs font-semibold text-foreground">Budget Filter</span>
        <span className="text-xs font-bold text-primary">
          Up to {formatCurrency(val[0], data.currency)}
        </span>
      </div>
      <Slider
        min={data.min_price}
        max={data.max_price}
        step={50}
        value={val}
        onValueChange={setVal}
        className="mb-4"
      />
      <Button
        size="sm"
        className="w-full text-xs h-8"
        onClick={() =>
          onAction?.("ask_follow_up", {
            prompt: `Show options under ${formatCurrency(val[0], data.currency)}`,
          })
        }
      >
        Filter Results
      </Button>
    </div>
  );
}
