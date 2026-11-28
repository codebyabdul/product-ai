"use client";

import React from "react";
import { AdminSidebar } from "@/components/layout/AdminSidebar";
import { AdminTopbar } from "@/components/layout/AdminTopbar";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <div className="flex min-h-[calc(100vh-3.5rem)] w-full bg-background">
        <AdminSidebar />
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <AdminTopbar />
          <main className="flex-1 overflow-y-auto p-4 sm:p-8 bg-muted/10">
            {children}
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
