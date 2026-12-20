"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save, Trash2, Database, Sparkles, Loader2 } from "lucide-react";
import { productsService } from "@/features/products/services/products.service";
import { Product, Category, Tag, Brand } from "@/features/products/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

export default function AdminProductFormPage() {
  const params = useParams();
  const router = useRouter();
  const productId = params?.productId as string | undefined;
  const isNew = !productId || productId === "new";

  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [isLoading, setIsLoading] = useState(!isNew);
  const [isSaving, setIsSaving] = useState(false);

  // Form fields
  const [title, setTitle] = useState("");
  const [sku, setSku] = useState("");
  const [brandId, setBrandId] = useState("");
  const [categorySlug, setCategorySlug] = useState("laptops-computers");
  const [shortDesc, setShortDesc] = useState("");
  const [desc, setDesc] = useState("");
  const [price, setPrice] = useState("999");
  const [originalPrice, setOriginalPrice] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [imageUrl, setImageUrl] = useState("https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&auto=format&fit=crop&q=80");
  const [inventory, setInventory] = useState(50);
  const [isFeatured, setIsFeatured] = useState(false);
  const [status, setStatus] = useState<"active" | "draft" | "archived">("active");

  useEffect(() => {
    async function init() {
      try {
        const [cats, brds, tgs] = await Promise.all([
          productsService.getCategories(),
          productsService.getBrands(),
          productsService.getTags(),
        ]);
        setCategories(cats);
        setBrands(brds);
        setTags(tgs);
        if (brds.length > 0) {
          setBrandId(brds[0].id);
        }

        if (!isNew && productId) {
          const p = await productsService.getProductById(productId);
          setTitle(p.title);
          setSku(p.sku || "");
          setBrandId(p.brand_id || p.brand?.id || "");
          setCategorySlug(p.category?.slug || p.category_id || "laptops-computers");
          setShortDesc(p.short_description || "");
          setDesc(p.description || "");
          setPrice(String(p.price));
          setOriginalPrice(p.original_price != null ? String(p.original_price) : "");
          setCurrency(p.currency || "USD");
          setImageUrl(p.images?.[0] || "");
          setInventory(p.inventory ?? 0);
          setIsFeatured(Boolean(p.is_featured));
          setStatus(p.status || "active");
        }
      } catch (err) {
        toast.error("Failed to load product data");
      } finally {
        setIsLoading(false);
      }
    }
    init();
  }, [productId, isNew]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !price) {
      toast.error("Please fill in required fields");
      return;
    }
    setIsSaving(true);
    try {
      const selectedCat = categories.find((c) => c.slug === categorySlug || c.id === categorySlug) || {
        id: "cat_laptops",
        name: "Laptops & Computers",
        slug: categorySlug,
      };
      const selectedBrand = brands.find((b) => b.id === brandId);

      const productPayload: Partial<Product> = {
        id: isNew ? undefined : productId,
        title,
        slug: title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        sku: sku || `SKU-${Date.now()}`,
        brand_id: selectedBrand?.id || brandId || undefined,
        brand: selectedBrand,
        category_id: selectedCat.id,
        category: selectedCat,
        short_description: shortDesc || undefined,
        description: desc,
        price: parseFloat(price) || 0,
        original_price: originalPrice ? parseFloat(originalPrice) : undefined,
        currency,
        images: imageUrl ? [imageUrl] : [],
        inventory,
        is_featured: isFeatured,
        status,
        attributes: {},
        tags: [],
      };

      await productsService.saveProduct(productPayload);
      toast.success(isNew ? "Product created successfully!" : "Product updated successfully!");
      router.push("/admin/products");
    } catch (err: any) {
      toast.error(err?.message || "Failed to save product");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="py-20 text-center text-xs text-muted-foreground">
        <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-primary" />
        <span>Loading product details...</span>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" asChild className="h-8 gap-1 text-xs">
            <Link href="/admin/products">
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Catalogue</span>
            </Link>
          </Button>
          <h1 className="text-xl font-bold tracking-tight">
            {isNew ? "Create New Product" : `Edit: ${title}`}
          </h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Main Info */}
          <div className="md:col-span-2 space-y-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold">General Information</CardTitle>
                <CardDescription className="text-xs">Product title, brand, SKU, and descriptions</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Product Title *</label>
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. MacBook Pro 14 M3 Pro"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-foreground">Brand</label>
                    <Select value={brandId} onValueChange={setBrandId}>
                      <SelectTrigger className="text-xs h-9">
                        <SelectValue placeholder="Select a brand" />
                      </SelectTrigger>
                      <SelectContent>
                        {brands.map((b) => (
                          <SelectItem key={b.id} value={b.id}>
                            {b.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-foreground">SKU Identifier</label>
                    <Input
                      value={sku}
                      onChange={(e) => setSku(e.target.value)}
                      placeholder="e.g. MBP-14-M3"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Short Description</label>
                  <Input
                    value={shortDesc}
                    onChange={(e) => setShortDesc(e.target.value)}
                    placeholder="Concise summary shown on product cards..."
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Description</label>
                  <Textarea
                    value={desc}
                    onChange={(e) => setDesc(e.target.value)}
                    rows={4}
                    placeholder="Detailed specifications and overview for RAG vector search..."
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold">Pricing & Inventory</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-foreground">Price ($) *</label>
                    <Input
                      type="number"
                      step="0.01"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-foreground">Original Price ($)</label>
                    <Input
                      type="number"
                      step="0.01"
                      value={originalPrice}
                      onChange={(e) => setOriginalPrice(e.target.value)}
                      placeholder="Optional"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-foreground">Currency</label>
                    <Input
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-1.5 border-t pt-3">
                  <label className="text-xs font-semibold text-foreground">Inventory Units in Stock</label>
                  <Input
                    type="number"
                    value={inventory}
                    onChange={(e) => setInventory(parseInt(e.target.value) || 0)}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar Settings */}
          <div className="space-y-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold">Publishing Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Status</label>
                  <Select value={status} onValueChange={(val: any) => setStatus(val)}>
                    <SelectTrigger className="text-xs h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="draft">Draft</SelectItem>
                      <SelectItem value="archived">Archived</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Category</label>
                  <Select value={categorySlug} onValueChange={setCategorySlug}>
                    <SelectTrigger className="text-xs h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((c) => (
                        <SelectItem key={c.id} value={c.slug || c.id}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center justify-between pt-2 border-t">
                  <div>
                    <label className="text-xs font-semibold text-foreground">Featured Product</label>
                    <p className="text-[11px] text-muted-foreground">Highlight in storefront discovery</p>
                  </div>
                  <Switch checked={isFeatured} onCheckedChange={setIsFeatured} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold">Product Image URL</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Input
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                />
                {imageUrl && (
                  <div className="aspect-video w-full rounded-md overflow-hidden border bg-muted">
                    <img src={imageUrl} alt="Preview" className="h-full w-full object-cover" />
                  </div>
                )}
              </CardContent>
            </Card>

            <div className="flex gap-2">
              <Button type="submit" disabled={isSaving} className="w-full gap-2">
                {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                <span>Save Product</span>
              </Button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
