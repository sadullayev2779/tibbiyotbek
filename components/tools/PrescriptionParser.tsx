'use client';

import { useMemo, useState } from 'react';

const DICT: [RegExp, string, string][] = [
  [/\bRp\.?:?/gi, 'Rp. (Recipe)', 'Ol (retsept boshi)'],
  [/\bD\.?\s*t\.?\s*d\.?/gi, 'D.t.d. (Da tales doses)', 'Shunday dozalardan ber'],
  [/\bD\.?\s*S\.?/gi, 'D.S. (Da. Signa)', 'Ber va belgilab qo‘y (qo‘llash tartibi)'],
  [/\bM\.?\s*f\.?/gi, 'M.f. (Misce, fiat)', 'Aralashtirib hosil qil'],
  [/\bN\.?\s*(\d+)/gi, 'N. (Numero)', 'Soni (dona)'],
  [/\bTab\.?/gi, 'Tabuletta', 'Tabletka'],
  [/\bCaps\.?/gi, 'Capsula', 'Kapsula'],
  [/\bSol\.?/gi, 'Solutio', 'Eritma'],
  [/\bAmp\.?/gi, 'Ampulla', 'Ampula'],
  [/\bUng\.?/gi, 'Unguentum', 'Surtma (maz)'],
  [/\bSupp\.?/gi, 'Suppositorium', 'Shamcha'],
  [/\ba\.c\.?/gi, 'ante cibum', 'Ovqatdan oldin'],
  [/\bp\.c\.?/gi, 'post cibum', 'Ovqatdan keyin'],
  [/\bb\.i\.d\.?/gi, 'bis in die', 'Kuniga 2 mahal'],
  [/\bt\.i\.d\.?/gi, 'ter in die', 'Kuniga 3 mahal'],
  [/\bq\.i\.d\.?/gi, 'quater in die', 'Kuniga 4 mahal'],
  [/\bp\.r\.n\.?/gi, 'pro re nata', 'Zarurat tug‘ilganda'],
  [/\bi\.m\.?/gi, 'intramuscularis', 'Mushak orasiga'],
  [/\bi\.v\.?/gi, 'intravenosus', 'Vena ichiga'],
  [/\bs\.c\.?/gi, 'subcutaneus', 'Teri ostiga'],
  [/\bp\.o\.?/gi, 'per os', 'Og‘iz orqali'],
  [/\bgtt\.?/gi, 'guttae', 'Tomchi'],
];

export default function PrescriptionParser() {
  const [text, setText] = useState(
    'Rp.: Tab. Paracetamoli 0,5\nD.t.d. N. 20\nD.S. 1 tabletkadan t.i.d. p.c. (harorat ko‘tarilganda p.r.n.)'
  );

  const parsed = useMemo(() => {
    const found: { term: string; meaning: string }[] = [];
    for (const [re, term, meaning] of DICT) {
      if (re.test(text)) found.push({ term, meaning });
    }
    const hasRp = /\bRp\.?/i.test(text);
    const hasDS = /\bD\.?\s*S\.?/i.test(text);
    return { found, hasRp, hasDS };
  }, [text]);

  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 md:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-bold text-base text-cyan-400">📜 Lotincha Retsept Analizatori</h3>
        <div className="flex gap-2 text-xs">
          <span className={`px-2.5 py-0.5 rounded-full ${parsed.hasRp ? 'bg-emerald-500/15 text-emerald-400' : 'bg-red-500/15 text-red-400'}`}>
            {parsed.hasRp ? '✅ Rp. mavjud' : '❌ Rp. yo‘q'}
          </span>
          <span className={`px-2.5 py-0.5 rounded-full ${parsed.hasDS ? 'bg-emerald-500/15 text-emerald-400' : 'bg-red-500/15 text-red-400'}`}>
            {parsed.hasDS ? '✅ D.S. mavjud' : '❌ D.S. yo‘q'}
          </span>
        </div>
      </div>

      <textarea
        rows={3}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Lotincha retseptni kiriting..."
        className="w-full p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] font-mono text-xs outline-none focus:border-cyan-500"
      />

      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {parsed.found.map((item, i) => (
          <div
            key={i}
            className="px-3 py-2 rounded-xl bg-[var(--bg-elevated)]/50 border border-[var(--border-subtle)] text-xs"
          >
            <span className="font-bold text-cyan-400">{item.term}:</span>{' '}
            <span className="text-[var(--text-muted)]">{item.meaning}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
