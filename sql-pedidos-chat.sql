-- ============================================================
-- JDC Bordados — Tabelas de Pedido + Chat (rode no SQL Editor)
-- ============================================================

-- 1. PEDIDOS DE COMPRA
create table if not exists pedidos_compra (
  id uuid primary key default gen_random_uuid(),
  codigo text,
  cliente_id uuid references clientes(id) on delete set null,
  software_id uuid references softwares(id) on delete set null,
  software_nome text,
  nome text,
  telefone text,
  email text,
  hwid text,
  valor numeric(10,2),
  forma_pagamento text,
  comprovante_url text,
  status text default 'pendente',
  criado_em timestamptz default now(),
  atualizado_em timestamptz default now()
);

-- Garante colunas caso a tabela já exista com estrutura antiga
alter table pedidos_compra add column if not exists codigo text;
alter table pedidos_compra add column if not exists cliente_id uuid;
alter table pedidos_compra add column if not exists software_id uuid;
alter table pedidos_compra add column if not exists software_nome text;
alter table pedidos_compra add column if not exists nome text;
alter table pedidos_compra add column if not exists telefone text;
alter table pedidos_compra add column if not exists email text;
alter table pedidos_compra add column if not exists hwid text;
alter table pedidos_compra add column if not exists valor numeric(10,2);
alter table pedidos_compra add column if not exists forma_pagamento text;
alter table pedidos_compra add column if not exists comprovante_url text;
alter table pedidos_compra add column if not exists status text default 'pendente';
alter table pedidos_compra add column if not exists criado_em timestamptz default now();
alter table pedidos_compra add column if not exists atualizado_em timestamptz default now();

create index if not exists idx_pedidos_codigo on pedidos_compra(codigo);
create index if not exists idx_pedidos_status on pedidos_compra(status);
create index if not exists idx_pedidos_telefone on pedidos_compra(telefone);

-- 2. MENSAGENS DO PEDIDO (chat cliente ↔ suporte)
create table if not exists pedido_mensagens (
  id uuid primary key default gen_random_uuid(),
  pedido_id uuid references pedidos_compra(id) on delete cascade,
  codigo text,
  de text not null,
  texto text not null,
  lida boolean default false,
  criado_em timestamptz default now()
);

alter table pedido_mensagens add column if not exists pedido_id uuid;
alter table pedido_mensagens add column if not exists codigo text;
alter table pedido_mensagens add column if not exists de text;
alter table pedido_mensagens add column if not exists texto text;
alter table pedido_mensagens add column if not exists lida boolean default false;
alter table pedido_mensagens add column if not exists criado_em timestamptz default now();

create index if not exists idx_pm_pedido on pedido_mensagens(pedido_id);
create index if not exists idx_pm_codigo on pedido_mensagens(codigo);

-- 3. RLS (mesmo padrão do restante do projeto)
alter table pedidos_compra enable row level security;
alter table pedido_mensagens enable row level security;

drop policy if exists "pedidos_all" on pedidos_compra;
create policy "pedidos_all" on pedidos_compra for all using (true) with check (true);

drop policy if exists "pm_all" on pedido_mensagens;
create policy "pm_all" on pedido_mensagens for all using (true) with check (true);

-- 4. Conferência (opcional)
-- select column_name, data_type from information_schema.columns
-- where table_name in ('pedidos_compra','pedido_mensagens')
-- order by table_name, ordinal_position;
