import { NextRequest, NextResponse } from 'next/server'
import { validarApelidoAventureiro } from '@/lib/auth/aventureiro'
import { ehGrupo, GRUPO_PADRAO } from '@/lib/grupos'
import { fotoAceita, guardarFoto, migrarFotosAntigas } from '@/lib/nuvem/fotoPerfil'

export const dynamic = 'force-dynamic'
const enabled = () => process.env.PRG_SHARED_PROFILES === 'true'
const url = () => process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
// Compatibilidade com a variável secreta já usada no projeto.
// Nunca disponibilizar esta chave em variáveis NEXT_PUBLIC_ ou no cliente.
const key = () => process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY
const headers = () => ({ apikey: key()!, Authorization: 'Bearer ' + key()!, 'Content-Type': 'application/json' })
const unavailable = () => NextResponse.json({ erro: 'Catálogo compartilhado ainda não configurado.' }, { status: 503 })

export async function GET() {
  if (!enabled() || !url() || !key()) return unavailable()
  try {
    const buscar = (sel: string) => fetch(url() + '/rest/v1/prg_public_adventurers?select=' + sel + '&order=created_at.asc&limit=300', { headers: headers(), cache: 'no-store' })
    let response = await buscar('id,apelido,avatar,grupo,senha_hash,visual,usuario')
    // Colunas novas podem não existir antes das migrações 040 (@usuario), 025 (visual), 023 (senha) e 017 (grupo).
    if (response.status === 400) response = await buscar('id,apelido,avatar,grupo,senha_hash,visual')
    if (response.status === 400) response = await buscar('id,apelido,avatar,grupo,senha_hash')
    if (response.status === 400) response = await buscar('id,apelido,avatar,grupo')
    if (response.status === 400) response = await buscar('id,apelido,avatar')
    if (!response.ok) throw new Error('Falha no catálogo')
    // O hash nunca sai do servidor: só “tem senha ou não”.
    const linhas = await response.json() as { id: string; avatar?: string | null; grupo?: string; senha_hash?: string | null }[]
    // v0.37.9: fotos antigas (base64 dentro do perfil) vão para o Storage na primeira vez que a lista abre.
    const novas = await migrarFotosAntigas(linhas).catch(() => ({} as Record<string, string>))
    const perfis = linhas.map(({ senha_hash, ...p }) => ({ ...p, ...(novas[p.id] ? { avatar: novas[p.id] } : {}), grupo: ehGrupo(p.grupo) ? p.grupo : GRUPO_PADRAO, protegido: !!senha_hash }))
    return NextResponse.json({ perfis }, { headers: { 'Cache-Control': 'no-store' } })
  } catch { return NextResponse.json({ erro: 'Não foi possível carregar os aventureiros.' }, { status: 502 }) }
}

export async function POST(request: NextRequest) {
  if (!enabled() || !url() || !key()) return unavailable()
  // Controle de origem reduz envios acidentais entre sites; não substitui antiabuso.
  const origin = request.headers.get('origin')
  if (!origin || origin !== request.nextUrl.origin) return NextResponse.json({ erro: 'Origem não permitida.' }, { status: 403 })
  if (Number(request.headers.get('content-length') || 0) > 160_000) return NextResponse.json({ erro: 'Foto muito grande.' }, { status: 413 })
  let payload: unknown
  try {
    const raw = await request.text()
    if (raw.length > 160_000) return NextResponse.json({ erro: 'Foto muito grande.' }, { status: 413 })
    payload = JSON.parse(raw)
  } catch { return NextResponse.json({ erro: 'Dados inválidos.' }, { status: 400 }) }
  if (!payload || typeof payload !== 'object') return NextResponse.json({ erro: 'Dados inválidos.' }, { status: 400 })
  const body = payload as Record<string, unknown>
  const valid = validarApelidoAventureiro(body.apelido)
  if (!valid.ok) return NextResponse.json({ erro: valid.erro }, { status: 400 })
  if (body.grupo !== undefined && !ehGrupo(body.grupo)) return NextResponse.json({ erro: 'Escolha um grupo: Lunethernnyis ou De Fora.' }, { status: 400 })
  const grupo = ehGrupo(body.grupo) ? body.grupo : GRUPO_PADRAO
  const avatar = body.avatar === undefined || body.avatar === null ? null : body.avatar
  if (!fotoAceita(avatar)) return NextResponse.json({ erro: 'Foto inválida ou muito grande.' }, { status: 400 })
  try {
    const response = await fetch(url() + '/rest/v1/prg_public_adventurers?select=*', {
      method: 'POST', headers: { ...headers(), Prefer: 'return=representation' },
      body: JSON.stringify({ apelido: valid.apelido, avatar, grupo }),
      cache: 'no-store',
    })
    if (response.status === 409) return NextResponse.json({ erro: 'Esse apelido já está em uso.' }, { status: 409 })
    if (!response.ok) throw new Error('Falha ao cadastrar')
    const [p] = await response.json() as Record<string, unknown>[]
    // v0.37.9: a foto vai para o Storage (o perfil já existe e tem id). Se o Storage falhar, fica como antes e migra depois.
    if (typeof avatar === 'string') {
      const nova = await guardarFoto(String(p.id), avatar)
      if (nova) {
        const r = await fetch(url() + `/rest/v1/prg_public_adventurers?id=eq.${encodeURIComponent(String(p.id))}`, { method: 'PATCH', headers: headers(), body: JSON.stringify({ avatar: nova }), cache: 'no-store' }).catch(() => null)
        if (r?.ok) p.avatar = nova
      }
    }
    return NextResponse.json({ perfil: { id: p.id, apelido: p.apelido, avatar: p.avatar, grupo: p.grupo, usuario: p.usuario } }, { status: 201 })
  } catch { return NextResponse.json({ erro: 'Não foi possível cadastrar o aventureiro.' }, { status: 502 }) }
}
