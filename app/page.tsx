import Link from 'next/link';
import AppShell from '@/components/layout/AppShell';

const CARDS = [
  {
    href: '/semestr',
    icon: '📚',
    title: 'Semestrlar va Qo‘llanmalar',
    desc: 'Bosqichma-bosqich mavzular, taqqoslash jadvallari, 3D molekulalar va Red Flags.',
    cta: 'Darslarga o‘tish',
  },
  {
    href: '/farma/dori',
    icon: '💊',
    title: 'Dorilar Bazasi',
    desc: 'Dori vositalarining ta’sir mexanizmi, guruhi va video tushuntirishlari.',
    cta: 'Baza bilan tanishish',
  },
  {
    href: '/farma/ai',
    icon: '✨',
    title: 'AI Farmakolog Yordamchi',
    desc: 'PubMed, openFDA va ChEMBL manbalariga asoslangan ilmiy javoblar.',
    cta: 'Savol berish',
  },
];

export default function HomePage() {
  return (
    <AppShell>
      <div className="py-6 md:py-10">
        <div className="mb-10">
          <span className="inline-block px-3 py-1 rounded-full bg-cyan-500/15 text-cyan-400 text-xs font-semibold mb-3">
            Tibbiyotbek AI Platformasi
          </span>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-3">
            Farmakologiyani tizimli va chuqur o‘rganing
          </h1>
          <p className="text-[var(--text-muted)] text-sm md:text-base max-w-2xl">
            Nazariy qo‘llanmalar, klinik ogohlantirishlar, 3D molekulalar va ilmiy manbalarga asoslangan AI yordamchi — barchasi bitta qulay muhitda.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {CARDS.map((card) => (
            <Link
              key={card.href}
              href={card.href}
              className="group p-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-cyan-500/50 transition flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition">
                  {card.icon}
                </div>
                <h2 className="text-lg font-bold mb-2 group-hover:text-cyan-400 transition">
                  {card.title}
                </h2>
                <p className="text-xs md:text-sm text-[var(--text-muted)] leading-relaxed mb-5">
                  {card.desc}
                </p>
              </div>
              <span className="text-xs font-semibold text-cyan-400">
                {card.cta} &rarr;
              </span>
            </Link>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
