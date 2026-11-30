/**
 * Permissões da mesa (v0.38.2): desenhar no mapa e colocar áreas de efeito precisam da liberação do mestre.
 * O mestre (e o co-mestre) sempre pode. Libera para todos os jogadores ou só para alguns. Fica nas regras de combate
 * da campanha (coluna `combate`), sem migração. Funções puras (permissoesMesa.test.ts).
 */
import { isUuid } from '../nuvem/validacao'

export type PermissaoMesa = { todos?: boolean; jogadores?: string[] }
export type PermissoesMesa = { desenhar: PermissaoMesa; areas: PermissaoMesa }
export const PERMISSOES: { id: keyof PermissoesMesa; nome: string; icone: string; dica: string }[] = [
  { id: 'desenhar', nome: 'Desenhar no mapa', icone: '✏️', dica: 'Traços que todos veem (o mestre apaga quando quiser).' },
  { id: 'areas', nome: 'Áreas de efeito', icone: '🔥', dica: 'Cones, círculos e linhas que marcam quem foi atingido.' },
]

function lerUma(v: unknown): PermissaoMesa {
  const o = v && typeof v === 'object' && !Array.isArray(v) ? v as Record<string, unknown> : {}
  const jogadores = Array.isArray(o.jogadores) ? [...new Set(o.jogadores.filter((x): x is string => isUuid(x)))].slice(0, 60) : []
  return { ...(o.todos === true ? { todos: true } : {}), ...(jogadores.length ? { jogadores } : {}) }
}
/** Sem nada guardado: só o mestre. */
export function lerPermissoesMesa(v: unknown): PermissoesMesa {
  const o = v && typeof v === 'object' && !Array.isArray(v) ? v as Record<string, unknown> : {}
  return { desenhar: lerUma(o.desenhar), areas: lerUma(o.areas) }
}
export const pode = (p: PermissaoMesa | undefined, eu: string, admin: boolean) => admin || !!p?.todos || !!p?.jogadores?.includes(eu)
