export interface Tag {
  id: string;
  name: string;
  slug?: string;
  created_at?: string;
  updated_at?: string;
  usage_count?: number;
}

export interface Category {
  id: string;
  name: string;
  slug?: string;
  description?: string;
  parent_id?: string | null;
  product_count?: number;
  created_at?: string;
  updated_at?: string;
}

export interface Brand {
  id: string;
  name: string;
  slug?: string;
  category?: string;
  description?: string;
  logo_url?: string;
  website_url?: string;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Product {
  id: string;
  title: string;
  slug?: string;
  short_description?: string;
  description: string;
  price: number;
  original_price?: number;
  currency: string;
  category_id?: string;
  brand_id?: string;
  brand?: Brand;
  sku?: string;
  inventory: number;
  images: string[];
  attributes?: Record<string, string | number | boolean>;
  is_featured?: boolean;
  status: "active" | "draft" | "archived";
  created_at?: string;
  updated_at?: string;
  category?: Category;
  tags?: Tag[];

  // Optional client helper fields
  rating?: {
    average: number;
    count: number;
  };
  embedding?: {
    status: "indexed" | "pending" | "failed" | "not_indexed";
    model?: string;
    indexed_at?: string;
  };
}
