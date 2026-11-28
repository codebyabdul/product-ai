"use client";

import React, { useState } from "react";
import { Cpu, CheckCircle2, Sparkles, Sliders } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

export default function AdminModelsPage() {
  const [chatModel, setChatModel] = useState("gpt-4o-mini");
  const [embeddingModel, setEmbeddingModel] = useState("text-embedding-3-small");
  const [queryRewritingModel, setQueryRewritingModel] = useState("gpt-4o-mini");
  const [rerankingModel, setRerankingModel] = useState("gemini-1.5-flash");

  const handleSave = () => {
    toast.success("Model configuration saved and applied across routing pipeline");
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Model Configuration</h1>
          <p className="text-xs text-muted-foreground mt-1">
            Assign active models for chat generation, embedding vectors, query rewriting, and reranking.
          </p>
        </div>
        <Button size="sm" onClick={handleSave} className="gap-1.5 shadow-xs">
          <CheckCircle2 className="h-4 w-4" />
          <span>Save Configuration</span>
        </Button>
      </div>

      <div className="space-y-4">
        {/* Chat Generation Model */}
        <Card className="border bg-card shadow-xs">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Cpu className="h-4 w-4 text-primary" />
              <CardTitle className="text-sm font-bold">Conversational Chat Generation</CardTitle>
            </div>
            <CardDescription className="text-xs">
              Primary model used for customer product recommendations and streaming GenUI responses.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Select value={chatModel} onValueChange={setChatModel}>
              <SelectTrigger className="text-xs h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="gpt-4o-mini">OpenAI — gpt-4o-mini (Recommended for low latency)</SelectItem>
                <SelectItem value="gpt-4o">OpenAI — gpt-4o (High-capacity reasoning)</SelectItem>
                <SelectItem value="gemini-1.5-flash">Google — gemini-1.5-flash (Fast, 1M context)</SelectItem>
                <SelectItem value="claude-3-5-haiku-20241022">Anthropic — claude-3-5-haiku</SelectItem>
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {/* Embedding Generation Model */}
        <Card className="border bg-card shadow-xs">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-emerald-600" />
              <CardTitle className="text-sm font-bold">Vector Embeddings Model</CardTitle>
            </div>
            <CardDescription className="text-xs">
              Model responsible for indexing product catalogue text into dense vector space.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Select value={embeddingModel} onValueChange={setEmbeddingModel}>
              <SelectTrigger className="text-xs h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="text-embedding-3-small">OpenAI — text-embedding-3-small (1536 dim)</SelectItem>
                <SelectItem value="text-embedding-3-large">OpenAI — text-embedding-3-large (3072 dim)</SelectItem>
                <SelectItem value="text-embedding-004">Google — text-embedding-004 (768 dim)</SelectItem>
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {/* Query Rewriting */}
        <Card className="border bg-card shadow-xs">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Sliders className="h-4 w-4 text-blue-500" />
              <CardTitle className="text-sm font-bold">Query Expansion & Rewriting</CardTitle>
            </div>
            <CardDescription className="text-xs">
              Expands user conversational prompts into targeted technical search terms.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Select value={queryRewritingModel} onValueChange={setQueryRewritingModel}>
              <SelectTrigger className="text-xs h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="gpt-4o-mini">OpenAI — gpt-4o-mini</SelectItem>
                <SelectItem value="gemini-1.5-flash">Google — gemini-1.5-flash</SelectItem>
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
