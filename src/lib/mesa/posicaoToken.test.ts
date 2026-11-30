import { describe, expect, it } from 'vitest'
import { anguloDaAlca, casaDoToken, normalizarRotacao, normalizarTamanho, pontosDoToken, posicaoNoEixo } from './posicaoToken'

describe('posição livre do token (v0.38.2)', () => {
  it('aceita frações de casa, dentro do mapa, com 2 casas decimais', () => {
    expect(posicaoNoEixo(3.456, 9)).toBe(3.46)
    expect(posicaoNoEixo(-2, 9)).toBe(0)
    expect(posicaoNoEixo(12.5, 9)).toBe(9)
    expect(posicaoNoEixo('4.25', 9)).toBe(4.25)
    expect(posicaoNoEixo('x', 9)).toBeNull()
    expect(posicaoNoEixo(undefined, 9)).toBeNull()
  })
  it('encaixando na grade, vai para a casa mais perto', () => {
    expect(posicaoNoEixo(3.6, 9, true)).toBe(4)
    expect(posicaoNoEixo(3.4, 9, true)).toBe(3)
  })
  it('casa do token arredonda', () => { expect(casaDoToken(2.49)).toBe(2); expect(casaDoToken(2.5)).toBe(3) })
})

describe('giro do token', () => {
  it('normaliza o ângulo de 0 a 359', () => {
    expect(normalizarRotacao(-90)).toBe(270)
    expect(normalizarRotacao(360)).toBe(0)
    expect(normalizarRotacao(725)).toBe(5)
    expect(normalizarRotacao(44.6)).toBe(45)
    expect(normalizarRotacao(null)).toBeNull()
  })
  it('alça: 0° para cima, sentido do relógio; Shift arredonda de 15 em 15', () => {
    expect(anguloDaAlca(0, 0, 0, -10)).toBe(0)
    expect(anguloDaAlca(0, 0, 10, 0)).toBe(90)
    expect(anguloDaAlca(0, 0, 0, 10)).toBe(180)
    expect(anguloDaAlca(0, 0, -10, 0)).toBe(270)
    expect(anguloDaAlca(0, 0, 10, -9)).toBe(48)
    expect(anguloDaAlca(0, 0, 10, -9, 15)).toBe(45)
  })
})

describe('tamanho livre (v0.38.3)', () => {
  it('fica entre 0,5 e 6 casas, com 2 casas decimais', () => {
    expect(normalizarTamanho(1.537)).toBe(1.54)
    expect(normalizarTamanho(0.1)).toBe(0.5)
    expect(normalizarTamanho(9)).toBe(6)
    expect(normalizarTamanho('2.5')).toBe(2.5)
    expect(normalizarTamanho('abc')).toBeNull()
  })
  it('encaixando, casa inteira (ou meia casa)', () => {
    expect(normalizarTamanho(1.6, true)).toBe(2)
    expect(normalizarTamanho(0.6, true)).toBe(0.5)
    expect(normalizarTamanho(0.8, true)).toBe(1)
  })
  it('pontos de dentro do token servem para tamanho quebrado', () => {
    expect(pontosDoToken(0, 0, 1)).toEqual([[0.5, 0.5]])
    expect(pontosDoToken(0, 0, 0.5)).toEqual([[0.25, 0.25]])
    expect(pontosDoToken(2, 0, 1.5)).toEqual([[2.375, 0.375], [2.375, 1.125], [3.125, 0.375], [3.125, 1.125]])
  })
})
