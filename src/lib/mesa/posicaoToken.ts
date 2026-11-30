/**
 * Tokens livres e girando (v0.38.2, sugestão do Leste). O token pode parar em qualquer ponto do mapa
 * (frações de casa) e girar 360°; com “Encaixar na grade” ligado na cena, volta a andar de casa em casa.
 * Funções puras, usadas pelo servidor e pela mesa (testadas em posicaoToken.test.ts).
 */

/** Posição de um token num eixo: dentro do mapa, com 2 casas decimais; encaixando, a casa mais perto. */
export function posicaoNoEixo(v: unknown, max: number, encaixar = false): number | null {
  const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() ? Number(v) : NaN
  if (!Number.isFinite(n)) return null
  const c = Math.max(0, Math.min(Math.max(0, max), n))
  return encaixar ? Math.round(c) : Math.round(c * 100) / 100
}

/** Ângulo do token em graus inteiros, de 0 a 359 (−90 vira 270; 360 vira 0). */
export function normalizarRotacao(v: unknown): number | null {
  const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() ? Number(v) : NaN
  if (!Number.isFinite(n)) return null
  return ((Math.round(n) % 360) + 360) % 360
}

/** Ângulo do ponto (px, py) visto do centro (cx, cy), com 0° para cima e girando no sentido do relógio. Com passo, arredonda (Shift = 15°). */
export function anguloDaAlca(cx: number, cy: number, px: number, py: number, passo = 0): number {
  const g = Math.atan2(px - cx, -(py - cy)) * 180 / Math.PI
  const a = passo > 0 ? Math.round(g / passo) * passo : g
  return normalizarRotacao(a) ?? 0
}

/** Casa (inteira) em que um token livre está, para névoa e para não empilhar tokens novos. */
export const casaDoToken = (v: number) => Math.round(v)
