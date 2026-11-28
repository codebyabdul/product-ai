"use client";

import React, { useState } from "react";
import { Settings, ShieldCheck, Database, RefreshCw, Save } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

export default function AdminSettingsPage() {
  const [similarityThreshold, setSimilarityThreshold] = useState("0.75");
  const [maxProductsPerQuery, setMaxProductsPerQuery] = useState("6");
  const [enableGroundingValidation, setEnableGroundingValidation] = useState(true);
  const [enableMockFallback, setEnableMockFallback] = useState(true);

  const handleSave = () => {
    toast.success("System settings updated successfully");
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">System Settings</h1>
          <p className="text-xs text-muted-foreground mt-1">
            Global search thresholds, safety guardrails, and data synchronization options.
          </p>
        </div>
        <Button size="sm" onClick={handleSave} className="gap-1.5 shadow-xs">
          <Save className="h-4 w-4" />
          <span>Save Changes</span>
        </Button>
      </div>

      <div className="space-y-4">
        <Card className="border bg-card shadow-xs">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-bold">Retrieval & Similarity Thresholds</CardTitle>
            <CardDescription className="text-xs">
              Configure vector search cutoff parameters for product recommendations
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="font-semibold text-foreground">Minimum Cosine Similarity (0 - 1.0)</label>
                <Input
                  type="number"
                  step="0.05"
                  value={similarityThreshold}
                  onChange={(e) => setSimilarityThreshold(e.target.value)}
                  className="h-9 text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-foreground">Top-K Candidate Limit</label>
                <Input
                  type="number"
                  value={maxProductsPerQuery}
                  onChange={(e) => setMaxProductsPerQuery(e.target.value)}
                  className="h-9 text-xs"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border bg-card shadow-xs">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-bold">Guardrails & Safety</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-foreground">Grounding Verification</p>
                <p className="text-muted-foreground text-[11px]">
                  Enforce strict resolution of product IDs against verified catalogue records.
                </p>
              </div>
              <Switch
                checked={enableGroundingValidation}
                onCheckedChange={setEnableGroundingValidation}
              />
            </div>

            <div className="flex items-center justify-between border-t pt-3">
              <div>
                <p className="font-semibold text-foreground">Development Mock Fallback</p>
                <p className="text-muted-foreground text-[11px]">
                  Permit simulated responses and demo catalogue when backend is offline.
                </p>
              </div>
              <Switch
                checked={enableMockFallback}
                onCheckedChange={setEnableMockFallback}
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
