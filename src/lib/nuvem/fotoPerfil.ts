// Somente servidor. Fotos de perfil no Storage (v0.37.9).
// Antes a foto ficava dentro da linha do perfil (texto base64 de até ~50 KB): toda lista de perfis e toda atualização
// da mesa levavam todas as fotos juntas. Agora a foto vai para o bucket público prg-mesa (perfis/<id>/…jpg) e o perfil
// guarda só o endereço. O navegador continua mandando a foto recortada do mesmo jeito (data URL JPEG).
import { imagemDaPlataforma } from '../imagens'

export const FOTO_DATA_URL = /^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/
const base = () => process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
const chave = () => process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY

/** Endereço de uma foto que já está no Storage e é DESTE perfil (o editar perfil manda a foto atual de volta). */
export const fotoDoPerfil = (v: unknown, id: string): v is string => imagemDaPlataforma(v) && v.includes(`/prg-mesa/perfis/${id}/`)
/** O que o perfil pode receber: foto nova recortada (data URL JPEG, até ~120 KB), a própria foto atual ou nada. */
export const fotoAceita = (v: unknown, id?: string) => v === null || (typeof v === 'string' && v.length <= 120_000 && (FOTO_DATA_URL.test(v) || (!!id && fotoDoPerfil(v, id))))

/** Sobe a foto (data URL) para o Storage e devolve o endereço público. Sem Storage configurado, devolve null. */
export async function guardarFoto(id: string, dataUrl: string): Promise<string | null> {
  const b = base(), k = chave()
  if (!b || !k || !FOTO_DATA_URL.test(dataUrl)) return null
  const bytes = Buffer.from(dataUrl.slice(dataUrl.indexOf(',') + 1), 'base64')
  if (!bytes.length || bytes.length > 100_000) return null
  const caminho = `perfis/${id}/${crypto.randomUUID()}.jpg`
  try {
    const r = await fetch(`${b}/storage/v1/object/prg-mesa/${caminho}`, {
      method: 'POST', body: bytes, headers: { Authorization: 'Bearer ' + k, apikey: k, 'Content-Type': 'image/jpeg', 'x-upsert': 'false', 'Cache-Control': 'max-age=31536000' },
      signal: AbortSignal.timeout(8000),
    })
    return r.ok ? `${b}/storage/v1/object/public/prg-mesa/${caminho}` : null
  } catch { return null }
}

/** Apaga do Storage uma foto antiga deste perfil (ao trocar ou tirar a foto). Silencioso se falhar. */
export async function apagarFoto(id: string, url: unknown) {
  const b = base(), k = chave()
  if (!b || !k || !fotoDoPerfil(url, id)) return
  const caminho = url.slice(url.indexOf('/prg-mesa/') + '/prg-mesa/'.length)
  await fetch(`${b}/storage/v1/object/prg-mesa`, { method: 'DELETE', headers: { Authorization: 'Bearer ' + k, apikey: k, 'Content-Type': 'application/json' }, body: JSON.stringify({ prefixes: [caminho] }), signal: AbortSignal.timeout(8000) }).catch(() => {})
}

/**
 * Passa para o Storage as fotos antigas (data URL) que aparecerem numa lista de perfis. Só grava se a linha ainda tiver
 * a foto antiga (duas listas ao mesmo tempo não brigam); se outra chegou antes, apaga a cópia que sobrou.
 * Devolve id → endereço novo das que mudaram.
 */
export async function migrarFotosAntigas(perfis: { id: string; avatar?: string | null }[], limite = 25): Promise<Record<string, string>> {
  const b = base(), k = chave(), out: Record<string, string> = {}
  if (!b || !k) return out
  const antigas = perfis.filter(p => typeof p.avatar === 'string' && FOTO_DATA_URL.test(p.avatar)).slice(0, limite)
  await Promise.all(antigas.map(async p => {
    const nova = await guardarFoto(p.id, p.avatar!)
    if (!nova) return
    const r = await fetch(`${b}/rest/v1/prg_public_adventurers?id=eq.${encodeURIComponent(p.id)}&avatar=like.data*`, {
      method: 'PATCH', headers: { apikey: k, Authorization: 'Bearer ' + k, 'Content-Type': 'application/json', Prefer: 'return=representation' },
      body: JSON.stringify({ avatar: nova }), cache: 'no-store',
    }).catch(() => null)
    const linhas = r?.ok ? await r.json().catch(() => []) as unknown[] : []
    if (linhas.length) out[p.id] = nova
    else await apagarFoto(p.id, nova)
  }))
  return out
}
