"use client";

import clsx from "clsx";
import { useState } from "react";
import { store } from "@/lib/store";
import { timeAgo } from "@/lib/format";
import type { Comment } from "@/lib/types";
import { CommentComposer } from "./CommentComposer";
import { VoteControl } from "./VoteControl";

interface CommentThreadProps {
  comment: Comment;
  allComments: Comment[];
  depth: number;
}

const MAX_INDENT_DEPTH = 6;

export function CommentThread({ comment, allComments, depth }: CommentThreadProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [replying, setReplying] = useState(false);

  const children = allComments.filter((c) => c.parentId === comment.id);
  const visualDepth = Math.min(depth, MAX_INDENT_DEPTH);

  return (
    <li
      className={clsx("relative pl-6", visualDepth > 0 && "border-l border-slate-200")}
    >
      <div className="flex gap-2">
        <VoteControl
          votes={comment.votes}
          onVote={(dir) => store.voteComment(comment.id, dir)}
          size="sm"
        />
        <div className="min-w-0 flex-1">
          <header className="flex items-center gap-2 text-xs text-slate-500">
            <button
              type="button"
              onClick={() => setCollapsed((v) => !v)}
              className="rounded px-1 text-slate-400 hover:bg-slate-200"
              aria-label={collapsed ? "Expand" : "Collapse"}
            >
              {collapsed ? "[+]" : "[–]"}
            </button>
            <span className="font-medium text-slate-700">{comment.author}</span>
            <span>·</span>
            <span>{timeAgo(comment.createdAt)}</span>
            {collapsed && children.length > 0 ? (
              <span className="text-slate-400">
                · {children.length} hidden
              </span>
            ) : null}
          </header>

          {!collapsed ? (
            <>
              <p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">
                {comment.body}
              </p>

              <div className="mt-1 flex items-center gap-3 text-xs font-medium text-slate-500">
                <button
                  type="button"
                  onClick={() => setReplying((v) => !v)}
                  className="rounded px-1.5 py-0.5 hover:bg-slate-200 hover:text-slate-700"
                >
                  {replying ? "Cancel" : "Reply"}
                </button>
              </div>

              {replying ? (
                <div className="mt-2">
                  <CommentComposer
                    reviewId={comment.reviewId}
                    parentId={comment.id}
                    onSubmitted={() => setReplying(false)}
                    autoFocus
                    compact
                  />
                </div>
              ) : null}

              {children.length > 0 ? (
                <ul className="mt-3 space-y-3">
                  {children.map((child) => (
                    <CommentThread
                      key={child.id}
                      comment={child}
                      allComments={allComments}
                      depth={depth + 1}
                    />
                  ))}
                </ul>
              ) : null}
            </>
          ) : null}
        </div>
      </div>
    </li>
  );
}
