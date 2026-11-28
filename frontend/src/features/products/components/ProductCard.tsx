"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Star, CheckCircle, ArrowRight, Scale, ExternalLink } from "lucide-react";
import { Product } from "../types";
import { formatCurrency, cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useComparisonStore } from "@/stores/comparisonStore";

interface ProductCardProps {
  product: Product;
  onAskAbout?: (product: Product) => void;
  className?: string;
  compact?: boolean;
}

export function ProductCard({
  product,
  onAskAbout,
  className,
  compact = false,
}: ProductCardProps) {
  const { toggleProduct, hasProduct } = useComparisonStore();
  const isComparing = hasProduct(product.id);
  const primaryImage = product.images?.[0]?.url || "https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=600&auto=format&fit=crop&q=80";

  return (
    <div
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-xl border bg-card text-card-foreground shadow-xs transition-all duration-200 hover:shadow-md hover:border-primary/40",
        className
      )}
    >
      {/* Thumbnail */}
      <div className="relative aspect-16/10 w-full overflow-hidden bg-muted/40">
        <img
          src={primaryImage}
          alt={product.images?.[0]?.alt || product.name}
          className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
        {product.price.discount_percentage && (
          <Badge className="absolute left-2.5 top-2.5 bg-rose-600 text-white font-semibold text-[10px] px-1.5 py-0.5">
            {product.price.discount_percentage}% OFF
          </Badge>
        )}
        <div className="absolute right-2.5 top-2.5">
          <Badge
            variant={product.availability.in_stock ? "success" : "destructive"}
            className="text-[10px] px-1.5 py-0.5 backdrop-blur-md"
          >
            {product.availability.in_stock ? "In Stock" : "Backorder"}
          </Badge>
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-4">
        {/* Brand & Category */}
        <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
          <span className="font-medium text-foreground/80">{product.brand.name}</span>
          <span>{product.category.name}</span>
        </div>

        {/* Title */}
        <h4 className="font-semibold text-sm leading-snug line-clamp-2 group-hover:text-primary transition-colors">
          <Link href={`/products/${product.id}`}>{product.name}</Link>
        </h4>

        {/* Short description */}
        {!compact && (
          <p className="mt-1.5 text-xs text-muted-foreground line-clamp-2 leading-relaxed">
            {product.short_description}
          </p>
        )}

        {/* Rating and Reviews (Only if trusted backend rating exists) */}
        {product.rating && (
          <div className="mt-2.5 flex items-center gap-1.5 text-xs">
            <div className="flex items-center text-amber-500">
              <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
              <span className="ml-1 font-semibold text-foreground">
                {product.rating.average.toFixed(1)}
              </span>
            </div>
            <span className="text-muted-foreground">({product.rating.count} reviews)</span>
          </div>
        )}

        {/* Key Specs tags */}
        {!compact && product.specifications && (
          <div className="mt-3 flex flex-wrap gap-1">
            {Object.entries(product.specifications).slice(0, 2).map(([key, value]) => (
              <span
                key={key}
                className="rounded-md bg-muted/70 px-2 py-0.5 text-[11px] text-muted-foreground font-mono"
              >
                {String(value)}
              </span>
            ))}
          </div>
        )}

        {/* Price & Actions footer */}
        <div className="mt-auto pt-4 flex items-center justify-between border-t border-border/50">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-base font-bold text-foreground">
                {formatCurrency(product.price.amount, product.price.currency)}
              </span>
              {product.price.original_amount && product.price.original_amount > product.price.amount && (
                <span className="text-xs text-muted-foreground line-through">
                  {formatCurrency(product.price.original_amount, product.price.currency)}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant={isComparing ? "subtle" : "ghost"}
              size="icon"
              className={cn("h-8 w-8 text-xs", isComparing && "text-primary border border-primary/30")}
              onClick={() => toggleProduct(product)}
              title={isComparing ? "Remove from comparison" : "Add to comparison"}
            >
              <Scale className="h-3.5 w-3.5" />
            </Button>

            <Button size="sm" variant="outline" asChild className="h-8 px-2.5 text-xs">
              <Link href={`/products/${product.id}`}>
                View Details
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
