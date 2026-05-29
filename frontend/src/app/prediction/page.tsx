"use client";

import { useEffect, useMemo, useState } from "react";
import { BrainCircuit, Loader2, ShieldAlert, Target, Waves, Wind } from "lucide-react";
import KPICard from "@/components/dashboard/KPICard";
import ExplainabilityPanel from "@/components/strategy/ExplainabilityPanel";
import InsightList from "@/components/strategy/InsightList";
import RecommendationCard from "@/components/strategy/RecommendationCard";
import RiskPanel from "@/components/strategy/RiskPanel";
import { fetchStadiums, fetchStrategyRecommendations, fetchTeams, type Stadium, type StrategyRequest, type StrategyResponse, type Team } from "@/lib/api";

type StrategyFormState = Omit<StrategyRequest, "target_date"> & { target_date: string };

export default function PredictionPage() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [stadiums, setStadiums] = useState<Stadium[]>([]);
  const [loading, setLoading] = useState(false);
  const [bootLoading, setBootLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<StrategyResponse | null>(null);
  const [formData, setFormData] = useState<StrategyFormState>({
    home_team_id: 1,
    away_team_id: 2,
    stadium_id: 1,
    toss_winner_team_id: 1,
    toss_decision: "Bat",
    match_type: "T20",
    target_date: new Date().toISOString().slice(0, 10),
    temperature: 30.5,
    humidity: 68,
    grass_coverage: 12,
    pitch_hardness: 7.8,
    boundary_dimension: 65,
    weather_conditions: "Clear",
    avg_first_innings_score: 182,
  });

  useEffect(() => {
    const boot = async () => {
      try {
        const [teamsData, stadiumsData] = await Promise.all([fetchTeams(), fetchStadiums()]);
        setTeams(teamsData);
        setStadiums(stadiumsData);
        setFormData((current) => ({
          ...current,
          home_team_id: teamsData[0]?.id ?? current.home_team_id,
          away_team_id: teamsData[1]?.id ?? teamsData[0]?.id ?? current.away_team_id,
          toss_winner_team_id: teamsData[0]?.id ?? current.toss_winner_team_id,
          stadium_id: stadiumsData[0]?.id ?? current.stadium_id,
          boundary_dimension: stadiumsData[0]?.boundary_size_m ?? current.boundary_dimension,
        }));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unable to load strategy controls.");
      } finally {
        setBootLoading(false);
      }
    };

    void boot();
  }, []);

  const selectedStadium = useMemo(
    () => stadiums.find((stadium) => stadium.id === formData.stadium_id) ?? null,
    [stadiums, formData.stadium_id],
  );

  const handleChange = (name: keyof StrategyFormState, value: string) => {
    setFormData((prev) => {
      const next = { ...prev } as StrategyFormState;
      const mutableNext = next as Record<string, string | number | undefined>;
      if (name === "toss_decision" || name === "match_type" || name === "target_date" || name === "weather_conditions") {
        mutableNext[name] = value;
      } else {
        mutableNext[name] = Number(value);
      }
      return next;
    });
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      setLoading(true);
      setError(null);
      const strategy = await fetchStrategyRecommendations({
        ...formData,
        target_date: formData.target_date,
      });
      setResults(strategy);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to generate strategy recommendations.");
    } finally {
      setLoading(false);
    }
  };

  if (bootLoading) {
    return <div className="py-24 text-center text-muted-foreground">Loading strategy engine...</div>;
  }

  return (
    <div className="flex flex-col gap-6 pb-10">
      <div className="flex items-center gap-3">
        <div className="rounded-full bg-primary/20 p-2 text-primary">
          <BrainCircuit className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">AI Match Strategy Engine</h1>
          <p className="mt-1 text-muted-foreground">
            Blend rule-based match heuristics with live inference to build innings, bowling, and dew plans.
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-rose-200">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[380px_1fr]">
        <div className="rounded-lg border border-border bg-card p-5 shadow-sm">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-foreground">Scenario Controls</h3>
            <p className="text-sm text-muted-foreground">Tune venue, toss, and conditions before running the engine.</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Home team</label>
              <select
                value={formData.home_team_id}
                onChange={(event) => handleChange("home_team_id", event.target.value)}
                className="h-10 w-full rounded-md border border-input bg-transparent px-3 text-sm text-foreground"
              >
                {teams.map((team) => (
                  <option key={team.id} value={team.id} className="bg-card">
                    {team.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Away team</label>
              <select
                value={formData.away_team_id}
                onChange={(event) => handleChange("away_team_id", event.target.value)}
                className="h-10 w-full rounded-md border border-input bg-transparent px-3 text-sm text-foreground"
              >
                {teams.map((team) => (
                  <option key={team.id} value={team.id} className="bg-card">
                    {team.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Stadium</label>
              <select
                value={formData.stadium_id}
                onChange={(event) => handleChange("stadium_id", event.target.value)}
                className="h-10 w-full rounded-md border border-input bg-transparent px-3 text-sm text-foreground"
              >
                {stadiums.map((stadium) => (
                  <option key={stadium.id} value={stadium.id} className="bg-card">
                    {stadium.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Toss winner</label>
                <select
                  value={formData.toss_winner_team_id}
                  onChange={(event) => handleChange("toss_winner_team_id", event.target.value)}
                  className="h-10 w-full rounded-md border border-input bg-transparent px-3 text-sm text-foreground"
                >
                  {teams.map((team) => (
                    <option key={team.id} value={team.id} className="bg-card">
                      {team.short_name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Decision</label>
                <select
                  value={formData.toss_decision}
                  onChange={(event) => handleChange("toss_decision", event.target.value)}
                  className="h-10 w-full rounded-md border border-input bg-transparent px-3 text-sm text-foreground"
                >
                  <option value="Bat" className="bg-card">Bat</option>
                  <option value="Bowl" className="bg-card">Bowl</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Target date</label>
                <input
                  type="date"
                  value={formData.target_date}
                  onChange={(event) => handleChange("target_date", event.target.value)}
                  className="h-10 w-full rounded-md border border-input bg-transparent px-3 text-sm text-foreground"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Match type</label>
                <select
                  value={formData.match_type}
                  onChange={(event) => handleChange("match_type", event.target.value)}
                  className="h-10 w-full rounded-md border border-input bg-transparent px-3 text-sm text-foreground"
                >
                  <option value="T20" className="bg-card">T20</option>
                  <option value="ODI" className="bg-card">ODI</option>
                  <option value="TEST" className="bg-card">TEST</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Temperature</label>
                <input type="number" value={formData.temperature} onChange={(event) => handleChange("temperature", event.target.value)} className="h-10 w-full rounded-md border border-input bg-transparent px-3 text-sm text-foreground" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Humidity</label>
                <input type="number" value={formData.humidity} onChange={(event) => handleChange("humidity", event.target.value)} className="h-10 w-full rounded-md border border-input bg-transparent px-3 text-sm text-foreground" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Grass cover</label>
                <input type="number" value={formData.grass_coverage} onChange={(event) => handleChange("grass_coverage", event.target.value)} className="h-10 w-full rounded-md border border-input bg-transparent px-3 text-sm text-foreground" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Pitch hardness</label>
                <input type="number" step="0.1" value={formData.pitch_hardness} onChange={(event) => handleChange("pitch_hardness", event.target.value)} className="h-10 w-full rounded-md border border-input bg-transparent px-3 text-sm text-foreground" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Boundary size</label>
                <input type="number" value={formData.boundary_dimension} onChange={(event) => handleChange("boundary_dimension", event.target.value)} className="h-10 w-full rounded-md border border-input bg-transparent px-3 text-sm text-foreground" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Par score</label>
                <input type="number" value={formData.avg_first_innings_score} onChange={(event) => handleChange("avg_first_innings_score", event.target.value)} className="h-10 w-full rounded-md border border-input bg-transparent px-3 text-sm text-foreground" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Condition label</label>
              <input
                type="text"
                value={formData.weather_conditions}
                onChange={(event) => handleChange("weather_conditions", event.target.value)}
                className="h-10 w-full rounded-md border border-input bg-transparent px-3 text-sm text-foreground"
              />
            </div>

            {selectedStadium && (
              <div className="rounded-md border border-secondary/20 bg-secondary/5 px-4 py-3 text-sm text-muted-foreground">
                {selectedStadium.city}, {selectedStadium.country} • {selectedStadium.pitch_type} • {selectedStadium.weather_profile}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-md bg-primary text-sm font-semibold text-primary-foreground disabled:opacity-60"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Run Strategy Engine
            </button>
          </form>
        </div>

        <div className="space-y-6">
          {results ? (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <KPICard title="Strategy Confidence" value={`${(results.confidence_score * 100).toFixed(0)}%`} icon={ShieldAlert} neonHighlight="green" />
                <KPICard title="Recommended Call" value={results.recommended_innings === "bat_first" ? "Bat First" : "Bowl First"} icon={Target} neonHighlight="blue" />
                <KPICard title="Pace Share" value={`${results.ideal_bowling_composition.pace_percentage}%`} icon={Wind} />
                <KPICard title="Spin Share" value={`${results.ideal_bowling_composition.spin_percentage}%`} icon={Waves} />
              </div>

              <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                {results.recommendation_cards.map((card, index) => (
                  <RecommendationCard key={card.title} card={card} delay={index * 0.05} />
                ))}
              </div>

              <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.2fr_0.8fr]">
                <InsightList insights={results.tactical_insights} />
                <RiskPanel risks={results.risk_analysis} />
              </div>

              <div className="grid grid-cols-1 gap-6 xl:grid-cols-[0.95fr_1.05fr]">
                <ExplainabilityPanel factors={results.explainability} />
                <div className="rounded-lg border border-border bg-card p-5 shadow-sm">
                  <div className="mb-4">
                    <h3 className="text-lg font-semibold text-foreground">Inference Snapshot</h3>
                    <p className="text-sm text-muted-foreground">Model outputs feeding the tactical layer.</p>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="rounded-md border border-border/70 bg-background/40 p-4">
                      <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Pitch summary</p>
                      <p className="mt-2 text-sm leading-6 text-foreground">{results.pitch_prediction.surface_summary}</p>
                    </div>
                    <div className="rounded-md border border-border/70 bg-background/40 p-4">
                      <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Projected score</p>
                      <p className="mt-2 text-2xl font-semibold text-foreground">{results.score_prediction.projected_score}</p>
                      <p className="mt-2 text-sm text-muted-foreground">{results.score_prediction.explanation}</p>
                    </div>
                    <div className="rounded-md border border-border/70 bg-background/40 p-4">
                      <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Venue context</p>
                      <p className="mt-2 text-sm leading-6 text-muted-foreground">
                        {results.venue.stadium_name} in {results.venue.city} projects a historical average of {results.venue.historical_average_score}.
                      </p>
                    </div>
                    <div className="rounded-md border border-border/70 bg-background/40 p-4">
                      <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Weather context</p>
                      <p className="mt-2 text-sm leading-6 text-muted-foreground">
                        {results.weather.condition} • {results.weather.temperature_c.toFixed(1)}°C • humidity {results.weather.humidity_pct.toFixed(0)}%
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="flex min-h-[420px] items-center justify-center rounded-lg border border-dashed border-border bg-card/40">
              <div className="max-w-md text-center">
                <p className="text-lg font-semibold text-foreground">No strategy run yet</p>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Configure a match scenario on the left, then run the engine to generate innings recommendations, bowling mix, risk analysis, and explainable AI outputs.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
