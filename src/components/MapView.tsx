"use client";

import L from "leaflet";
import { useEffect, useMemo } from "react";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";
import { newId, useStore } from "@/lib/store";
import type { HousePlace } from "@/lib/types";

interface MapViewProps {
  selectedPlace: HousePlace | null;
  onSelectPlace: (p: HousePlace) => void;
}

const defaultCenter: [number, number] = [39.8283, -98.5795];

function createIcon(selected: boolean) {
  const fill = selected ? "#3b54e0" : "#ffffff";
  const stroke = selected ? "#2c3fb3" : "#4f6bff";
  const dot = selected ? "#ffffff" : "#3b54e0";
  return L.divIcon({
    html: `<svg width="24" height="36" viewBox="0 0 24 36" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 0C5.373 0 0 5.373 0 12c0 9 12 24 12 24s12-15 12-24C24 5.373 18.627 0 12 0z" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
      <circle cx="12" cy="12" r="4" fill="${dot}"/>
    </svg>`,
    className: "",
    iconSize: [24, 36],
    iconAnchor: [12, 36],
  });
}

export function MapView({ selectedPlace, onSelectPlace }: MapViewProps) {
  const data = useStore();
  const places = useMemo(() => Object.values(data.places), [data.places]);

  return (
    <MapContainer
      center={defaultCenter}
      zoom={4}
      style={{ height: "100%", width: "100%" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <MapClickHandler onSelectPlace={onSelectPlace} />
      <MapRecenter place={selectedPlace} />

      {places.map((p) => {
        const isSelected = p.placeId === selectedPlace?.placeId;
        return (
          <Marker
            key={p.placeId}
            position={[p.location.lat, p.location.lng]}
            icon={createIcon(isSelected)}
            eventHandlers={{ click: () => onSelectPlace(p) }}
          />
        );
      })}

      {selectedPlace && !places.some((p) => p.placeId === selectedPlace.placeId) ? (
        <Marker
          position={[selectedPlace.location.lat, selectedPlace.location.lng]}
          icon={createIcon(true)}
        />
      ) : null}
    </MapContainer>
  );
}

function MapRecenter({ place }: { place: HousePlace | null }) {
  const map = useMap();
  useEffect(() => {
    if (!place) return;
    map.panTo([place.location.lat, place.location.lng]);
    if (map.getZoom() < 16) map.setZoom(17);
  }, [map, place]);
  return null;
}

function MapClickHandler({ onSelectPlace }: { onSelectPlace: (p: HousePlace) => void }) {
  useMapEvents({
    async click(e) {
      const { lat, lng } = e.latlng;
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`,
          { headers: { "Accept-Language": "en" } }
        );
        if (!res.ok) return;
        const data = await res.json();
        const houseNumber: string = data.address?.house_number ?? "";
        const road: string = data.address?.road ?? "";
        const shortName =
          houseNumber && road
            ? `${houseNumber} ${road}`
            : (data.display_name as string).split(",")[0];
        const place: HousePlace = {
          placeId: String(data.place_id ?? newId("place")),
          formattedAddress: data.display_name,
          shortName,
          location: { lat, lng },
        };
        onSelectPlace(place);
      } catch (err) {
        console.warn("Reverse geocode failed", err);
      }
    },
  });
  return null;
}
