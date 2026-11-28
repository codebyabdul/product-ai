"use client";

import React from "react";
import {
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { BarChart3, TrendingUp, Zap, Users, MessageSquare } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

const ACTIVITY_DATA = [
  { date: "Mon", conversations: 28, searches: 64 },
  { date: "Tue", conversations: 35, searches: 82 },
  { date: "Wed", conversations: 42, searches: 98 },
  { date: "Thu", conversations: 50, searches: 112 },
  { date: "Fri", conversations: 65, searches: 145 },
  { date: "Sat", conversations: 48, searches: 104 },
  { date: "Sun", conversations: 38, searches: 78 },
];

const CATEGORY_SEARCH_DATA = [
  { name: "Laptops & Dev", searches: 245 },
  { name: "Audio & ANC", searches: 180 },
  { name: "4K Displays", searches: 120 },
  { name: "Peripherals", searches: 95 },
];

const RECOMMENDED_PRODUCTS_DATA = [
  { name: "Dell XPS 13", count: 84 },
  { name: "MacBook Pro 14", count: 72 },
  { name: "Sony WH-1000XM5", count: 68 },
  { name: "ThinkPad X1", count: 54 },
  { name: "Dell UltraSharp 32", count: 46 },
];

export default function AdminAnalyticsPage() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Discovery & Usage Analytics</h1>
        <p className="text-xs text-muted-foreground mt-1">
          Monitor conversational queries, AI recommendation conversion, and category search patterns.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border bg-card shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase">
              Weekly Chat Queries
            </CardTitle>
            <MessageSquare className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">683</div>
            <p className="text-[11px] text-emerald-600 font-semibold mt-1 flex items-center gap-1">
              <TrendingUp className="h-3 w-3" />
              <span>+24% vs last week</span>
            </p>
          </CardContent>
        </Card>

        <Card className="border bg-card shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase">
              Avg Stream Latency
            </CardTitle>
            <Zap className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">340ms</div>
            <p className="text-[11px] text-muted-foreground mt-1">First token time-to-first-byte</p>
          </CardContent>
        </Card>

        <Card className="border bg-card shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase">
              GenUI Interaction Rate
            </CardTitle>
            <BarChart3 className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">42.8%</div>
            <p className="text-[11px] text-muted-foreground mt-1">Users click interactive components</p>
          </CardContent>
        </Card>

        <Card className="border bg-card shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase">
              Product Click-Through
            </CardTitle>
            <Users className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">31.4%</div>
            <p className="text-[11px] text-muted-foreground mt-1">From assistant to detail page</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Activity Area Chart */}
        <Card className="border bg-card shadow-xs">
          <CardHeader>
            <CardTitle className="text-sm font-bold">Conversational Activity Over Time</CardTitle>
            <CardDescription className="text-xs">
              Daily customer discovery sessions and product search actions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={ACTIVITY_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorSearches" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip contentStyle={{ borderRadius: "8px", fontSize: "12px" }} />
                  <Area
                    type="monotone"
                    dataKey="searches"
                    stroke="hsl(var(--primary))"
                    fillOpacity={1}
                    fill="url(#colorSearches)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Top Recommended Products */}
        <Card className="border bg-card shadow-xs">
          <CardHeader>
            <CardTitle className="text-sm font-bold">Most Frequently Recommended Products</CardTitle>
            <CardDescription className="text-xs">
              Products surfaced by retrieval rank and semantic similarity
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={RECOMMENDED_PRODUCTS_DATA} layout="vertical" margin={{ top: 10, right: 10, left: 30, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" />
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} />
                  <Tooltip contentStyle={{ borderRadius: "8px", fontSize: "12px" }} />
                  <Bar dataKey="count" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
