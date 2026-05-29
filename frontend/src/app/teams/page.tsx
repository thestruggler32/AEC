"use client";

import { useEffect, useMemo, useState } from "react";
import { Swords, TrendingUp, Users } from "lucide-react";
import KPICard from "@/components/dashboard/KPICard";
import { fetchTeams, type Team } from "@/lib/api";

export default function TeamInsightsPage() {
  const [teams, setTeams] = useState<Team[]>([]);

  useEffect(() => {
    void fetchTeams().then(setTeams);
  }, []);

  const topTeam = useMemo(() => teams[0] ?? null, [teams]);
  const bestPowerIndex = useMemo(
    () => (teams.length ? Math.max(...teams.map((team) => team.form_index)) : 0),
    [teams],
  );

  return (
    <div className="flex flex-col gap-6 pb-10">
      <div className="flex items-center gap-3">
        <div className="rounded-full bg-primary/20 p-2 text-primary">
          <Users className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Team Strengths</h1>
          <p className="mt-1 text-muted-foreground">Squad form, ranking, and venue context used by the strategy engine.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <KPICard title="Top Ranked Team" value={topTeam?.short_name ?? "--"} icon={Swords} trend={topTeam ? `Form ${topTeam.form_index}` : undefined} trendUp neonHighlight="green" />
        <KPICard title="Best Form Index" value={bestPowerIndex.toFixed(1)} icon={TrendingUp} neonHighlight="blue" />
      </div>

      <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
        <h3 className="mb-4 text-lg font-semibold text-foreground">Live Team Table</h3>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-accent/10 text-xs uppercase tracking-[0.18em] text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Team</th>
                <th className="px-4 py-3">Short</th>
                <th className="px-4 py-3">Rank</th>
                <th className="px-4 py-3">Form Index</th>
                <th className="px-4 py-3">Home Ground</th>
              </tr>
            </thead>
            <tbody>
              {teams.map((team) => (
                <tr key={team.id} className="border-b border-border/60">
                  <td className="px-4 py-4 font-medium text-foreground">{team.name}</td>
                  <td className="px-4 py-4 text-secondary">{team.short_name}</td>
                  <td className="px-4 py-4 text-muted-foreground">{team.ranking}</td>
                  <td className="px-4 py-4 text-primary">{team.form_index.toFixed(1)}</td>
                  <td className="px-4 py-4 text-muted-foreground">{team.home_ground ?? "Unknown"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
