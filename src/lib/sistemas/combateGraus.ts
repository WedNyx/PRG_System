/**
 * Ataques da mesa para sistemas com graus de dado (v0.38.0, pedido do GodGamer para o Projeto N.O.V.A).
 * O autor define os tipos de ataque (ex.: curta e longa distância): qual atributo e vivência o atacante rola,
 * e como o alvo pode se defender (aguentar, desviar ou lutar de volta). Na mesa, o ataque já sai rolado
 * e o alvo escolhe a defesa (se houver mais de uma). Funções puras, testadas em combateGraus.test.ts.
 */
import { dadoDoGrau, expressaoGraus, grauValido } from './graus'
import type { DadosFicha, Sistema } from './tipos'

export type ParteTesteGraus = { atributo: string; pericia?: string }
export type DefesaGraus = ParteTesteGraus & { id: string; nome: string; icone?: string; /** Lutar de volta: quem tirar mais causa o dano. */ revidar?: boolean }
export type AtaqueGraus = ParteTesteGraus & { id: string; nome: string; icone?: string; /** Ataque à distância (o padrão para armas de alcance maior que 1,5 m). */ distancia?: boolean; defesas: DefesaGraus[] }
export type CombateGraus = { ataques: AtaqueGraus[] }

const LIM = { ataques: 4, defesas: 4 }
const txt = (v: unknown, max: number) => typeof v === 'string' ? v.trim().slice(0, max) : ''
const obj = (v: unknown) => (v && typeof v === 'object' && !Array.isArray(v) ? v as Record<string, unknown> : {})
const idDe = (v: unknown, i: number, prefixo: string, usados: Set<string>) => {
  let id = typeof v === 'string' && /^[a-z0-9_]{1,20}$/.test(v) ? v : prefixo + (i + 1)
  while (usados.has(id)) id += '_'
  usados.add(id); return id
}

/** Limpa o que veio do construtor: só atributos que existem; vivência é um nome (casa com as do sistema ou as do jogador). */
export function lerCombateGraus(v: unknown, atributos: Set<string>): CombateGraus | undefined {
  const usados = new Set<string>()
  const parte = (o: Record<string, unknown>) => {
    const atributo = typeof o.atributo === 'string' && atributos.has(o.atributo) ? o.atributo : ''
    const pericia = txt(o.pericia, 60)
    return atributo ? { atributo, ...(pericia ? { pericia } : {}) } : null
  }
  const ataques = (Array.isArray(obj(v).ataques) ? obj(v).ataques as unknown[] : []).slice(0, LIM.ataques).flatMap((x, i) => {
    const o = obj(x), nome = txt(o.nome, 40), p = parte(o); if (!nome || !p) return []
    const defesas = (Array.isArray(o.defesas) ? o.defesas : []).slice(0, LIM.defesas).flatMap((y, j) => {
      const od = obj(y), nd = txt(od.nome, 40), pd = parte(od); if (!nd || !pd) return []
      return [{ id: idDe(od.id, j, 'def', usados), nome: nd, ...pd, ...(txt(od.icone, 4) ? { icone: txt(od.icone, 4) } : {}), ...(od.revidar === true ? { revidar: true } : {}) }]
    })
    return [{ id: idDe(o.id, i, 'atq', usados), nome, ...p, ...(txt(o.icone, 4) ? { icone: txt(o.icone, 4) } : {}), ...(o.distancia === true ? { distancia: true } : {}), defesas }]
  })
  return ataques.length ? { ataques } : undefined
}

/** Modelo pronto (o do N.O.V.A): curta distância com Físico + luta corporal; longa com Físico + pontaria. */
export function modeloCombateGraus(s: Pick<Sistema, 'atributos'>): CombateGraus {
  const fis = (s.atributos.find(a => /^(FIS|FOR|COR)/i.test(a.id) || /f[ií]sico|for[cç]a|corpo/i.test(a.nome)) ?? s.atributos[0])?.id ?? 'FIS'
  return { ataques: [
    { id: 'curta', nome: 'Curta distância', icone: '⚔️', atributo: fis, pericia: 'luta corporal', defesas: [
      { id: 'aguentar', nome: 'Aguentar', icone: '🛡️', atributo: fis, pericia: 'fortitude' },
      { id: 'desviar', nome: 'Desviar', icone: '💨', atributo: fis, pericia: 'reflexos' },
      { id: 'revidar', nome: 'Lutar de volta', icone: '⚔️', atributo: fis, pericia: 'luta corporal', revidar: true }] },
    { id: 'distancia', nome: 'Longa distância', icone: '🏹', atributo: fis, pericia: 'pontaria', distancia: true, defesas: [
      { id: 'desviar_d', nome: 'Desviar', icone: '💨', atributo: fis, pericia: 'reflexos' }] },
  ] }
}

const normal = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase()
/** Expressão dos dados de uma parte do teste nesta ficha (ex.: Físico d8 + luta corporal d6 → 1d8+1d6). Vivência que a pessoa não tem não entra. */
export function dadosDaParte(s: Sistema, d: Pick<DadosFicha, 'atributos' | 'pericias' | 'periciasExtras'>, p: ParteTesteGraus): { expressao: string; rotulo: string } | null {
  if (!s.graus) return null
  const a = s.atributos.find(x => x.id === p.atributo); if (!a) return null
  const va = grauValido(d.atributos?.[a.id] ?? a.padrao, s.graus)
  const alvo = p.pericia ? normal(p.pericia) : ''
  const per = alvo ? [...(s.pericias?.lista ?? []), ...(d.periciasExtras ?? [])].find(x => normal(x.nome) === alvo || normal(x.id) === alvo.replace(/\s+/g, '_')) : undefined
  const vp = per ? Number(d.pericias?.[per.id]) || 0 : 0
  const expressao = expressaoGraus(va, vp > 0 ? vp : null, 0, s.graus); if (!expressao) return null
  return { expressao, rotulo: `${a.nome} (d${dadoDoGrau(va, s.graus)})` + (per && vp > 0 ? ` + ${per.nome} (d${vp})` : '') }
}

/** Qual ataque vale para uma arma: o escolhido; senão, à distância para alcance maior que 1,5 m. */
export function ataquePara(cg: CombateGraus | undefined, escolhido: unknown, alcance: number): AtaqueGraus | null {
  if (!cg?.ataques.length) return null
  return cg.ataques.find(a => a.id === escolhido) ?? cg.ataques.find(a => !!a.distancia === alcance > 1.5) ?? cg.ataques[0]
}

/**
 * Resultado do confronto: ataque maior acerta (dano cheio); empate acerta com metade do dano;
 * defesa maior evita o golpe, e se a defesa era “lutar de volta”, quem defendeu causa o dano.
 */
export type Desfecho = 'acerta' | 'empate' | 'defende' | 'revida'
export function desfecho(ataque: number, defesa: number, revidar = false): Desfecho {
  if (ataque > defesa) return 'acerta'
  if (ataque === defesa) return 'empate'
  return revidar ? 'revida' : 'defende'
}
export const danoDoDesfecho = (x: Desfecho, total: number) => x === 'empate' ? Math.floor(total / 2) : x === 'defende' ? 0 : total
