"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Star,
  CheckCircle,
  Sparkles,
  Bot,
  ExternalLink,
  Scale,
  ShieldCheck,
  Package,
} from "lucide-react";
import { Product } from "@/features/products/types";
import { productsService } from "@/features/products/services/products.service";
import { formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useComparisonStore } from "@/stores/comparisonStore";

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const productId = params.productId as string;
  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { toggleProduct, hasProduct } = useComparisonStore();

  useEffect(() => {
    async function load() {
      try {
        const data = await productsService.getProductById(productId);
        setProduct(data);
      } catch (err) {
        console.error("Failed to load product", err);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [productId]);

  if (isLoading) {
    return (
      <div className="container max-w-5xl py-16 text-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto" />
        <p className="mt-4 text-xs text-muted-foreground">Loading product details...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container max-w-xl py-16 text-center">
        <Package className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
        <h2 className="text-xl font-bold">Product Not Found</h2>
        <p className="mt-2 text-xs text-muted-foreground">
          The requested product ID could not be located in the catalogue.
        </p>
        <Button asChild className="mt-6" variant="outline">
          <Link href="/chat">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to AI Discovery
          </Link>
        </Button>
      </div>
    );
  }

  const isComparing = hasProduct(product.id);

  return (
    <div className="container max-w-5xl py-8 px-4 sm:px-8">
      {/* Back button */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => router.back()}
        className="mb-6 text-xs gap-1.5 text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back</span>
      </Button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {/* Images */}
        <div className="space-y-4">
          <div className="relative aspect-4/3 w-full overflow-hidden rounded-2xl border bg-muted shadow-xs">
            <img
              src={product.images?.[0] || ""}
              alt={product.title}
              className="h-full w-full object-cover"
            />
            <div className="absolute left-3 top-3">
              <Badge variant={product.inventory > 0 ? "success" : "destructive"}>
                {product.inventory > 0 ? "In Stock" : "Unavailable"}
              </Badge>
            </div>
          </div>
        </div>

        {/* Details & Metadata */}
        <div className="flex flex-col">
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1.5">
            <span className="font-semibold text-foreground uppercase tracking-wider">{product.brand?.name}</span>
            <span>•</span>
            <span>{product.category?.name}</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            {product.title}
          </h1>

          {product.short_description && (
            <p className="mt-2 text-sm font-medium text-foreground/80">
              {product.short_description}
            </p>
          )}

          {/* Rating */}
          {product.rating && (
            <div className="mt-3 flex items-center gap-2 text-xs">
              <div className="flex items-center text-amber-500">
                <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
                <span className="ml-1 font-bold text-foreground">{product.rating.average.toFixed(1)}</span>
              </div>
              <span className="text-muted-foreground">({product.rating.count} verified reviews)</span>
            </div>
          )}

          {/* Price */}
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-black text-foreground">
              {formatCurrency(product.price, product.currency)}
            </span>
            {product.original_price != null && product.original_price > product.price && (
              <span className="text-base text-muted-foreground line-through">
                {formatCurrency(product.original_price, product.currency)}
              </span>
            )}
          </div>

          <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
            {product.description}
          </p>

          {/* Tags */}
          {product.tags && product.tags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {product.tags.map((tag) => (
                <Badge key={tag.id} variant="secondary" className="text-xs">
                  {tag.name}
                </Badge>
              ))}
            </div>
          )}

          {/* Action buttons */}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button
              className="gap-2 shadow-xs"
              onClick={() => router.push(`/chat?prompt=${encodeURIComponent(`Tell me more about ${product.title} and how it compares to alternatives.`)}`)}
            >
              <Bot className="h-4 w-4" />
              <span>Ask AI About This Product</span>
            </Button>

            <Button
              variant={isComparing ? "subtle" : "outline"}
              onClick={() => toggleProduct(product)}
              className="gap-2"
            >
              <Scale className="h-4 w-4" />
              <span>{isComparing ? "In Comparison" : "Add to Comparison"}</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Specifications Table */}
      {product.attributes && Object.keys(product.attributes).length > 0 && (
        <div className="mt-14 border-t pt-8">
          <h3 className="text-lg font-bold tracking-tight mb-4">Technical Specifications</h3>
          <div className="overflow-hidden rounded-xl border bg-card shadow-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-border">
              {Object.entries(product.attributes).map(([key, val]) => (
                <div key={key} className="flex justify-between p-3.5 text-xs hover:bg-muted/30">
                  <span className="font-medium text-muted-foreground">{key}</span>
                  <span className="font-mono text-foreground font-semibold">{String(val)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
