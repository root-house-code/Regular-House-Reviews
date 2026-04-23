"use client";

import clsx from "clsx";

interface StarRatingProps {
  value: number;
  onChange?: (value: number) => void;
  readOnly?: boolean;
  size?: "sm" | "md" | "lg";
}

const sizes = {
  sm: "text-base",
  md: "text-xl",
  lg: "text-2xl",
};

export function StarRating({ value, onChange, readOnly, size = "md" }: StarRatingProps) {
  const rounded = Math.round(value * 2) / 2;

  return (
    <div
      className={clsx("inline-flex items-center", sizes[size])}
      role={readOnly ? "img" : "radiogroup"}
      aria-label={readOnly ? `Rating: ${value.toFixed(1)} out of 5` : "Select rating"}
    >
      {[1, 2, 3, 4, 5].map((i) => {
        const filled = rounded >= i;
        const half = !filled && rounded + 0.5 >= i;
        const content = filled ? "★" : half ? "⯨" : "☆";
        return readOnly ? (
          <span
            key={i}
            className={clsx(filled || half ? "text-amber-500" : "text-slate-300")}
            aria-hidden="true"
          >
            {filled ? "★" : "☆"}
          </span>
        ) : (
          <button
            key={i}
            type="button"
            onClick={() => onChange?.(i)}
            className={clsx(
              "px-0.5 leading-none focus:outline-none",
              filled ? "text-amber-500" : "text-slate-300 hover:text-amber-400",
            )}
            aria-label={`${i} star${i === 1 ? "" : "s"}`}
          >
            {content}
          </button>
        );
      })}
    </div>
  );
}
