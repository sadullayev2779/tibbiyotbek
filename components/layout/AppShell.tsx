'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import FloatingChat from '@/components/ai/FloatingChat';
import GlobalSearch from '@/components/search/GlobalSearch';

type Theme = 'dark' | 'light' | 'sepia';

const NAV_ITEMS = [
  { href: '/', label: 'Bosh sahifa', icon: '🏠' },
  { href: '/semestr', label: 'Semestrlar', icon: '📚' },
  { href: '/books', label: 'Kitoblar', icon: '📖' },
  { href: '/mistakes', label: 'Xatolar banki', icon: '🔁' },
  { href: '/practice', label: 'Amaliyot', icon: '🧩' },
  { href: '/tools', label: 'Vositalar', icon: '🧮' },
  { href: '/arena', label: 'Arena', icon: '⚔️' },
  { href: '/olympiad', label: 'Olimpiada', icon: '🥇' },
  { href: '/exam', label: 'Imtihon', icon: '🎓' },
  { href: '/profile', label: 'Reyting', icon: '🏆' },
  { href: '/farma/dori', label: 'Dorilar', icon: '💊' },
  { href: '/farma/ai', label: 'AI Yordamchi', icon: '✨' },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [theme, setTheme] = useState<Theme>('dark');
  const [isStaff, setIsStaff] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [userName, setUserName] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('tb_theme') as Theme | null;
    if (saved && ['dark', 'light', 'sepia'].includes(saved)) {
      queueMicrotask(() => setTheme(saved));
    }

    let active = true;
    supabase.auth.getUser().then(async ({ data }) => {
      if (!active || !data.user) return;
      const { data: profile } = await supabase
        .from('profiles')
        .select("role, full_name")
        .eq('id', data.user.id)
        .single();
      if (active) {
        setUserName(data.user.email ? "Talaba" : null);
        if (profile && ['admin', 'teacher'].includes(profile.role)) {
          setIsStaff(true);
          setUserName(profile.full_name || "Admin");
        }
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const changeTheme = (next: Theme) => {
    setTheme(next);
    localStorage.setItem('tb_theme', next);
  };

  const items = isStaff
    ? [...NAV_ITEMS, { href: '/farma/adminlar', label: 'Admin', icon: '⚙️' }, { href: '/farma/adminlar/moderatsiya', label: 'Moderatsiya', icon: '🛡️' }]
    : NAV_ITEMS;

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[var(--bg-page)] text-[var(--text-main)]">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 border-r border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 justify-between">
        <div>
          <Link href="/" className="flex items-center gap-2.5 mb-8 px-2">
            <span className="w-9 h-9 rounded-xl bg-cyan-500/15 text-cyan-400 flex items-center justify-center text-lg font-bold">
              T
            </span>
            <div>
              <div className="font-bold text-base tracking-tight">Tibbiyotbek</div>
              <div className="text-[11px] text-[var(--text-muted)]">Farmakologiya AI</div>
            </div>
          </Link>

          <GlobalSearch />
          <nav className="space-y-1.5">
            {items.map((item) => {
              const active =
                item.href === '/'
                  ? pathname === '/'
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                    active
                      ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30'
                      : 'text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-main)]'
                  }`}
                >
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mb-3 px-1">
          {userName ? (
            <button
              type="button"
              onClick={async () => {
                await supabase.auth.signOut();
                window.location.assign('/');
              }}
              className="w-full py-2 px-3 rounded-xl bg-[var(--bg-elevated)] hover:bg-red-500/15 hover:text-red-400 text-xs font-medium text-left cursor-pointer transition"
            >
              🚪 Chiqish ({userName})
            </button>
          ) : (
            <Link
              href="/login"
              className="block w-full py-2 px-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold text-center transition"
            >
              🔑 Kirish / Ro‘yxatdan o‘tish
            </Link>
          )}
        </div>

        {/* O'qish rejimi (Theme) */}
        <div className="pt-4 border-t border-[var(--border-subtle)]">
          <p className="text-[11px] font-medium text-[var(--text-muted)] mb-2 px-1">
            O‘qish rejimi
          </p>
          <div className="grid grid-cols-3 gap-1.5 bg-[var(--bg-elevated)] p-1 rounded-xl">
            {(
              [
                { id: 'dark', label: 'Tun' },
                { id: 'light', label: 'Kun' },
                { id: 'sepia', label: 'Kitob' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => changeTheme(t.id)}
                className={`py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                  theme === t.id
                    ? 'bg-cyan-600 text-white shadow-sm'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:pl-64 pb-20 md:pb-8">
        {/* Mobil tepa panel */}
        <header className="md:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-card)]/95 backdrop-blur">
          <Link href="/" className="font-bold text-base text-cyan-400">
            Tibbiyotbek AI
          </Link>
          <div className="flex gap-1 bg-[var(--bg-elevated)] p-1 rounded-lg">
            {(['dark', 'light', 'sepia'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => changeTheme(t)}
                className={`px-2 py-1 rounded text-[11px] font-medium cursor-pointer ${
                  theme === t ? 'bg-cyan-600 text-white' : 'text-[var(--text-muted)]'
                }`}
              >
                {t === 'dark' ? 'Tun' : t === 'light' ? 'Kun' : 'Kitob'}
              </button>
            ))}
          </div>
        </header>

        <div className="max-w-5xl mx-auto p-5 md:p-10">{children}</div>
      </main>

      {/* Mobil "Yana" menyusi */}
      {moreOpen && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-black/40"
          onClick={() => setMoreOpen(false)}
        >
          <div
            className="absolute bottom-16 inset-x-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3 shadow-xl grid grid-cols-2 gap-2"
            onClick={(e) => e.stopPropagation()}
          >
            {items.slice(4).map((item) => {
              const active = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMoreOpen(false)}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-medium ${
                    active
                      ? 'bg-cyan-600/15 text-cyan-400'
                      : 'bg-[var(--bg-elevated)] text-[var(--text-main)]'
                  }`}
                >
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* Mobil pastki navigatsiya */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[var(--bg-card)]/95 backdrop-blur border-t border-[var(--border-subtle)] flex justify-around py-2 px-1">
        {items.slice(0, 4).map((item) => {
          const active =
            item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMoreOpen(false)}
              className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-[10px] font-medium ${
                active ? 'text-cyan-400' : 'text-[var(--text-muted)]'
              }`}
            >
              <span className="text-base">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          );
        })}
        {items.length > 4 && (
          <button
            type="button"
            onClick={() => setMoreOpen((v) => !v)}
            className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-[10px] font-medium cursor-pointer ${
              moreOpen ? 'text-cyan-400' : 'text-[var(--text-muted)]'
            }`}
          >
            <span className="text-base">☰</span>
            <span>Yana</span>
          </button>
        )}
      </nav>
      <FloatingChat />
    </div>
  );
}
