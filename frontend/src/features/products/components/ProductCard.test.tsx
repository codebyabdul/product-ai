import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ProductCard } from "./ProductCard";
import { Product } from "../types";

const mockProduct: Product = {
  id: "test-prod-1",
  sku: "TEST-SKU",
  slug: "test-product",
  name: "Ultra Developer Laptop",
  brand: { id: "br-1", name: "Apex" },
  category: { id: "cat-1", name: "Laptops", slug: "laptops" },
  tags: ["Developer Choice", "Lightweight"],
  short_description: "Top-notch developer machine with fast compilation.",
  description: "Detailed description of the developer laptop.",
  price: { amount: 1299, currency: "USD", original_amount: 1499, discount_percentage: 13 },
  images: [{ id: "img-1", url: "https://example.com/laptop.jpg", alt: "Laptop image", is_primary: true }],
  specifications: { Processor: "M3 Pro", RAM: "32GB" },
  attributes: { Color: "Black" },
  availability: { in_stock: true, status: "in_stock" },
  rating: { average: 4.8, count: 120 },
  product_url: "https://example.com/laptop",
  embedding: { status: "indexed" },
  status: "active",
  metadata: {},
  created_at: "2026-11-20T00:00:00Z",
  updated_at: "2026-11-20T00:00:00Z",
};

describe("ProductCard Component", () => {
  it("renders product name, brand, price and formatted discount", () => {
    render(<ProductCard product={mockProduct} />);

    expect(screen.getByText("Ultra Developer Laptop")).toBeInTheDocument();
    expect(screen.getByText("Apex")).toBeInTheDocument();
    expect(screen.getByText("$1,299")).toBeInTheDocument();
    expect(screen.getByText("$1,499")).toBeInTheDocument();
    expect(screen.getByText("13% OFF")).toBeInTheDocument();
    expect(screen.getByText("In Stock")).toBeInTheDocument();
  });

  it("renders verified rating stars when present", () => {
    render(<ProductCard product={mockProduct} />);
    expect(screen.getByText("4.8")).toBeInTheDocument();
    expect(screen.getByText("(120 reviews)")).toBeInTheDocument();
  });
});
