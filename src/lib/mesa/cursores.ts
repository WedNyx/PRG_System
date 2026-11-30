/**
 * Mouses ao vivo na mesa (v0.38.2): cada um com a sua cor e andando suave.
 * Os pacotes chegam ~20 vezes por segundo; em vez de redesenhar a mesa inteira a cada um, guardamos a posição aqui
 * e só o desenho dos mouses (MouseVivos) se mexe, deslizando até o ponto novo. Quem para de mexer some depois de um tempo.
 */
export const CORES_CURSOR = ['#38bdf8', '#f472b6', '#facc15', '#4ade80', '#fb923c', '#a78bfa', '#f87171', '#2dd4bf', '#e879f9', '#f8fafc'] as const
export const corCursorValida = (v: unknown): v is string => typeof v === 'string' && (CORES_CURSOR as readonly string[]).includes(v)
/** Cor padrão de cada pessoa (sem escolha): sempre a mesma para o mesmo perfil. */
export function corPadraoCursor(id: string) {
  let h = 0
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return CORES_CURSOR[h % (CORES_CURSOR.length - 1)]
}

export type CursorVivo = { id: string; nome: string; x: number; y: number; visto: number }
export const SUMIR_MS = 8000

export function criarLojaCursores() {
  const mapa = new Map<string, CursorVivo>()
  const ouvintes = new Set<() => void>(), movimento = new Set<() => void>()
  let ids: string[] = []
  const avisar = () => { ids = [...mapa.keys()]; ouvintes.forEach(f => f()) }
  return {
    /** Posição nova de alguém (só avisa quando entra gente nova; o movimento não redesenha nada). */
    atualizar(c: Omit<CursorVivo, 'visto'>, agora = Date.now()) {
      const novo = !mapa.has(c.id)
      mapa.set(c.id, { ...c, visto: agora })
      if (novo) avisar()
      movimento.forEach(f => f())
    },
    /** Tira quem não mexe há um tempo. */
    limpar(agora = Date.now()) {
      let mudou = false
      for (const [id, c] of mapa) if (agora - c.visto > SUMIR_MS) { mapa.delete(id); mudou = true }
      if (mudou) avisar()
    },
    pegar: (id: string) => mapa.get(id),
    ids: () => ids,
    assinar(f: () => void) { ouvintes.add(f); return () => { ouvintes.delete(f) } },
    /** Chamado a cada posição nova (para o desenho voltar a animar só quando alguém mexe). */
    aoMover(f: () => void) { movimento.add(f); return () => { movimento.delete(f) } },
  }
}
export type LojaCursores = ReturnType<typeof criarLojaCursores>
