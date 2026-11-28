"use client";

import React from "react";
import { Product } from "@/features/products/types";
import { ProductCard } from "@/features/products/components/ProductCard";

interface ProductGridGenUIProps {
  data: {
    title?: string;
    product_ids: string[];
  };
  products: Product[];
  onAction?: (action: string, payload: unknown) => void;
}

export function ProductGridGenUI({ data, products }: ProductGridGenUIProps) {
  const resolvedProducts = data.product_ids
    .map((id) => products.find((p) => p.id === id))
    .filter(Boolean) as Product[];

  if (resolvedProducts.length === 0) return null;

  return (
    <div className="my-4 space-y-3">
      {data.title && (
        <h4 className="font-semibold text-sm text-foreground">{data.title}</h4>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {resolvedProducts.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </div>
  );
}
