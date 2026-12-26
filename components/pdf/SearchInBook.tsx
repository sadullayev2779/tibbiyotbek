"use client";

import { useState } from "react";
import type * as pdfjsLib from "pdfjs-dist";

export default function SearchInBook({
  pdfDoc,
  bookId,
  onJump,
}: {
  pdfDoc: pdfjsLib.PDFDocumentProxy | null;
  bookId: string | number;
  onJump: (page: number) => void;
}) {
  const historyKey = `tb_search_hist_${bookId}`;
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<{ page: number; snippet: string }[]>([]);
  const [searched, setSearched] = useState(false);
  const [history, setHistory] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const raw = JSON.parse(window.localStorage.getItem(historyKey) || "[]");
      return Array.isArray(raw) ? raw.slice(0, 5) : [];
    } catch {
      return [];
    }
  });

  const runSearch = async (term: string) => {
    const q = term.trim().toLowerCase();
    if (!q || !pdfDoc) return;
    setQuery(term);
    setSearching(true);
    setSearched(true);
    setResults([]);

    try {
      const nextHist = [term.trim(), ...history.filter((h) => h.toLowerCase() !== q)].slice(0, 5);
      setHistory(nextHist);
      window.localStorage.setItem(historyKey, JSON.stringify(nextHist));
    } catch {
      // ignore
    }

    const found: { page: number; snippet: string }[] = [];
    const maxPages = Math.min(pdfDoc.numPages, 250);
    for (let i = 1; i <= maxPages; i++) {
      try {
        const page = await pdfDoc.getPage(i);
        const content = await page.getTextContent();
        const text = content.items
          .map((item) => ("str" in item ? item.str : ""))
          .join(" ")
          .replace(/\s+/g, " ");
        const idx = text.toLowerCase().indexOf(q);
        if (idx !== -1) {
          const start = Math.max(0, idx - 35);
          const end = Math.min(text.length, idx + q.length + 55);
          found.push({ page: i, snippet: text.slice(start, end) });
          if (found.length >= 20) break;
        }
      } catch {
        // skip page
      }
    }
    setResults(found);
    setSearching(false);
  };

  return (
    <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/30 px-4 py-2 text-xs">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          runSearch(query);
        }}
        className="flex flex-wrap items-center gap-2"
      >
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="🔍 Kitob ichidan qidirish (masalan: aspirin, receptor)..."
          className="flex-1 min-w-[200px] px-3 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] focus:outline-none focus:border-cyan-500"
        />
        <button
          type="submit"
          disabled={searching || !pdfDoc}
          className="px-3 py-1 rounded-lg bg-cyan-600 text-white font-semibold hover:bg-cyan-500 disabled:opacity-40 cursor-pointer"
        >
          {searching ? "Qidirilmoqda…" : "Topish"}
        </button>
      </form>

      {history.length > 0 && !searched && (
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
          <span>Oxirgi:</span>
          {history.map((h) => (
            <button
              key={h}
              type="button"
              onClick={() => runSearch(h)}
              className="px-2 py-0.5 rounded-full border border-[var(--border-subtle)] hover:border-cyan-500/50 cursor-pointer"
            >
              {h}
            </button>
          ))}
        </div>
      )}

      {searched && !searching && (
        <div className="mt-2">
          {results.length === 0 ? (
            <p className="text-[var(--text-muted)]">Hech narsa topilmadi (dastlabki 250 sahifa tekshirildi).</p>
          ) : (
            <div className="flex flex-wrap gap-1.5 max-h-24 overflow-auto">
              {results.map((r) => (
                <button
                  key={r.page}
                  type="button"
                  onClick={() => onJump(r.page)}
                  className="px-2.5 py-1 rounded-lg border border-cyan-500/30 bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500/20 text-left cursor-pointer"
                  title={r.snippet}
                >
                  {r.page}-sahifa
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
