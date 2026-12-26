'use client';

import { useState } from 'react';

const TIPS = [
  'Yangi dori guruhini o‘rganganda avval ta’sir mexanizmini, keyin klinik qo‘llanilishi va nojo‘ya ta’sirlarini zanjir qilib eslab qoling.',
  'Har 25 daqiqa o‘qishdan keyin 5 daqiqa tanaffus qiling — xotirada mustahkamlash samaradorligi sezilarli oshadi.',
  'Qiyin terminlarni o‘qish paytida AI panelining "Sodda (ELI5)" yoki "Mnemonika" rejimida bir marta sinab ko‘ring.',
  'Retsept yozishda doza, dori shakli va qabul qilish chastotasini har doim alohida tekshirib chiqing.',
  'Muhim sahifalarni "Takrorlash" belgisi bilan belgilang — imtihon oldidan barchasini bitta ro‘yxatda topasiz.',
  'O‘qigan mavzungiz bo‘yicha darhol "5 ta test" rejimida o‘zingizni sinang — faol eslash eng kuchli usul.',
  'Nojo‘ya ta’sirlarni tizimlar bo‘yicha (MNS, yurak-qon tomir, oshqozon-ichak) guruhlab yodlang.',
];

function initialTipIndex(): number {
  const day = Math.floor(Date.now() / 86400000);
  return day % TIPS.length;
}

export default function PharmaTipBanner() {
  const [idx, setIdx] = useState<number>(() => initialTipIndex());
  const [hidden, setHidden] = useState(false);

  if (hidden) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-500/25 bg-sky-500/10 px-3.5 py-2.5 text-xs text-sky-100">
      <div className="flex items-start gap-2 min-w-0 flex-1">
        <span className="text-base leading-none">💡</span>
        <p className="leading-relaxed">
          <span className="font-semibold text-sky-300">Kunlik maslahat:</span> {TIPS[idx]}
        </p>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => setIdx((i) => (i + 1) % TIPS.length)}
          className="rounded-lg border border-sky-500/30 bg-sky-500/15 px-2 py-1 text-[11px] font-medium text-sky-200 hover:bg-sky-500/25 transition"
        >
          Keyingi →
        </button>
        <button
          type="button"
          onClick={() => setHidden(true)}
          className="rounded-lg px-1.5 py-1 text-[11px] text-sky-300/80 hover:text-white transition"
          aria-label="Yopish"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
