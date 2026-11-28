"use client";

import React from "react";
import { Product } from "@/features/products/types";
import { ProductCard } from "@/features/products/components/ProductCard";

interface ProductCarouselGenUIProps {
  data: {
    title?: string;
    product_ids: string[];
  };
  products: Product[];
}

export function ProductCarouselGenUI({ data, products }: ProductCarouselGenUIProps) {
  const resolvedProducts = data.product_ids
    .map((id) => products.find((p) => p.id === id))
    .filter(Boolean) as Product[];

  if (resolvedProducts.length === 0) return null;

  return (
    <div className="my-4 space-y-3">
      {data.title && (
        <h4 className="font-semibold text-sm text-foreground">{data.title}</h4>
      )}
      <div className="flex gap-4 overflow-x-auto pb-3 pt-1 scroll-smooth no-scrollbar">
        {resolvedProducts.map((p) => (
          <div key={p.id} className="w-[280px] shrink-0">
            <ProductCard product={p} compact />
          </div>
        ))}
      </div>
    </div>
  );
}
