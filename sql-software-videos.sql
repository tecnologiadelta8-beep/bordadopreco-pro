-- ============================================================
-- JDC — Vídeos tutoriais por software (até 5 partes)
-- Rode no SQL Editor do Supabase
-- ============================================================

create table if not exists software_videos (
  id uuid primary key default gen_random_uuid(),
  software_id uuid not null references softwares(id) on delete cascade,
  titulo text not null default 'Tutorial',
  url_video text not null,
  capa_url text,
  url_youtube text,
  ordem int not null default 1,
  criado_em timestamptz default now()
);

create index if not exists idx_software_videos_software
  on software_videos(software_id);

create index if not exists idx_software_videos_ordem
  on software_videos(software_id, ordem);

alter table software_videos enable row level security;

drop policy if exists "software_videos_all" on software_videos;
create policy "software_videos_all" on software_videos
  for all using (true) with check (true);

-- Observação:
-- - url_video: MP4/WebM no Cloudflare R2 (player no site)
-- - url_youtube: opcional, só para divulgação
-- - Limite de partes: tratado no painel (máx. 5)
-- - Tamanho sugerido por vídeo: até 20 MB (máx. técnico no painel: 40 MB)
