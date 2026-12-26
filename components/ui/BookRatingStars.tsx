"use client";

import { useState } from "react";

export default function BookRatingStars({ bookId }: { bookId: string | number }) {
  const key = `tb_rating_${bookId}`;
  const [rating, setRating] = useState<number>(() => {
    if (typeof window === "undefined") return 5;
    try {
      const n = Number(window.localStorage.getItem(key));
      return n >= 1 && n <= 5 ? n : 5;
    } catch {
      return 5;
    }
  });

  return (
    <div
      className="flex items-center gap-0.5 mt-2"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setRating(star);
            try {
              window.localStorage.setItem(key, String(star));
            } catch {}
          }}
          className={"text-xs cursor-pointer " + (star <= rating ? "text-amber-400" : "text-zinc-500/40")}
          title={`${star} yulduz`}
        >
          ★
        </button>
      ))}
    </div>
  );
}
