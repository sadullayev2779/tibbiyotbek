"use client";

import { useEffect, useState } from "react";

type FontSize = "sm" | "base" | "lg" | "xl";
const SIZES: FontSize[] = ["sm", "base", "lg", "xl"];

interface BookmarkItem {
  key: string;
  title: string;
  href: string;
}

export default function ReadingToolbar({
  topicKey,
  topicTitle,
  href,
}: {
  topicKey: string;
  topicTitle: string;
  href: string;
}) {
  const [fontSize, setFontSize] = useState<FontSize>(() => {
    if (typeof window === "undefined") return "base";
    const f = window.localStorage.getItem("tb_font_size") as FontSize | null;
    return f && SIZES.includes(f) ? f : "base";
  });

  const [bookmarked, setBookmarked] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    try {
      const list = JSON.parse(window.localStorage.getItem("tb_bookmarks") || "[]") as BookmarkItem[];
      return list.some((b) => b.key === topicKey);
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.documentElement.dataset.readSize = fontSize;
  }, [fontSize]);

  const changeSize = (delta: number) => {
    const idx = SIZES.indexOf(fontSize);
    const next = SIZES[Math.min(SIZES.length - 1, Math.max(0, idx + delta))];
    setFontSize(next);
    window.localStorage.setItem("tb_font_size", next);
  };

  const toggleBookmark = () => {
    try {
      const list = JSON.parse(window.localStorage.getItem("tb_bookmarks") || "[]") as BookmarkItem[];
      const exists = list.some((b) => b.key === topicKey);
      const next = exists
        ? list.filter((b) => b.key !== topicKey)
        : [{ key: topicKey, title: topicTitle, href }, ...list];
      window.localStorage.setItem("tb_bookmarks", JSON.stringify(next));
      window.dispatchEvent(new Event("tb_bookmarks_updated"));
      setBookmarked(!exists);
    } catch {
      // ignore storage errors
    }
  };

  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm">
      <div className="flex items-center gap-1.5">
        <span className="mr-1 opacity-70">Shrift:</span>
        <button
          type="button"
          onClick={() => changeSize(-1)}
          disabled={fontSize === "sm"}
          className="rounded-lg border border-white/15 px-2.5 py-1 font-medium hover:bg-white/10 disabled:opacity-40"
        >
          A−
        </button>
        <button
          type="button"
          onClick={() => changeSize(1)}
          disabled={fontSize === "xl"}
          className="rounded-lg border border-white/15 px-2.5 py-1 font-medium hover:bg-white/10 disabled:opacity-40"
        >
          A+
        </button>
      </div>
      <button
        type="button"
        onClick={toggleBookmark}
        className={
          "rounded-lg border px-3 py-1 font-medium transition " +
          (bookmarked
            ? "border-amber-400/50 bg-amber-400/15 text-amber-300"
            : "border-white/15 hover:bg-white/10")
        }
      >
        {bookmarked ? "★ Saqlangan" : "☆ Saqlash"}
      </button>
    </div>
  );
}
