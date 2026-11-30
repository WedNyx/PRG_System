import { describe, expect, it } from 'vitest'
import { validarSistema } from './autoral'
import { fichaVazia } from './calculo'
import { resumoCombate } from './combate'
import { ataquePara, dadosDaParte, danoDoDesfecho, desfecho, lerCombateGraus, modeloCombateGraus } from './combateGraus'

const base = { nome: 'NOVA', rolagem: 'graus', graus: { lados: [4, 6, 8, 10, 12], zero: 4, inicialPericia: 4 },
  atributos: [{ id: 'FIS', nome: 'Físico', min: 0, max: 12, padrao: 6 }, { id: 'PSI', nome: 'Psicológico', min: 0, max: 12, padrao: 6 }],
  pericias: { modo: 'valor', titulo: 'Vivências', livres: true, total: 'VALOR', lista: [
    { id: 'luta', nome: 'luta corporal', atributo: 'FIS' }, { id: 'fortitude_2', nome: 'fortitude', atributo: 'FIS' }, { id: 'reflexos', nome: 'reflexos', atributo: 'FIS' }] },
  derivados: [], recursos: [{ id: 'vida', nome: 'Vida' }] }
const sistema = (extra: Record<string, unknown> = {}) => { const r = validarSistema({ ...base, ...extra }, { id: 'autoral-' + 'c'.repeat(32) }); if (!r.ok) throw new Error(r.erros.join('; ')); return r.sistema }

describe('ataques da mesa em graus de dado (v0.38.0)', () => {
  it('o modelo vem com curta (3 defesas, uma de lutar de volta) e longa distância (desviar)', () => {
    const m = modeloCombateGraus(sistema())
    expect(m.ataques.map(a => a.nome)).toEqual(['Curta distância', 'Longa distância'])
    expect(m.ataques[0].defesas.map(d => d.nome)).toEqual(['Aguentar', 'Desviar', 'Lutar de volta'])
    expect(m.ataques[0].defesas[2].revidar).toBe(true)
    expect(m.ataques[1]).toMatchObject({ distancia: true, pericia: 'pontaria' })
  })
  it('o construtor guarda o modelo e tira atributos que não existem', () => {
    const s = sistema({ combateGraus: modeloCombateGraus({ atributos: base.atributos }) })
    expect(s.combateGraus?.ataques).toHaveLength(2)
    expect(lerCombateGraus({ ataques: [{ nome: 'X', atributo: 'NAO', defesas: [] }] }, new Set(['FIS']))).toBeUndefined()
    expect(sistema({ rolagem: 'd20', combateGraus: modeloCombateGraus({ atributos: base.atributos }) }).combateGraus).toBeUndefined()
  })
  it('dados de cada parte: atributo + vivência pelo nome (sem acento/maiúscula); vivência que não tem fica de fora', () => {
    const s = sistema(), d = { ...fichaVazia(s), atributos: { FIS: 8, PSI: 6 }, pericias: { luta: 6, fortitude_2: 4, reflexos: 10 }, periciasExtras: [{ id: 'x_pontaria', nome: 'Pontaria', atributo: 'FIS' }] }
    expect(dadosDaParte(s, d, { atributo: 'FIS', pericia: 'Luta Corporal' })?.expressao).toBe('1d8+1d6')
    expect(dadosDaParte(s, d, { atributo: 'FIS', pericia: 'fortitude' })?.expressao).toBe('1d8+1d4')
    expect(dadosDaParte(s, { ...d, pericias: { ...d.pericias, x_pontaria: 8 } }, { atributo: 'FIS', pericia: 'pontaria' })?.expressao).toBe('1d8+1d8')
    expect(dadosDaParte(s, d, { atributo: 'FIS', pericia: 'arco e flecha' })?.expressao).toBe('1d8')
  })
  it('a ficha mostra os tipos de ataque com os dados dela', () => {
    const s = sistema({ combateGraus: modeloCombateGraus({ atributos: base.atributos }) })
    const c = resumoCombate(s, { ...fichaVazia(s), atributos: { FIS: 10, PSI: 6 }, pericias: { luta: 8 } })
    expect(c.modosAtaque?.map(m => [m.nome, m.expressao])).toEqual([['Curta distância', '1d10+1d8'], ['Longa distância', '1d10']])
  })
  it('arma de alcance usa o ataque à distância; o escolhido sempre vale', () => {
    const cg = modeloCombateGraus(sistema())
    expect(ataquePara(cg, undefined, 1.5)?.id).toBe('curta')
    expect(ataquePara(cg, undefined, 18)?.id).toBe('distancia')
    expect(ataquePara(cg, 'curta', 18)?.id).toBe('curta')
  })
  it('desfecho: maior acerta, empate = metade, defesa maior evita; lutando de volta, quem defende causa o dano', () => {
    expect(desfecho(12, 9)).toBe('acerta')
    expect(desfecho(9, 9)).toBe('empate')
    expect(desfecho(7, 9)).toBe('defende')
    expect(desfecho(7, 9, true)).toBe('revida')
    expect(desfecho(9, 9, true)).toBe('empate')
    expect([danoDoDesfecho('acerta', 9), danoDoDesfecho('empate', 9), danoDoDesfecho('defende', 9), danoDoDesfecho('revida', 9)]).toEqual([9, 4, 0, 9])
  })
})
