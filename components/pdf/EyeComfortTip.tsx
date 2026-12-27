'use client';

import { useState } from 'react';

export default function EyeComfortTip() {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;

  return (
    <div className="flex items-center justify-between gap-2 rounded-xl border border-teal-500/25 bg-teal-500/10 px-3 py-1.5 text-[11px] text-teal-200 print:hidden">
      <span>
        👁 <span className="font-semibold">Ko‘z salomatligi:</span> har 20 daqiqada 20 soniya 6 metr uzoqqa qarab turing.
      </span>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        className="shrink-0 rounded px-1.5 py-0.5 text-teal-300/80 hover:bg-teal-500/20 hover:text-white transition"
        aria-label="Yopish"
      >
        ✕
      </button>
    </div>
  );
}
