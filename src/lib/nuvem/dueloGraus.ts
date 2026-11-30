// Somente servidor. Confronto de graus de dado na mesa (v0.38.0): ataque já rolado, defesa do alvo (aguentar, desviar
// ou lutar de volta) e o dano conforme o resultado. Usado pela rota da mesa (ações 'ataque' com modo e 'ataque_defesa').
import { rolarExpressao } from '../dice'
import { normalizarFicha } from '../sistemas/calculo'
import { ALCANCE_CORPO, rolarDano } from '../sistemas/combate'
import { danoDoDesfecho, dadosDaParte, desfecho, type AtaqueGraus, type DefesaGraus } from '../sistemas/combateGraus'
import type { DadosFicha } from '../sistemas/tipos'
import { danoComMorte, fichaDeCombate, type TokenCombate } from './combateServidor'

type FichaCombate = NonNullable<Awaited<ReturnType<typeof fichaDeCombate>>>
export type OpcaoDefesa = { id: string; nome: string; icone?: string; revidar?: boolean; expressao: string; rotulo: string }
/** O que fica guardado no evento do ataque enquanto o alvo escolhe a defesa. */
export type Duelo = {
  modo: string; ataque: { expressao: string; rotulo: string; resultados: number[]; total: number }; danoExpr: string
  opcoes?: OpcaoDefesa[]
  defesa?: { id: string; nome: string; icone?: string; revidar?: boolean; expressao: string; rotulo: string; resultados: number[]; total: number }
  desfecho?: ReturnType<typeof desfecho>
}

const dadosDe = (fc: FichaCombate) => normalizarFicha(fc.s, fc.f.dados as Partial<DadosFicha>)
/** Defesas que o alvo pode usar contra este tipo de ataque (com os dados da ficha dele). */
export function opcoesDeDefesa(modo: AtaqueGraus, alvo: FichaCombate): OpcaoDefesa[] {
  return modo.defesas.flatMap((x: DefesaGraus) => {
    const p = dadosDaParte(alvo.s, dadosDe(alvo), x); if (!p) return []
    return [{ id: x.id, nome: x.nome, ...(x.icone ? { icone: x.icone } : {}), ...(x.revidar ? { revidar: true } : {}), ...p }]
  })
}
/** Rola o ataque do tipo escolhido com os dados da ficha de quem ataca. */
export function rolarAtaque(modo: AtaqueGraus, atacante: FichaCombate) {
  const p = dadosDaParte(atacante.s, dadosDe(atacante), modo); if (!p) return null
  const r = rolarExpressao(p.expressao); if (!r) return null
  return { ...p, resultados: r.resultados.slice(0, 20), total: r.total }
}

/**
 * Rola a defesa escolhida e resolve: quem tirar mais vence; empate = metade do dano; ao lutar de volta e vencer,
 * quem defendeu causa o dano (da primeira arma corpo a corpo da ficha dele, ou 1d4 desarmado).
 * Com o “mestre confirma” ligado, o dano fica esperando o mestre (`danoEm` diz quem leva).
 */
export async function resolverDuelo(o: { cid: string; eu: string; automatico: boolean; duelo: Duelo; opcao: OpcaoDefesa; at: TokenCombate; al: TokenCombate; fal: FichaCombate | null }) {
  const rd = rolarExpressao(o.opcao.expressao)!
  const x = desfecho(o.duelo.ataque.total, rd.total, o.opcao.revidar)
  const revida = x === 'revida'
  const danoExpr = revida ? (o.fal?.r.ataques.find(a => a.tipo === 'item' && a.alcance <= ALCANCE_CORPO)?.dano ?? '1d4') : o.duelo.danoExpr
  const rolado = x === 'defende' ? null : rolarDano(danoExpr, o.fal?.s)
  const total = rolado ? danoDoDesfecho(x, rolado.total) : 0
  const quem = revida ? o.at : o.al
  const status: 'errou' | 'pendente' | 'aplicado' = !total ? 'errou' : o.automatico ? 'aplicado' : 'pendente'
  const vida = status === 'aplicado' ? await danoComMorte(o.cid, o.eu, quem, total) : null
  const duelo: Duelo = { ...o.duelo, opcoes: undefined, defesa: { ...o.opcao, resultados: rd.resultados.slice(0, 20), total: rd.total }, desfecho: x }
  return {
    duelo, status, vida, quem,
    acerto: x === 'acerta' || x === 'empate', defesa: rd.total,
    dano: rolado ? { expressao: rolado.expressao, resultados: rolado.resultados.slice(0, 60), total } : null,
    aplicado: status === 'aplicado' ? total : 0,
  }
}

/** Frase do chat para o confronto. */
export function textoDuelo(atNome: string, alNome: string, arma: string, d: Duelo, r?: { status: string; dano: { total: number } | null; quem: { nome: string } }) {
  const inicio = `⚔️ ${atNome} atacou ${alNome} (${d.modo}, ${arma}): ${d.ataque.total}`
  if (!d.defesa || !r) return `${inicio} → esperando a defesa de ${alNome}.`
  const contra = ` contra ${d.defesa.nome} ${d.defesa.total}`
  const pend = r.status === 'pendente' ? ' (aguardando o mestre)' : ''
  switch (d.desfecho) {
    case 'acerta': return `${inicio}${contra} → acertou! ${r.dano?.total ?? 0} de dano${pend}.`
    case 'empate': return `${inicio}${contra} → empate: metade do dano, ${r.dano?.total ?? 0}${pend}.`
    case 'revida': return `${inicio}${contra} → ${alNome} lutou de volta e venceu: ${r.dano?.total ?? 0} de dano em ${atNome}${pend}.`
    default: return `${inicio}${contra} → ${alNome} se defendeu.`
  }
}
