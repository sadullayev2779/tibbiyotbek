import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center p-10 text-center space-y-4">
      <p className="text-3xl font-extrabold text-cyan-400">404</p>
      <p className="text-sm text-[var(--text-muted)]">Bunday sahifa topilmadi.</p>
      <Link
        href="/"
        className="px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold"
      >
        Bosh sahifaga qaytish
      </Link>
    </div>
  );
}
