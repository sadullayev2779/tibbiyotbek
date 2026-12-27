'use client';

export default function BooksCountPill({ count }: { count: number }) {
  return (
    <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
      <span>📚</span>
      <span>Jami {count} ta kitob</span>
    </div>
  );
}
