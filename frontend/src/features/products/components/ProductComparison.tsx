"use client";

import React from "react";
import Link from "next/link";
import { X, Check, Minus, ExternalLink, Sparkles } from "lucide-react";
import { Product } from "../types";
import { formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface ProductComparisonProps {
  products: Product[];
  onRemove?: (productId: string) => void;
  onAskFollowup?: (prompt: string) => void;
}

export function ProductComparison({
  products,
  onRemove,
  onAskFollowup,
}: ProductComparisonProps) {
  if (!products || products.length === 0) {
    return (
      <div className="p-6 text-center text-sm text-muted-foreground border rounded-xl bg-card">
        No products selected for comparison.
      </div>
    );
  }

  // Gather all unique specification keys across products
  const specKeys = Array.from(
    new Set(
      products.flatMap((p) => (p.specifications ? Object.keys(p.specifications) : []))
    )
  );

  return (
    <div className="w-full overflow-hidden rounded-xl border bg-card shadow-sm">
      <div className="flex items-center justify-between border-b bg-muted/30 px-4 py-3">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 text-xs">
            Comparison Matrix
          </Badge>
          <span className="text-xs text-muted-foreground">
            Comparing {products.length} products
          </span>
        </div>
        {onAskFollowup && (
          <Button
            size="sm"
            variant="ghost"
            onClick={() =>
              onAskFollowup(
                `Compare ${products.map((p) => p.name).join(" and ")} for performance and value.`
              )
            }
            className="text-xs gap-1.5 text-primary hover:text-primary hover:bg-primary/10 h-7"
          >
            <Sparkles className="h-3 w-3" />
            <span>AI Comparison Analysis</span>
          </Button>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px] border-collapse text-sm">
          <thead>
            <tr className="border-b bg-muted/10">
              <th className="p-4 text-left font-medium text-xs uppercase tracking-wider text-muted-foreground w-1/4">
                Attribute
              </th>
              {products.map((product) => (
                <th key={product.id} className="p-4 text-left font-semibold align-top w-1/4 min-w-[180px]">
                  <div className="flex flex-col gap-2">
                    <div className="relative aspect-video w-full overflow-hidden rounded-md bg-muted">
                      <img
                        src={product.images?.[0]?.url || ""}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                      {onRemove && (
                        <button
                          onClick={() => onRemove(product.id)}
                          className="absolute right-1.5 top-1.5 rounded-full bg-black/60 p-1 text-white hover:bg-black/80 transition-colors"
                          title="Remove"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                    <div>
                      <span className="text-[10px] text-muted-foreground uppercase tracking-wider">
                        {product.brand.name}
                      </span>
                      <h5 className="font-semibold text-xs leading-snug line-clamp-2 hover:text-primary">
                        <Link href={`/products/${product.id}`}>{product.name}</Link>
                      </h5>
                    </div>
                  </div>
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-border/60">
            {/* Price Row */}
            <tr className="hover:bg-muted/20">
              <td className="p-3 font-medium text-xs text-muted-foreground bg-muted/10">Price</td>
              {products.map((p) => (
                <td key={p.id} className="p-3 font-bold text-sm">
                  {formatCurrency(p.price.amount, p.price.currency)}
                </td>
              ))}
            </tr>

            {/* Availability */}
            <tr className="hover:bg-muted/20">
              <td className="p-3 font-medium text-xs text-muted-foreground bg-muted/10">Availability</td>
              {products.map((p) => (
                <td key={p.id} className="p-3 text-xs">
                  <Badge variant={p.availability.in_stock ? "success" : "destructive"} className="text-[10px]">
                    {p.availability.in_stock ? "In Stock" : "Unavailable"}
                  </Badge>
                </td>
              ))}
            </tr>

            {/* Rating */}
            <tr className="hover:bg-muted/20">
              <td className="p-3 font-medium text-xs text-muted-foreground bg-muted/10">Rating</td>
              {products.map((p) => (
                <td key={p.id} className="p-3 text-xs">
                  {p.rating ? (
                    <span className="font-semibold">★ {p.rating.average.toFixed(1)} <span className="text-muted-foreground font-normal">({p.rating.count})</span></span>
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </td>
              ))}
            </tr>

            {/* Dynamic Specifications */}
            {specKeys.map((key) => (
              <tr key={key} className="hover:bg-muted/20">
                <td className="p-3 font-medium text-xs text-muted-foreground bg-muted/10">{key}</td>
                {products.map((p) => {
                  const val = p.specifications?.[key];
                  return (
                    <td key={p.id} className="p-3 text-xs font-mono text-foreground/90">
                      {val !== undefined ? String(val) : <Minus className="h-3 w-3 text-muted-foreground" />}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
