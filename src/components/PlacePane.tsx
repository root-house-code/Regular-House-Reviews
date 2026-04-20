"use client";

import { useEffect, useMemo, useState } from "react";
import {
  averageRating,
  store,
  useReviewsForPlace,
} from "@/lib/store";
import type { HousePlace } from "@/lib/types";
import { ReviewCard } from "./ReviewCard";
import { ReviewComposer } from "./ReviewComposer";
import { StarRating } from "./StarRating";

interface PlacePaneProps {
  place: HousePlace;
  onClose: () => void;
}

export function PlacePane({ place, onClose }: PlacePaneProps) {
  const reviews = useReviewsForPlace(place.placeId);
  const [composerOpen, setComposerOpen] = useState(false);
  const avg = useMemo(() => averageRating(reviews), [reviews]);

  useEffect(() => {
    store.upsertPlace(place);
  }, [place]);

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-slate-200 px-4 pt-4 pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="truncate text-lg font-semibold text-slate-900">
              {place.shortName}
            </h2>
            <p className="text-sm text-slate-500">{place.formattedAddress}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </div>

        <div className="mt-3 flex items-center gap-3">
          <div className="flex items-center gap-1">
            <span className="text-lg font-semibold text-slate-900">
              {reviews.length === 0 ? "—" : avg.toFixed(1)}
            </span>
            <StarRating value={avg} readOnly size="sm" />
          </div>
          <span className="text-sm text-slate-500">
            {reviews.length} review{reviews.length === 1 ? "" : "s"}
          </span>
        </div>

        <div className="mt-3 flex gap-2">
          <button
            type="button"
            onClick={() => setComposerOpen((v) => !v)}
            className="rounded-lg bg-brand-500 px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-600"
          >
            {composerOpen ? "Cancel" : "Write a review"}
          </button>
          <a
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.formattedAddress)}`}
            target="_blank"
            rel="noreferrer"
          >
            Open in Google Maps
          </a>
        </div>
      </div>

      {composerOpen ? (
        <ReviewComposer
          place={place}
          onSubmitted={() => setComposerOpen(false)}
        />
      ) : null}

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {reviews.length === 0 ? (
          <EmptyReviews onWrite={() => setComposerOpen(true)} />
        ) : (
          reviews.map((review) => <ReviewCard key={review.id} review={review} />)
        )}
      </div>
    </div>
  );
}

function EmptyReviews({ onWrite }: { onWrite: () => void }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center">
      <h3 className="text-sm font-semibold text-slate-900">No reviews yet</h3>
      <p className="mt-1 text-sm text-slate-500">
        Be the first to share your take on this house.
      </p>
      <button
        type="button"
        onClick={onWrite}
        className="mt-3 rounded-lg bg-brand-500 px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-600"
      >
        Write the first review
      </button>
    </div>
  );
}
