'use client';

import { useState } from 'react';

export default function ShareBookButton() {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: document.title, url });
        return;
      } catch {
        // Fallback to clipboard copy
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleShare}
      className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900/60 px-2.5 py-1.5 text-[11px] font-medium text-zinc-200 hover:border-emerald-500/50 hover:text-emerald-300 transition print:hidden"
      title="Kitob havolasini ulashish"
    >
      <span>{copied ? '✅' : '🔗'}</span>
      <span>{copied ? 'Nusxalandi' : 'Ulashish'}</span>
    </button>
  );
}
