"use client";

import { motion } from "framer-motion";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

interface KPICardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: string;
  trendUp?: boolean;
  delay?: number;
  neonHighlight?: "green" | "blue" | "none";
}

export default function KPICard({ 
  title, 
  value, 
  icon: Icon, 
  trend, 
  trendUp, 
  delay = 0,
  neonHighlight = "none" 
}: KPICardProps) {
  const [displayValue, setDisplayValue] = useState(0);

  // Simple number animation if value is numeric
  useEffect(() => {
    if (typeof value === "number") {
      let start = 0;
      const end = value;
      const duration = 1000;
      const increment = end / (duration / 16); // 60fps
      
      const timer = setInterval(() => {
        start += increment;
        if (start >= end) {
          setDisplayValue(end);
          clearInterval(timer);
        } else {
          setDisplayValue(Math.floor(start));
        }
      }, 16);
      return () => clearInterval(timer);
    }
  }, [value]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      whileHover={{ scale: 1.02, transition: { duration: 0.2 } }}
      className={cn(
        "relative overflow-hidden rounded-xl border border-border bg-card p-6 shadow-sm backdrop-blur",
        neonHighlight === "green" && "shadow-[0_0_15px_rgba(57,255,20,0.1)] border-primary/20",
        neonHighlight === "blue" && "shadow-[0_0_15px_rgba(15,240,252,0.1)] border-secondary/20"
      )}
    >
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        <div className={cn(
          "rounded-full p-2.5",
          neonHighlight === "green" ? "bg-primary/10 text-primary" : 
          neonHighlight === "blue" ? "bg-secondary/10 text-secondary" : 
          "bg-accent/10 text-muted-foreground"
        )}>
          <Icon className="h-4 w-4" />
        </div>
      </div>
      <div className="mt-4 flex items-baseline gap-2">
        <h3 className={cn(
          "text-3xl font-bold tracking-tight text-foreground",
          neonHighlight === "green" && "drop-shadow-[0_0_8px_rgba(57,255,20,0.4)]",
          neonHighlight === "blue" && "drop-shadow-[0_0_8px_rgba(15,240,252,0.4)]"
        )}>
          {typeof value === "number" ? displayValue : value}
        </h3>
        {trend && (
          <span className={cn(
            "text-sm font-medium",
            trendUp ? "text-primary" : "text-destructive"
          )}>
            {trend}
          </span>
        )}
      </div>
      
      {/* Background glow effect */}
      <div className={cn(
        "absolute -bottom-4 -right-4 h-24 w-24 rounded-full blur-2xl opacity-20 pointer-events-none",
        neonHighlight === "green" ? "bg-primary" : 
        neonHighlight === "blue" ? "bg-secondary" : 
        "bg-transparent"
      )} />
    </motion.div>
  );
}
