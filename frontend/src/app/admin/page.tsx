"use client";

import { useEffect, useState } from "react";
import { Activity, Database, Settings, ShieldCheck, Award, AlertCircle, BarChart3 } from "lucide-react";
import KPICard from "@/components/dashboard/KPICard";
import { fetchAnalytics, fetchMLMetrics, type Analytics, type MLMetricsResponse } from "@/lib/api";

export default function AdminAnalyticsPage() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [mlMetrics, setMlMetrics] = useState<MLMetricsResponse>({});
  const [selectedTarget, setSelectedTarget] = useState<string>("batting_friendly");
  const [selectedModel, setSelectedModel] = useState<string>("RandomForest");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [analyticsData, metricsData] = await Promise.all([
          fetchAnalytics(),
          fetchMLMetrics()
        ]);
        setAnalytics(analyticsData);
        setMlMetrics(metricsData);
      } catch (err) {
        console.error("Failed to load admin metrics", err);
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  // Targets helper list
  const targets = [
    { key: "batting_friendly", label: "Batting Friendly Pitch" },
    { key: "spin_friendly", label: "Spin Friendly Pitch" },
    { key: "pace_friendly", label: "Pace Friendly Pitch" },
    { key: "dew_impact", label: "Dew Impact Risk" },
    { key: "toss_advantage", label: "Toss Advantage Influence" }
  ];

  const currentTargetData = mlMetrics[selectedTarget];
  const bestModel = currentTargetData?.best_model ?? "N/A";
  const modelMetrics = currentTargetData?.metrics ?? {};
  const currentMetric = modelMetrics[selectedModel];

  if (loading) {
    return <div className="py-24 text-center text-muted-foreground animate-pulse">Loading model metrics...</div>;
  }

  return (
    <div className="flex flex-col gap-6 pb-10">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="rounded-full bg-primary/20 p-2 text-primary shadow-[0_0_10px_rgba(57,255,20,0.3)] animate-pulse">
          <Settings className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Model Operations summary</h1>
          <p className="mt-1 text-muted-foreground">MLOps performance charts, champion model rankings, and live confusion matrices.</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KPICard title="ML Targets Running" value={analytics?.prediction_targets.length ?? 5} icon={ShieldCheck} neonHighlight="green" trend="SCIKIT-LEARN + XGBOOST" />
        <KPICard title="Training Samples" value="1,000 matches" icon={Database} neonHighlight="blue" trend="Synthetic baseline" />
        <KPICard title="Avg Projected Score" value={analytics?.average_predicted_score ?? 189} icon={Activity} trend="T20 standard" />
      </div>

      {/* Main Workspace */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[320px_1fr]">
        
        {/* Left Side Target Selector */}
        <div className="rounded-xl border border-border bg-card p-5 shadow-sm backdrop-blur">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-foreground">Inference Targets</h3>
            <p className="text-sm text-muted-foreground">Choose a prediction label to inspect accuracy profiles.</p>
          </div>
          <div className="space-y-2">
            {targets.map((tgt) => (
              <button
                key={tgt.key}
                onClick={() => {
                  setSelectedTarget(tgt.key);
                  const firstModel = Object.keys(mlMetrics[tgt.key]?.metrics ?? {})[0] ?? "RandomForest";
                  setSelectedModel(firstModel);
                }}
                className={`w-full text-left rounded-lg px-4 py-3 text-sm font-medium transition-all duration-200 border ${
                  selectedTarget === tgt.key
                    ? "bg-primary/10 border-primary text-primary shadow-[0_0_10px_rgba(57,255,20,0.15)]"
                    : "border-border/40 hover:bg-muted/30 text-muted-foreground hover:text-foreground"
                }`}
              >
                {tgt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Right Side Metrics Visualizer */}
        <div className="space-y-6">
          
          {/* Models Performance Chart */}
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div>
                <h3 className="text-lg font-semibold text-foreground">Algorithms Benchmarking</h3>
                <p className="text-sm text-muted-foreground">Comparative accuracy metrics across active model checkpoints.</p>
              </div>
              <div className="flex items-center gap-2 rounded-lg bg-emerald-500/10 px-3 py-1.5 border border-emerald-500/20 text-xs font-semibold text-emerald-400">
                <Award className="h-4 w-4" />
                Champion Model: {bestModel}
              </div>
            </div>

            <div className="space-y-5">
              {Object.entries(modelMetrics).map(([name, data]) => (
                <div key={name} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <button
                      onClick={() => setSelectedModel(name)}
                      className={`font-semibold transition-colors hover:text-secondary ${
                        selectedModel === name ? "text-secondary decoration-2 underline underline-offset-4" : "text-foreground"
                      }`}
                    >
                      {name} {name === bestModel && "👑"}
                    </button>
                    <div className="flex gap-4 text-xs font-mono text-muted-foreground">
                      <span>ACC: {(data.accuracy * 100).toFixed(0)}%</span>
                      <span>F1: {(data.f1_score * 100).toFixed(0)}%</span>
                      <span>AUC: {(data.roc_auc).toFixed(2)}</span>
                    </div>
                  </div>
                  {/* Custom stacked progress bars */}
                  <div className="grid grid-cols-3 gap-2">
                    {/* Accuracy bar */}
                    <div>
                      <div className="h-2 w-full bg-background/50 rounded-full overflow-hidden border border-border/40">
                        <div
                          className="h-full bg-gradient-to-r from-emerald-500 to-green-400 transition-all duration-500 shadow-[0_0_8px_rgba(52,211,153,0.5)]"
                          style={{ width: `${data.accuracy * 100}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-muted-foreground block mt-1">Accuracy</span>
                    </div>
                    {/* F1 bar */}
                    <div>
                      <div className="h-2 w-full bg-background/50 rounded-full overflow-hidden border border-border/40">
                        <div
                          className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all duration-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]"
                          style={{ width: `${data.f1_score * 100}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-muted-foreground block mt-1">F1 Score</span>
                    </div>
                    {/* ROC AUC bar */}
                    <div>
                      <div className="h-2 w-full bg-background/50 rounded-full overflow-hidden border border-border/40">
                        <div
                          className="h-full bg-gradient-to-r from-purple-500 to-pink-400 transition-all duration-500 shadow-[0_0_8px_rgba(168,85,247,0.5)]"
                          style={{ width: `${data.roc_auc * 100}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-muted-foreground block mt-1">ROC-AUC</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Model Detail Panel (Confusion Matrix) */}
          {currentMetric && (
            <div className="grid grid-cols-1 md:grid-cols-[1fr_1.2fr] gap-6">
              
              {/* Left: Model details */}
              <div className="rounded-xl border border-border bg-card p-6 shadow-sm flex flex-col justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-foreground">{selectedModel} Checkpoint</h3>
                  <p className="text-sm text-muted-foreground">Evaluation specifics for the active validation run.</p>
                  
                  <div className="mt-4 space-y-3">
                    <div className="flex items-center justify-between text-sm py-1.5 border-b border-border/40">
                      <span className="text-muted-foreground">Accuracy</span>
                      <span className="font-mono font-semibold text-foreground">{(currentMetric.accuracy * 100).toFixed(1)}%</span>
                    </div>
                    <div className="flex items-center justify-between text-sm py-1.5 border-b border-border/40">
                      <span className="text-muted-foreground">F1 Score</span>
                      <span className="font-mono font-semibold text-foreground">{(currentMetric.f1_score * 100).toFixed(1)}%</span>
                    </div>
                    <div className="flex items-center justify-between text-sm py-1.5 border-b border-border/40">
                      <span className="text-muted-foreground">ROC-AUC</span>
                      <span className="font-mono font-semibold text-foreground">{(currentMetric.roc_auc).toFixed(4)}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex gap-3 p-3 rounded-lg border border-yellow-500/10 bg-yellow-500/5 text-xs text-yellow-200">
                  <AlertCircle className="h-4 w-4 shrink-0 text-yellow-400" />
                  <span>The strategy engine loads the champion model (👑) dynamically for live scenario testing.</span>
                </div>
              </div>

              {/* Right: Confusion Matrix */}
              <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
                <div className="mb-4">
                  <h3 className="text-lg font-semibold text-foreground">Confusion Matrix</h3>
                  <p className="text-sm text-muted-foreground">Classification matrix: predictions vs actual validations.</p>
                </div>

                <div className="flex flex-col items-center justify-center p-2">
                  <div className="grid grid-cols-[100px_1fr_1fr] gap-2 w-full text-center">
                    
                    {/* Headers */}
                    <div />
                    <div className="text-xs uppercase tracking-wider text-muted-foreground font-semibold py-1">Pred Neg</div>
                    <div className="text-xs uppercase tracking-wider text-muted-foreground font-semibold py-1">Pred Pos</div>

                    {/* Actual Negative Row */}
                    <div className="text-xs font-semibold text-muted-foreground flex items-center justify-end pr-2 uppercase tracking-wider">Act Neg</div>
                    
                    {/* TN */}
                    <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-5 text-xl font-bold font-mono text-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.15)] flex flex-col justify-center items-center">
                      <span>{currentMetric.confusion_matrix?.[0]?.[0] ?? 0}</span>
                      <span className="text-[10px] font-normal text-muted-foreground mt-1">True Neg</span>
                    </div>

                    {/* FP */}
                    <div className={`rounded-lg border p-5 text-xl font-bold font-mono flex flex-col justify-center items-center ${
                      (currentMetric.confusion_matrix?.[0]?.[1] ?? 0) > 0 
                        ? "border-rose-500/30 bg-rose-500/10 text-rose-400 shadow-[0_0_10px_rgba(244,63,94,0.15)]"
                        : "border-border bg-background/50 text-muted-foreground"
                    }`}>
                      <span>{currentMetric.confusion_matrix?.[0]?.[1] ?? 0}</span>
                      <span className="text-[10px] font-normal text-muted-foreground mt-1">False Pos</span>
                    </div>

                    {/* Actual Positive Row */}
                    <div className="text-xs font-semibold text-muted-foreground flex items-center justify-end pr-2 uppercase tracking-wider">Act Pos</div>
                    
                    {/* FN */}
                    <div className={`rounded-lg border p-5 text-xl font-bold font-mono flex flex-col justify-center items-center ${
                      (currentMetric.confusion_matrix?.[1]?.[0] ?? 0) > 0 
                        ? "border-rose-500/30 bg-rose-500/10 text-rose-400 shadow-[0_0_10px_rgba(244,63,94,0.15)]"
                        : "border-border bg-background/50 text-muted-foreground"
                    }`}>
                      <span>{currentMetric.confusion_matrix?.[1]?.[0] ?? 0}</span>
                      <span className="text-[10px] font-normal text-muted-foreground mt-1">False Neg</span>
                    </div>

                    {/* TP */}
                    <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-5 text-xl font-bold font-mono text-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.15)] flex flex-col justify-center items-center">
                      <span>{currentMetric.confusion_matrix?.[1]?.[1] ?? 0}</span>
                      <span className="text-[10px] font-normal text-muted-foreground mt-1">True Pos</span>
                    </div>

                  </div>
                </div>
              </div>

            </div>
          )}

        </div>

      </div>
    </div>
  );
}
