"use client";

import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

interface PriceChartGenUIProps {
  data: {
    title?: string;
    data: Array<{ name: string; price: number }>;
  };
}

export function PriceChartGenUI({ data }: PriceChartGenUIProps) {
  if (!data.data || data.data.length === 0) return null;

  return (
    <div className="my-4 rounded-xl border bg-card p-4 shadow-xs">
      {data.title && (
        <h4 className="font-semibold text-xs text-foreground mb-4 uppercase tracking-wider">
          {data.title}
        </h4>
      )}
      <div className="h-44 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data.data} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
            <XAxis
              dataKey="name"
              tick={{ fontSize: 10 }}
              interval={0}
              angle={-15}
              textAnchor="end"
            />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip
              formatter={(val: any) => [`$${val}`, "Price"]}
              contentStyle={{ borderRadius: "8px", fontSize: "12px" }}
            />
            <Bar dataKey="price" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
