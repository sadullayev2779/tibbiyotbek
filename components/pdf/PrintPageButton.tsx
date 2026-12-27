'use client';

export default function PrintPageButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900/60 px-2.5 py-1.5 text-[11px] font-medium text-zinc-200 hover:border-emerald-500/50 hover:text-emerald-300 transition print:hidden"
      title="Chop etish yoki PDF saqlash"
    >
      <span>🖨</span>
      <span>Chop etish</span>
    </button>
  );
}
