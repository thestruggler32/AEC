"use client";

import { motion } from "framer-motion";
import { TacticalInsight } from "@/lib/api";

export default function InsightList({ insights }: { insights: TacticalInsight[] }) {
  return (
    <div className="rounded-lg border border-border bg-card p-5 shadow-sm">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-foreground">Tactical Insights</h3>
        <p className="text-sm text-muted-foreground">Rule-based overlays and ML-supported match plans.</p>
      </div>
      <div className="space-y-3">
        {insights.map((insight, index) => (
          <motion.div
            key={`${insight.category}-${insight.title}`}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.25, delay: index * 0.05 }}
            className="rounded-md border border-border/70 bg-background/40 p-4"
          >
            <div className="flex items-center justify-between gap-4">
              <h4 className="text-sm font-semibold text-foreground">{insight.title}</h4>
              <span className="text-[11px] uppercase tracking-[0.2em] text-secondary">{insight.category}</span>
            </div>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{insight.detail}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
