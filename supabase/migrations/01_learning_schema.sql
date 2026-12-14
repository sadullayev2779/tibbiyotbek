-- 1. Mavjud drugs jadvalini kengaytirish
alter table public.drugs
  add column if not exists trade_names_uz text[] not null default '{}',
  add column if not exists forms_uz text[] not null default '{}',
  add column if not exists pregnancy_cat text,
  add column if not exists red_flags jsonb not null default '[]'::jsonb,
  add column if not exists updated_at timestamptz not null default now();

-- 2. Semestrlar
create table if not exists public.semesters (
  id uuid primary key default gen_random_uuid(),
  semester_no smallint not null unique check (semester_no between 1 and 12),
  title text not null,
  description text not null default '',
  institution_id uuid,
  created_at timestamptz not null default now()
);

-- 3. Mavzular
create table if not exists public.topics (
  id uuid primary key default gen_random_uuid(),
  semester_id uuid not null references public.semesters(id) on delete cascade,
  order_index integer not null default 1,
  title text not null,
  slug text not null unique,
  description text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_topics_semester_order
  on public.topics (semester_id, order_index);

-- 4. Nazariy qo'llanmalar
create table if not exists public.guides (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null unique references public.topics(id) on delete cascade,
  content_md text not null default '',
  comparison_json jsonb not null default '[]'::jsonb,
  red_flags_json jsonb not null default '[]'::jsonb,
  audio_url text,
  model_3d_url text,
  pubchem_cid integer,
  updated_at timestamptz not null default now()
);

-- 5. Qo'llanma videolari
create table if not exists public.guide_videos (
  id uuid primary key default gen_random_uuid(),
  guide_id uuid not null references public.guides(id) on delete cascade,
  video_code text not null unique,
  youtube_url text not null,
  title text not null,
  duration_sec integer not null default 0,
  order_index integer not null default 1,
  created_at timestamptz not null default now()
);

create index if not exists idx_guide_videos_guide_order
  on public.guide_videos (guide_id, order_index);

-- 6. Yopiq PDF kitoblar katalogi
create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  author text not null default '',
  storage_path text not null,
  total_pages integer,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 7. Talaba xatcho'plari
create table if not exists public.book_bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete cascade,
  page_no integer not null check (page_no >= 1),
  note text not null default '',
  created_at timestamptz not null default now(),
  unique (user_id, book_id, page_no)
);

-- 8. RLS Siyosatlari
alter table public.semesters enable row level security;
alter table public.topics enable row level security;
alter table public.guides enable row level security;
alter table public.guide_videos enable row level security;
alter table public.books enable row level security;
alter table public.book_bookmarks enable row level security;

create policy "semesters_select_all" on public.semesters for select using (true);
create policy "semesters_write_staff" on public.semesters for all
  using (public.current_user_role() in ('admin', 'teacher'))
  with check (public.current_user_role() in ('admin', 'teacher'));

create policy "topics_select_all" on public.topics for select using (true);
create policy "topics_write_staff" on public.topics for all
  using (public.current_user_role() in ('admin', 'teacher'))
  with check (public.current_user_role() in ('admin', 'teacher'));

create policy "guides_select_all" on public.guides for select using (true);
create policy "guides_write_staff" on public.guides for all
  using (public.current_user_role() in ('admin', 'teacher'))
  with check (public.current_user_role() in ('admin', 'teacher'));

create policy "guide_videos_select_all" on public.guide_videos for select using (true);
create policy "guide_videos_write_staff" on public.guide_videos for all
  using (public.current_user_role() in ('admin', 'teacher'))
  with check (public.current_user_role() in ('admin', 'teacher'));

create policy "books_select_active_or_staff" on public.books for select
  using (is_active = true or public.current_user_role() in ('admin', 'teacher'));
create policy "books_write_staff" on public.books for all
  using (public.current_user_role() in ('admin', 'teacher'))
  with check (public.current_user_role() in ('admin', 'teacher'));

create policy "bookmarks_own_all" on public.book_bookmarks for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 9. Boshlang'ich Seed ma'lumotlar (idempotent)
insert into public.semesters (semester_no, title, description)
values
  (1, 'Umumiy farmakologiya va avtonom nerv tizimi', 'Farmakokinetika, farmakodinamika, xolinergik va adrenergik vositalar.'),
  (2, 'Klinik farmakologiya va tizimli terapiya', 'Yurak-qon tomir, yallig‘lanishga qarshi va antibakterial dori vositalari.')
on conflict (semester_no) do nothing;

insert into public.topics (semester_id, order_index, title, slug, description)
select s.id, v.order_index, v.title, v.slug, v.description
from public.semesters s
join (
  values
    (1, 1, 'Farmakokinetika va farmakodinamika asoslari', 'farmakokinetika-asoslari', 'ADME jarayonlari, yarim yemirilish davri va retseptor mexanizmlari.'),
    (1, 2, 'Xolinergik va antixolinergik vositalar', 'xolinergik-vositalar', 'M- va N-xolinoretseptorlarga ta’sir qiluvchi dorilar va antidotlar.'),
    (2, 1, 'NSAID va narkotik bo‘lmagan analgetiklar', 'nsaid-analgetiklar', 'SOG-1/SOG-2 ingibitorlari, paratsetamol va me’da-ichak himoyasi.'),
    (2, 2, 'Antigipertenziv dori vositalari', 'antigipertenziv-vositalar', 'APF ingibitorlari, beta-blokatorlar va kalsiy kanali blokatorlari.')
) as v(sem_no, order_index, title, slug, description)
  on s.semester_no = v.sem_no
on conflict (slug) do nothing;

insert into public.guides (topic_id, content_md, comparison_json, red_flags_json, pubchem_cid)
select
  t.id,
  E'## Ta’sir mexanizmi\nParatsetamol markaziy nerv tizimida prostaglandinlar sintezini (asosan SOG-3 / peroksidaza markazi orqali) susaytirib, og‘riq qoldiruvchi va isitma tushiruvchi ta’sir ko‘rsatadi. Periferik yallig‘lanishga qarshi ta’siri juda kuchsiz.\n\n## Farmakokinetika\n- **Biologik o‘zlashtirilish:** ~85–90%\n- **Yarim yemirilish davri (T1/2):** 1.5–2.5 soat\n- **Metabolizm:** Jigarda glyukuronidlanish, sulfatlanish va ~5–10% CYP2E1 orqali toksik **NAPQI** hosil bo‘lishi.',
  '[{"dori":"Paratsetamol","mexanizm":"Markaziy SOG ingibitsiyasi","oshqozon_xavfi":"Minimal","antidot":"N-atsetilsistein"},{"dori":"Ibuprofen","mexanizm":"Noselektiv SOG-1/2 ingibitsiyasi","oshqozon_xavfi":"O‘rtacha/Yuqori","antidot":"Simptomatik"}]'::jsonb,
  '["Sutkalik doza kattalarda 4 g dan oshsa, og‘ir gepatotoksiklik (NAPQI) rivojlanadi.","Alkogol bilan birga qabul qilish jigar zararlanishi xavfini keskin oshiradi."]'::jsonb,
  1983
from public.topics t
where t.slug = 'nsaid-analgetiklar'
on conflict (topic_id) do nothing;
