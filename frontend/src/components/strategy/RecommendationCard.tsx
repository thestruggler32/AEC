"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { StrategyCard } from "@/lib/api";

const emphasisStyles: Record<StrategyCard["emphasis"], string> = {
  positive: "border-primary/30 bg-primary/5",
  warning: "border-amber-400/30 bg-amber-400/8",
  neutral: "border-border bg-card",
  info: "border-secondary/30 bg-secondary/5",
};

export default function RecommendationCard({ card, delay = 0 }: { card: StrategyCard; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay }}
      className={cn("rounded-lg border p-5 shadow-sm", emphasisStyles[card.emphasis])}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">{card.title}</p>
          <h3 className="mt-2 text-xl font-semibold text-foreground">{card.headline}</h3>
        </div>
        <div className="rounded-full border border-border/70 px-3 py-1 text-sm text-foreground">
          {(card.confidence * 100).toFixed(0)}%
        </div>
      </div>

      <p className="mt-3 text-sm leading-6 text-muted-foreground">{card.recommendation}</p>

      <div className="mt-4 grid grid-cols-2 gap-3">
        {card.metrics.map((metric) => (
          <div key={metric.label} className="rounded-md border border-border/60 bg-background/40 px-3 py-2">
            <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">{metric.label}</p>
            <p className="mt-1 text-sm font-medium text-foreground">{metric.value}</p>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
