import { describe, expect, it } from 'vitest'
import { degrauDoGrau, estiloGrau, GRAUS_PADRAO } from './graus'

describe('cor e símbolo dos dados (v0.37.10)', () => {
  it('cada dado da escada tem cor e símbolo próprios', () => {
    const estilos = GRAUS_PADRAO.lados.map(estiloGrau)
    expect(new Set(estilos.map(e => e.cor)).size).toBe(estilos.length)
    expect(new Set(estilos.map(e => e.marca)).size).toBe(estilos.length)
    expect(new Set(estilos.map(e => e.forma)).size).toBe(estilos.length)
  })
  it('sem grau (ou dado fora da lista) fica cinza, em círculo', () => {
    expect(estiloGrau(null).forma).toBe('circulo')
    expect(estiloGrau(7).forma).toBe('circulo')
  })
  it('degrau: posição na escada (0 = sem grau)', () => {
    expect([0, 4, 6, 8, 10, 12].map(v => degrauDoGrau(v, GRAUS_PADRAO))).toEqual([0, 1, 2, 3, 4, 5])
  })
})
