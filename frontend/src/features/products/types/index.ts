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

export interface Product {
  id: string;
  title: string;
  slug?: string;
  description: string;
  price: number;
  currency: string;
  category_id?: string;
  brand?: string;
  sku?: string;
  inventory: number;
  images: string[];
  attributes?: Record<string, string | number | boolean>;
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
