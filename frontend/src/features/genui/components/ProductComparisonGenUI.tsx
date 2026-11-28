"use client";

import React from "react";
import { Product } from "@/features/products/types";
import { ProductComparison } from "@/features/products/components/ProductComparison";

interface ProductComparisonGenUIProps {
  data: {
    title?: string;
    product_ids: string[];
  };
  products: Product[];
  onAction?: (action: string, payload: unknown) => void;
}

export function ProductComparisonGenUI({
  data,
  products,
  onAction,
}: ProductComparisonGenUIProps) {
  const resolved = data.product_ids
    .map((id) => products.find((p) => p.id === id))
    .filter(Boolean) as Product[];

  if (resolved.length < 2) return null;

  return (
    <div className="my-4 space-y-3">
      {data.title && (
        <h4 className="font-semibold text-sm text-foreground">{data.title}</h4>
      )}
      <ProductComparison
        products={resolved}
        onAskFollowup={(prompt) => onAction?.("ask_follow_up", { prompt })}
      />
    </div>
  );
}
