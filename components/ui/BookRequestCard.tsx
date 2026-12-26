'use client';

import { useState } from 'react';

export default function BookRequestCard() {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const t = title.trim();
    if (!t) return;
    const text = `📚 Kitob so‘rovi:\nNomi: ${t}${author.trim() ? `\nMuallif: ${author.trim()}` : ''}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700/70 bg-zinc-900/60 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:border-emerald-500/50 hover:text-emerald-300 transition"
      >
        <span>➕</span>
        <span>Kerakli kitob yo‘qmi? So‘rov yozish</span>
      </button>
    );
  }

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-3.5 text-xs space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="font-semibold text-zinc-100">📚 Yangi kitob so‘rash</span>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-zinc-400 hover:text-white"
          aria-label="Yopish"
        >
          ✕
        </button>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Kitob nomi..."
          className="rounded-lg border border-zinc-700 bg-zinc-950/60 px-2.5 py-1.5 text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
        />
        <input
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          placeholder="Muallif (ixtiyoriy)"
          className="rounded-lg border border-zinc-700 bg-zinc-950/60 px-2.5 py-1.5 text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
        />
      </div>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] text-zinc-400">
          Matnni nusxalab, guruh yoki adminga yuboring.
        </span>
        <button
          type="button"
          onClick={handleCopy}
          disabled={!title.trim()}
          className="rounded-lg bg-emerald-600 px-3 py-1.5 font-medium text-white hover:bg-emerald-500 disabled:opacity-40 transition"
        >
          {copied ? 'Nusxalandi ✓' : '📋 Nusxa olish'}
        </button>
      </div>
    </div>
  );
}
