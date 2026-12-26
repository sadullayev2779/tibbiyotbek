import { NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase/server';

type AiMode = 'translate' | 'explain' | 'quiz' | 'summary' | 'simple' | 'mnemonic' | 'side_effects' | 'terms' | 'mechanism' | 'case' | 'flashcards' | 'professor' | 'interactions' | 'trilingual' | 'cheatsheet';

export async function POST(req: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'GEMINI_API_KEY sozlanmagan' }, { status: 500 });
    }

    const { text, lang = 'uz', mode = 'translate', bookId, pageNum } = (await req.json()) as {
      bookId?: string | number;
      pageNum?: number;
      text?: string;
      lang?: 'uz' | 'ru' | 'en';
      mode?: AiMode;
    };

    const supabase = await createServerSupabase();
    if (bookId && pageNum) {
      const { data: cached } = await supabase
        .from('book_translations')
        .select('content')
        .eq('book_id', String(bookId))
        .eq('page_number', Number(pageNum))
        .eq('lang', lang)
        .eq('mode', mode)
        .maybeSingle();
      if (cached?.content) {
        return NextResponse.json({ result: cached.content, cached: true });
      }
    }

    const clean = (text || '').trim().slice(0, 12000);
    if (!clean) {
      return NextResponse.json(
        { error: 'Bu sahifadan matn topilmadi (rasmli yoki bo‘sh sahifa bo‘lishi mumkin).' },
        { status: 400 }
      );
    }

    const langName = lang === 'en' ? 'English (clear medical English)' :
      lang === 'ru'
        ? 'русском (только на русском, без вступления на других языках)'
        : 'o‘zbek (faqat lotin yozuvidagi o‘zbek tilida, boshqa tilda kirish so‘zisiz)';

    const prompts: Record<AiMode, string> = {
      translate: `Quyidagi tibbiy/farmakologik darslik matnini ${langName} tiliga aniq, ilmiy va ravon tarjima qiling. Dori nomlarini xalqaro (INN) ko‘rinishida saqlang, ma’noni qisqartirmang.`,
      explain: `Siz farmakologiya professorisiz. Quyidagi darslik sahifasi matnini ${langName} tilida talabaga sodda, tushunarli, punktma-punkt qilib tushuntirib bering. Asosiy dori nomlari va ta’sir mexanizmlarini ajratib ko‘rsating.`,
      quiz: `Siz farmakologiya o‘qituvchisisiz. Quyidagi darslik sahifasi matni asosida ${langName} tilida 5 ta test savoli (A, B, C, D variantlari bilan) tuzing va eng oxirida qisqa javoblar kalitini bering.`,
      summary: `Quyidagi farmakologiya darsligi sahifasidan ${langName} tilida eng muhim 5–7 ta punktli qisqa konspekt (Cheatsheet) tuzing.`,
      simple: `Quyidagi murakkab farmakologik matnni ${langName} tilida 5 yoshli bolaga tushuntirgandek juda sodda, qiziqarli hayotiy o‘xshatishlar bilan tushuntirib bering.`,
      mnemonic: `Quyidagi darslik sahifasidagi dori nomlari, guruhlari yoki mexanizmlarini eslab qolish uchun ${langName} tilida qisqa mnemonika, qofiya va assotsiatsiyalar tuzib bering.`,
      side_effects: `Quyidagi farmakologiya darsligi sahifasidan ${langName} tilida barcha yon ta’sirlar (Side Effects) va qarshi ko‘rsatmalarni (Contraindications) qisqa Markdown jadval shaklida ajratib bering.`,
      terms: `Quyidagi farmakologiya darsligi sahifasida uchragan eng muhim 5–8 ta kalit atamani ${langName} tilida qisqa ta’riflari bilan ro‘yxat qilib bering.`,
      mechanism: `Quyidagi darslik sahifasidagi dori ta’sir mexanizmlarini ${langName} tilida qadam-baqadam (1 → 2 → 3 → Klinik natija) ko‘rinishida sodda sxema qilib yozib bering.`,
      case: `Quyidagi farmakologiya darsligi sahifasi asosida ${langName} tilida 1 ta qisqa klinik holat (Case Study: bemor yoshi, shikoyati, obyektiv ko‘rsatkichlar) tuzing va oxirida to‘g‘ri davo va izohini bering.`,
      flashcards: `Quyidagi darslik sahifasidan ${langName} tilida 5 ta Flashcard (Old tomoni: Savol/Atama — Orqa tomoni: Qisqa aniq javob) ko‘rinishida yozib bering.`,
      professor: `Quyidagi darslik sahifasini ${langName} tilida tibbiyot professori darajasida chuqur molekulyar mexanizmlar, klinik ahamiyat va nozik farqlari bilan tahlil qilib bering.`,
      interactions: `Quyidagi farmakologiya sahifasida tilga olingan dorilar o‘rtasidagi muhim dori-dori ta’sirlashuvlarini (Drug Interactions) ${langName} tilida jadval ko‘rinishida yozib bering.`,
      trilingual: `Quyidagi sahifadagi eng muhim 10 ta tibbiy terminni Markdown jadvalida 3 ta ustunda bering: Inglizcha | O‘zbekcha | Ruscha.`,
      cheatsheet: `Quyidagi sahifadan imtihondan oldin 1 daqiqada ko‘z yugurtirib chiqish uchun ${langName} tilida ixcham Cheatsheet (Dori guruhi, Mexanizm, Qo‘llanilishi, Muhim eslatma) tuzib bering.`,
    };

    const model = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: `${prompts[mode] || prompts.translate}\n\n---\n${clean}` }] }],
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
      data?.candidates?.[0]?.content?.parts?.[0]?.text || 'Natija bo‘sh qaytdi.';
    if (bookId && pageNum && result) {
      await supabase.from('book_translations').upsert(
        {
          book_id: String(bookId),
          page_number: Number(pageNum),
          lang,
          mode,
          content: result,
        },
        { onConflict: 'book_id,page_number,lang,mode' }
      );
    }
    return NextResponse.json({ result, cached: false });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Server xatosi';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
