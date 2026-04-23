"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import type { HousePlace } from "@/lib/types";
import { PlacePane } from "./PlacePane";
import { SearchBar } from "./SearchBar";
import { Sidebar } from "./Sidebar";

const MapView = dynamic(
  () => import("./MapView").then((m) => ({ default: m.MapView })),
  { ssr: false }
);

export function AppShell() {
  const [selectedPlace, setSelectedPlace] = useState<HousePlace | null>(null);

  return (
    <div className="relative h-screen w-screen overflow-hidden">
      <Sidebar
        selectedPlace={selectedPlace}
        onSelectPlace={setSelectedPlace}
        searchSlot={<SearchBar onSelectPlace={setSelectedPlace} />}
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
          selectedPlace={selectedPlace}
          onSelectPlace={setSelectedPlace}
        />
      </div>
    </div>
  );
}
