import type { Metadata } from "next";
import "./globals.css";
import { QueryProvider } from "@/lib/query/QueryProvider";
import { Toaster } from "@/components/ui/sonner";
import { Navbar } from "@/components/layout/Navbar";

export const metadata: Metadata = {
  title: "ProductAI — Intelligent Product Discovery & Recommendation",
  description:
    "AI-powered product discovery and conversational shopping assistant with Generative UI.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full" suppressHydrationWarning>
      <body className="min-h-full flex flex-col bg-background font-sans antialiased selection:bg-primary/20 selection:text-primary" suppressHydrationWarning>
        <QueryProvider>
          <Navbar />
          <main className="flex-1 flex flex-col min-h-0">{children}</main>
          <Toaster position="top-right" richColors closeButton />
        </QueryProvider>
      </body>
    </html>
  );
}
