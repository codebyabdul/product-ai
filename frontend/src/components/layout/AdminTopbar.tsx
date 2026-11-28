"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Shield, ChevronRight, Home, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

export function AdminTopbar() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  return (
    <div className="flex h-12 items-center justify-between border-b bg-background/60 px-6 backdrop-blur">
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <Link href="/admin" className="flex items-center gap-1 hover:text-foreground transition-colors">
          <Shield className="h-3.5 w-3.5 text-primary" />
          <span>Admin</span>
        </Link>
        {segments.slice(1).map((segment, index) => {
          const href = `/${segments.slice(0, index + 2).join("/")}`;
          const isLast = index === segments.slice(1).length - 1;
          const formatted = segment
            .replace(/-/g, " ")
            .replace(/\b\w/g, (c) => c.toUpperCase());

          return (
            <React.Fragment key={href}>
              <ChevronRight className="h-3 w-3 text-muted-foreground/50" />
              {isLast ? (
                <span className="font-medium text-foreground">{formatted}</span>
              ) : (
                <Link href={href} className="hover:text-foreground transition-colors">
                  {formatted}
                </Link>
              )}
            </React.Fragment>
          );
        })}
      </div>

      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" asChild className="h-7 text-xs gap-1.5 text-muted-foreground hover:text-foreground">
          <Link href="/chat" target="_blank">
            <span>Customer Experience</span>
            <ExternalLink className="h-3 w-3" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
