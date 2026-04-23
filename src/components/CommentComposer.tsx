"use client";

import clsx from "clsx";
import { useRef, useState } from "react";
import { emptyVotes, newId, store, useCurrentUser } from "@/lib/store";
import type { Comment } from "@/lib/types";

interface CommentComposerProps {
  reviewId: string;
  parentId: string | null;
  onSubmitted: () => void;
  autoFocus?: boolean;
  compact?: boolean;
}

export function CommentComposer({
  reviewId,
  parentId,
  onSubmitted,
  autoFocus,
  compact,
}: CommentComposerProps) {
  const currentUser = useCurrentUser();
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (body.trim().length < 1) {
      setError("Comment can't be empty.");
      return;
    }
    const comment: Comment = {
      id: newId("c"),
      parentId,
      reviewId,
      author: currentUser,
      body: body.trim(),
      createdAt: Date.now(),
      votes: emptyVotes(),
    };
    store.addComment(comment);
    setBody("");
    onSubmitted();
  };

  return (
    <form onSubmit={submit} className={clsx("space-y-2", compact && "text-sm")}>
      <textarea
        ref={textareaRef}
        autoFocus={autoFocus}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder={parentId ? "Write a reply…" : "Add a comment…"}
        rows={compact ? 2 : 3}
        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
      />
      {error ? (
        <p className="text-xs text-red-600" role="alert">
          {error}
        </p>
      ) : null}
      <div className="flex items-center justify-end gap-2">
        <span className="text-xs text-slate-500">
          as <span className="font-medium text-slate-700">{currentUser}</span>
        </span>
        <button
          type="submit"
          className="rounded-lg bg-brand-500 px-3 py-1 text-xs font-medium text-white hover:bg-brand-600"
        >
          {parentId ? "Reply" : "Comment"}
        </button>
      </div>
    </form>
  );
}
