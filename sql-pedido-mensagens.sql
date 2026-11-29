-- ============================================================
-- JDC — Mensagens privadas do pedido (cliente ↔ gestor)
-- Rode no SQL Editor do Supabase
-- ============================================================

-- 1) HWID opcional no pedido (se ainda estiver NOT NULL)
alter table pedidos_compra alter column hwid drop not null;

-- 2) Tabela de mensagens do pedido
create table if not exists pedido_mensagens (
  id uuid primary key default gen_random_uuid(),
  pedido_id uuid references pedidos_compra(id) on delete cascade,
  codigo text,
  de text not null check (de in ('cliente', 'gestor')),
  texto text not null,
  lida boolean default false,
  criado_em timestamptz default now()
);

create index if not exists idx_pedido_mensagens_pedido on pedido_mensagens(pedido_id);
create index if not exists idx_pedido_mensagens_codigo on pedido_mensagens(codigo);
create index if not exists idx_pedido_mensagens_criado on pedido_mensagens(criado_em desc);

alter table pedido_mensagens enable row level security;
drop policy if exists "pedido_mensagens_all" on pedido_mensagens;
create policy "pedido_mensagens_all" on pedido_mensagens for all using (true) with check (true);
