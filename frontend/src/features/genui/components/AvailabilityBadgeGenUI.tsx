"use client";

import React from "react";
import { CheckCircle2, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface AvailabilityBadgeGenUIProps {
  data: {
    product_id: string;
    in_stock: boolean;
    status_text: string;
  };
}

export function AvailabilityBadgeGenUI({ data }: AvailabilityBadgeGenUIProps) {
  return (
    <div className="my-1 inline-flex items-center gap-1.5">
      <Badge
        variant={data.in_stock ? "success" : "destructive"}
        className="text-xs px-2 py-0.5 gap-1"
      >
        {data.in_stock ? <CheckCircle2 className="h-3 w-3" /> : <AlertCircle className="h-3 w-3" />}
        <span>{data.status_text}</span>
      </Badge>
    </div>
  );
}
