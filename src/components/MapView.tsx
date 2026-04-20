"use client";

import {
  AdvancedMarker,
  Map,
  Pin,
  useMap,
  useMapsLibrary,
} from "@vis.gl/react-google-maps";
import { useEffect, useMemo } from "react";
import { newId, useStore } from "@/lib/store";
import type { HousePlace } from "@/lib/types";

interface MapViewProps {
  mapId?: string;
  selectedPlace: HousePlace | null;
  onSelectPlace: (p: HousePlace) => void;
}

const defaultCenter = { lat: 39.8283, lng: -98.5795 };

export function MapView({ mapId, selectedPlace, onSelectPlace }: MapViewProps) {
  const data = useStore();
  const places = useMemo(() => Object.values(data.places), [data.places]);

  return (
    <Map
      mapId={mapId}
      defaultCenter={defaultCenter}
      defaultZoom={4}
      gestureHandling="greedy"
      disableDefaultUI={false}
      clickableIcons={false}
      mapTypeControl={false}
      streetViewControl={false}
      fullscreenControl={false}
    >
      <MapClickHandler onSelectPlace={onSelectPlace} />
      <MapRecenter place={selectedPlace} />

      {places.map((p) => {
        const isSelected = p.placeId === selectedPlace?.placeId;
        return (
          <AdvancedMarker
            key={p.placeId}
            position={p.location}
            onClick={() => onSelectPlace(p)}
          >
            <Pin
              background={isSelected ? "#3b54e0" : "#ffffff"}
              borderColor={isSelected ? "#2c3fb3" : "#4f6bff"}
              glyphColor={isSelected ? "#ffffff" : "#3b54e0"}
            />
          </AdvancedMarker>
        );
      })}

      {selectedPlace && !places.some((p) => p.placeId === selectedPlace.placeId) ? (
        <AdvancedMarker position={selectedPlace.location}>
          <Pin background="#3b54e0" borderColor="#2c3fb3" glyphColor="#ffffff" />
        </AdvancedMarker>
      ) : null}
    </Map>
  );
}

function MapRecenter({ place }: { place: HousePlace | null }) {
  const map = useMap();
  useEffect(() => {
    if (!map || !place) return;
    map.panTo(place.location);
    const zoom = map.getZoom() ?? 4;
    if (zoom < 16) map.setZoom(17);
  }, [map, place]);
  return null;
}

function MapClickHandler({
  onSelectPlace,
}: {
  onSelectPlace: (p: HousePlace) => void;
}) {
  const map = useMap();
  const geocoding = useMapsLibrary("geocoding");

  useEffect(() => {
    if (!map || !geocoding) return;
    const geocoder = new geocoding.Geocoder();

    const listener = map.addListener("click", async (e: google.maps.MapMouseEvent) => {
      if (!e.latLng) return;
      const latLng = { lat: e.latLng.lat(), lng: e.latLng.lng() };
      try {
        const { results } = await geocoder.geocode({ location: latLng });
        const best =
          results.find((r) => r.types.includes("premise")) ??
          results.find((r) => r.types.includes("street_address")) ??
          results[0];
        if (!best) return;
        const shortName =
          best.address_components.find((c) => c.types.includes("street_number"))
            ?.long_name &&
          best.address_components.find((c) => c.types.includes("route"))
            ?.long_name
            ? `${best.address_components.find((c) => c.types.includes("street_number"))?.long_name} ${best.address_components.find((c) => c.types.includes("route"))?.long_name}`
            : best.formatted_address.split(",")[0];

        const place: HousePlace = {
          placeId: best.place_id ?? newId("place"),
          formattedAddress: best.formatted_address,
          shortName,
          location: {
            lat: best.geometry.location.lat(),
            lng: best.geometry.location.lng(),
          },
        };
        onSelectPlace(place);
      } catch (err) {
        console.warn("Reverse geocode failed", err);
      }
    });

    return () => {
      listener.remove();
    };
  }, [map, geocoding, onSelectPlace]);

  return null;
}
