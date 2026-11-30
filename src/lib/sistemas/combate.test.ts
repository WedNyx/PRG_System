import { describe, expect, it } from 'vitest'
import { acertou, aplicarNaVida, criticoBlades, distancia, gastarCusto, ordenarIniciativa, regraDeAtaque, regraDeIniciativa, resumoCombate } from './combate'
import { sistemaPorId } from './catalogo'
import type { Sistema } from './tipos'

describe('combate na mesa', () => {
  const dnd = sistemaPorId('dnd5e-srd')!
  it('lê vida, defesa, armas, poderes e o teste de ataque de uma ficha D&D', () => {
    const r = resumoCombate(dnd, {
      nome: 'Thorin', atributos: { FOR: 16, DES: 12 }, recursos: { pv: { atual: 9, max: 12 }, },
      itens: [{ id: 'esp', nome: 'Espada', categoria: 'arma', peso: 1, dano: '1d8+3', bonus: [] }, { id: 'arco', nome: 'Arco', categoria: 'arma', peso: 1, dano: '1d6', alcance: 24, bonus: [] }, { id: 'x', nome: 'Corda', categoria: 'equipamento', peso: 1, bonus: [] }],
      poderes: [{ id: 'm', nome: 'Raio', tipo: 'magia', expressao: '2d6', recurso: 'pv_temp', custo: 1, alcance: 18 }],
    })
    expect(r.vida).toMatchObject({ id: 'pv', atual: 9, max: 12 })
    expect(r.defesa?.valor).toBeGreaterThanOrEqual(10)
    expect(r.ataques.map(a => [a.nome, a.alcance])).toEqual([['Espada', 1.5], ['Arco', 24], ['Raio', 18]])
    expect(r.ataques[2]).toMatchObject({ recurso: 'pv_temp', custo: 1 })
    expect(r.testePadrao).toBe('pericia:atletismo')
  })
  it('regra de ataque por sistema', () => {
    expect(regraDeAtaque(dnd, 5)).toEqual({ expressao: '1d20+5', comparar: 'maior_igual' })
    expect(regraDeAtaque(dnd, -1).expressao).toBe('1d20-1')
    expect(regraDeAtaque(sistemaPorId('brp'), 45)).toEqual({ expressao: '1d100', comparar: 'menor_igual' })
    const pool = { ...dnd, rolagem: 'personalizada', regraRolagem: { nome: 'Sucessos', formula: 'VALORd6s5' } } as Sistema
    expect(regraDeAtaque(pool, 4)).toEqual({ expressao: '4d6s5', comparar: 'sucessos' })
  })
  it('acerto', () => {
    expect(acertou({ expressao: '', comparar: 'maior_igual' }, 13, 13, 0)).toBe(true)
    expect(acertou({ expressao: '', comparar: 'maior_igual' }, 12, 13, 0)).toBe(false)
    expect(acertou({ expressao: '', comparar: 'menor_igual' }, 40, 0, 45)).toBe(true)
    expect(acertou({ expressao: '', comparar: 'sucessos' }, 1, 0, 0)).toBe(true)
    expect(acertou({ expressao: '', comparar: 'sucessos' }, 0, 0, 0)).toBe(false)
  })
  it('distância igual à régua', () => {
    expect(distancia({ x: 0, y: 0 }, { x: 1, y: 1 })).toBe(1.5)
    expect(distancia({ x: 0, y: 0 }, { x: 4, y: 2 })).toBe(6)
    expect(distancia({ x: 0, y: 0 }, { x: 1.3, y: 0.4 })).toBe(1.5)
    expect(distancia({ x: 0.2, y: 0 }, { x: 2.9, y: 0 })).toBe(4.5)
  })
  it('vida e custo', () => {
    expect(aplicarNaVida({ recursos: { pv: { atual: 9 } } }, 'pv', 12, 12)).toEqual({ recursos: { pv: { atual: 0 } } })
    expect(aplicarNaVida({ recursos: { pv: { atual: 9 } } }, 'pv', -10, 12)).toEqual({ recursos: { pv: { atual: 12 } } })
    expect(gastarCusto({ recursos: { pm: { atual: 2 } } }, 'pm', 3)).toBeNull()
    expect(gastarCusto({ recursos: { pm: { atual: 5 } } }, 'pm', 3)).toEqual({ recursos: { pm: { atual: 2 } } })
  })
  it('iniciativa: bônus da ficha, regra do sistema e ordem', () => {
    expect(resumoCombate(dnd, { atributos: { DES: 16 } }).iniciativa).toBe(3)
    const ordem = sistemaPorId('ordem-paranormal') ?? sistemaPorId('tormenta20')
    if (ordem) expect(typeof resumoCombate(ordem, {}).iniciativa).toBe('number')
    expect(regraDeIniciativa(dnd, 3)).toBe('1d20+3')
    expect(regraDeIniciativa({ ...dnd, rolagem: 'personalizada', regraRolagem: { nome: 'x', formula: 'VALORd6' } } as Sistema, 2)).toBe('2d6')
    const l = ordenarIniciativa([
      { tokenId: 'a', nome: 'A', valor: 12, bonus: 1, dados: [] }, { tokenId: 'b', nome: 'B', valor: 18, bonus: 0, dados: [] },
      { tokenId: 'c', nome: 'C', valor: 12, bonus: 4, dados: [] }])
    expect(l.map(x => x.tokenId)).toEqual(['b', 'c', 'a'])
  })
})

describe('parada de dados (Ordem Paranormal)', () => {
  it('rola um d20 por ponto do atributo da perícia; 0 = dois, o menor', async () => {
    const { expressaoParada } = await import('./combate')
    expect(expressaoParada(20, 3, 5)).toBe('3d20kh1+5'); expect(expressaoParada(20, 0)).toBe('2d20kl1'); expect(expressaoParada(6, 2, -1)).toBe('2d6kh1-1')
    const s = sistemaPorId('ordem-paranormal')!
    const r = resumoCombate(s, { atributos: { AGI: 3, FOR: 2, INT: 1, PRE: 1, VIG: 1 }, pericias: { luta: 'treinado', iniciativa: 'veterano' } })
    const luta = r.testes.find(t => t.id === 'pericia:luta')!
    expect(luta).toMatchObject({ valor: 5, dados: 2 }); expect(r.iniciativa).toBe(10); expect(r.iniciativaDados).toBe(3)
    expect(regraDeAtaque(s, 5, 2)).toEqual({ expressao: '2d20kh1+5', comparar: 'maior_igual' })
    expect(regraDeIniciativa(s, 10, 3)).toBe('3d20kh1+10')
  })
})

describe('leituras (v0.33.0)', () => {
  it('Blades: 6, 4–5, falha, crítico e custo de estresse', async () => {
    const { leituraBlades } = await import('./combate')
    expect(leituraBlades(2, [6, 3])).toMatch(/Sucesso total/); expect(leituraBlades(2, [5, 2])).toMatch(/custo/); expect(leituraBlades(1, [2])).toMatch(/Falha/)
    expect(leituraBlades(3, [6, 6, 1])).toMatch(/Crítico/); expect(leituraBlades(0, [6, 2])).toMatch(/Falha/) // 0 dados: vale o menor
    expect(leituraBlades(2, [5, 1], true)).toBe('Custa 1 de estresse')
  })
  it('BRP: crítico, especial, sucesso, falha e desastre', async () => {
    const { leituraD100 } = await import('./combate')
    expect(leituraD100(50, 3)).toMatch(/crítico/); expect(leituraD100(50, 10)).toMatch(/especial/); expect(leituraD100(50, 50)).toBe('✅ Sucesso')
    expect(leituraD100(50, 60)).toBe('❌ Falha'); expect(leituraD100(50, 98)).toMatch(/Desastre/); expect(leituraD100(100, 100)).toMatch(/Desastre/); expect(leituraD100(3, 5)).toBe('✅ Sucesso')
  })
  it('Blades na mesa: ações rolam um d6 por ponto', () => {
    const s = sistemaPorId('blades')!
    const r = resumoCombate(s, { pericias: { escaramucar: 'd2' } })
    expect(r.testes.find(t => t.id === 'pericia:escaramucar')).toMatchObject({ valor: 0, dados: 2 })
    expect(regraDeAtaque(s, 0, 2).expressao).toBe('2d6kh1')
  })
  it('Blades na mesa: acerto é pelo próprio dado (4+), não contra Defesa (não existe em Blades)', () => {
    const s = sistemaPorId('blades')!
    const regra = regraDeAtaque(s, 0, 2)
    expect(regra.comparar).toBe('blades')
    // Antes da correção, caía no fallback "maior_igual" e comparava com uma Defesa inexistente (10 fixo) — 5 e 6 sempre "erravam".
    expect(acertou(regra, 6, 10, 0)).toBe(true); expect(acertou(regra, 5, 10, 0)).toBe(true)
    expect(acertou(regra, 4, 10, 0)).toBe(true); expect(acertou(regra, 3, 10, 0)).toBe(false)
    expect(criticoBlades(2, [6, 6, 2])).toBe(true); expect(criticoBlades(2, [6, 3])).toBe(false)
    expect(criticoBlades(0, [6, 6])).toBe(false) // 0 dados: vale o menor, nunca é crítico
  })
})

describe('combate com Assimilação (v0.33.4)', () => {
  it('vida = soma dos níveis de Saúde; dano desce do 6 para o 1 e a cura enche de baixo', async () => {
    const { resumoCombate, aplicarNaVida, vidaAtual, regraDeAtaque, acertou, regraDeIniciativa, rolarDano } = await import('./combate')
    const { sistemaPorId } = await import('./catalogo')
    const s = sistemaPorId('assimilacao')!
    const cheio = { saude6: { atual: 3 }, saude5: { atual: 3 }, saude4: { atual: 3 }, saude3: { atual: 3 }, saude2: { atual: 3 }, saude1: { atual: 3 } }
    const ficha = { nome: 'Hugo', atributos: { POT: 1, RSL: 1, REA: 2 }, pericias: { armas: 2 }, recursos: cheio }
    const r = resumoCombate(s, ficha)
    expect(r.vida).toEqual({ id: 'saude', nome: 'Saúde', atual: 18, max: 18 })
    expect(r.defesa).toBeNull()
    expect(r.testes.find(t => t.id === 'combo:REA:armas')?.assim).toEqual({ d6: 2, d10: 2 })
    expect(r.testePadrao).toMatch(/:armas$/)
    let d = aplicarNaVida(ficha as never, 'saude', 4, 18) as { recursos: Record<string, { atual: number }> }
    expect(d.recursos.saude6.atual).toBe(0); expect(d.recursos.saude5.atual).toBe(2); expect(vidaAtual(d, 'saude')).toBe(14)
    d = aplicarNaVida(d as never, 'saude', -2, 18) as typeof d
    expect(d.recursos.saude5.atual).toBe(3); expect(d.recursos.saude6.atual).toBe(1)
    const regra = regraDeAtaque(s, 0, undefined, { d6: 2, d10: 1 })
    expect(regra).toEqual({ expressao: '2d6+1d10', comparar: 'assimilacao' })
    expect(acertou(regra, 1, 10, 0)).toBe(true); expect(acertou(regra, 0, 10, 0)).toBe(false)
    expect(regraDeIniciativa(s, 0, 2)).toBe('2d6')
    const dano = rolarDano('3d10', s)!
    expect(dano.total).toBeLessThanOrEqual(9); expect(dano.total).toBeGreaterThanOrEqual(0)
  })
})
