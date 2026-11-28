-- PRG System v0.37.4 — tentativas erradas da senha de administrador guardadas no banco.
-- Antes ficavam na memória de cada servidor da Vercel (cada um contava sozinho). Agora o limite vale para todos:
-- 8 erros por aparelho/rede (IP, guardado só como hash) e 30 erros no total, em 15 minutos.
-- Idempotente. Acesso só pela API do servidor.

create table if not exists public.prg_admin_tentativas (
  chave text primary key check (char_length(chave) between 1 and 80),
  falhas int not null default 0 check (falhas >= 0),
  janela_ate timestamptz not null default now()
);
alter table public.prg_admin_tentativas enable row level security;
revoke all on public.prg_admin_tentativas from anon, authenticated;
grant select, insert, update, delete on public.prg_admin_tentativas to service_role;

-- Está bloqueado? (esta rede passou de 8 erros ou o site todo passou de 30, dentro da janela)
create or replace function public.prg_admin_bloqueado(p_chave text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.prg_admin_tentativas
                  where janela_ate > now()
                    and ((chave = p_chave and falhas >= 8) or (chave = '*todos*' and falhas >= 30)));
$$;

-- Conta um erro (na rede e no total), abrindo uma janela nova de 15 minutos quando a anterior acabou.
create or replace function public.prg_admin_errou(p_chave text) returns void
language plpgsql security definer set search_path = public as $$
declare k text;
begin
  foreach k in array array[p_chave, '*todos*'] loop
    insert into public.prg_admin_tentativas as t (chave, falhas, janela_ate) values (k, 1, now() + interval '15 minutes')
    on conflict (chave) do update set
      falhas = case when t.janela_ate > now() then t.falhas + 1 else 1 end,
      janela_ate = case when t.janela_ate > now() then t.janela_ate else now() + interval '15 minutes' end;
  end loop;
  delete from public.prg_admin_tentativas where janela_ate < now() - interval '1 day';
end $$;

revoke all on function public.prg_admin_bloqueado(text), public.prg_admin_errou(text) from public, anon, authenticated;
grant execute on function public.prg_admin_bloqueado(text), public.prg_admin_errou(text) to service_role;

-- Aviso do Supabase (v0.37.0): função do @ com search_path fixo.
alter function public.prg_base_usuario(text) set search_path = public;

-- Índices que faltavam no Cinema Secreto (chaves estrangeiras).
create index if not exists prg_cinema_mensagens_autor_idx on public.prg_cinema_mensagens (autor_id);
create index if not exists prg_cinema_presenca_aventureiro_idx on public.prg_cinema_presenca (aventureiro_id);
create index if not exists prg_cinema_salas_anfitriao_idx on public.prg_cinema_salas (anfitriao_id);
