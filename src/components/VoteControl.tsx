"use client";

import clsx from "clsx";
import type { VoteDirection, Votes } from "@/lib/types";

interface VoteControlProps {
  votes: Votes;
  onVote: (dir: VoteDirection) => void;
  orientation?: "vertical" | "horizontal";
  size?: "sm" | "md";
}

export function VoteControl({
  votes,
  onVote,
  orientation = "vertical",
  size = "md",
}: VoteControlProps) {
  const score = votes.up - votes.down;
  const isUp = votes.myVote === 1;
  const isDown = votes.myVote === -1;
  const scoreColor = isUp
    ? "text-upvote"
    : isDown
      ? "text-downvote"
      : "text-slate-700";

  return (
    <div
      className={clsx(
        "flex items-center",
        orientation === "vertical" ? "flex-col gap-0.5" : "flex-row gap-1",
        size === "sm" ? "text-xs" : "text-sm",
      )}
    >
      <button
        type="button"
        onClick={() => onVote(1)}
        aria-label={isUp ? "Remove upvote" : "Upvote"}
        aria-pressed={isUp}
        className={clsx("vote-btn", isUp && "active-up")}
      >
        <ArrowUpIcon />
      </button>
      <span className={clsx("min-w-[1.25rem] text-center font-semibold tabular-nums", scoreColor)}>
        {formatScore(score)}
      </span>
      <button
        type="button"
        onClick={() => onVote(-1)}
        aria-label={isDown ? "Remove downvote" : "Downvote"}
        aria-pressed={isDown}
        className={clsx("vote-btn", isDown && "active-down")}
      >
        <ArrowDownIcon />
      </button>
    </div>
  );
}

function formatScore(n: number): string {
  if (Math.abs(n) >= 1000) {
    return `${(n / 1000).toFixed(1)}k`;
  }
  return `${n}`;
}

function ArrowUpIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m5 12 7-7 7 7" />
      <path d="M12 19V5" />
    </svg>
  );
}

function ArrowDownIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 5v14" />
      <path d="m19 12-7 7-7-7" />
    </svg>
  );
}
