'use client';

import { useEffect, useState } from 'react';

const SHORTCUTS = [
  { keys: '⌘K / Ctrl+K', desc: 'Tezkor qidiruv (kitoblar va bo‘limlar)' },
  { keys: '← / →', desc: 'Oldingi / keyingi sahifa (PdfViewer)' },
  { keys: '+ / −', desc: 'Kattalashtirish / kichiklashtirish' },
  { keys: 'F', desc: 'To‘liq ekran rejimi' },
  { keys: 'B', desc: 'Sahifani qistirmaga qo‘shish' },
  { keys: '?', desc: 'Ushbu yordam oynasini ochish/yopish' },
  { keys: 'ESC', desc: 'Ochiq oynani yopish' },
];

export default function BooksShortcutsModal() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === '?') {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700/70 bg-zinc-900/60 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:border-emerald-500/50 hover:text-emerald-300 transition"
      >
        <span>⌨️</span>
        <span>Tezkor tugmalar (?)</span>
      </button>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-zinc-700 bg-zinc-900 p-4 text-zinc-100 shadow-2xl space-y-3"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
          <h3 className="text-sm font-semibold">⌨️ Klaviatura tugmalari</h3>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded bg-zinc-800 px-2 py-0.5 text-[10px] text-zinc-400 hover:text-white"
          >
            ESC
          </button>
        </div>
        <ul className="space-y-2 text-xs">
          {SHORTCUTS.map((s) => (
            <li key={s.keys} className="flex items-center justify-between gap-3">
              <span className="text-zinc-300">{s.desc}</span>
              <kbd className="shrink-0 rounded border border-zinc-700 bg-zinc-800 px-2 py-0.5 text-[10px] font-mono text-zinc-200">
                {s.keys}
              </kbd>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
