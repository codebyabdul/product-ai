"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sparkles, Eye, EyeOff, ShieldCheck, ArrowRight, Loader2 } from "lucide-react";
import { useAuthStore } from "@/stores/authStore";
import { authService } from "@/features/auth/services/auth.service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuthStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [role, setRole] = useState<"customer" | "admin">("customer");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error("Please enter an email address");
      return;
    }
    setIsLoading(true);
    try {
      const res = await authService.login({ email, password, role });
      login(res.user, res.token);
      toast.success(`Welcome back, ${res.user.name}!`);
      if (res.user.role === "admin") {
        router.push("/admin");
      } else {
        router.push("/chat");
      }
    } catch (err: any) {
      toast.error(err?.message || "Authentication failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoFill = (selectedRole: "customer" | "admin") => {
    setRole(selectedRole);
    if (selectedRole === "admin") {
      setEmail("admin@productai.internal");
      setPassword("demo-admin-pass");
    } else {
      setEmail("alex@example.com");
      setPassword("demo-customer-pass");
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-xl border bg-card">
        <CardHeader className="space-y-1 text-center">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground mb-2 shadow-sm">
            <Sparkles className="h-5 w-5" />
          </div>
          <CardTitle className="text-2xl font-bold">Sign in to ProductAI</CardTitle>
          <CardDescription className="text-xs">
            Access conversational discovery, saved chats, and admin tools
          </CardDescription>
        </CardHeader>

        {/* Demo Fast Fill Buttons */}
        <div className="px-6 pb-2">
          <div className="flex gap-2 p-1 bg-muted/60 rounded-lg border text-xs">
            <button
              type="button"
              onClick={() => handleDemoFill("customer")}
              className={`flex-1 py-1.5 rounded-md font-medium transition-all ${
                role === "customer"
                  ? "bg-background shadow-xs text-foreground font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Demo Customer
            </button>
            <button
              type="button"
              onClick={() => handleDemoFill("admin")}
              className={`flex-1 py-1.5 rounded-md font-medium transition-all ${
                role === "admin"
                  ? "bg-background shadow-xs text-primary font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Demo Admin
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Email</label>
              <Input
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-foreground">Password</label>
              </div>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          </CardContent>

          <CardFooter className="flex flex-col gap-3">
            <Button type="submit" className="w-full gap-2" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Sign in as {role === "admin" ? "Admin" : "Customer"}</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>

            <p className="text-center text-xs text-muted-foreground">
              Don&apos;t have an account?{" "}
              <Link href="/signup" className="text-primary font-medium hover:underline">
                Create one
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
