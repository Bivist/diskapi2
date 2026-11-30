-- ============================================================================
-- Ankara Üniversitesi Ziraat Fakültesi Dışkapı Kampüs Haritası
-- Supabase Postgres + Storage + Row Level Security (RLS) Şeması
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. Fotoğraf Metaverisi Tablosu
create table if not exists public.campus_photos (
  id uuid primary key default gen_random_uuid(),
  building_id text not null check (char_length(building_id) between 2 and 80),
  storage_path text not null unique check (storage_path ~ '^[0-9a-f-]{36}\.(webp|jpg|png)$'),
  mime_type text not null check (mime_type in ('image/webp', 'image/jpeg', 'image/png')),
  caption text not null default '' check (char_length(caption) <= 180),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  ip_hash text not null,
  report_count integer not null default 0 check (report_count >= 0),
  last_report_reason text check (last_report_reason is null or char_length(last_report_reason) <= 240),
  created_at timestamptz not null default now()
);

create index if not exists idx_campus_photos_building_approved
  on public.campus_photos (building_id, created_at desc)
  where status = 'approved';

-- 2. Fotoğraf Bildirim Tablosu
create table if not exists public.photo_reports (
  id uuid primary key default gen_random_uuid(),
  photo_id uuid not null references public.campus_photos(id) on delete cascade,
  reason text not null check (char_length(reason) between 5 and 240),
  ip_hash text not null,
  created_at timestamptz not null default now()
);

-- 3. Row Level Security (En Az Yetki İlkesi)
alter table public.campus_photos enable row level security;
alter table public.photo_reports enable row level security;

-- Halka açık yalnızca onaylanmış fotoğrafları okuma yetkisi
drop policy if exists "Public read approved photos" on public.campus_photos;
create policy "Public read approved photos"
  on public.campus_photos
  for select
  to anon, authenticated
  using (status = 'approved');

-- Not: Doğrudan istemciden pending eklemeye izin vermek yerine tüm yüklemeler
-- Turnstile + magic bytes + EXIF temizliği yapan Cloudflare Worker (service_role)
-- üzerinden geçirilir. İstemci yazma/silme/güncelleme yetkileri kapalıdır.

-- 4. Supabase Storage Kovası (Public Read, Çalıştırılabilir Olmayan Görseller)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'campus-photos',
  'campus-photos',
  true,
  5242880,
  array['image/webp', 'image/jpeg', 'image/png']
)
on conflict (id) do nothing;

drop policy if exists "Public read campus photos storage" on storage.objects;
create policy "Public read campus photos storage"
  on storage.objects
  for select
  to public
  using (bucket_id = 'campus-photos');
