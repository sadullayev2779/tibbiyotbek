'use client';

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div role="alert" className="min-h-[60vh] flex flex-col items-center justify-center p-10 text-center space-y-4">
      <p className="text-base font-semibold">Sahifani ochib bo‘lmadi.</p>
      <p className="text-xs text-[var(--text-muted)]">Vaqtinchalik xatolik yuz berdi. Qayta urinib ko‘ring.</p>
      <button
        type="button"
        onClick={reset}
        className="px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold cursor-pointer"
      >
        Qayta urinish
      </button>
    </div>
  );
}
