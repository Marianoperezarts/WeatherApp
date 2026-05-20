import { useEffect, useRef, useState } from "react";
import { geocode, type Geo } from "@/lib/weather";
import { Search, MapPin } from "lucide-react";

export function SearchBar({ onSelect }: { onSelect: (g: Geo) => void }) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Geo[]>([]);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (q.trim().length < 2) { setResults([]); return; }
    const t = setTimeout(async () => {
      try { setResults(await geocode(q)); setOpen(true); } catch {}
    }, 250);
    return () => clearTimeout(t);
  }, [q]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <div ref={ref} className="relative w-full max-w-md">
      <div className="flex items-center gap-2 rounded-full border border-border bg-card/80 backdrop-blur px-5 py-3 shadow-[var(--shadow-card)]">
        <Search className="h-4 w-4 text-muted-foreground" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => results.length && setOpen(true)}
          placeholder="Search any city…"
          className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
      </div>
      {open && results.length > 0 && (
        <div className="absolute z-20 mt-2 w-full overflow-hidden rounded-2xl border border-border bg-card shadow-[var(--shadow-soft)]">
          {results.map((r) => (
            <button
              key={`${r.latitude}-${r.longitude}`}
              onClick={() => { onSelect(r); setOpen(false); setQ(""); }}
              className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm transition hover:bg-muted"
            >
              <MapPin className="h-4 w-4 text-primary" />
              <span className="font-medium text-foreground">{r.name}</span>
              <span className="text-muted-foreground">{r.admin1 ? `${r.admin1}, ` : ""}{r.country}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}