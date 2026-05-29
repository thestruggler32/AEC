"use client";

import { useEffect, useState } from "react";
import { Activity, Database, Settings, ShieldCheck } from "lucide-react";
import KPICard from "@/components/dashboard/KPICard";
import { fetchAnalytics, type Analytics } from "@/lib/api";

export default function AdminAnalyticsPage() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);

  useEffect(() => {
    void fetchAnalytics().then(setAnalytics);
  }, []);

  return (
    <div className="flex flex-col gap-6 pb-10">
      <div className="flex items-center gap-3">
        <div className="rounded-full bg-primary/20 p-2 text-primary">
          <Settings className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Operations Summary</h1>
          <p className="mt-1 text-muted-foreground">API-facing analytics and ML target coverage for the deployed stack.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KPICard title="API Coverage" value={analytics?.prediction_targets.length ?? 0} icon={ShieldCheck} neonHighlight="green" />
        <KPICard title="Upcoming Matches" value={analytics?.upcoming_matches ?? 0} icon={Database} neonHighlight="blue" />
        <KPICard title="Avg Predicted Score" value={analytics?.average_predicted_score ?? 0} icon={Activity} />
      </div>

      <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
        <div className="mb-4">
          <h3 className="text-lg font-semibold text-foreground">Model Targets in Production</h3>
          <p className="text-sm text-muted-foreground">These inference targets are currently exposed through the backend.</p>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {(analytics?.prediction_targets ?? []).map((target) => (
            <div key={target} className="rounded-md border border-border/70 bg-background/40 px-4 py-3">
              <p className="font-medium text-foreground">{target.replaceAll("_", " ")}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
