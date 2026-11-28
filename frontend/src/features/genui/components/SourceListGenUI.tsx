"use client";

import React, { useState } from "react";
import { ExternalLink, ChevronDown, ChevronUp, FileText } from "lucide-react";

interface SourceListGenUIProps {
  data: {
    sources: Array<{
      title: string;
      url?: string;
      snippet?: string;
    }>;
  };
}

export function SourceListGenUI({ data }: SourceListGenUIProps) {
  const [isOpen, setIsOpen] = useState(false);
  if (!data.sources || data.sources.length === 0) return null;

  return (
    <div className="my-2 rounded-lg border bg-muted/20 text-xs">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center justify-between p-2.5 text-muted-foreground hover:text-foreground font-medium"
      >
        <span className="flex items-center gap-1.5">
          <FileText className="h-3.5 w-3.5" />
          <span>{data.sources.length} Verified Sources & References</span>
        </span>
        {isOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
      </button>

      {isOpen && (
        <div className="p-3 pt-0 space-y-2 border-t border-border/40 mt-1">
          {data.sources.map((src, i) => (
            <div key={i} className="rounded-md bg-background p-2 border">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-foreground">{src.title}</span>
                {src.url && (
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline inline-flex items-center gap-1"
                  >
                    <span>View</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
              {src.snippet && (
                <p className="mt-1 text-[11px] text-muted-foreground line-clamp-2">
                  {src.snippet}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
