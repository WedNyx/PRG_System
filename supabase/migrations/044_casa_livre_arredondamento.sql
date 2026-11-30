-- v0.38.2 (achado do Codex): prg_token_casa_livre() comparava com round(), que no Postgres arredonda .5 para o
-- par mais próximo (2.5 → 2), diferente do Math.round() do cliente (2.5 → 3). Um token numa posição exatamente
-- em .5 podia ser contado na casa errada, deixando um token novo cair em cima dele. floor(x + 0.5) usa a mesma
-- regra do cliente (x/y nunca são negativos, sempre entre 0 e o tamanho da cena).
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
        if not exists (select 1 from prg_tokens o where o.cena_id = c_id and o.id <> p_token and floor(o.x + 0.5) = nx and floor(o.y + 0.5) = ny) then
          update prg_tokens set x = nx, y = ny where id = p_token;
          return query select nx, ny; return;
        end if;
      end loop;
    end loop;
  end loop;
  return query select floor(t.x + 0.5)::int, floor(t.y + 0.5)::int from prg_tokens t where t.id = p_token;
end $$;
revoke all on function public.prg_token_casa_livre(uuid) from public, anon, authenticated;
