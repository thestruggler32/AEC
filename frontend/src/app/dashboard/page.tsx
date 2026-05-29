"use client";

import { useEffect, useState } from "react";
import { Activity, BrainCircuit, CloudRain, Target } from "lucide-react";
import KPICard from "@/components/dashboard/KPICard";
import RecommendationCard from "@/components/strategy/RecommendationCard";
import InsightList from "@/components/strategy/InsightList";
import RiskPanel from "@/components/strategy/RiskPanel";
import {
  fetchAnalytics,
  fetchMatches,
  fetchStadiums,
  fetchStrategyRecommendations,
  fetchTeams,
  type Analytics,
  type Match,
  type StrategyResponse,
} from "@/lib/api";

export default function DashboardPage() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [strategy, setStrategy] = useState<StrategyResponse | null>(null);
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const [analyticsData, teams, stadiums, matchesData] = await Promise.all([
          fetchAnalytics(),
          fetchTeams(),
          fetchStadiums(),
          fetchMatches(),
        ]);
        setAnalytics(analyticsData);
        setMatches(matchesData);

        const defaultHome = teams[0];
        const defaultAway = teams[1] ?? teams[0];
        const defaultStadium = stadiums[0];
        if (defaultHome && defaultAway && defaultStadium) {
          const strategyData = await fetchStrategyRecommendations({
            home_team_id: defaultHome.id,
            away_team_id: defaultAway.id,
            stadium_id: defaultStadium.id,
            toss_winner_team_id: defaultHome.id,
            toss_decision: "Bat",
            match_type: "T20",
          });
          setStrategy(strategyData);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unable to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, []);

  if (loading) {
    return <div className="py-24 text-center text-muted-foreground">Loading live match intelligence...</div>;
  }

  if (error) {
    return <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-6 text-sm text-rose-200">{error}</div>;
  }

  return (
    <div className="flex flex-col gap-6 pb-10">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Real-Time Match Strategy</h1>
          <p className="mt-1 text-muted-foreground">
            Live venue, weather, and inference-backed tactics for the next decision cycle.
          </p>
        </div>
        {strategy && (
          <div className="rounded-full border border-secondary/30 bg-secondary/10 px-4 py-2 text-sm font-medium text-secondary">
            Strategy confidence {(strategy.confidence_score * 100).toFixed(0)}%
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KPICard
          title="Upcoming Matches"
          value={analytics?.upcoming_matches ?? 0}
          icon={Activity}
          trend={`${matches.length} loaded`}
          trendUp
          neonHighlight="green"
        />
        <KPICard
          title="Projected Par Score"
          value={strategy?.score_prediction.projected_score ?? 0}
          icon={Target}
          trend={strategy ? `${strategy.score_prediction.par_score_range[0]}-${strategy.score_prediction.par_score_range[1]}` : undefined}
          trendUp
          neonHighlight="blue"
        />
        <KPICard
          title="Dew Risk"
          value={strategy ? `${strategy.weather.rain_probability_pct.toFixed(0)}% rain` : "N/A"}
          icon={CloudRain}
          trend={strategy?.weather.condition}
          trendUp={false}
        />
        <KPICard
          title="Prediction Targets"
          value={analytics?.prediction_targets.length ?? 0}
          icon={BrainCircuit}
          trend="ML + rules"
          trendUp
        />
      </div>

      {strategy && (
        <>
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {strategy.recommendation_cards.slice(0, 2).map((card, index) => (
              <RecommendationCard key={card.title} card={card} delay={index * 0.08} />
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.4fr_1fr]">
            <InsightList insights={strategy.tactical_insights} />
            <RiskPanel risks={strategy.risk_analysis} />
          </div>
        </>
      )}

      <div className="rounded-lg border border-border bg-card p-5 shadow-sm">
        <div className="mb-4">
          <h3 className="text-lg font-semibold text-foreground">Upcoming Matches</h3>
          <p className="text-sm text-muted-foreground">Schedule context feeding the strategy engine.</p>
        </div>
        <div className="space-y-3">
          {matches.map((match) => (
            <div key={match.id} className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border/70 bg-background/40 px-4 py-3">
              <div>
                <p className="font-medium text-foreground">{match.home_team} vs {match.away_team}</p>
                <p className="text-sm text-muted-foreground">{match.stadium} • {match.match_type}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-foreground">{match.predicted_score ? `${match.predicted_score.toFixed(0)} par` : "Strategy pending"}</p>
                <p className="text-sm text-muted-foreground">{match.weather_summary ?? "Weather pending"}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
