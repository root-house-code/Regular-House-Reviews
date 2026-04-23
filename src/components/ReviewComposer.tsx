"use client";

import { useState } from "react";
import { emptyVotes, newId, store, useCurrentUser } from "@/lib/store";
import type { HousePlace, Review } from "@/lib/types";
import { StarRating } from "./StarRating";

interface ReviewComposerProps {
  place: HousePlace;
  onSubmitted: () => void;
}

export function ReviewComposer({ place, onSubmitted }: ReviewComposerProps) {
  const currentUser = useCurrentUser();
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (rating < 1) {
      setError("Pick a star rating.");
      return;
    }
    if (body.trim().length < 3) {
      setError("Write at least a few words.");
      return;
    }

    const review: Review = {
      id: newId("r"),
      placeId: place.placeId,
      author: currentUser,
      rating,
      title: title.trim() || defaultTitle(rating),
      body: body.trim(),
      createdAt: Date.now(),
      votes: emptyVotes(),
    };
    store.upsertPlace(place);
    store.addReview(review);
    onSubmitted();
  };

  return (
    <form
      onSubmit={submit}
      className="border-b border-slate-200 bg-slate-50 px-4 py-4 space-y-3"
    >
      <div>
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Your rating
        </span>
        <div className="mt-1">
          <StarRating value={rating} onChange={setRating} size="lg" />
        </div>
      </div>

      <div>
        <label htmlFor="review-title" className="sr-only">
          Title
        </label>
        <input
          id="review-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Title (optional)"
          maxLength={120}
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
        />
      </div>

      <div>
        <label htmlFor="review-body" className="sr-only">
          Review
        </label>
        <textarea
          id="review-body"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Share what makes this home notable, quirky, or memorable…"
          rows={4}
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
        />
      </div>

      {error ? (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      ) : null}

      <div className="flex items-center justify-between">
        <p className="text-xs text-slate-500">
          Posting as <span className="font-medium text-slate-700">{currentUser}</span>
        </p>
        <button
          type="submit"
          className="rounded-lg bg-brand-500 px-4 py-1.5 text-sm font-medium text-white hover:bg-brand-600"
        >
          Post review
        </button>
      </div>
    </form>
  );
}

function defaultTitle(rating: number): string {
  if (rating >= 5) return "Top-tier residence";
  if (rating >= 4) return "Solid home overall";
  if (rating >= 3) return "Mixed feelings";
  if (rating >= 2) return "Needs work";
  return "Would not recommend";
}
