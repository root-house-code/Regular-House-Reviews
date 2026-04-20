"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import type { Comment, HousePlace, Review, VoteDirection, Votes } from "./types";

const STORAGE_KEY = "rhr:data:v1";
const USER_KEY = "rhr:user:v1";

interface StoreShape {
  places: Record<string, HousePlace>;
  reviews: Review[];
  comments: Comment[];
}

const emptyStore = (): StoreShape => ({ places: {}, reviews: [], comments: [] });

const seed = (): StoreShape => {
  const now = Date.now();
  const hour = 60 * 60 * 1000;
  const day = 24 * hour;

  const whitehouse: HousePlace = {
    placeId: "seed_whitehouse",
    formattedAddress: "1600 Pennsylvania Avenue NW, Washington, DC 20500, USA",
    shortName: "1600 Pennsylvania Avenue NW",
    location: { lat: 38.8977, lng: -77.0365 },
  };
  const simpsons: HousePlace = {
    placeId: "seed_simpsons",
    formattedAddress: "742 Evergreen Terrace, Springfield, USA",
    shortName: "742 Evergreen Terrace",
    location: { lat: 39.7817, lng: -89.6501 },
  };

  const reviews: Review[] = [
    {
      id: "r_seed_1",
      placeId: whitehouse.placeId,
      author: "civic_nerd",
      rating: 3,
      title: "Impressive facade, impossible to get a table",
      body: "The columns are striking and the lawn is pristine, but don't expect to just walk in. Security is aggressive. Parking: zero. 3/5 for curb appeal alone.",
      createdAt: now - 5 * day,
      votes: { up: 42, down: 3, myVote: 0 },
    },
    {
      id: "r_seed_2",
      placeId: simpsons.placeId,
      author: "flanders_fan",
      rating: 4,
      title: "Charming home, loud neighbors",
      body: "Classic two-story in a quiet cul-de-sac. The yellow paint is bold. Occasional power plant noise from down the road.",
      createdAt: now - 2 * day,
      votes: { up: 18, down: 1, myVote: 0 },
    },
  ];

  const comments: Comment[] = [
    {
      id: "c_seed_1",
      parentId: null,
      reviewId: "r_seed_1",
      author: "tourist42",
      body: "Agree on the parking. The fence tour is underrated though.",
      createdAt: now - 4 * day,
      votes: { up: 8, down: 0, myVote: 0 },
    },
    {
      id: "c_seed_2",
      parentId: "c_seed_1",
      reviewId: "r_seed_1",
      author: "civic_nerd",
      body: "Good point — the north lawn sightlines are solid in autumn.",
      createdAt: now - 3 * day,
      votes: { up: 3, down: 0, myVote: 0 },
    },
    {
      id: "c_seed_3",
      parentId: null,
      reviewId: "r_seed_2",
      author: "moe_s",
      body: "The garage is bigger than it looks from the street.",
      createdAt: now - 1 * day,
      votes: { up: 2, down: 0, myVote: 0 },
    },
  ];

  return {
    places: {
      [whitehouse.placeId]: whitehouse,
      [simpsons.placeId]: simpsons,
    },
    reviews,
    comments,
  };
};

class Store {
  private data: StoreShape = emptyStore();
  private listeners = new Set<() => void>();
  private hydrated = false;

  hydrate() {
    if (this.hydrated || typeof window === "undefined") return;
    this.hydrated = true;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        this.data = JSON.parse(raw) as StoreShape;
      } else {
        this.data = seed();
        this.persist();
      }
    } catch {
      this.data = seed();
    }
    this.emit();
  }

  private persist() {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
  }

  private emit() {
    for (const l of this.listeners) l();
  }

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getSnapshot = () => this.data;

  getServerSnapshot = () => emptyStore();

  upsertPlace(place: HousePlace) {
    this.data = {
      ...this.data,
      places: { ...this.data.places, [place.placeId]: place },
    };
    this.persist();
    this.emit();
  }

  addReview(review: Review) {
    this.data = { ...this.data, reviews: [review, ...this.data.reviews] };
    this.persist();
    this.emit();
  }

  addComment(comment: Comment) {
    this.data = { ...this.data, comments: [...this.data.comments, comment] };
    this.persist();
    this.emit();
  }

  voteReview(reviewId: string, dir: VoteDirection) {
    this.data = {
      ...this.data,
      reviews: this.data.reviews.map((r) =>
        r.id === reviewId ? { ...r, votes: applyVote(r.votes, dir) } : r,
      ),
    };
    this.persist();
    this.emit();
  }

  voteComment(commentId: string, dir: VoteDirection) {
    this.data = {
      ...this.data,
      comments: this.data.comments.map((c) =>
        c.id === commentId ? { ...c, votes: applyVote(c.votes, dir) } : c,
      ),
    };
    this.persist();
    this.emit();
  }
}

function applyVote(votes: Votes, target: VoteDirection): Votes {
  const current = votes.myVote;
  const next: VoteDirection = current === target ? 0 : target;
  let up = votes.up;
  let down = votes.down;
  if (current === 1) up -= 1;
  if (current === -1) down -= 1;
  if (next === 1) up += 1;
  if (next === -1) down += 1;
  return { up: Math.max(0, up), down: Math.max(0, down), myVote: next };
}

export const store = new Store();

export function useStore(): StoreShape {
  useEffect(() => {
    store.hydrate();
  }, []);
  return useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
}

export function useReviewsForPlace(placeId: string | null) {
  const data = useStore();
  if (!placeId) return [];
  return data.reviews
    .filter((r) => r.placeId === placeId)
    .sort((a, b) => reviewScore(b) - reviewScore(a));
}

export function useCommentsForReview(reviewId: string) {
  const data = useStore();
  return data.comments.filter((c) => c.reviewId === reviewId);
}

export function reviewScore(r: Review | Comment) {
  return r.votes.up - r.votes.down;
}

export function averageRating(reviews: Review[]) {
  if (reviews.length === 0) return 0;
  return reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
}

export function useCurrentUser() {
  const get = useCallback(() => {
    if (typeof window === "undefined") return "anonymous";
    let name = window.localStorage.getItem(USER_KEY);
    if (!name) {
      name = `neighbor_${Math.floor(1000 + Math.random() * 9000)}`;
      window.localStorage.setItem(USER_KEY, name);
    }
    return name;
  }, []);

  useEffect(() => {
    get();
  }, [get]);

  return get();
}

export function newId(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
}

export function emptyVotes(): Votes {
  return { up: 0, down: 0, myVote: 0 };
}
