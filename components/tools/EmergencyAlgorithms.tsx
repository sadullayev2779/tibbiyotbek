'use client';

import { useEffect, useState } from 'react';

const ALGORITHMS = [
  {
    id: 'anaphylaxis',
    title: '🚨 Anafilaktik shok (Birinchi 5 daqiqa)',
    steps: [
      '1. Allergen yuborishni darhol to‘xtatish va yordam chaqirish.',
      '2. Epinefrin (Adrenalin) 0.3–0.5 mg (0.01 mg/kg bolalarda) — sonning o‘rta-tashqi yuzasiga MUSHAK ORASIGA (i.m.).',
      '3. Bemor oyoqlarini ko‘tarib yotqizish, yuqori oqimli kislorod (O2) berish.',
      '4. Vena ichiga 0.9% NaCl (10–20 mL/kg tez infuziya). 5–15 daqiqada yaxshilanmasa Adrenalinni takrorlash.',
      '5. Ikkilamchi: Antigistamin (H1) va GKS (Prednizolon/Deksametazon).',
    ],
  },
  {
    id: 'opioid',
    title: '🚨 Opioid doza oshishi (Nafas to‘xtashi)',
    steps: [
      '1. Nafas yo‘llarini ochish va sun’iy nafas (Ambu qopchasi) bilan ventilyatsiya.',
      '2. Spetsifik antidot: Nalokson 0.4–2 mg i.v. / i.m. yoki intranazal 4 mg.',
      '3. 2–3 daqiqada javob bo‘lmasa qayta yuborish (yarim yemirilish davri qisqa, qayta kuzatish shart).',
    ],
  },
  {
    id: 'paracetamol',
    title: '🚨 Paratsetamol bilan o‘tkir zaharlanish',
    steps: [
      '1. Qabul qilingan vaqtdan < 1–4 soat bo‘lsa — faollashtirilgan ko‘mir (1 g/kg).',
      '2. 4 soatdan so‘ng qonda paratsetamol darajasi (Rumack-Matthew nomogrammasi).',
      '3. Spetsifik antidot: N-atsetilsistein (NAC) yuklama doza 150 mg/kg i.v. (8 soat ichida eng samarali).',
    ],
  },
];

export default function EmergencyAlgorithms() {
  const [selected, setSelected] = useState(ALGORITHMS[0].id);
  const [seconds, setSeconds] = useState(300);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setSeconds((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [running]);

  const algo = ALGORITHMS.find((a) => a.id === selected) ?? ALGORITHMS[0];
  const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secs = String(seconds % 60).padStart(2, '0');

  return (
    <div className="rounded-2xl border border-red-500/30 bg-red-500/5 p-5 md:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-bold text-base text-red-400">⏱️ 5 Daqiqalik Shoshilinch Yordam Algoritmi</h3>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-lg bg-[var(--bg-card)] font-mono text-sm font-bold text-red-400">
            {mins}:{secs}
          </span>
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="px-3 py-1 rounded-lg bg-red-600 text-white text-xs font-semibold cursor-pointer"
          >
            {running ? 'To‘xtatish' : 'Taymer'}
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setSeconds(300);
            }}
            className="px-2.5 py-1 rounded-lg bg-[var(--bg-card)] text-xs cursor-pointer"
          >
            05:00
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {ALGORITHMS.map((a) => (
          <button
            key={a.id}
            type="button"
            onClick={() => setSelected(a.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer ${
              selected === a.id
                ? 'bg-red-600 text-white'
                : 'bg-[var(--bg-card)] text-[var(--text-muted)] border border-[var(--border-subtle)]'
            }`}
          >
            {a.title}
          </button>
        ))}
      </div>

      <ul className="space-y-2 text-xs md:text-sm">
        {algo.steps.map((st, i) => (
          <li key={i} className="p-2.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)]">
            {st}
          </li>
        ))}
      </ul>
    </div>
  );
}
