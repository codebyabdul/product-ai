"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Package,
  Layers,
  Database,
  MessageSquare,
  Sparkles,
  ArrowUpRight,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  Plus,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { productsService } from "@/features/products/services/products.service";
import { Product } from "@/features/products/types";

export default function AdminDashboardPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    productsService.getProducts().then((res) => {
      setProducts(res.items);
      setIsLoading(false);
    });
  }, []);

  const totalProducts = products.length;
  const activeProducts = products.filter((p) => p.status === "active").length;
  const indexedProducts = products.filter((p) => p.embedding?.status === "indexed").length;
  const pendingEmbeddings = products.filter((p) => p.embedding?.status === "pending" || p.embedding?.status === "failed").length;

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Admin Dashboard</h1>
          <p className="text-xs text-muted-foreground mt-1">
            System health, product catalogue metrics, and vector indexing operations.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" asChild className="gap-1.5 shadow-xs">
            <Link href="/admin/products/new">
              <Plus className="h-4 w-4" />
              <span>Add New Product</span>
            </Link>
          </Button>
          <Button size="sm" variant="outline" asChild>
            <Link href="/admin/playground">
              <Sparkles className="h-4 w-4 mr-1 text-primary" />
              <span>AI Playground</span>
            </Link>
          </Button>
        </div>
      </div>

      {/* Summary Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border bg-card shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Total Products
            </CardTitle>
            <Package className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalProducts}</div>
            <p className="text-[11px] text-muted-foreground mt-1 flex items-center gap-1">
              <span className="text-emerald-600 font-semibold">{activeProducts} Active</span>
              <span>• across 4 categories</span>
            </p>
          </CardContent>
        </Card>

        <Card className="border bg-card shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Vector Embeddings
            </CardTitle>
            <Database className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{indexedProducts} / {totalProducts}</div>
            <p className="text-[11px] text-muted-foreground mt-1 flex items-center gap-1">
              <CheckCircle2 className="h-3 w-3 text-emerald-500" />
              <span>{Math.round((indexedProducts / (totalProducts || 1)) * 100)}% indexed for retrieval</span>
            </p>
          </CardContent>
        </Card>

        <Card className="border bg-card shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Pending / Failed Jobs
            </CardTitle>
            <AlertCircle className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingEmbeddings}</div>
            <p className="text-[11px] text-muted-foreground mt-1">
              {pendingEmbeddings === 0 ? "All embeddings up to date" : "Jobs awaiting re-index queue"}
            </p>
          </CardContent>
        </Card>

        <Card className="border bg-card shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Conversations Served
            </CardTitle>
            <MessageSquare className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">142</div>
            <p className="text-[11px] text-muted-foreground mt-1 flex items-center gap-1">
              <TrendingUp className="h-3 w-3 text-emerald-600" />
              <span>+18% discovery volume this week</span>
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Grid: Recent Products & System Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Products Table Preview */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold tracking-tight">Recent Products</h3>
            <Link
              href="/admin/products"
              className="text-xs text-primary font-medium hover:underline flex items-center gap-1"
            >
              <span>View all products</span>
              <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="rounded-xl border bg-card overflow-hidden shadow-xs">
            <table className="w-full text-xs">
              <thead className="bg-muted/40 border-b">
                <tr>
                  <th className="p-3 text-left font-semibold text-muted-foreground">Product</th>
                  <th className="p-3 text-left font-semibold text-muted-foreground">Category</th>
                  <th className="p-3 text-left font-semibold text-muted-foreground">Price</th>
                  <th className="p-3 text-left font-semibold text-muted-foreground">Embedding</th>
                  <th className="p-3 text-right font-semibold text-muted-foreground">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {products.slice(0, 5).map((p) => (
                  <tr key={p.id} className="hover:bg-muted/20 transition-colors">
                    <td className="p-3 font-medium">
                      <Link href={`/admin/products/${p.id}`} className="hover:text-primary">
                        {p.name}
                      </Link>
                    </td>
                    <td className="p-3 text-muted-foreground">{p.category.name}</td>
                    <td className="p-3 font-semibold">${p.price.amount}</td>
                    <td className="p-3">
                      <Badge variant="outline" className="text-[10px] bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
                        Indexed
                      </Badge>
                    </td>
                    <td className="p-3 text-right">
                      <Badge variant="secondary" className="text-[10px] uppercase font-semibold">
                        {p.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* System Activity Feed */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold tracking-tight">System & AI Pipeline Status</h3>
          <Card className="border bg-card shadow-xs">
            <CardContent className="p-4 space-y-4">
              <div className="flex items-start gap-3">
                <div className="h-7 w-7 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold">Active LLM Provider: OpenAI</p>
                  <p className="text-[11px] text-muted-foreground">Primary model: gpt-4o-mini with streaming SSE enabled</p>
                </div>
              </div>

              <div className="flex items-start gap-3 border-t pt-3">
                <div className="h-7 w-7 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
                  <Database className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold">Vector Index: text-embedding-3-small</p>
                  <p className="text-[11px] text-muted-foreground">1536 dimensions, cosine similarity metric</p>
                </div>
              </div>

              <div className="flex items-start gap-3 border-t pt-3">
                <div className="h-7 w-7 rounded-lg bg-blue-500/10 text-blue-600 flex items-center justify-center shrink-0 mt-0.5">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold">GenUI Registry: 15 Components</p>
                  <p className="text-[11px] text-muted-foreground">Zod validation and error boundary active</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
