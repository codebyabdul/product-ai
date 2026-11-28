"use client";

import React, { useState } from "react";
import { Boxes, CheckCircle2, ShieldCheck, Key, Zap, Lock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

interface AIProvider {
  id: string;
  name: string;
  description: string;
  status: "configured" | "available" | "disabled";
  is_enabled: boolean;
  masked_key: string;
  default_model: string;
  models: string[];
}

const INITIAL_PROVIDERS: AIProvider[] = [
  {
    id: "openai",
    name: "OpenAI",
    description: "Powers conversational product discovery, query rewriting, and embeddings.",
    status: "configured",
    is_enabled: true,
    masked_key: "sk-proj-••••••••••••••••••••38f1",
    default_model: "gpt-4o-mini",
    models: ["gpt-4o", "gpt-4o-mini", "text-embedding-3-small", "text-embedding-3-large"],
  },
  {
    id: "gemini",
    name: "Google Gemini",
    description: "Multimodal analysis, visual product search, and reasoning.",
    status: "configured",
    is_enabled: true,
    masked_key: "AIzaSy••••••••••••••••••••92b1",
    default_model: "gemini-1.5-flash",
    models: ["gemini-1.5-pro", "gemini-1.5-flash", "text-embedding-004"],
  },
  {
    id: "anthropic",
    name: "Anthropic Claude",
    description: "High-precision conversational assistance and nuance comparison.",
    status: "available",
    is_enabled: false,
    masked_key: "sk-ant-••••••••••••••••••••a1b2",
    default_model: "claude-3-5-sonnet-20241022",
    models: ["claude-3-5-sonnet-20241022", "claude-3-5-haiku-20241022"],
  },
  {
    id: "deepseek",
    name: "DeepSeek",
    description: "Cost-effective reasoning and code/specs retrieval.",
    status: "available",
    is_enabled: false,
    masked_key: "sk-ds-••••••••••••••••••••83cc",
    default_model: "deepseek-chat",
    models: ["deepseek-chat", "deepseek-coder"],
  },
];

export default function AdminAIProvidersPage() {
  const [providers, setProviders] = useState(INITIAL_PROVIDERS);

  const handleToggle = (id: string, enabled: boolean) => {
    setProviders(
      providers.map((p) =>
        p.id === id ? { ...p, is_enabled: enabled, status: enabled ? "configured" : "available" } : p
      )
    );
    toast.success(`Provider ${id} ${enabled ? "enabled" : "disabled"}`);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">AI Providers</h1>
        <p className="text-xs text-muted-foreground mt-1">
          Multi-provider orchestration. Keys are securely stored and verified on the FastAPI backend.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {providers.map((provider) => (
          <Card key={provider.id} className="border bg-card shadow-xs">
            <CardHeader className="flex flex-row items-start justify-between pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <CardTitle className="text-base font-bold">{provider.name}</CardTitle>
                  <Badge
                    variant={provider.is_enabled ? "default" : "secondary"}
                    className="text-[10px] uppercase font-semibold"
                  >
                    {provider.is_enabled ? "Active" : "Standby"}
                  </Badge>
                </div>
                <CardDescription className="text-xs mt-1">
                  {provider.description}
                </CardDescription>
              </div>
              <Switch
                checked={provider.is_enabled}
                onCheckedChange={(checked) => handleToggle(provider.id, checked)}
              />
            </CardHeader>

            <CardContent className="space-y-3 pt-1 border-t text-xs">
              <div className="flex justify-between items-center py-1">
                <span className="text-muted-foreground flex items-center gap-1.5">
                  <Key className="h-3.5 w-3.5" />
                  <span>API Key</span>
                </span>
                <span className="font-mono text-[11px] text-foreground bg-muted px-2 py-0.5 rounded">
                  {provider.masked_key}
                </span>
              </div>

              <div className="flex justify-between items-center py-1">
                <span className="text-muted-foreground">Default Model</span>
                <span className="font-semibold text-foreground">{provider.default_model}</span>
              </div>

              <div className="flex justify-between items-center py-1">
                <span className="text-muted-foreground">Supported Models</span>
                <span className="text-muted-foreground font-mono">{provider.models.length} registered</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="rounded-xl border bg-muted/20 p-4 text-xs text-muted-foreground flex items-center gap-3">
        <Lock className="h-4 w-4 text-primary shrink-0" />
        <span>
          <strong>Security note:</strong> API secret keys are stored exclusively in backend environment variables or Supabase Vault. The browser client never has access to raw LLM secrets.
        </span>
      </div>
    </div>
  );
}
