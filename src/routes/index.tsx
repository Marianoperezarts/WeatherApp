import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SearchBar } from "@/components/weather/SearchBar";
import { fetchWeather, describe, type Geo, type Units } from "@/lib/weather";
import { Wind, Droplets, Gauge, Sun, Sunrise, Sunset, Thermometer, CloudRain } from "lucide-react";

export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      { title: "Skycast — Beautiful Weather Dashboard" },
      { name: "description", content: "Real-time weather, hourly forecasts and 7-day outlook for any city in the world." },
    ],
  }),
});

const DEFAULT_CITY: Geo = { name: "New York", country: "United States", admin1: "New York", latitude: 40.7128, longitude: -74.006 };

function Index() {
  const [city, setCity] = useState<Geo>(DEFAULT_CITY);
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [units, setUnits] = useState<Units>(() => {
    if (typeof window === "undefined") return "imperial";
    return (localStorage.getItem("skycast-units") as Units) || "imperial";
  });

  useEffect(() => {
    if (typeof window !== "undefined") localStorage.setItem("skycast-units", units);
  }, [units]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchWeather(city.latitude, city.longitude, units)
      .then((d) => { if (active) setData(d); })
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [city, units]);

  const now = data?.current;
  const today = data?.daily;
  const w = now ? describe(now.weather_code) : null;

  const nowIdx = data ? data.hourly.time.findIndex((t: string) => new Date(t) >= new Date()) : 0;
  const hours = data ? data.hourly.time.slice(Math.max(0, nowIdx), Math.max(0, nowIdx) + 12) : [];

  return (
    <main className="min-h-screen px-4 py-8 sm:px-8 lg:px-12 xl:px-16">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <header className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[var(--gradient-peach)] text-xl shadow-[var(--shadow-card)]">
              ☀️
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Skycast</h1>
              <p className="text-xs text-muted-foreground">Live weather dashboard</p>
            </div>
          </div>
          <div className="w-full sm:w-80 lg:w-96"><SearchBar onSelect={setCity} /></div>
        </header>

        <div className="mb-6 flex justify-end">
          <div className="inline-flex items-center rounded-full border border-border bg-card/80 p-1 shadow-[var(--shadow-card)] backdrop-blur">
            <button
              type="button"
              onClick={() => setUnits("imperial")}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                units === "imperial"
                  ? "bg-primary text-primary-foreground shadow"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              aria-pressed={units === "imperial"}
            >
              °F · mph
            </button>
            <button
              type="button"
              onClick={() => setUnits("metric")}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                units === "metric"
                  ? "bg-primary text-primary-foreground shadow"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              aria-pressed={units === "metric"}
            >
              °C · km/h
            </button>
          </div>
        </div>

        {loading || !data ? (
          <div className="grid place-items-center py-32 text-muted-foreground">Loading weather…</div>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3 lg:auto-rows-min">
            {/* HERO */}
            <section className="lg:col-span-2 lg:row-span-2 overflow-hidden rounded-3xl bg-[var(--gradient-sky)] p-8 lg:p-10 text-foreground shadow-[var(--shadow-soft)] relative flex flex-col justify-between min-h-[420px]">
              <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/30 blur-3xl" />
              <div className="relative flex flex-1 flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-medium uppercase tracking-widest text-foreground/70">
                    {new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}
                  </p>
                  <h2 className="mt-1 text-3xl font-bold lg:text-4xl">{city.name}</h2>
                  <p className="text-sm text-foreground/70">{city.country}</p>
                  <div className="mt-6 flex items-end gap-3">
                    <span className="text-7xl font-bold leading-none sm:text-8xl lg:text-9xl">{Math.round(now.temperature_2m)}°</span>
                    <span className="pb-3 text-lg text-foreground/70">Feels {Math.round(now.apparent_temperature)}°</span>
                  </div>
                  <p className="mt-3 text-lg font-medium">{w?.icon} {w?.label}</p>
                  <p className="text-sm text-foreground/70">
                    H: {Math.round(today.temperature_2m_max[0])}° · L: {Math.round(today.temperature_2m_min[0])}°
                  </p>
                </div>
                <div className="text-7xl sm:text-9xl lg:text-[12rem] drop-shadow-lg">{w?.icon}</div>
              </div>
            </section>

            {/* Stats column */}
            <section className="grid grid-cols-2 gap-4 lg:row-span-2 lg:content-start">
              <StatCard icon={<Wind />} label="Wind" value={`${Math.round(now.wind_speed_10m)}`} unit={units === "imperial" ? "mph" : "km/h"} />
              <StatCard icon={<Droplets />} label="Humidity" value={`${now.relative_humidity_2m}`} unit="%" />
              <StatCard icon={<Gauge />} label="Pressure" value={`${Math.round(now.pressure_msl)}`} unit="hPa" />
              <StatCard icon={<Sun />} label="UV Index" value={`${Math.round(now.uv_index ?? 0)}`} unit="" />
              <StatCard icon={<Sunrise />} label="Sunrise" value={fmtTime(today.sunrise[0])} unit="" />
              <StatCard icon={<Sunset />} label="Sunset" value={fmtTime(today.sunset[0])} unit="" />
            </section>

            {/* Hourly */}
            <section className="lg:col-span-2 lg:self-start rounded-3xl bg-card/80 backdrop-blur p-6 shadow-[var(--shadow-card)] border border-border">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-semibold">Next 12 hours</h3>
                <CloudRain className="h-5 w-5 text-primary" />
              </div>
              <div className="flex gap-2 overflow-x-auto pb-2 lg:gap-3">
                {hours.map((t: string, i: number) => {
                  const idx = Math.max(0, nowIdx) + i;
                  const wc = describe(data.hourly.weather_code[idx]);
                  return (
                    <div key={t} className="flex min-w-[64px] flex-1 flex-col items-center gap-1 rounded-2xl bg-[var(--gradient-sky)]/40 px-2 py-4 lg:px-3">
                      <span className="text-xs font-medium text-muted-foreground">
                        {i === 0 ? "Now" : new Date(t).toLocaleTimeString([], { hour: "numeric" })}
                      </span>
                      <span className="text-2xl">{wc.icon}</span>
                      <span className="text-base font-semibold">{Math.round(data.hourly.temperature_2m[idx])}°</span>
                      <span className="text-[10px] text-muted-foreground">{data.hourly.precipitation_probability?.[idx] ?? 0}%</span>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 7-day forecast */}
            <section className="rounded-3xl bg-[var(--gradient-peach)] p-6 shadow-[var(--shadow-card)]">
              <h3 className="mb-4 text-lg font-semibold text-secondary-foreground flex items-center gap-2">
                <Thermometer className="h-5 w-5" /> 7-Day Forecast
              </h3>
              <div className="space-y-2">
                {today.time.map((d: string, i: number) => {
                  const wc = describe(today.weather_code[i]);
                  return (
                    <div key={d} className="flex items-center justify-between rounded-xl bg-white/40 px-3 py-2">
                      <span className="w-12 text-sm font-medium">
                        {i === 0 ? "Today" : new Date(d).toLocaleDateString([], { weekday: "short" })}
                      </span>
                      <span className="text-xl">{wc.icon}</span>
                      <span className="text-sm tabular-nums text-muted-foreground">
                        {Math.round(today.temperature_2m_min[i])}° / <span className="font-semibold text-foreground">{Math.round(today.temperature_2m_max[i])}°</span>
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        <footer className="mt-10 text-center text-xs text-muted-foreground">
          Data by Open-Meteo · Built with care
        </footer>
      </div>
    </main>
  );
}

function StatCard({ icon, label, value, unit }: { icon: React.ReactNode; label: string; value: string; unit: string }) {
  return (
    <div className="rounded-2xl bg-card/80 backdrop-blur p-4 shadow-[var(--shadow-card)] border border-border">
      <div className="flex items-center gap-2 text-muted-foreground">
        <span className="text-primary [&>svg]:h-4 [&>svg]:w-4">{icon}</span>
        <span className="text-xs font-medium uppercase tracking-wider">{label}</span>
      </div>
      <p className="mt-2 text-2xl font-bold">
        {value}<span className="ml-1 text-sm font-normal text-muted-foreground">{unit}</span>
      </p>
    </div>
  );
}

function fmtTime(iso: string) {
  return new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}
