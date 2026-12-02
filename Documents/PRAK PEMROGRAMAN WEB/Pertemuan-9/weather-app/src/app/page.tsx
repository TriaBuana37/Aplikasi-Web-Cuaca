"use client";

import { useState } from "react";
import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  Droplets,
  LoaderCircle,
  MapPin,
  Search,
  Sun,
  Thermometer,
  Wind,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type GeoResult = {
  name: string;
  country?: string;
  admin1?: string;
  latitude: number;
  longitude: number;
};

type WeatherData = {
  location: string;
  latitude: number;
  longitude: number;
  temperature: number;
  apparent: number;
  humidity: number;
  wind: number;
  code: number;
  time: string;
};

function getWeatherInfo(code: number) {
  if (code === 0) return { label: "Cerah", Icon: Sun };
  if (code <= 3) return { label: "Berawan", Icon: Cloud };
  if (code <= 48) return { label: "Berkabut", Icon: CloudFog };
  if (code <= 57) return { label: "Gerimis", Icon: CloudDrizzle };
  if (code <= 67) return { label: "Hujan", Icon: CloudRain };
  if (code <= 77) return { label: "Salju", Icon: CloudSnow };
  if (code <= 82) return { label: "Hujan deras", Icon: CloudRain };
  if (code <= 86) return { label: "Salju lebat", Icon: CloudSnow };
  if (code <= 99) return { label: "Badai petir", Icon: CloudLightning };
  return { label: "Tidak diketahui", Icon: Cloud };
}

export default function Home() {
  const [query, setQuery] = useState("Jakarta");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [weather, setWeather] = useState<WeatherData | null>(null);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;

    setLoading(true);
    setError("");
    try {
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=1&language=id&format=json`,
        { cache: "no-store" }
      );
      if (!geoRes.ok) throw new Error("Gagal mencari lokasi.");
      const geoJson = await geoRes.json();
      const place: GeoResult | undefined = geoJson.results?.[0];
      if (!place) {
        setWeather(null);
        setError("Lokasi tidak ditemukan. Coba nama kota lain.");
        return;
      }

      const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=auto`,
        { cache: "no-store" }
      );
      if (!weatherRes.ok) throw new Error("Gagal mengambil data cuaca.");
      const w = await weatherRes.json();
      const c = w.current;

      const location = [place.name, place.admin1, place.country].filter(Boolean).join(", ");
      setWeather({
        location,
        latitude: place.latitude,
        longitude: place.longitude,
        temperature: c.temperature_2m,
        apparent: c.apparent_temperature,
        humidity: c.relative_humidity_2m,
        wind: c.wind_speed_10m,
        code: c.weather_code,
        time: c.time,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setLoading(false);
    }
  }

  const info = weather ? getWeatherInfo(weather.code) : null;
  const WeatherIcon = info?.Icon ?? Cloud;

  return (
    <main className="relative min-h-screen overflow-hidden px-4 py-10 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(56,189,248,0.18),_transparent_55%),radial-gradient(ellipse_at_bottom_right,_rgba(59,130,246,0.16),_transparent_45%)]" />
      <div className="relative mx-auto flex w-full max-w-4xl flex-col gap-8">
        <header className="space-y-3 text-center sm:text-left">
          <p className="inline-flex items-center gap-2 rounded-full border border-sky-400/20 bg-sky-400/10 px-3 py-1 text-xs font-medium text-sky-200">
            <Cloud className="h-3.5 w-3.5" /> Next.js + shadcn-style UI + Open-Meteo
          </p>
          <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            Cek Cuaca
          </h1>
          <p className="max-w-2xl text-slate-300">
            Cari kota untuk melihat cuaca saat ini. Data diambil dari Open-Meteo, API cuaca gratis tanpa API key.
          </p>
        </header>

        <Card className="border-white/10 bg-slate-900/40">
          <CardHeader>
            <CardTitle className="text-white">Cari lokasi</CardTitle>
            <CardDescription>Masukkan nama kota, misalnya Jakarta, Bandung, atau Surabaya.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSearch} className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Nama kota..."
                  className="pl-10"
                  aria-label="Nama kota"
                />
              </div>
              <Button type="submit" disabled={loading} className="sm:w-36">
                {loading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                {loading ? "Mencari..." : "Cari"}
              </Button>
            </form>
            {error && (
              <p className="mt-4 rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-200">
                {error}
              </p>
            )}
          </CardContent>
        </Card>

        {weather && info && (
          <div className="grid gap-4 md:grid-cols-[1.3fr_1fr]">
            <Card className="overflow-hidden border-white/10 bg-gradient-to-br from-sky-500/15 via-slate-900/40 to-slate-900/40">
              <CardContent className="p-6 sm:p-8">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm text-slate-300">Cuaca saat ini</p>
                    <h2 className="mt-1 text-2xl font-semibold text-white sm:text-3xl">{weather.location}</h2>
                    <p className="mt-1 text-sm text-slate-400">
                      {weather.latitude.toFixed(2)}°, {weather.longitude.toFixed(2)}° • {new Date(weather.time).toLocaleString("id-ID")}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-3 text-sky-200">
                    <WeatherIcon className="h-10 w-10" />
                  </div>
                </div>
                <div className="mt-8 flex items-end gap-3">
                  <span className="text-6xl font-semibold tracking-tight text-white sm:text-7xl">
                    {Math.round(weather.temperature)}°
                  </span>
                  <span className="mb-2 text-xl text-slate-300">C</span>
                </div>
                <p className="mt-2 text-lg text-sky-100">{info.label}</p>
              </CardContent>
            </Card>

            <div className="grid gap-4 sm:grid-cols-3 md:grid-cols-1">
              <Card>
                <CardContent className="flex items-center gap-4 p-5">
                  <div className="rounded-xl bg-orange-400/15 p-2.5 text-orange-300"><Thermometer className="h-5 w-5" /></div>
                  <div>
                    <p className="text-sm text-slate-400">Terasa seperti</p>
                    <p className="text-xl font-semibold text-white">{Math.round(weather.apparent)}°C</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="flex items-center gap-4 p-5">
                  <div className="rounded-xl bg-cyan-400/15 p-2.5 text-cyan-300"><Droplets className="h-5 w-5" /></div>
                  <div>
                    <p className="text-sm text-slate-400">Kelembapan</p>
                    <p className="text-xl font-semibold text-white">{weather.humidity}%</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="flex items-center gap-4 p-5">
                  <div className="rounded-xl bg-emerald-400/15 p-2.5 text-emerald-300"><Wind className="h-5 w-5" /></div>
                  <div>
                    <p className="text-sm text-slate-400">Angin</p>
                    <p className="text-xl font-semibold text-white">{weather.wind} km/jam</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
