-- ============================================================
-- JDC — Anexo na resposta do tira-dúvida: FOTO + ZIP/RAR
-- Rode no SQL Editor do Supabase
-- ============================================================

alter table public.tira_duvida add column if not exists arquivo_resposta_url text;
alter table public.tira_duvida add column if not exists arquivo_resposta_nome text;
alter table public.tira_duvida add column if not exists foto_resposta_url text;

-- Bucket público para fotos e arquivos de correção
insert into storage.buckets (id, name, public)
values ('duvidas', 'duvidas', true)
on conflict (id) do update set public = true;

drop policy if exists "duvidas_public_read" on storage.objects;
create policy "duvidas_public_read"
  on storage.objects for select
  using (bucket_id = 'duvidas');

drop policy if exists "duvidas_anon_upload" on storage.objects;
create policy "duvidas_anon_upload"
  on storage.objects for insert
  with check (bucket_id = 'duvidas');

drop policy if exists "duvidas_anon_update" on storage.objects;
create policy "duvidas_anon_update"
  on storage.objects for update
  using (bucket_id = 'duvidas');
