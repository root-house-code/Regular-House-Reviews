export type VoteDirection = -1 | 0 | 1;

export interface Votes {
  up: number;
  down: number;
  myVote: VoteDirection;
}

export interface Comment {
  id: string;
  parentId: string | null;
  reviewId: string;
  author: string;
  body: string;
  createdAt: number;
  votes: Votes;
}

export interface Review {
  id: string;
  placeId: string;
  author: string;
  rating: number;
  title: string;
  body: string;
  createdAt: number;
  votes: Votes;
}

export interface HousePlace {
  placeId: string;
  formattedAddress: string;
  shortName: string;
  location: { lat: number; lng: number };
}
