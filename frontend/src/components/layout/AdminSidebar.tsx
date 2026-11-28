"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Layers,
  Tag,
  Cpu,
  Boxes,
  Database,
  Terminal,
  MessageSquare,
  BarChart3,
  Settings,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navigationItems = [
  {
    title: "Overview",
    items: [
      { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
      { name: "Analytics", href: "/admin/analytics", icon: BarChart3 },
    ],
  },
  {
    title: "Catalogue",
    items: [
      { name: "Products", href: "/admin/products", icon: Package },
      { name: "Categories", href: "/admin/categories", icon: Layers },
      { name: "Tags", href: "/admin/tags", icon: Tag },
    ],
  },
  {
    title: "AI & Intelligence",
    items: [
      { name: "Embeddings & Index", href: "/admin/embeddings", icon: Database },
      { name: "AI Providers", href: "/admin/ai-providers", icon: Boxes },
      { name: "Model Config", href: "/admin/models", icon: Cpu },
      { name: "AI Playground", href: "/admin/playground", icon: Terminal },
      { name: "Conversations", href: "/admin/conversations", icon: MessageSquare },
    ],
  },
  {
    title: "System",
    items: [{ name: "Settings", href: "/admin/settings", icon: Settings }],
  },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:flex w-64 flex-col border-r bg-card/60 backdrop-blur shrink-0 min-h-[calc(100vh-3.5rem)]">
      <div className="flex flex-col gap-6 p-4">
        {navigationItems.map((group, groupIdx) => (
          <div key={groupIdx} className="flex flex-col gap-1">
            <h4 className="px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/70">
              {group.title}
            </h4>
            <div className="flex flex-col gap-0.5 mt-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.href === "/admin"
                    ? pathname === "/admin"
                    : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all",
                      isActive
                        ? "bg-primary text-primary-foreground shadow-xs font-semibold"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-auto p-4 border-t bg-muted/20">
        <div className="rounded-lg border bg-background/50 p-3">
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            <span className="text-xs font-semibold">ProductAI Engine</span>
          </div>
          <p className="text-[11px] text-muted-foreground leading-relaxed">
            Multi-provider LLM vector-retrieval pipeline active.
          </p>
        </div>
      </div>
    </aside>
  );
}
