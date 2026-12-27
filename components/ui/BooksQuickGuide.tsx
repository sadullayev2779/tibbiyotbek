'use client';

import { useState } from 'react';

export default function BooksQuickGuide() {
  const [open, setOpen] = useState(false);

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700/70 bg-zinc-900/60 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:border-emerald-500/50 hover:text-emerald-300 transition"
      >
        <span>🧭</span>
        <span>Kutubxonadan foydalanish qo‘llanmasi</span>
      </button>
    );
  }

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 text-xs text-zinc-200 space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="font-semibold text-zinc-100">🧭 3 qadamda tez o‘qish</span>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-zinc-400 hover:text-white"
          aria-label="Yopish"
        >
          ✕
        </button>
      </div>
      <ol className="list-decimal list-inside space-y-1.5 text-zinc-300">
        <li>
          <span className="font-medium text-zinc-100">Kitobni oching:</span> `⌘K / Ctrl+K` orqali kerakli kitobni darhol toping.
        </li>
        <li>
          <span className="font-medium text-zinc-100">AI yordamchidan foydalaning:</span> sahifani UZ/RU/EN tiliga tarjima qiling, sodda tushuntirish yoki 5 ta test yarating.
        </li>
        <li>
          <span className="font-medium text-zinc-100">Saqlab boring:</span> muhim sahifalarni qistirma, izoh va rangli belgilar bilan belgilang; kerak bo‘lsa `.json` zaxira nusxa oling.
        </li>
      </ol>
    </div>
  );
}
