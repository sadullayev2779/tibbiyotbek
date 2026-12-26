'use client';

import Link from 'next/link';

const DOCK_LINKS = [
  { href: '/farma/dori', label: 'Dorilar', icon: '💊' },
  { href: '/mistakes', label: 'Xatolar', icon: '🔁' },
  { href: '/tools', label: 'Kalkulyator', icon: '🧮' },
  { href: '/farma/ai', label: 'AI', icon: '🤖' },
];

export default function QuickPharmaDock() {
  return (
    <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900/60 px-2.5 py-1.5 print:hidden">
      <span className="mr-1 text-[11px] font-medium text-zinc-400">Tezkor:</span>
      {DOCK_LINKS.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className="inline-flex items-center gap-1 rounded-lg border border-zinc-700/70 bg-zinc-800/70 px-2 py-1 text-[11px] font-medium text-zinc-200 hover:border-emerald-500/50 hover:text-emerald-300 transition"
        >
          <span>{item.icon}</span>
          <span>{item.label}</span>
        </Link>
      ))}
    </div>
  );
}
