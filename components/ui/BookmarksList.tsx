"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";

interface BookmarkItem {
  key: string;
  title: string;
  href: string;
}

const EMPTY_LIST: BookmarkItem[] = [];
let cachedRaw: string | null = null;
let cachedParsed: BookmarkItem[] = EMPTY_LIST;

function getSnapshot(): BookmarkItem[] {
  try {
    const raw = window.localStorage.getItem("tb_bookmarks") || "[]";
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    const parsed = JSON.parse(raw) as BookmarkItem[];
    cachedParsed = Array.isArray(parsed) ? parsed : EMPTY_LIST;
    return cachedParsed;
  } catch {
    return EMPTY_LIST;
  }
}

function getServerSnapshot(): BookmarkItem[] {
  return EMPTY_LIST;
}

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("tb_bookmarks_updated", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("tb_bookmarks_updated", callback);
  };
}

export default function BookmarksList() {
  const items = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [filter, setFilter] = useState("");

  const removeBookmark = (key: string) => {
    const next = items.filter((b) => b.key !== key);
    try {
      window.localStorage.setItem("tb_bookmarks", JSON.stringify(next));
      window.dispatchEvent(new Event("tb_bookmarks_updated"));
    } catch {
      // ignore
    }
  };

  const exportMarkdown = () => {
    const lines = ["# Mening saqlangan xatcho‘plarim", ""];
    items.forEach((it, idx) => {
      lines.push(`${idx + 1}. [${it.title}](${it.href})`);
    });
    const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tibbiyotbek-xatchoplar.md";
    a.click();
    URL.revokeObjectURL(url);
  };

  const filtered = filter.trim()
    ? items.filter((it) => it.title.toLowerCase().includes(filter.trim().toLowerCase()))
    : items;

  if (items.length === 0) {
    return (
      <section className="mt-10 pt-8 border-t border-[var(--border-subtle)]">
        <h2 className="text-lg font-bold mb-2">★ Saqlangan mavzular va sahifalar</h2>
        <p className="text-sm text-[var(--text-muted)]">
          Hozircha saqlangan xatcho‘plar yo‘q. Kitob yoki mavzu ichida &ldquo;Saqlash&rdquo; tugmasini bossangiz, shu yerda ko‘rinadi.
        </p>
      </section>
    );
  }

  return (
    <section className="mt-10 pt-8 border-t border-[var(--border-subtle)]">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h2 className="text-lg font-bold">
          ★ Saqlangan mavzular va sahifalar ({items.length})
        </h2>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Xatcho‘p izlash..."
            className="px-3 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs focus:outline-none focus:border-cyan-500"
          />
          <button
            type="button"
            onClick={exportMarkdown}
            className="px-3 py-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/10 text-cyan-400 text-xs font-semibold hover:bg-cyan-500/20 cursor-pointer"
          >
            ↓ Eksport (.md)
          </button>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => (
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
              className="shrink-0 text-xs px-2.5 py-1 rounded-lg border border-red-500/30 text-red-400 hover:bg-red-500/10 transition cursor-pointer"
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
