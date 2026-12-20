import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ProductCard } from "./ProductCard";
import { Product } from "../types";

const mockProduct: Product = {
  id: "test-prod-1",
  sku: "TEST-SKU",
  slug: "test-product",
  title: "Ultra Developer Laptop",
  brand_id: "brand-apex",
  brand: { id: "brand-apex", name: "Apex", slug: "apex" },
  category_id: "cat-1",
  category: { id: "cat-1", name: "Laptops", slug: "laptops" },
  tags: [{ id: "tag-1", name: "Developer Choice", slug: "developer-choice" }],
  short_description: "Lightweight M3 Pro workstation for developers.",
  description: "Detailed description of the developer laptop.",
  price: 1299,
  original_price: 1499,
  currency: "USD",
  images: ["https://example.com/laptop.jpg"],
  attributes: { Processor: "M3 Pro", RAM: "32GB" },
  inventory: 10,
  is_featured: true,
  rating: { average: 4.8, count: 120 },
  status: "active",
  created_at: "2026-11-20T00:00:00Z",
  updated_at: "2026-11-20T00:00:00Z",
};

describe("ProductCard Component", () => {
  it("renders product title, brand, price, featured badge and inventory status", () => {
    render(<ProductCard product={mockProduct} />);

    expect(screen.getByText("Ultra Developer Laptop")).toBeInTheDocument();
    expect(screen.getByText("Apex")).toBeInTheDocument();
    expect(screen.getByText("Lightweight M3 Pro workstation for developers.")).toBeInTheDocument();
    expect(screen.getByText("$1,299")).toBeInTheDocument();
    expect(screen.getByText("$1,499")).toBeInTheDocument();
    expect(screen.getByText("Featured")).toBeInTheDocument();
    expect(screen.getByText("In Stock")).toBeInTheDocument();
  });

  it("renders verified rating stars when present", () => {
    render(<ProductCard product={mockProduct} />);
    expect(screen.getByText("4.8")).toBeInTheDocument();
    expect(screen.getByText("(120 reviews)")).toBeInTheDocument();
  });
});
