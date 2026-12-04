-- ============================================================
-- JDC — CORREÇÃO tira_duvida + bucket de fotos
-- Rode no SQL Editor do Supabase (projeto jdc-bordados)
-- ============================================================

-- 1) Alinhar colunas da tabela tira_duvida com o site
alter table public.tira_duvida add column if not exists nome text;
alter table public.tira_duvida add column if not exists telefone text;
alter table public.tira_duvida add column if not exists status text default 'pendente';
alter table public.tira_duvida add column if not exists cliente_id uuid;
alter table public.tira_duvida add column if not exists software_id uuid;
alter table public.tira_duvida add column if not exists foto_url text;
alter table public.tira_duvida add column if not exists respondido_em timestamptz;
alter table public.tira_duvida add column if not exists criado_em timestamptz default now();
alter table public.tira_duvida add column if not exists resposta text;

-- resposta não pode bloquear dúvida pendente
alter table public.tira_duvida alter column resposta drop not null;
alter table public.tira_duvida alter column resposta set default '';

-- status padrão
update public.tira_duvida set status = 'pendente' where status is null;
update public.tira_duvida set resposta = coalesce(resposta, '') where resposta is null;

-- índices úteis
create index if not exists idx_tira_duvida_status on public.tira_duvida (status);
create index if not exists idx_tira_duvida_software on public.tira_duvida (software_id);
create index if not exists idx_tira_duvida_criado on public.tira_duvida (criado_em desc);

-- 2) RLS aberto para anon (mesmo padrão do projeto)
alter table public.tira_duvida enable row level security;
drop policy if exists "tira_duvida_all" on public.tira_duvida;
create policy "tira_duvida_all" on public.tira_duvida for all using (true) with check (true);

-- 3) Tabela leads (se ainda não existir)
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  software_id uuid,
  nome text not null,
  telefone text not null,
  mensagem text,
  origem text default 'fale_conosco',
  status text default 'novo',
  criado_em timestamptz default now()
);
alter table public.leads enable row level security;
drop policy if exists "leads_all" on public.leads;
create policy "leads_all" on public.leads for all using (true) with check (true);

-- ============================================================
-- STORAGE (fotos das dúvidas)
-- No painel Supabase: Storage → New bucket
--   Nome: duvidas
--   Public bucket: SIM
-- Depois rode as policies abaixo:
-- ============================================================

-- Policies do bucket "duvidas" (rode depois de criar o bucket no painel)
-- insert (upload) para anon e authenticated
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

-- opcional: permitir delete pelo painel / service role apenas
-- (anon não precisa apagar)

-- ============================================================
-- Teste rápido (opcional):
-- insert into tira_duvida (nome, telefone, pergunta, status, resposta)
-- values ('Teste', '65999999999', 'Pergunta de teste', 'pendente', '');
-- ============================================================
