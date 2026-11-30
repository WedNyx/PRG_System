import { describe, expect, it } from 'vitest'
import { validarSistema } from './autoral'
import { fichaVazia } from './calculo'
import { regraDeAtaque, regraDeIniciativa, resumoCombate } from './combate'

// Parecido com o Projeto N.O.V.A: graus de dado, vivências ligadas a um atributo e uma vivência “iniciativa”.
const r = validarSistema({ nome: 'Graus', rolagem: 'graus', graus: { lados: [4, 6, 8, 10, 12], zero: 4, inicialPericia: 4 },
  atributos: [{ id: 'FIS', nome: 'Físico', min: 0, max: 12, padrao: 6 }, { id: 'PSI', nome: 'Psicológico', min: 0, max: 12, padrao: 6 }, { id: 'ALM', nome: 'Alma', min: 0, max: 12, padrao: 6 }],
  pericias: { modo: 'valor', titulo: 'Vivências', livres: true, total: 'VALOR', lista: [
    { id: 'luta', nome: 'luta corporal', atributo: 'FIS' }, { id: 'iniciativa', nome: 'iniciativa', atributo: 'FIS' }, { id: 'labia', nome: 'lábia', atributo: 'ALM' }] },
  campos: [{ id: 'defesa', nome: 'defesa', tipo: 'numero', padrao: 6 }], derivados: [], recursos: [{ id: 'vida', nome: 'Vida' }] }, { id: 'autoral-' + 'b'.repeat(32) })
if (!r.ok) throw new Error(r.erros.join('; '))
const s = r.sistema
const ficha = () => ({ ...fichaVazia(s), atributos: { FIS: 8, PSI: 10, ALM: 6 }, pericias: { luta: 6, iniciativa: 4, labia: 8 } })

describe('graus de dado na mesa (v0.37.10)', () => {
  it('vivência ligada a um atributo só combina com ele', () => {
    const t = resumoCombate(s, ficha()).testes.map(x => x.nome)
    expect(t).toContain('Físico + luta corporal')
    expect(t).not.toContain('Psicológico + luta corporal')
    expect(t).toContain('Alma + lábia')
    expect(t).not.toContain('Físico + lábia')
  })
  it('o ataque sugerido é Físico + luta corporal (d8 + d6), não o maior atributo solto', () => {
    const c = resumoCombate(s, ficha()), t = c.testes.find(x => x.id === c.testePadrao)!
    expect(t.nome).toBe('Físico + luta corporal')
    expect(regraDeAtaque(s, 0, undefined, undefined, t.graus).expressao).toBe('1d8+1d6')
  })
  it('a iniciativa rola o atributo + a vivência “iniciativa”', () => {
    const c = resumoCombate(s, ficha())
    expect(c.iniciativaGraus).toEqual({ atr: 8, per: 4 })
    expect(regraDeIniciativa(s, 0, undefined, c.iniciativaGraus)).toBe('1d8+1d4')
  })
  it('sem a vivência “iniciativa”, rola só o atributo', () => {
    const d = { ...ficha(), pericias: { luta: 6, iniciativa: 0, labia: 0 } }
    expect(regraDeIniciativa(s, 0, undefined, resumoCombate(s, d).iniciativaGraus)).toBe('1d8')
  })
  it('a defesa vem do campo “defesa”', () => expect(resumoCombate(s, ficha()).defesa?.valor).toBe(6))
})
