"use client";

import { APIProvider } from "@vis.gl/react-google-maps";
import { useState } from "react";
import type { HousePlace } from "@/lib/types";
import { MapView } from "./MapView";
import { PlacePane } from "./PlacePane";
import { SearchBar } from "./SearchBar";
import { Sidebar } from "./Sidebar";

const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";
const mapId = process.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID || undefined;

export function AppShell() {
  const [selectedPlace, setSelectedPlace] = useState<HousePlace | null>(null);

  if (!apiKey) {
    return <MissingApiKey />;
  }

  return (
    <APIProvider apiKey={apiKey} libraries={["places", "geocoding"]}>
      <div className="relative h-screen w-screen overflow-hidden">
        <Sidebar
          selectedPlace={selectedPlace}
          onSelectPlace={setSelectedPlace}
          searchSlot={
            <SearchBar onSelectPlace={setSelectedPlace} />
          }
        >
          {selectedPlace ? (
            <PlacePane
              place={selectedPlace}
              onClose={() => setSelectedPlace(null)}
            />
          ) : null}
        </Sidebar>
        <div
          className="absolute inset-0"
          style={{ left: "var(--rhr-sidebar-width)" }}
        >
          <MapView
            mapId={mapId}
            selectedPlace={selectedPlace}
            onSelectPlace={setSelectedPlace}
          />
        </div>
      </div>
    </APIProvider>
  );
}

function MissingApiKey() {
  return (
    <div className="h-screen w-screen flex items-center justify-center bg-slate-50 p-6">
      <div className="max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-xl font-semibold text-slate-900">
          Google Maps API key required
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Create a <code className="rounded bg-slate-100 px-1">.env.local</code>{" "}
          file in the project root with:
        </p>
        <pre className="mt-3 rounded bg-slate-900 text-slate-100 text-xs p-3 overflow-x-auto">
{`NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_key_here
# optional, for advanced markers:
NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID=your_map_id`}
        </pre>
        <p className="mt-3 text-sm text-slate-600">
          The key must have the{" "}
          <strong>Maps JavaScript API</strong>, <strong>Places API</strong>, and{" "}
          <strong>Geocoding API</strong> enabled.
        </p>
      </div>
    </div>
  );
}
