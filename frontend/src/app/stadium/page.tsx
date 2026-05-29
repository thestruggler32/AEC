"use client";

import { useEffect, useMemo, useState } from "react";
import { Map, Maximize, ThermometerSun, Users } from "lucide-react";
import KPICard from "@/components/dashboard/KPICard";
import { fetchStadiums, type Stadium } from "@/lib/api";

export default function StadiumAnalyticsPage() {
  const [stadiums, setStadiums] = useState<Stadium[]>([]);
  const [selectedId, setSelectedId] = useState<number>(1);

  useEffect(() => {
    void fetchStadiums().then((data) => {
      setStadiums(data);
      if (data[0]) {
        setSelectedId(data[0].id);
      }
    });
  }, []);

  const selectedStadium = useMemo(
    () => stadiums.find((stadium) => stadium.id === selectedId) ?? null,
    [stadiums, selectedId],
  );

  return (
    <div className="flex flex-col gap-6 pb-10">
      <div className="flex items-center gap-3">
        <div className="rounded-full bg-primary/20 p-2 text-primary">
          <Map className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Venue Intelligence</h1>
          <p className="mt-1 text-muted-foreground">Historical venue profiles feeding the strategy engine.</p>
        </div>
      </div>

      <div className="rounded-lg border border-border bg-card p-5 shadow-sm">
        <label className="text-sm font-medium text-muted-foreground">Select stadium</label>
        <select
          value={selectedId}
          onChange={(event) => setSelectedId(Number(event.target.value))}
          className="mt-2 h-10 w-full max-w-md rounded-md border border-input bg-transparent px-3 text-sm text-foreground"
        >
          {stadiums.map((stadium) => (
            <option key={stadium.id} value={stadium.id} className="bg-card">
              {stadium.name}
            </option>
          ))}
        </select>
      </div>

      {selectedStadium && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KPICard title="Capacity" value={selectedStadium.capacity} icon={Users} neonHighlight="green" />
            <KPICard title="Boundary Size" value={`${selectedStadium.boundary_size_m}m`} icon={Maximize} neonHighlight="blue" />
            <KPICard title="Pitch Type" value={selectedStadium.pitch_type} icon={ThermometerSun} />
            <KPICard title="Weather Profile" value={selectedStadium.weather_profile} icon={Map} />
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.1fr_0.9fr]">
            <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-foreground">Venue Profile</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {selectedStadium.name} in {selectedStadium.city}, {selectedStadium.country} is modeled as a {selectedStadium.pitch_type} venue.
                The strategy engine uses a default boundary dimension of {selectedStadium.boundary_size_m}m and the
                weather tag <span className="text-foreground">{selectedStadium.weather_profile}</span> when inferring tactical plans.
              </p>
            </div>

            <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-foreground">Why it matters</h3>
              <div className="mt-4 space-y-3 text-sm leading-6 text-muted-foreground">
                <p>Boundary size shapes powerplay aggression and death-overs launch windows.</p>
                <p>Pitch type influences spin versus pace allocation inside the recommendation engine.</p>
                <p>Weather profile helps determine dew expectations, grip loss, and chase preference.</p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
