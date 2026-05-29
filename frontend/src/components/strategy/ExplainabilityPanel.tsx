"use client";

import { ExplainabilityFactor } from "@/lib/api";

export default function ExplainabilityPanel({ factors }: { factors: ExplainabilityFactor[] }) {
  return (
    <div className="rounded-lg border border-border bg-card p-5 shadow-sm">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-foreground">Explainable AI Output</h3>
        <p className="text-sm text-muted-foreground">Each recommendation shows the main influence behind the call.</p>
      </div>
      <div className="space-y-4">
        {factors.map((factor) => (
          <div key={factor.factor} className="rounded-md border border-border/70 bg-background/40 p-4">
            <div className="flex items-center justify-between gap-4">
              <h4 className="text-sm font-semibold text-foreground">{factor.factor}</h4>
              <span className="text-sm text-secondary">{(factor.influence_score * 100).toFixed(0)}%</span>
            </div>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-secondary"
                style={{ width: `${Math.max(factor.influence_score * 100, 6)}%` }}
              />
            </div>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">{factor.evidence}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
