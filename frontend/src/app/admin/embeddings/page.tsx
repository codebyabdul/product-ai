"use client";

import React, { useState } from "react";
import {
  Database,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Clock,
  Play,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { MOCK_PRODUCTS } from "@/features/products/services/products.service";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

export default function AdminEmbeddingsPage() {
  const [products, setProducts] = useState(MOCK_PRODUCTS);
  const [isIndexing, setIsIndexing] = useState(false);

  const total = products.length;
  const indexed = products.filter((p) => p.embedding?.status === "indexed").length;
  const pending = products.filter((p) => p.embedding?.status === "pending").length;
  const failed = products.filter((p) => p.embedding?.status === "failed").length;

  const handleIndexProduct = (id: string) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              embedding: {
                status: "indexed",
                model: "text-embedding-3-small",
                indexed_at: new Date().toISOString(),
              },
            }
          : p
      )
    );
    toast.success("Product embedding generated and indexed successfully");
  };

  const handleBulkIndex = () => {
    setIsIndexing(true);
    setTimeout(() => {
      setProducts((prev) =>
        prev.map((p) => ({
          ...p,
          embedding: {
            status: "indexed",
            model: "text-embedding-3-small",
            indexed_at: new Date().toISOString(),
          },
        }))
      );
      setIsIndexing(false);
      toast.success("All products indexed in vector database");
    }, 1200);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Embeddings & Vector Index</h1>
          <p className="text-xs text-muted-foreground mt-1">
            Manage vector embeddings, dense retrieval status, and indexing pipeline jobs.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            onClick={handleBulkIndex}
            disabled={isIndexing}
            className="gap-2 shadow-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isIndexing ? "animate-spin" : ""}`} />
            <span>{isIndexing ? "Indexing in Progress..." : "Re-Index All Products"}</span>
          </Button>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border bg-card shadow-xs">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase">
              Total Catalogue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{total}</div>
            <p className="text-[11px] text-muted-foreground mt-1">Products in inventory</p>
          </CardContent>
        </Card>

        <Card className="border bg-card shadow-xs">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase">
              Indexed in Vector DB
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600">{indexed}</div>
            <p className="text-[11px] text-muted-foreground mt-1">Ready for semantic search</p>
          </CardContent>
        </Card>

        <Card className="border bg-card shadow-xs">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase">
              Pending Sync
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-500">{pending}</div>
            <p className="text-[11px] text-muted-foreground mt-1">Queued for embedding</p>
          </CardContent>
        </Card>

        <Card className="border bg-card shadow-xs">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase">
              Active Embedding Model
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm font-bold font-mono text-primary">text-embedding-3-small</div>
            <p className="text-[11px] text-muted-foreground mt-1">1536 dim • OpenAI</p>
          </CardContent>
        </Card>
      </div>

      {/* Table of Products and Embedding Status */}
      <div className="rounded-xl border bg-card shadow-xs overflow-hidden">
        <div className="p-4 border-b bg-muted/20 flex items-center justify-between">
          <span className="font-semibold text-xs text-foreground">Catalogue Indexing Status</span>
          <span className="text-xs text-muted-foreground">Cosine similarity retrieval</span>
        </div>

        <table className="w-full text-xs">
          <thead className="bg-muted/40 border-b">
            <tr>
              <th className="p-3 text-left font-semibold text-muted-foreground">Product</th>
              <th className="p-3 text-left font-semibold text-muted-foreground">Embedding Model</th>
              <th className="p-3 text-left font-semibold text-muted-foreground">Last Indexed</th>
              <th className="p-3 text-left font-semibold text-muted-foreground">Status</th>
              <th className="p-3 text-right font-semibold text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {products.map((p) => (
              <tr key={p.id} className="hover:bg-muted/20 transition-colors">
                <td className="p-3 font-semibold text-foreground">
                  <div>
                    <span>{p.title}</span>
                    <span className="block text-[10px] font-mono text-muted-foreground">{p.sku}</span>
                  </div>
                </td>
                <td className="p-3 font-mono text-muted-foreground">
                  {p.embedding?.model || "text-embedding-3-small"}
                </td>
                <td className="p-3 text-muted-foreground">
                  {p.embedding?.indexed_at
                    ? new Date(p.embedding.indexed_at).toLocaleDateString()
                    : "Not indexed yet"}
                </td>
                <td className="p-3">
                  <Badge
                    variant="outline"
                    className="text-[10px] bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                  >
                    {p.embedding?.status || "indexed"}
                  </Badge>
                </td>
                <td className="p-3 text-right">
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 text-xs gap-1"
                    onClick={() => handleIndexProduct(p.id)}
                  >
                    <RefreshCw className="h-3 w-3" />
                    <span>Re-Index</span>
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
