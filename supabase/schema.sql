-- ============================================================
-- PDV MULTI-LOJA · SCHEMA SUPABASE (Postgres)
-- Rode este arquivo no SQL Editor do seu projeto Supabase
-- ============================================================

-- Extensão para UUID
create extension if not exists "pgcrypto";

-- ---------- EMPRESAS ----------
create table empresas (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  cnpj text,
  criada_em timestamptz not null default now()
);

-- ---------- LOJAS ----------
create table lojas (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references empresas(id) on delete cascade,
  nome text not null,
  endereco text,
  cor_marca text not null default '#4F46E5',   -- accent color customizável
  logo_url text,
  criada_em timestamptz not null default now()
);

-- ---------- PERFIS (extende auth.users do Supabase) ----------
create type perfil_funcao as enum ('admin_geral', 'admin_empresa', 'gerente', 'caixa');

create table perfis (
  id uuid primary key references auth.users(id) on delete cascade,
  nome text not null,
  funcao perfil_funcao not null,
  empresa_id uuid references empresas(id) on delete cascade,
  loja_id uuid references lojas(id) on delete cascade,
  ativo boolean not null default true,
  criado_em timestamptz not null default now()
);

-- ---------- PRODUTOS (por empresa, estoque por loja) ----------
create table produtos (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references empresas(id) on delete cascade,
  nome text not null,
  sku text,
  preco numeric(10,2) not null default 0,
  categoria text,
  ativo boolean not null default true,
  criado_em timestamptz not null default now()
);

create table estoque_loja (
  id uuid primary key default gen_random_uuid(),
  loja_id uuid not null references lojas(id) on delete cascade,
  produto_id uuid not null references produtos(id) on delete cascade,
  quantidade integer not null default 0,
  estoque_minimo integer not null default 0,
  unique (loja_id, produto_id)
);

-- ---------- VENDAS ----------
create type forma_pagamento as enum ('dinheiro','debito','credito','pix','parcelado');
create type status_venda as enum ('concluida','cancelada');

create table vendas (
  id uuid primary key default gen_random_uuid(),
  loja_id uuid not null references lojas(id) on delete cascade,
  operador_id uuid not null references perfis(id),
  numero_cupom bigint generated always as identity,
  total numeric(10,2) not null default 0,
  forma_pagamento forma_pagamento not null,
  parcelas integer default 1,
  status status_venda not null default 'concluida',
  criada_em timestamptz not null default now()
);

create table itens_venda (
  id uuid primary key default gen_random_uuid(),
  venda_id uuid not null references vendas(id) on delete cascade,
  produto_id uuid not null references produtos(id),
  nome_produto text not null,   -- snapshot do nome no momento da venda
  quantidade integer not null,
  preco_unitario numeric(10,2) not null,
  subtotal numeric(10,2) not null
);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
alter table empresas enable row level security;
alter table lojas enable row level security;
alter table perfis enable row level security;
alter table produtos enable row level security;
alter table estoque_loja enable row level security;
alter table vendas enable row level security;
alter table itens_venda enable row level security;

-- Função auxiliar: pega o perfil do usuário logado
create or replace function meu_perfil()
returns perfis as $$
  select * from perfis where id = auth.uid();
$$ language sql security definer stable;

-- EMPRESAS: admin_geral vê tudo; demais só a própria empresa
create policy "empresas_select" on empresas for select
  using (
    (select funcao from meu_perfil()) = 'admin_geral'
    or id = (select empresa_id from meu_perfil())
  );
create policy "empresas_admin_geral_all" on empresas for all
  using ((select funcao from meu_perfil()) = 'admin_geral');

-- LOJAS: visível para quem é da empresa; admin_geral vê tudo
create policy "lojas_select" on lojas for select
  using (
    (select funcao from meu_perfil()) = 'admin_geral'
    or empresa_id = (select empresa_id from meu_perfil())
  );
create policy "lojas_gestao" on lojas for all
  using (
    (select funcao from meu_perfil()) = 'admin_geral'
    or (
      (select funcao from meu_perfil()) = 'admin_empresa'
      and empresa_id = (select empresa_id from meu_perfil())
    )
  );

-- PERFIS: cada um vê perfis da própria empresa
create policy "perfis_select" on perfis for select
  using (
    (select funcao from meu_perfil()) = 'admin_geral'
    or empresa_id = (select empresa_id from meu_perfil())
  );
create policy "perfis_gestao" on perfis for all
  using (
    (select funcao from meu_perfil()) = 'admin_geral'
    or (
      (select funcao from meu_perfil()) in ('admin_empresa','gerente')
      and empresa_id = (select empresa_id from meu_perfil())
    )
  );

-- PRODUTOS: por empresa
create policy "produtos_select" on produtos for select
  using (empresa_id = (select empresa_id from meu_perfil()) or (select funcao from meu_perfil()) = 'admin_geral');
create policy "produtos_gestao" on produtos for all
  using (
    (select funcao from meu_perfil()) in ('admin_geral','admin_empresa','gerente')
    and (empresa_id = (select empresa_id from meu_perfil()) or (select funcao from meu_perfil()) = 'admin_geral')
  );

-- ESTOQUE: por loja da mesma empresa
create policy "estoque_select" on estoque_loja for select
  using (loja_id in (select id from lojas where empresa_id = (select empresa_id from meu_perfil())) or (select funcao from meu_perfil()) = 'admin_geral');
create policy "estoque_gestao" on estoque_loja for all
  using (
    (select funcao from meu_perfil()) in ('admin_geral','admin_empresa','gerente')
    and (loja_id in (select id from lojas where empresa_id = (select empresa_id from meu_perfil())) or (select funcao from meu_perfil()) = 'admin_geral')
  );

-- VENDAS: qualquer perfil da loja pode ver/criar vendas da própria loja
create policy "vendas_select" on vendas for select
  using (loja_id in (select id from lojas where empresa_id = (select empresa_id from meu_perfil())) or (select funcao from meu_perfil()) = 'admin_geral');
create policy "vendas_insert" on vendas for insert
  with check (loja_id = (select loja_id from meu_perfil()));

-- ITENS_VENDA: segue a venda
create policy "itens_venda_select" on itens_venda for select
  using (venda_id in (select id from vendas));
create policy "itens_venda_insert" on itens_venda for insert
  with check (venda_id in (select id from vendas where loja_id = (select loja_id from meu_perfil())));

-- ============================================================
-- FUNÇÃO: baixa de estoque após cada venda
-- ============================================================
create or replace function baixar_estoque(p_loja_id uuid, p_produto_id uuid, p_quantidade integer)
returns void as $$
  update estoque_loja
  set quantidade = greatest(quantidade - p_quantidade, 0)
  where loja_id = p_loja_id and produto_id = p_produto_id;
$$ language sql security definer;

-- ============================================================
-- SEED opcional: cria seu primeiro admin_geral
-- 1. Crie o usuário em Authentication > Users no painel Supabase
-- 2. Rode abaixo trocando o UUID pelo id desse usuário
-- ============================================================
-- insert into perfis (id, nome, funcao) values ('COLE-O-UUID-AQUI', 'Seu Nome', 'admin_geral');
