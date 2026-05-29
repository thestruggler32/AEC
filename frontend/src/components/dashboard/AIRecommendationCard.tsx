"use client";

import { motion } from "framer-motion";
import { Lightbulb, TrendingUp, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";

const recommendations = [
  {
    id: 1,
    type: "positive",
    title: "Bat First Advantage",
    description: "Historical data suggests an 80% win rate for teams batting first under current dew conditions.",
    icon: TrendingUp,
  },
  {
    id: 2,
    type: "warning",
    title: "Pace Dominance Expected",
    description: "Pitch cracks are widening. Fast bowlers will get 15% more seam movement in the second innings.",
    icon: ShieldAlert,
  },
  {
    id: 3,
    type: "insight",
    title: "Target Score",
    description: "A par score on this pitch is 185. Focus on accelerating after the 14th over.",
    icon: Lightbulb,
  }
];

export default function AIRecommendationCard() {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="rounded-xl border border-border bg-card p-6 shadow-sm backdrop-blur"
    >
      <div className="mb-4 flex items-center gap-2">
        <div className="rounded-full bg-primary/20 p-2 text-primary shadow-[0_0_10px_rgba(57,255,20,0.5)]">
          <Lightbulb className="h-5 w-5" />
        </div>
        <h3 className="text-lg font-semibold text-foreground">AI Strategy Engine</h3>
      </div>
      
      <div className="space-y-4">
        {recommendations.map((rec, index) => (
          <motion.div 
            key={rec.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.4 + index * 0.1 }}
            className={cn(
              "flex items-start gap-4 rounded-lg border p-4 transition-colors",
              rec.type === "positive" && "border-primary/30 bg-primary/5 hover:bg-primary/10",
              rec.type === "warning" && "border-destructive/30 bg-destructive/5 hover:bg-destructive/10",
              rec.type === "insight" && "border-secondary/30 bg-secondary/5 hover:bg-secondary/10"
            )}
          >
            <div className={cn(
              "mt-0.5 rounded-full p-1.5",
              rec.type === "positive" && "bg-primary/20 text-primary",
              rec.type === "warning" && "bg-destructive/20 text-destructive",
              rec.type === "insight" && "bg-secondary/20 text-secondary"
            )}>
              <rec.icon className="h-4 w-4" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-foreground">{rec.title}</h4>
              <p className="mt-1 text-sm text-muted-foreground leading-relaxed">{rec.description}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
