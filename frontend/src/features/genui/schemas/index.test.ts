import { describe, it, expect } from "vitest";
import { validateGenUIComponent } from "./index";

describe("GenUI Schema Validation", () => {
  it("validates product_grid with product_ids", () => {
    const res = validateGenUIComponent("product_grid", {
      title: "Recommended Laptops",
      product_ids: ["prod-1", "prod-2"],
    });
    expect(res.success).toBe(true);
  });

  it("validates product_comparison with 2 to 4 products", () => {
    const res = validateGenUIComponent("product_comparison", {
      title: "Side-by-side",
      product_ids: ["prod-1", "prod-2"],
    });
    expect(res.success).toBe(true);

    // Fails with fewer than 2 products
    const invalidRes = validateGenUIComponent("product_comparison", {
      product_ids: ["prod-1"],
    });
    expect(invalidRes.success).toBe(false);
  });

  it("validates follow_up_suggestions with strings", () => {
    const res = validateGenUIComponent("follow_up_suggestions", {
      suggestions: ["Show cheaper options", "Compare battery life"],
    });
    expect(res.success).toBe(true);
  });

  it("rejects unknown or arbitrary component types", () => {
    const res = validateGenUIComponent("malicious_eval_script", {
      code: "alert('pwned')",
    });
    expect(res.success).toBe(false);
    expect(res.error).toContain("Unregistered GenUI component type");
  });
});
