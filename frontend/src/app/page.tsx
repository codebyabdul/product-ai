"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  Bot,
  ArrowRight,
  ShieldCheck,
  Search,
  Scale,
  Cpu,
  Layers,
  ChevronRight,
  Zap,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ProductCard } from "@/features/products/components/ProductCard";
import { MOCK_PRODUCTS } from "@/features/products/services/products.service";

const EXAMPLE_PROMPTS = [
  "Find a lightweight laptop for programming under $1,000",
  "Compare Sony WH-1000XM5 and Bose QC Ultra headphones",
  "Recommend a monitor for home office software development",
  "What is the best laptop for battery life and Docker containers?",
];

export default function LandingPage() {
  const router = useRouter();

  const handlePromptClick = (prompt: string) => {
    router.push(`/chat?prompt=${encodeURIComponent(prompt)}`);
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b bg-gradient-to-b from-background via-muted/20 to-background py-16 sm:py-24">
        <div className="container max-w-6xl px-4 sm:px-8 mx-auto text-center">
          <div className="inline-flex items-center gap-2 rounded-full border bg-background/80 px-3.5 py-1 text-xs font-medium text-foreground shadow-xs backdrop-blur mb-6">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            <span>Introducing ProductAI Generative Discovery</span>
            <ChevronRight className="h-3 w-3 text-muted-foreground" />
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-foreground max-w-4xl mx-auto leading-[1.15]">
            Discover products with <span className="text-primary">natural language</span> & interactive AI.
          </h1>

          <p className="mt-6 text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Search naturally, compare hardware, filter by real constraints, and receive verified product recommendations powered by multi-provider LLMs and vector embeddings.
          </p>

          {/* Primary & Secondary CTA */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Button size="lg" className="h-11 px-6 gap-2 shadow-md text-base" asChild>
              <Link href="/chat">
                <Bot className="h-5 w-5" />
                <span>Start AI Discovery</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="h-11 px-6 text-base" asChild>
              <Link href="/admin">
                <span>Explore Admin Console</span>
              </Link>
            </Button>
          </div>

          {/* Prompt chips */}
          <div className="mt-10 max-w-3xl mx-auto">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
              Try asking questions like:
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {EXAMPLE_PROMPTS.map((prompt, idx) => (
                <button
                  key={idx}
                  onClick={() => handlePromptClick(prompt)}
                  className="rounded-full border bg-background/60 hover:bg-muted hover:border-primary/40 px-3.5 py-1.5 text-xs text-foreground/80 hover:text-foreground transition-all flex items-center gap-1.5 text-left shadow-xs"
                >
                  <Search className="h-3 w-3 text-primary shrink-0" />
                  <span>{prompt}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Chat & GenUI Preview Box */}
          <div className="mt-14 max-w-4xl mx-auto rounded-2xl border bg-card/60 p-4 sm:p-6 shadow-xl backdrop-blur text-left">
            <div className="flex items-center justify-between border-b pb-4 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Bot className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold">ProductAI Conversational Search</h4>
                  <p className="text-[11px] text-muted-foreground">Streaming assistant with Generative UI components</p>
                </div>
              </div>
              <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-emerald-500/30 text-xs">
                Live GenUI Stream
              </Badge>
            </div>

            {/* Chat Mock Thread */}
            <div className="space-y-4">
              {/* User message */}
              <div className="flex justify-end">
                <div className="rounded-2xl rounded-tr-xs bg-primary px-4 py-2 text-sm text-primary-foreground max-w-md shadow-xs">
                  Recommend a lightweight laptop under $1,000 for programming.
                </div>
              </div>

              {/* Assistant message with GenUI Product Card */}
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Bot className="h-3.5 w-3.5 text-primary" />
                  <span>ProductAI Assistant</span>
                </div>
                <div className="rounded-2xl rounded-tl-xs border bg-background/90 p-4 shadow-xs text-sm space-y-4 max-w-3xl">
                  <p className="text-foreground/90 leading-relaxed">
                    Based on your requirements for a lightweight coding setup under \$1,000, I recommend the <strong>Dell XPS 13</strong>. It delivers 22 hours of battery life and a 12-core Snapdragon X Elite processor capable of running modern web frameworks and Docker containers smoothly.
                  </p>
                  
                  {/* Embedded GenUI Card */}
                  <div className="max-w-md">
                    <ProductCard product={MOCK_PRODUCTS[2]} compact={false} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 border-b">
        <div className="container max-w-6xl px-4 sm:px-8 mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Engineered for precision product discovery
            </h2>
            <p className="mt-3 text-sm text-muted-foreground">
              Eliminate endless keyword filters. ProductAI connects conversational AI with trusted product catalog facts.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="border bg-card/60 shadow-xs">
              <CardContent className="pt-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary mb-4">
                  <Bot className="h-5 w-5" />
                </div>
                <h3 className="font-semibold text-base mb-1.5">Natural Search</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Query by specs, budget, use-cases, and subjective criteria with deep semantic comprehension.
                </p>
              </CardContent>
            </Card>

            <Card className="border bg-card/60 shadow-xs">
              <CardContent className="pt-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary mb-4">
                  <Zap className="h-5 w-5" />
                </div>
                <h3 className="font-semibold text-base mb-1.5">Streamed Responses</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Low-latency Server-Sent Events (SSE) token and component streaming with cancellation support.
                </p>
              </CardContent>
            </Card>

            <Card className="border bg-card/60 shadow-xs">
              <CardContent className="pt-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary mb-4">
                  <Layers className="h-5 w-5" />
                </div>
                <h3 className="font-semibold text-base mb-1.5">Generative UI</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Allow-listed interactive component registry: comparison grids, carousels, specs tables, and filters.
                </p>
              </CardContent>
            </Card>

            <Card className="border bg-card/60 shadow-xs">
              <CardContent className="pt-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary mb-4">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <h3 className="font-semibold text-base mb-1.5">Grounded Facts</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Strict schema guardrails prevent hallucinated ratings, prices, availability, or arbitrary script execution.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-20 bg-muted/20 border-b">
        <div className="container max-w-5xl px-4 sm:px-8 mx-auto">
          <div className="text-center max-w-xl mx-auto mb-14">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">How ProductAI Works</h2>
            <p className="mt-3 text-sm text-muted-foreground">
              A 3-step retrieval-augmented generation (RAG) architecture tailored for e-commerce.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex flex-col gap-3 p-6 rounded-xl border bg-card">
              <span className="text-3xl font-black text-primary/30">01</span>
              <h4 className="font-semibold text-base">Embedding & Vector Index</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Products are embedded with text embeddings and indexed into vector storage for high-dimensional semantic search.
              </p>
            </div>

            <div className="flex flex-col gap-3 p-6 rounded-xl border bg-card">
              <span className="text-3xl font-black text-primary/30">02</span>
              <h4 className="font-semibold text-base">Multi-Provider LLM</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Requests are routed to OpenAI, Gemini, Anthropic, or DeepSeek through a backend provider abstraction layer.
              </p>
            </div>

            <div className="flex flex-col gap-3 p-6 rounded-xl border bg-card">
              <span className="text-3xl font-black text-primary/30">03</span>
              <h4 className="font-semibold text-base">Safe GenUI Rendering</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                The frontend validates structured JSON payloads against Zod schemas and renders typed interactive React components.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t bg-card/60 py-10">
        <div className="container max-w-6xl px-4 sm:px-8 mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-2 font-semibold text-foreground">
            <Sparkles className="h-4 w-4 text-primary" />
            <span>ProductAI Platform</span>
          </div>
          <p>© 2026 ProductAI Inc. Grounded AI Discovery & Generative UI Architecture.</p>
          <div className="flex items-center gap-4">
            <Link href="/chat" className="hover:text-foreground">Chat</Link>
            <Link href="/admin" className="hover:text-foreground">Admin</Link>
            <Link href="/admin/playground" className="hover:text-foreground">AI Playground</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
