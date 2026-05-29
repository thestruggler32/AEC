"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { RiskItem } from "@/lib/api";

const severityStyles = {
  low: "border-secondary/30 bg-secondary/5 text-secondary",
  medium: "border-amber-400/30 bg-amber-400/8 text-amber-200",
  high: "border-destructive/30 bg-destructive/8 text-rose-300",
};

export default function RiskPanel({ risks }: { risks: RiskItem[] }) {
  return (
    <div className="rounded-lg border border-border bg-card p-5 shadow-sm">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-foreground">Risk Analysis</h3>
        <p className="text-sm text-muted-foreground">Key volatility points and the corresponding mitigation plan.</p>
      </div>
      <div className="space-y-3">
        {risks.map((risk, index) => (
          <motion.div
            key={risk.title}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: index * 0.06 }}
            className="rounded-md border border-border/60 bg-background/40 p-4"
          >
            <div className="flex items-center justify-between gap-4">
              <h4 className="text-sm font-semibold text-foreground">{risk.title}</h4>
              <span className={cn("rounded-full border px-2.5 py-1 text-[11px] uppercase tracking-[0.18em]", severityStyles[risk.severity])}>
                {risk.severity}
              </span>
            </div>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{risk.detail}</p>
            <p className="mt-2 text-sm font-medium text-foreground">{risk.mitigation}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
