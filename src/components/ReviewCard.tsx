"use client";

import { useState } from "react";
import { store, useCommentsForReview } from "@/lib/store";
import { timeAgo } from "@/lib/format";
import type { Review } from "@/lib/types";
import { CommentThread } from "./CommentThread";
import { CommentComposer } from "./CommentComposer";
import { StarRating } from "./StarRating";
import { VoteControl } from "./VoteControl";

interface ReviewCardProps {
  review: Review;
}

export function ReviewCard({ review }: ReviewCardProps) {
  const comments = useCommentsForReview(review.id);
  const [showComposer, setShowComposer] = useState(false);
  const [expanded, setExpanded] = useState(true);

  const topLevel = comments.filter((c) => c.parentId === null);

  return (
    <article className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex gap-3 p-4">
        <VoteControl
          votes={review.votes}
          onVote={(dir) => store.voteReview(review.id, dir)}
        />
        <div className="min-w-0 flex-1">
          <header className="flex items-center gap-2 text-xs text-slate-500">
            <span className="font-medium text-slate-700">{review.author}</span>
            <span>·</span>
            <span>{timeAgo(review.createdAt)}</span>
          </header>
          <div className="mt-1 flex items-center gap-2">
            <StarRating value={review.rating} readOnly size="sm" />
            <h3 className="truncate text-sm font-semibold text-slate-900">
              {review.title}
            </h3>
          </div>
          <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">
            {review.body}
          </p>

          <div className="mt-3 flex items-center gap-3 text-xs font-medium text-slate-500">
            <button
              type="button"
              onClick={() => setShowComposer((v) => !v)}
              className="rounded px-2 py-1 hover:bg-slate-100 hover:text-slate-700"
            >
              {showComposer ? "Cancel reply" : "Reply"}
            </button>
            {comments.length > 0 ? (
              <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                className="rounded px-2 py-1 hover:bg-slate-100 hover:text-slate-700"
              >
                {expanded ? "Hide" : "Show"} {comments.length} comment
                {comments.length === 1 ? "" : "s"}
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {showComposer ? (
        <div className="px-4 pb-3">
          <CommentComposer
            reviewId={review.id}
            parentId={null}
            onSubmitted={() => setShowComposer(false)}
            autoFocus
          />
        </div>
      ) : null}

      {expanded && topLevel.length > 0 ? (
        <div className="border-t border-slate-100 bg-slate-50/50 px-4 py-3">
          <ul className="space-y-3">
            {topLevel.map((c) => (
              <CommentThread
                key={c.id}
                comment={c}
                allComments={comments}
                depth={0}
              />
            ))}
          </ul>
        </div>
      ) : null}
    </article>
  );
}
