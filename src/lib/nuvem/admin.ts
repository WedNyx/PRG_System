// Somente servidor. Senha de administrador do portal (variável PRG_ADMIN_SENHA na Vercel).
import { createHash, timingSafeEqual } from 'node:crypto'
import type { NextRequest } from 'next/server'
import { ErroApi, rpc } from './servidor'

const tentativas = new Map<string, { n: number; ate: number }>()
const JANELA = 15 * 60_000, MAX_ERROS = 8

const hash = (s: string) => createHash('sha256').update(s, 'utf8').digest()
/** Compara em tempo constante (não vaza o tamanho nem o conteúdo da senha). */
export function senhaConfere(digitada: unknown, correta: string | undefined): boolean {
  if (!correta || typeof digitada !== 'string' || !digitada || digitada.length > 200) return false
  return timingSafeEqual(hash(digitada), hash(correta))
}

/** Rede de quem tenta (só o hash do IP vai para o banco). */
const chaveDe = (req: NextRequest) => 'ip:' + createHash('sha256').update('prg-admin|' + ((req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'local')).digest('hex').slice(0, 40)

/**
 * Exige a senha de administrador e limita tentativas erradas (v0.37.4: contagem no banco, valendo para todos os
 * servidores da Vercel): 8 erros por rede e 30 no total a cada 15 minutos. Sem a migração 042, cai na memória (antigo).
 */
export async function exigirAdmin(req: NextRequest, digitada: unknown) {
  const correta = process.env.PRG_ADMIN_SENHA
  if (!correta) throw new ErroApi(503, 'A senha de administrador ainda não foi configurada na Vercel (PRG_ADMIN_SENHA).')
  const chave = chaveDe(req), agora = Date.now(), t = tentativas.get(chave)
  let noBanco = true
  try { if (await rpc<boolean>('prg_admin_bloqueado', { p_chave: chave })) throw new ErroApi(429, 'Muitas tentativas erradas. Espere 15 minutos.') }
  catch (e) { if (e instanceof ErroApi && e.status === 429) throw e; noBanco = false }
  if (!noBanco && t && t.ate > agora && t.n >= MAX_ERROS) throw new ErroApi(429, 'Muitas tentativas erradas. Espere 15 minutos.')
  if (!senhaConfere(digitada, correta)) {
    if (noBanco) await rpc('prg_admin_errou', { p_chave: chave }).catch(() => { noBanco = false })
    if (!noBanco) tentativas.set(chave, t && t.ate > agora ? { n: t.n + 1, ate: t.ate } : { n: 1, ate: agora + JANELA })
    await new Promise(r => setTimeout(r, 700))
    throw new ErroApi(401, 'Senha incorreta.')
  }
  tentativas.delete(chave)
}
