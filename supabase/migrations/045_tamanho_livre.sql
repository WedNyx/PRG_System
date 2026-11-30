-- v0.38.3 (sugestão do Leste): o tamanho do token muda livre pela alça (ex.: 1,5 casa), de 0,5 até 6 casas.
-- O dono do token e o mestre mudam. Tamanhos antigos (1 a 4) continuam iguais.
alter table public.prg_tokens drop constraint if exists prg_tokens_tamanho_check;
alter table public.prg_tokens alter column tamanho type double precision using tamanho::double precision;
alter table public.prg_tokens add constraint prg_tokens_tamanho_check check (tamanho between 0.5 and 6);
