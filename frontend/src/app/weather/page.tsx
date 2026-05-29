"use client";

import { useEffect, useMemo, useState } from "react";
import { CloudRain, Droplets, Thermometer, Wind } from "lucide-react";
import KPICard from "@/components/dashboard/KPICard";
import { fetchStadiums, fetchWeather, type Stadium, type Weather } from "@/lib/api";

export default function WeatherImpactPage() {
  const [stadiums, setStadiums] = useState<Stadium[]>([]);
  const [selectedStadiumId, setSelectedStadiumId] = useState<number>(1);
  const [weather, setWeather] = useState<Weather | null>(null);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));

  useEffect(() => {
    void fetchStadiums().then((data) => {
      setStadiums(data);
      if (data[0]) {
        setSelectedStadiumId(data[0].id);
      }
    });
  }, []);

  useEffect(() => {
    if (!selectedStadiumId) {
      return;
    }
    void fetchWeather(selectedStadiumId, date).then(setWeather);
  }, [selectedStadiumId, date]);

  const selectedStadium = useMemo(
    () => stadiums.find((stadium) => stadium.id === selectedStadiumId) ?? null,
    [stadiums, selectedStadiumId],
  );

  return (
    <div className="flex flex-col gap-6 pb-10">
      <div className="flex items-center gap-3">
        <div className="rounded-full bg-primary/20 p-2 text-primary">
          <CloudRain className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Weather & Dew Engine</h1>
          <p className="mt-1 text-muted-foreground">Live weather signals used for toss, chase, and death-overs planning.</p>
        </div>
      </div>

      <div className="rounded-lg border border-border bg-card p-5 shadow-sm">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="text-sm font-medium text-muted-foreground">Stadium</label>
            <select
              value={selectedStadiumId}
              onChange={(event) => setSelectedStadiumId(Number(event.target.value))}
              className="mt-2 h-10 w-full rounded-md border border-input bg-transparent px-3 text-sm text-foreground"
            >
              {stadiums.map((stadium) => (
                <option key={stadium.id} value={stadium.id} className="bg-card">
                  {stadium.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground">Forecast date</label>
            <input
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className="mt-2 h-10 w-full rounded-md border border-input bg-transparent px-3 text-sm text-foreground"
            />
          </div>
        </div>
      </div>

      {weather && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KPICard title="Temperature" value={`${weather.temperature_c.toFixed(1)}°C`} icon={Thermometer} neonHighlight="green" />
            <KPICard title="Humidity" value={`${weather.humidity_pct.toFixed(0)}%`} icon={Droplets} neonHighlight="blue" />
            <KPICard title="Rain Probability" value={`${weather.rain_probability_pct.toFixed(0)}%`} icon={CloudRain} />
            <KPICard title="Wind Speed" value={`${weather.wind_speed_kph.toFixed(0)} km/h`} icon={Wind} />
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_1fr]">
            <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-foreground">Forecast Summary</h3>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                {selectedStadium?.name ?? weather.location} is tracking {weather.condition.toLowerCase()} conditions for {weather.for_date}.
                The strategy engine maps this profile into dew probability, chase bias, and late-innings grip loss.
              </p>
            </div>
            <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-foreground">Tactical Implication</h3>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                Higher humidity and rain risk typically push the engine toward bowling first, shorter hard-length spells, and a greater focus on wet-ball execution after sunset.
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
