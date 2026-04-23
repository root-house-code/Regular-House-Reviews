"use client";

import type { ReactNode } from "react";
import type { HousePlace } from "@/lib/types";
import { useStore } from "@/lib/store";

interface SidebarProps {
  selectedPlace: HousePlace | null;
  onSelectPlace: (p: HousePlace | null) => void;
  searchSlot: ReactNode;
  children: ReactNode;
}

export function Sidebar({ selectedPlace, onSelectPlace, searchSlot, children }: SidebarProps) {
  return (
    <aside
      className="absolute left-0 top-0 bottom-0 z-20 flex flex-col border-r border-slate-200 bg-white shadow-lg"
      style={{ width: "var(--rhr-sidebar-width)" }}
    >
      <header className="flex items-center gap-2 border-b border-slate-200 px-4 py-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500 text-white font-bold">
          R
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-sm font-semibold text-slate-900">
            Regular House Reviews
          </h1>
          <p className="truncate text-xs text-slate-500">
            Reviews for ordinary homes.
          </p>
        </div>
      </header>
      <div className="border-b border-slate-200 p-3">{searchSlot}</div>
      <div className="flex-1 overflow-y-auto">
        {selectedPlace ? children : <DiscoveryList onSelectPlace={onSelectPlace} />}
      </div>
    </aside>
  );
}

function DiscoveryList({ onSelectPlace }: { onSelectPlace: (p: HousePlace) => void }) {
  const data = useStore();
  const placeEntries = Object.values(data.places);

  const withCounts = placeEntries
    .map((place) => {
      const reviews = data.reviews.filter((r) => r.placeId === place.placeId);
      const avg =
        reviews.length > 0
          ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
          : 0;
      return { place, count: reviews.length, avg };
    })
    .sort((a, b) => b.count - a.count);

  return (
    <div className="p-3">
      <h2 className="px-1 pb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
        Recently reviewed
      </h2>
      {withCounts.length === 0 ? (
        <p className="px-1 py-6 text-sm text-slate-500">
          No homes yet. Search for an address or click the map to get started.
        </p>
      ) : (
        <ul className="space-y-2">
          {withCounts.map(({ place, count, avg }) => (
            <li key={place.placeId}>
              <button
                type="button"
                onClick={() => onSelectPlace(place)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-3 text-left shadow-sm transition hover:border-brand-500 hover:bg-brand-50"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-medium text-slate-900">
                    {place.shortName}
                  </span>
                  <span className="text-xs text-slate-500">
                    {count} review{count === 1 ? "" : "s"}
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                  <StarSummary value={avg} />
                  <span className="truncate">{place.formattedAddress}</span>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function StarSummary({ value }: { value: number }) {
  if (value === 0) return <span className="text-slate-400">No rating yet</span>;
  const rounded = Math.round(value * 10) / 10;
  return (
    <span className="inline-flex items-center gap-1">
      <span className="text-amber-500">★</span>
      <span className="font-medium text-slate-700">{rounded.toFixed(1)}</span>
    </span>
  );
}
