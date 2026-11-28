export interface ProductImage {
  id: string;
  url: string;
  alt: string;
  is_primary?: boolean;
}

export interface ProductAvailability {
  in_stock: boolean;
  quantity?: number;
  lead_time_days?: number;
  status: "in_stock" | "low_stock" | "out_of_stock" | "preorder";
}

export interface ProductRating {
  average: number;
  count: number;
}

export interface EmbeddingStatus {
  status: "indexed" | "pending" | "failed" | "not_indexed";
  model?: string;
  indexed_at?: string;
  version?: string;
  error?: string;
}

export interface Product {
  id: string;
  sku: string;
  slug: string;
  name: string;
  brand: {
    id: string;
    name: string;
  };
  category: {
    id: string;
    name: string;
    slug: string;
  };
  tags: string[];
  short_description: string;
  description: string;
  price: {
    amount: number;
    currency: string;
    original_amount?: number;
    discount_percentage?: number;
  };
  images: ProductImage[];
  specifications: Record<string, string | number | boolean>;
  attributes: Record<string, string | number | boolean>;
  availability: ProductAvailability;
  rating?: ProductRating;
  product_url: string;
  embedding: EmbeddingStatus;
  search_content?: string;
  status: "active" | "draft" | "archived";
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  product_count?: number;
  parent_id?: string | null;
}

export interface Tag {
  id: string;
  name: string;
  usage_count?: number;
}
