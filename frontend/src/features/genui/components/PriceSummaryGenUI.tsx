"use client";

import React from "react";
import { DollarSign } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

interface PriceSummaryGenUIProps {
  data: {
    average_price: number;
    lowest_price: number;
    highest_price: number;
    currency: string;
    count: number;
  };
}

export function PriceSummaryGenUI({ data }: PriceSummaryGenUIProps) {
  return (
    <div className="my-3 grid grid-cols-3 gap-2 rounded-xl border bg-muted/20 p-3 text-center">
      <div>
        <p className="text-[10px] text-muted-foreground uppercase font-semibold">Lowest</p>
        <p className="text-sm font-bold text-foreground">
          {formatCurrency(data.lowest_price, data.currency)}
        </p>
      </div>
      <div className="border-x border-border/50">
        <p className="text-[10px] text-muted-foreground uppercase font-semibold">Average</p>
        <p className="text-sm font-bold text-primary">
          {formatCurrency(data.average_price, data.currency)}
        </p>
      </div>
      <div>
        <p className="text-[10px] text-muted-foreground uppercase font-semibold">Highest</p>
        <p className="text-sm font-bold text-foreground">
          {formatCurrency(data.highest_price, data.currency)}
        </p>
      </div>
    </div>
  );
}
