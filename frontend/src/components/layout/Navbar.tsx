"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles, Bot, Shield } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="container flex h-14 max-w-7xl items-center justify-between px-4 sm:px-8">
        <div className="flex items-center gap-6">
          <Link
            href="/chat"
            className="flex items-center gap-2 font-bold text-lg tracking-tight hover:opacity-90 transition-opacity"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
              <Sparkles className="h-4 w-4" />
            </div>
            <span>
              Product<span className="text-primary">AI</span>
            </span>
          </Link>

          <nav className="flex items-center gap-5 text-sm font-medium">
            <Link
              href="/chat"
              className={`flex items-center gap-1.5 transition-colors hover:text-foreground/80 ${
                pathname.startsWith("/chat")
                  ? "text-primary font-semibold"
                  : "text-foreground/60"
              }`}
            >
              <Bot className="h-4 w-4" />
              <span>Chat</span>
            </Link>
            <Link
              href="/admin"
              className={`flex items-center gap-1.5 transition-colors hover:text-foreground/80 ${
                pathname.startsWith("/admin")
                  ? "text-primary font-semibold"
                  : "text-foreground/60"
              }`}
            >
              <Shield className="h-3.5 w-3.5" />
              <span>Admin</span>
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
