"use client";

import React from "react";
import { Product } from "@/features/products/types";

interface ProductSpecsGenUIProps {
  data: {
    product_id: string;
    specs: Record<string, string | number | boolean>;
  };
  products: Product[];
}

export function ProductSpecsGenUI({ data, products }: ProductSpecsGenUIProps) {
  const product = products.find((p) => p.id === data.product_id);

  return (
    <div className="my-3 rounded-xl border bg-card p-4 shadow-xs">
      <h5 className="font-semibold text-xs text-foreground uppercase tracking-wider mb-2">
        {product ? product.title : "Product Specifications"}
      </h5>
      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
        {Object.entries(data.specs).map(([k, v]) => (
          <div key={k} className="flex justify-between border-b pb-1 border-border/40">
            <dt className="text-muted-foreground">{k}</dt>
            <dd className="font-mono font-medium text-foreground">{String(v)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
