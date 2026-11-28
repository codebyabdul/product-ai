"use client";

import React from "react";
import { Product } from "@/features/products/types";
import { validateGenUIComponent, GenUIComponentEnvelope } from "../schemas";
import { ProductGridGenUI } from "../components/ProductGridGenUI";
import { ProductCarouselGenUI } from "../components/ProductCarouselGenUI";
import { ProductCardGenUI } from "../components/ProductCardGenUI";
import { ProductComparisonGenUI } from "../components/ProductComparisonGenUI";
import { ProductSpecsGenUI } from "../components/ProductSpecsGenUI";
import { CategoryFilterGenUI } from "../components/CategoryFilterGenUI";
import { BrandFilterGenUI } from "../components/BrandFilterGenUI";
import { BudgetFilterGenUI } from "../components/BudgetFilterGenUI";
import { SortSelectorGenUI } from "../components/SortSelectorGenUI";
import { PriceSummaryGenUI } from "../components/PriceSummaryGenUI";
import { PriceChartGenUI } from "../components/PriceChartGenUI";
import { FollowUpSuggestionsGenUI } from "../components/FollowUpSuggestionsGenUI";
import { ClarificationFormGenUI } from "../components/ClarificationFormGenUI";
import { AvailabilityBadgeGenUI } from "../components/AvailabilityBadgeGenUI";
import { SourceListGenUI } from "../components/SourceListGenUI";
import { AlertCircle } from "lucide-react";

interface GenUIRendererProps {
  component: GenUIComponentEnvelope;
  products: Product[];
  onAction?: (action: string, payload: unknown) => void;
}

export function GenUIRenderer({
  component,
  products,
  onAction,
}: GenUIRendererProps) {
  // 1. Validate payload against Zod schema
  const validation = validateGenUIComponent(component.type, component.data);

  if (!validation.success) {
    console.warn(`[GenUI] Rejected invalid component payload for ${component.type}:`, validation.error);
    return null; // Safe fallback: silently omit or render non-intrusive indicator
  }

  const validData = validation.data as any;

  // 2. Safe Allow-listed Component Dispatcher
  switch (component.type) {
    case "product_grid":
      return <ProductGridGenUI data={validData} products={products} onAction={onAction} />;
    case "product_carousel":
      return <ProductCarouselGenUI data={validData} products={products} />;
    case "product_card":
      return <ProductCardGenUI data={validData} products={products} />;
    case "product_comparison":
      return <ProductComparisonGenUI data={validData} products={products} onAction={onAction} />;
    case "product_specs":
      return <ProductSpecsGenUI data={validData} products={products} />;
    case "category_filter":
      return <CategoryFilterGenUI data={validData} onAction={onAction} />;
    case "brand_filter":
      return <BrandFilterGenUI data={validData} onAction={onAction} />;
    case "budget_filter":
      return <BudgetFilterGenUI data={validData} onAction={onAction} />;
    case "sort_selector":
      return <SortSelectorGenUI data={validData} onAction={onAction} />;
    case "price_summary":
      return <PriceSummaryGenUI data={validData} />;
    case "price_chart":
      return <PriceChartGenUI data={validData} />;
    case "follow_up_suggestions":
      return <FollowUpSuggestionsGenUI data={validData} onAction={onAction} />;
    case "clarification_form":
      return <ClarificationFormGenUI data={validData} onAction={onAction} />;
    case "availability_badge":
      return <AvailabilityBadgeGenUI data={validData} />;
    case "source_list":
      return <SourceListGenUI data={validData} />;
    default:
      return null;
  }
}
