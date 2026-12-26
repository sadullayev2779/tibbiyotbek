import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'GEMINI_API_KEY sozlanmagan' }, { status: 500 });
    }

    const { text, lang = 'uz', mode = 'translate' } = (await req.json()) as {
      text?: string;
      lang?: 'uz' | 'ru';
      mode?: 'translate' | 'explain';
    };

    const clean = (text || '').trim().slice(0, 12000);
    if (!clean) {
      return NextResponse.json(
        { error: 'Bu sahifadan matn topilmadi (rasmli yoki bo‘sh sahifa bo‘lishi mumkin).' },
        { status: 400 }
      );
    }

    const langName = lang === 'ru' ? 'rus' : 'o‘zbek (lotin yozuvi)';
    const instruction =
      mode === 'explain'
        ? `Siz farmakologiya professorisiz. Quyidagi darslik sahifasi matnini ${langName} tilida talabaga sodda, tushunarli, punktma-punkt qilib tushuntirib bering. Asosiy dori nomlari va ta’sir mexanizmlarini ajratib ko‘rsating.`
        : `Quyidagi tibbiy/farmakologik darslik matnini ${langName} tiliga aniq, ilmiy va ravon tarjima qiling. Dori nomlarini xalqaro (INN) ko‘rinishida saqlang, ma’noni qisqartirmang.`;

    const model = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: `${instruction}\n\n---\n${clean}` }] }],
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      return NextResponse.json(
        { error: data?.error?.message || 'AI javob bermadi' },
        { status: res.status }
      );
    }

    const result =
      data?.candidates?.[0]?.content?.parts?.[0]?.text || 'Tarjima natijasi bo‘sh qaytdi.';
    return NextResponse.json({ result });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Server xatosi';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
