-- v0.38.4: mesa mais leve para o banco. Cada campanha ganha um “número da revisão” que sobe sozinho quando algo da mesa
-- muda (tokens, cenas, desenhos, chat/rolagens, fichas da campanha, membros, música, combate, sessão).
-- A mesa pergunta só esse número; se não mudou, não baixa tudo de novo. Acesso só pelo servidor (RLS sem políticas).
create sequence if not exists public.prg_mesa_rev_seq;
create table if not exists public.prg_mesa_rev (
  campanha_id uuid primary key,
  rev bigint not null
);
alter table public.prg_mesa_rev enable row level security;

create or replace function public.prg_mesa_tocar() returns trigger
language plpgsql security definer set search_path = public as $$
declare c_novo uuid; c_velho uuid;
begin
  if tg_table_name = 'prg_campanhas' then
    c_novo := new.id;
  else
    if tg_op <> 'DELETE' then c_novo := new.campanha_id; end if;
    if tg_op <> 'INSERT' then c_velho := old.campanha_id; end if;
  end if;
  if c_novo is not null then
    insert into prg_mesa_rev (campanha_id, rev) values (c_novo, nextval('prg_mesa_rev_seq'))
    on conflict (campanha_id) do update set rev = excluded.rev;
  end if;
  if c_velho is not null and c_velho is distinct from c_novo then
    insert into prg_mesa_rev (campanha_id, rev) values (c_velho, nextval('prg_mesa_rev_seq'))
    on conflict (campanha_id) do update set rev = excluded.rev;
  end if;
  return null;
end $$;
revoke all on function public.prg_mesa_tocar() from public, anon, authenticated;

do $$ declare t text; begin
  foreach t in array array['prg_tokens', 'prg_cenas', 'prg_desenhos', 'prg_mesa_eventos', 'prg_campanha_membros', 'prg_fichas'] loop
    execute format('drop trigger if exists prg_mesa_tocar on public.%I', t);
    execute format('create trigger prg_mesa_tocar after insert or update or delete on public.%I for each row execute function public.prg_mesa_tocar()', t);
  end loop;
end $$;
drop trigger if exists prg_mesa_tocar on public.prg_campanhas;
create trigger prg_mesa_tocar after update of nome, mesa, musica, combate, sessao_aberta, sessao_aberta_em on public.prg_campanhas
  for each row execute function public.prg_mesa_tocar();
