"use client";

import React from "react";
import { Product } from "@/features/products/types";
import { ProductCard } from "@/features/products/components/ProductCard";
import { Badge } from "@/components/ui/badge";

interface ProductCardGenUIProps {
  data: {
    product_id: string;
    highlight?: string;
  };
  products: Product[];
}

export function ProductCardGenUI({ data, products }: ProductCardGenUIProps) {
  const product = products.find((p) => p.id === data.product_id);
  if (!product) return null;

  return (
    <div className="my-3 max-w-sm">
      {data.highlight && (
        <Badge variant="outline" className="mb-2 bg-primary/10 text-primary border-primary/20 text-xs">
          {data.highlight}
        </Badge>
      )}
      <ProductCard product={product} />
    </div>
  );
}
