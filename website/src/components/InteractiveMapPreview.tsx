import { MapPin, Navigation, ExternalLink } from 'lucide-react';
import type { RoutePlanRecord } from '../lib/portalStore';

interface InteractiveMapPreviewProps {
  route: RoutePlanRecord;
  compact?: boolean;
}

function parseCoords(gps?: string): { lat: number; lng: number } {
  if (!gps) return { lat: 17.6805, lng: 74.0183 };
  const parts = gps.split(',').map((s) => Number(s.trim()));
  if (parts.length === 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1])) {
    return { lat: parts[0], lng: parts[1] };
  }
  return { lat: 17.6805, lng: 74.0183 };
}

export function InteractiveMapPreview({ route, compact = false }: InteractiveMapPreviewProps) {
  const { lat, lng } = parseCoords(route.gpsCoords);
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(
    route.startLocation || route.routeName.split('→')[0] || 'Satara',
  )}&destination=${lat},${lng}`;

  const covered = route.coveredKm ?? Math.round(route.estimatedKm * 0.55);
  const pct = route.estimatedKm > 0 ? Math.min(100, Math.round((covered / route.estimatedKm) * 100)) : 50;

  return (
    <div className="rounded-xl border border-indigo-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 p-3 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 flex items-center justify-center">
            <Navigation className="w-3.5 h-3.5" />
          </div>
          <div>
            <p className="text-xs font-extrabold text-slate-900 dark:text-white leading-tight">
              GPS Live Route Tracker • {route.currentPlace || route.routeName}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Coords: {lat.toFixed(4)}, {lng.toFixed(4)} • Distance: {covered} / {route.estimatedKm} km ({pct}%)
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-[11px] font-bold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50"
          >
            <MapPin className="w-3 h-3" /> Google Map <ExternalLink className="w-2.5 h-2.5" />
          </a>
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-bold hover:bg-emerald-700"
          >
            Live Route
          </a>
        </div>
      </div>

      {/* Progress Track & Waypoints */}
      <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-amber-500 via-emerald-500 to-teal-500 transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>

      {!compact && (
        <div className="grid sm:grid-cols-2 gap-2">
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-2">
            <p className="text-[10px] font-extrabold uppercase text-slate-400 mb-1">Route Waypoints & Reached Status</p>
            <div className="space-y-1">
              {(route.checkpoints && route.checkpoints.length > 0
                ? route.checkpoints
                : [{ label: route.currentPlace || route.routeName, gpsCoords: `${lat.toFixed(4)}, ${lng.toFixed(4)}`, reachedAt: route.activatedAt }]
              ).map((cp, idx) => (
                <div key={idx} className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-slate-700 dark:text-slate-200 truncate">● {cp.label}</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-mono text-[10px] shrink-0 ml-2">{cp.reachedAt}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-200 dark:bg-slate-800 h-28 relative">
            <iframe
              title={`Map-${route.id}`}
              className="w-full h-full border-0"
              loading="lazy"
              src={`https://maps.google.com/maps?q=${lat},${lng}&z=13&output=embed`}
            />
          </div>
        </div>
      )}
    </div>
  );
}
