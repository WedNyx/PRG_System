import { describe, expect, it } from 'vitest'
import { lerPermissoesMesa, pode } from './permissoesMesa'
import { corCursorValida, corPadraoCursor, criarLojaCursores, CORES_CURSOR, SUMIR_MS } from './cursores'

const J = '22222222-2222-4222-8222-222222222222', K = '33333333-3333-4333-8333-333333333333'

describe('permissões da mesa (v0.38.1)', () => {
  it('sem nada guardado, só o mestre desenha e põe áreas', () => {
    const p = lerPermissoesMesa(undefined)
    expect(pode(p.desenhar, J, false)).toBe(false)
    expect(pode(p.areas, J, true)).toBe(true)
  })
  it('liberar para todos ou só para alguns jogadores', () => {
    const p = lerPermissoesMesa({ desenhar: { todos: true }, areas: { jogadores: [J, 'lixo', J] } })
    expect(pode(p.desenhar, K, false)).toBe(true)
    expect(p.areas.jogadores).toEqual([J])
    expect(pode(p.areas, J, false)).toBe(true)
    expect(pode(p.areas, K, false)).toBe(false)
  })
})

describe('mouses ao vivo (v0.38.1)', () => {
  it('cor padrão fixa por pessoa e só cores da lista são aceitas', () => {
    expect(corPadraoCursor(J)).toBe(corPadraoCursor(J))
    expect(CORES_CURSOR).toContain(corPadraoCursor(K))
    expect(corCursorValida('#38bdf8')).toBe(true)
    expect(corCursorValida('#123456')).toBe(false)
  })
  it('a loja só avisa quando entra ou sai gente (mexer não redesenha) e tira quem parou', () => {
    const l = criarLojaCursores(); let avisos = 0
    l.assinar(() => avisos++)
    l.atualizar({ id: 'a', nome: 'A', x: 1, y: 1 }, 1000)
    l.atualizar({ id: 'a', nome: 'A', x: 50, y: 9 }, 1050)
    expect(avisos).toBe(1)
    expect(l.pegar('a')).toMatchObject({ x: 50, y: 9 })
    l.limpar(1050 + SUMIR_MS - 1); expect(l.ids()).toEqual(['a'])
    l.limpar(1050 + SUMIR_MS + 1); expect(l.ids()).toEqual([]); expect(avisos).toBe(2)
  })
})
