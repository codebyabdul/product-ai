import { z } from "zod";

// 1. product_grid
export const ProductGridSchema = z.object({
  title: z.string().optional(),
  product_ids: z.array(z.string()).max(12),
});

// 2. product_carousel
export const ProductCarouselSchema = z.object({
  title: z.string().optional(),
  product_ids: z.array(z.string()).max(12),
});

// 3. product_card
export const ProductCardGenUISchema = z.object({
  product_id: z.string(),
  highlight: z.string().optional(),
});

// 4. product_comparison
export const ProductComparisonSchema = z.object({
  title: z.string().optional(),
  product_ids: z.array(z.string()).min(2).max(4),
  focus_specs: z.array(z.string()).optional(),
});

// 5. product_specs
export const ProductSpecsSchema = z.object({
  product_id: z.string(),
  specs: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])),
});

// 6. category_filter
export const CategoryFilterSchema = z.object({
  categories: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      count: z.number().optional(),
    })
  ),
  selected_id: z.string().optional(),
});

// 7. brand_filter
export const BrandFilterSchema = z.object({
  brands: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      count: z.number().optional(),
    })
  ),
  selected_id: z.string().optional(),
});

// 8. budget_filter
export const BudgetFilterSchema = z.object({
  min_price: z.number().default(0),
  max_price: z.number().default(3000),
  current_max: z.number().optional(),
  currency: z.string().default("USD"),
});

// 9. sort_selector
export const SortSelectorSchema = z.object({
  options: z.array(
    z.object({
      id: z.string(),
      label: z.string(),
    })
  ),
  selected_id: z.string().optional(),
});

// 10. price_summary
export const PriceSummarySchema = z.object({
  average_price: z.number(),
  lowest_price: z.number(),
  highest_price: z.number(),
  currency: z.string().default("USD"),
  count: z.number(),
});

// 11. price_chart
export const PriceChartSchema = z.object({
  title: z.string().optional(),
  data: z.array(
    z.object({
      name: z.string(),
      price: z.number(),
    })
  ),
});

// 12. follow_up_suggestions
export const FollowUpSuggestionsSchema = z.object({
  suggestions: z.array(z.string()).max(6),
});

// 13. clarification_form
export const ClarificationFormSchema = z.object({
  question: z.string(),
  options: z.array(
    z.object({
      id: z.string(),
      label: z.string(),
      value: z.string(),
    })
  ),
});

// 14. availability_badge
export const AvailabilityBadgeSchema = z.object({
  product_id: z.string(),
  in_stock: z.boolean(),
  status_text: z.string(),
});

// 15. source_list
export const SourceListSchema = z.object({
  sources: z.array(
    z.object({
      title: z.string(),
      url: z.string().optional(),
      snippet: z.string().optional(),
    })
  ),
});

// Generic Component Envelope Schema
export const GenUIComponentEnvelopeSchema = z.object({
  id: z.string(),
  type: z.enum([
    "product_grid",
    "product_carousel",
    "product_card",
    "product_comparison",
    "product_specs",
    "category_filter",
    "brand_filter",
    "budget_filter",
    "sort_selector",
    "price_summary",
    "price_chart",
    "follow_up_suggestions",
    "clarification_form",
    "availability_badge",
    "source_list",
  ]),
  data: z.record(z.string(), z.unknown()),
});

export const GenUIPayloadSchema = z.object({
  components: z.array(GenUIComponentEnvelopeSchema),
});

export type GenUIComponentEnvelope = z.infer<typeof GenUIComponentEnvelopeSchema>;
export type GenUIPayload = z.infer<typeof GenUIPayloadSchema>;

export function validateGenUIComponent(
  type: string,
  data: unknown
): { success: boolean; data?: unknown; error?: string } {
  try {
    switch (type) {
      case "product_grid":
        return { success: true, data: ProductGridSchema.parse(data) };
      case "product_carousel":
        return { success: true, data: ProductCarouselSchema.parse(data) };
      case "product_card":
        return { success: true, data: ProductCardGenUISchema.parse(data) };
      case "product_comparison":
        return { success: true, data: ProductComparisonSchema.parse(data) };
      case "product_specs":
        return { success: true, data: ProductSpecsSchema.parse(data) };
      case "category_filter":
        return { success: true, data: CategoryFilterSchema.parse(data) };
      case "brand_filter":
        return { success: true, data: BrandFilterSchema.parse(data) };
      case "budget_filter":
        return { success: true, data: BudgetFilterSchema.parse(data) };
      case "sort_selector":
        return { success: true, data: SortSelectorSchema.parse(data) };
      case "price_summary":
        return { success: true, data: PriceSummarySchema.parse(data) };
      case "price_chart":
        return { success: true, data: PriceChartSchema.parse(data) };
      case "follow_up_suggestions":
        return { success: true, data: FollowUpSuggestionsSchema.parse(data) };
      case "clarification_form":
        return { success: true, data: ClarificationFormSchema.parse(data) };
      case "availability_badge":
        return { success: true, data: AvailabilityBadgeSchema.parse(data) };
      case "source_list":
        return { success: true, data: SourceListSchema.parse(data) };
      default:
        return { success: false, error: `Unregistered GenUI component type: "${type}"` };
    }
  } catch (err: any) {
    return { success: false, error: err?.message || "Schema validation failed" };
  }
}
