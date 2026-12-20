"use client";

import React, { useState } from "react";
import {
  Terminal,
  Send,
  Sparkles,
  Layers,
  Database,
  Code,
  Copy,
  Check,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { chatService } from "@/features/chat/services/chat.service";
import { MOCK_PRODUCTS } from "@/features/products/services/products.service";
import { GenUIRenderer } from "@/features/genui/registry";
import { validateGenUIComponent } from "@/features/genui/schemas";
import { toast } from "sonner";

export default function AdminPlaygroundPage() {
  const [provider, setProvider] = useState("openai");
  const [model, setModel] = useState("gpt-4.1-mini");
  const [prompt, setPrompt] = useState("Find wireless noise-cancelling headphones from Sony");
  const [responseContent, setResponseContent] = useState("");
  const [retrievedProducts, setRetrievedProducts] = useState<any[]>([]);
  const [genuiComponents, setGenuiComponents] = useState<any[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleRun = async () => {
    if (!prompt.trim() || isRunning) return;
    setIsRunning(true);
    setResponseContent("");
    setRetrievedProducts([]);
    setGenuiComponents([]);

    try {
      await chatService.sendChat(
        {
          message: prompt,
          model,
        },
        {
          onToken: (t) => {
            setResponseContent((prev) => prev + t.text);
          },
          onProducts: (p) => {
            setRetrievedProducts(p.items);
          },
          onGenUI: (g) => {
            setGenuiComponents(g.components);
          },
          onDone: () => {
            setIsRunning(false);
            toast.success("Playground test completed");
          },
          onError: (err) => {
            setIsRunning(false);
            toast.error(err.error);
          },
        }
      );
    } catch {
      setIsRunning(false);
    }
  };

  const handleCopyPayload = () => {
    navigator.clipboard.writeText(JSON.stringify(genuiComponents, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success("GenUI payload copied to clipboard");
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">AI & Retrieval Playground</h1>
        <p className="text-xs text-muted-foreground mt-1">
          Test retrieval ranking, multi-model outputs, and inspect structured Generative UI schema validation.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Configuration & Prompt (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <Card className="border bg-card shadow-xs">
            <CardHeader className="pb-3">
              <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Model & Retrieval Parameters
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-muted-foreground">Provider</label>
                  <Select value={provider} onValueChange={setProvider}>
                    <SelectTrigger className="text-xs h-8">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="openai">OpenAI</SelectItem>
                      <SelectItem value="gemini">Google Gemini</SelectItem>
                      <SelectItem value="anthropic">Anthropic</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-muted-foreground">Model</label>
                  <Select value={model} onValueChange={setModel}>
                    <SelectTrigger className="text-xs h-8">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="gpt-4.1-mini">gpt-4.1-mini</SelectItem>
                      <SelectItem value="gpt-4o-mini">gpt-4o-mini</SelectItem>
                      <SelectItem value="gpt-4o">gpt-4o</SelectItem>
                      <SelectItem value="gemini-1.5-flash">gemini-1.5-flash</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-1 pt-1">
                <label className="text-[11px] font-medium text-muted-foreground">Test Query</label>
                <Textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  rows={3}
                  className="text-xs resize-none"
                  placeholder="Enter a customer query..."
                />
              </div>

              <Button
                onClick={handleRun}
                disabled={isRunning}
                className="w-full text-xs h-8 gap-1.5 shadow-xs"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{isRunning ? "Executing Stream..." : "Run Test Query"}</span>
              </Button>
            </CardContent>
          </Card>

          {/* Generated conversational response */}
          <Card className="border bg-card shadow-xs">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Assistant Conversational Text
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg bg-muted/40 p-3 min-h-[100px] text-xs leading-relaxed text-foreground/90 whitespace-pre-wrap font-sans">
                {responseContent || (
                  <span className="text-muted-foreground italic">Response text will stream here...</span>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right: Inspection & Rendered GenUI Preview (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          {/* Retrieved Products Inspector */}
          <Card className="border bg-card shadow-xs">
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <Database className="h-3.5 w-3.5 text-primary" />
                <span>Retrieved Catalog Items ({retrievedProducts.length})</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {retrievedProducts.length === 0 ? (
                <p className="text-xs text-muted-foreground italic">No products retrieved yet.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {retrievedProducts.map((p) => (
                    <Badge key={p.id} variant="secondary" className="text-xs py-1 px-2.5">
                      {p.title || p.name} (${p.price?.amount ?? p.price})
                    </Badge>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Structured GenUI Payload & Validation */}
          <Card className="border bg-card shadow-xs">
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <Code className="h-3.5 w-3.5 text-blue-500" />
                <span>Structured GenUI Payload ({genuiComponents.length} components)</span>
              </CardTitle>
              {genuiComponents.length > 0 && (
                <Button variant="ghost" size="sm" onClick={handleCopyPayload} className="h-7 text-xs gap-1">
                  {copied ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                  <span>{copied ? "Copied" : "Copy JSON"}</span>
                </Button>
              )}
            </CardHeader>
            <CardContent>
              {genuiComponents.length === 0 ? (
                <p className="text-xs text-muted-foreground italic">GenUI payload will appear upon completion.</p>
              ) : (
                <div className="space-y-3">
                  {/* Schema Validation Indicators */}
                  <div className="flex flex-wrap gap-2">
                    {genuiComponents.map((c, i) => {
                      const v = validateGenUIComponent(c.type, c.data);
                      return (
                        <Badge
                          key={i}
                          variant="outline"
                          className={`text-xs gap-1 ${
                            v.success
                              ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                              : "bg-destructive/10 text-destructive border-destructive/20"
                          }`}
                        >
                          {v.success ? <CheckCircle2 className="h-3 w-3" /> : <AlertCircle className="h-3 w-3" />}
                          <span>{c.type}: {v.success ? "Schema Valid" : "Invalid"}</span>
                        </Badge>
                      );
                    })}
                  </div>

                  <pre className="max-h-48 overflow-y-auto rounded-lg bg-muted/60 p-3 text-[11px] font-mono text-foreground leading-relaxed border">
                    {JSON.stringify(genuiComponents, null, 2)}
                  </pre>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Rendered Live Component Preview */}
          <Card className="border bg-card shadow-xs">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                <span>Rendered GenUI Component Preview</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {genuiComponents.length === 0 ? (
                <p className="text-xs text-muted-foreground italic">Components will render here when emitted.</p>
              ) : (
                genuiComponents.map((c) => (
                  <div key={c.id} className="p-3 rounded-xl border bg-background shadow-xs">
                    <div className="text-[10px] font-mono font-bold text-muted-foreground uppercase mb-2">
                      Component Type: {c.type}
                    </div>
                    <GenUIRenderer
                      component={c}
                      products={retrievedProducts.length > 0 ? retrievedProducts : MOCK_PRODUCTS}
                    />
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
