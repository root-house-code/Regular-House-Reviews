"use client";

import { useMapsLibrary } from "@vis.gl/react-google-maps";
import { useEffect, useId, useRef, useState } from "react";
import type { HousePlace } from "@/lib/types";
import { newId } from "@/lib/store";

interface SearchBarProps {
  onSelectPlace: (p: HousePlace) => void;
}

export function SearchBar({ onSelectPlace }: SearchBarProps) {
  const places = useMapsLibrary("places");
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [value, setValue] = useState("");
  const inputId = useId();

  useEffect(() => {
    if (!places || !inputRef.current) return;

    const autocomplete = new places.Autocomplete(inputRef.current, {
      types: ["address"],
      fields: ["place_id", "formatted_address", "geometry", "address_components"],
    });

    const listener = autocomplete.addListener("place_changed", () => {
      const result = autocomplete.getPlace();
      if (!result.geometry?.location) return;

      const streetNumber = result.address_components?.find((c) =>
        c.types.includes("street_number"),
      )?.long_name;
      const route = result.address_components?.find((c) =>
        c.types.includes("route"),
      )?.long_name;
      const shortName =
        streetNumber && route
          ? `${streetNumber} ${route}`
          : result.formatted_address?.split(",")[0] ?? "Unnamed address";

      const place: HousePlace = {
        placeId: result.place_id ?? newId("place"),
        formattedAddress: result.formatted_address ?? shortName,
        shortName,
        location: {
          lat: result.geometry.location.lat(),
          lng: result.geometry.location.lng(),
        },
      };
      onSelectPlace(place);
      setValue(place.formattedAddress);
    });

    return () => {
      listener.remove();
    };
  }, [places, onSelectPlace]);

  return (
    <div className="relative">
      <label htmlFor={inputId} className="sr-only">
        Search for an address
      </label>
      <input
        id={inputId}
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Search an address…"
        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 pl-9 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
      />
      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
        <SearchIcon />
      </span>
    </div>
  );
}

function SearchIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}
