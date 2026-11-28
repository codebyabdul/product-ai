"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { User, Shield, Bot, LogOut, CheckCircle2 } from "lucide-react";
import { useAuthStore } from "@/stores/authStore";
import { authService } from "@/features/auth/services/auth.service";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function AccountPage() {
  const router = useRouter();
  const { user, switchRole, logout } = useAuthStore();

  const handleLogout = async () => {
    try {
      await authService.logout();
    } catch {
      // ignore
    }
    logout();
    toast.success("Logged out successfully");
    router.push("/login");
  };

  if (!user) {
    return (
      <div className="container max-w-xl py-12 text-center">
        <p className="text-sm text-muted-foreground">Please sign in to view your account.</p>
        <Button asChild className="mt-4">
          <Link href="/login">Sign in</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container max-w-3xl py-10 px-4">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Account & Preferences</h1>
        <p className="text-sm text-muted-foreground">
          Manage your profile, role permissions, and discovery preferences.
        </p>
      </div>

      <div className="grid gap-6">
        {/* Profile Card */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-4">
              <Avatar className="h-14 w-14 ring-2 ring-primary/20">
                <AvatarImage src={user.avatar_url} />
                <AvatarFallback className="text-lg bg-primary/10 text-primary">
                  {user.name.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <CardTitle className="text-lg font-bold">{user.name}</CardTitle>
                <CardDescription className="text-xs">{user.email}</CardDescription>
                <div className="mt-2 flex items-center gap-2">
                  <Badge variant={user.role === "admin" ? "default" : "secondary"} className="uppercase text-[10px]">
                    Role: {user.role}
                  </Badge>
                  <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                    Session Verified
                  </span>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 pt-0">
            <div className="border-t pt-4">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                Quick Role Switcher (Development & Testing)
              </h4>
              <p className="text-xs text-muted-foreground mb-3">
                Switch between the customer chat role and administrative catalogue management role.
              </p>
              <div className="flex gap-3">
                <Button
                  variant={user.role === "customer" ? "default" : "outline"}
                  size="sm"
                  onClick={() => switchRole("customer")}
                  className="gap-2"
                >
                  <Bot className="h-4 w-4" />
                  <span>Customer View</span>
                </Button>
                <Button
                  variant={user.role === "admin" ? "default" : "outline"}
                  size="sm"
                  onClick={() => switchRole("admin")}
                  className="gap-2"
                >
                  <Shield className="h-4 w-4" />
                  <span>Admin Console View</span>
                </Button>
              </div>
            </div>

            <div className="border-t pt-4 flex justify-between items-center">
              <div>
                <p className="text-xs font-medium text-destructive">Sign Out</p>
                <p className="text-[11px] text-muted-foreground">Clear local auth session and tokens</p>
              </div>
              <Button variant="destructive" size="sm" onClick={handleLogout} className="gap-2">
                <LogOut className="h-3.5 w-3.5" />
                <span>Log out</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
