-- v0.38.2 (sugestão do Leste): tokens andam livres pelo mapa (não só de casa em casa) e giram 360°.
-- x/y passam a aceitar frações de casa; o mestre pode ligar “Encaixar na grade” por cena.
alter table public.prg_tokens
  alter column x type double precision using x::double precision,
  alter column y type double precision using y::double precision;
alter table public.prg_tokens add column if not exists rotacao smallint not null default 0;
do $$ begin
  alter table public.prg_tokens add constraint prg_tokens_rotacao_ck check (rotacao between 0 and 359);
exception when duplicate_object then null; end $$;
alter table public.prg_cenas add column if not exists encaixar boolean not null default false;

-- A casa livre de um token novo continua sendo uma casa inteira (agora comparando pela casa arredondada).
create or replace function public.prg_token_casa_livre(p_token uuid)
returns table(x int, y int)
language plpgsql security definer set search_path = public as $$
declare c_id uuid; cols int; rows_ int; cx int; cy int; r int; dx int; dy int; nx int; ny int;
begin
  select t.cena_id into c_id from prg_tokens t where t.id = p_token;
  if c_id is null then return; end if;
  perform pg_advisory_xact_lock(hashtext('prg_cena:' || c_id::text));
  select c.grid_cols, c.grid_rows into cols, rows_ from prg_cenas c where c.id = c_id;
  cx := cols / 2; cy := rows_ / 2;
  for r in 0 .. greatest(cols, rows_) loop
    for dy in -r .. r loop
      for dx in -r .. r loop
        continue when greatest(abs(dx), abs(dy)) <> r;
        nx := cx + dx; ny := cy + dy;
        continue when nx < 0 or ny < 0 or nx >= cols or ny >= rows_;
        if not exists (select 1 from prg_tokens o where o.cena_id = c_id and o.id <> p_token and round(o.x) = nx and round(o.y) = ny) then
          update prg_tokens set x = nx, y = ny where id = p_token;
          return query select nx, ny; return;
        end if;
      end loop;
    end loop;
  end loop;
  return query select round(t.x)::int, round(t.y)::int from prg_tokens t where t.id = p_token;
end $$;
revoke all on function public.prg_token_casa_livre(uuid) from public, anon, authenticated;
