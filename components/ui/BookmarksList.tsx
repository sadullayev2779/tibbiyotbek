"use client";

import { useState } from "react";
import Link from "next/link";

interface BookmarkItem {
  key: string;
  title: string;
  href: string;
}

export default function BookmarksList() {
  const [items, setItems] = useState<BookmarkItem[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const raw = JSON.parse(
        window.localStorage.getItem("tb_bookmarks") || "[]"
      ) as BookmarkItem[];
      return Array.isArray(raw) ? raw : [];
    } catch {
      return [];
    }
  });

  const removeBookmark = (key: string) => {
    const next = items.filter((b) => b.key !== key);
    setItems(next);
    try {
      window.localStorage.setItem("tb_bookmarks", JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  if (items.length === 0) {
    return (
      <section className="mt-10 pt-8 border-t border-[var(--border-subtle)]">
        <h2 className="text-lg font-bold mb-2">★ Saqlangan mavzular</h2>
        <p className="text-sm text-[var(--text-muted)]">
          Hozircha saqlangan xatcho‘plar yo‘q. Mavzu ichida &ldquo;☆ Saqlash&rdquo; tugmasini bossangiz, shu yerda ko‘rinadi.
        </p>
      </section>
    );
  }

  return (
    <section className="mt-10 pt-8 border-t border-[var(--border-subtle)]">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold">
          ★ Saqlangan mavzular ({items.length})
        </h2>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <div
            key={item.key}
            className="flex items-center justify-between gap-3 p-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-amber-400/50 transition"
          >
            <Link
              href={item.href}
              className="min-w-0 flex-1 font-medium text-sm hover:text-cyan-400 transition truncate"
              title={item.title}
            >
              {item.title}
            </Link>
            <button
              type="button"
              onClick={() => removeBookmark(item.key)}
              className="shrink-0 text-xs px-2.5 py-1 rounded-lg border border-red-500/30 text-red-400 hover:bg-red-500/10 transition"
              title="Xatcho‘pni o‘chirish"
            >
              O‘chirish
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
