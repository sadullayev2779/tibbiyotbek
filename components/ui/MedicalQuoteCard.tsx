'use client';

import { useState } from 'react';

const QUOTES = [
  { text: 'Yaxshi shifokor kasallikni davolaydi, buyuk shifokor esa kasalligi bor bemorni davolaydi.', author: 'William Osler' },
  { text: 'Ilm — qorong‘ulikdagi chiroq, tajriba esa uning yo‘lidir.', author: 'Abu Ali ibn Sino' },
  { text: 'Dori bilan zaharning farqi — faqat dozada.', author: 'Paracelsus' },
  { text: 'Har kuni bir sahifa bo‘lsa ham o‘qing — bir yilda butun bir fan ochiladi.', author: 'Tibbiyotbek' },
  { text: 'Tushunib yodlangan bir jumla, tushunmay o‘qilgan yuz sahifadan ustundir.', author: 'Tibbiyotbek' },
];

export default function MedicalQuoteCard() {
  const [idx] = useState(() => Math.floor(Date.now() / 86400000) % QUOTES.length);
  const q = QUOTES[idx];

  return (
    <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 px-4 py-3 text-xs text-zinc-300">
      <p className="italic leading-relaxed text-zinc-200">“{q.text}”</p>
      <p className="mt-1 text-[11px] font-medium text-emerald-400">— {q.author}</p>
    </div>
  );
}
