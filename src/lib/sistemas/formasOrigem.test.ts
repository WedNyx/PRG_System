import { describe, expect, it } from 'vitest'
import { sistemaEmBranco, validarSistema } from './autoral'
import { fichaVazia, normalizarFicha } from './calculo'
import { resumoCombate } from './combate'
import { formaAtiva, formasDaOrigem, imagemDaForma, atributoNaForma, temFormas, transformar, voltarAoNormal } from './extrasFicha'
import type { Sistema } from './tipos'

const ID = 'autoral-' + 'a'.repeat(32)
const IMG = 'https://x.supabase.co/storage/v1/object/public/prg-mesa/u/forma.png'
const IMG2 = 'https://x.supabase.co/storage/v1/object/public/prg-mesa/u/minha.webp'

function sistema(): Sistema {
  const base = sistemaEmBranco() as Record<string, unknown>
  const campos = [...(base.campos as Record<string, unknown>[]), { id: 'fruta', nome: 'Akuma no Mi', tipo: 'escolha', opcoes: [
    { nome: 'Nenhuma' },
    { nome: 'Fruta do Dragão', origem: 'inventada', formas: [
      { nome: 'Dragão híbrido', nivel: 'hibrida', imagem: IMG, texto: 'Escamas e garras.', bonus: { FOR: 2, INEXISTENTE: 5 }, golpes: [{ nome: 'Garra', expressao: '2d6+2' }, { nome: 'Rugido' }] },
      { nome: 'Dragão completo', nivel: 'completa', custo: 3, vidaMax: 40, imagem: 'https://malicioso.com/x.png', golpes: [{ nome: 'Sopro', expressao: '4d8' }] },
      { nome: 'Extra 1' }, { nome: 'Extra 2' }, { nome: 'Extra 3 (passa do limite)' },
    ] },
  ] }]
  const r = validarSistema({ ...base, nome: 'Two Piece', campos }, { id: ID })
  if (!r.ok) throw new Error(r.erros.join('; '))
  return r.sistema
}

describe('transformações das opções (v0.38.0)', () => {
  it('o construtor guarda as formas da opção, limpas', () => {
    const s = sistema()
    const op = s.campos.find(c => c.id === 'fruta')!.opcoes!.find(o => o.nome === 'Fruta do Dragão')!
    expect(op.origem).toBe('inventada')
    expect(op.formas).toHaveLength(4)
    const [h, c] = op.formas!
    expect(h.nivel).toBe('hibrida'); expect(h.imagem).toBe(IMG)
    expect(h.bonus).toEqual({ FOR: 2 }) // atributo que não existe sai
    expect(c.imagem).toBeUndefined() // só imagem da plataforma
    expect(c.vidaMax).toBe(40)
    expect(new Set([h.id, c.id, ...h.golpes.map(g => g.id)]).size).toBe(4)
    expect(temFormas(s)).toBe(true)
  })

  it('ids ficam estáveis ao salvar de novo', () => {
    const s = sistema()
    const r = validarSistema(s as unknown as Record<string, unknown>, { id: ID })
    expect(r.ok && r.sistema.campos.find(c => c.id === 'fruta')!.opcoes![1].formas!.map(f => f.id)).toEqual(s.campos.find(c => c.id === 'fruta')!.opcoes![1].formas!.map(f => f.id))
  })

  it('a ficha só vê as formas da opção escolhida; transformar e voltar', () => {
    const s = sistema()
    let d = fichaVazia(s)
    expect(formasDaOrigem(s, d)).toHaveLength(0)
    d = { ...d, campos: { ...d.campos, fruta: 'fruta do dragão' } }
    const lista = formasDaOrigem(s, d)
    expect(lista.map(x => x.forma.nome).slice(0, 2)).toEqual(['Dragão híbrido', 'Dragão completo'])
    expect(lista[0]).toMatchObject({ campo: 'Akuma no Mi', opcao: 'Fruta do Dragão', origem: 'inventada' })
    const t = transformar(s, d, lista[0].forma)
    expect(typeof t).not.toBe('string')
    d = t as typeof d
    expect(formaAtiva(d, s)?.nome).toBe('Dragão híbrido')
    expect(formaAtiva(d)).toBeNull() // sem o sistema, só as formas da ficha
    expect(atributoNaForma(lista[0].forma, 'FOR', 1)).toBe(3)
    expect(formaAtiva(voltarAoNormal(d), s)).toBeNull()
    // trocou de fruta: a forma deixa de valer
    expect(formaAtiva({ ...d, campos: { ...d.campos, fruta: 'Nenhuma' } }, s)).toBeNull()
  })

  it('imagem do jogador vale por cima da do autor e passa pela limpeza', () => {
    const s = sistema()
    const f = formasDaOrigem(s, { campos: { fruta: 'Fruta do Dragão' } })[0].forma
    const d = normalizarFicha(s, { ...fichaVazia(s), campos: { fruta: 'Fruta do Dragão' }, imagensFormas: { [f.id]: IMG2, outra: 'https://malicioso.com/a.png' } })
    expect(d.imagensFormas).toEqual({ [f.id]: IMG2 })
    expect(imagemDaForma(d, f)).toBe(IMG2)
    expect(imagemDaForma({}, f)).toBe(IMG)
  })

  it('na mesa: a forma ativa vai para o token e os golpes com dado viram ataques', () => {
    const s = sistema()
    const d0 = { ...fichaVazia(s), campos: { ...fichaVazia(s).campos, fruta: 'Fruta do Dragão' } }
    const f = formasDaOrigem(s, d0)[0].forma
    expect(resumoCombate(s, d0).forma).toBeUndefined()
    const d = transformar(s, d0, f) as typeof d0
    const r = resumoCombate(s, d)
    expect(r.forma).toEqual({ id: f.id, nome: 'Dragão híbrido', nivel: 'hibrida', imagem: IMG })
    const garra = r.ataques.find(a => a.id === 'forma_' + f.golpes[0].id)
    expect(garra).toMatchObject({ tipo: 'poder', nome: 'Garra (Dragão híbrido)', dano: '2d6+2' })
    expect(r.ataques.some(a => a.nome.startsWith('Rugido'))).toBe(false) // sem dado, não é ataque
  })
})

describe('transformado no combate (v0.37.8)', () => {
  const comRolagem = (extra: Record<string, unknown>) => {
    const base = sistemaEmBranco() as Record<string, unknown>
    const campos = [{ id: 'fruta', nome: 'Akuma no Mi', tipo: 'escolha', opcoes: [{ nome: 'Dragão', formas: [
      { nome: 'Completa', nivel: 'completa', vidaMax: 60, bonus: { FOR: 4 }, golpes: [] }] }] }]
    const r = validarSistema({ ...base, ...extra, nome: 'Teste', campos, atributos: [{ id: 'FOR', nome: 'Força', min: 0, max: 20, padrao: 2 }, { id: 'AGI', nome: 'Agilidade', min: 0, max: 20, padrao: 2 }],
      pericias: { modo: 'valor', total: 'VALOR', lista: [{ id: 'luta', nome: 'Luta', atributo: 'FOR' }] }, derivados: [], recursos: [{ id: 'vida', nome: 'Vida', maxFixo: 30 }] }, { id: ID })
    if (!r.ok) throw new Error(r.erros.join('; '))
    return r.sistema
  }
  const transformado = (s: Sistema) => {
    const d0 = { ...fichaVazia(s), campos: { ...fichaVazia(s).campos, fruta: 'Dragão' }, atributos: { FOR: 3, AGI: 2 } }
    return transformar(s, d0, formasDaOrigem(s, d0)[0].forma) as typeof d0
  }

  it('parada: o ataque rola os dados da forma (Força 3 + 4 = 7d20)', () => {
    const s = comRolagem({ rolagem: 'parada', parada: { lados: 20 } })
    const d = transformado(s), r = resumoCombate(s, d)
    expect(r.testes.find(t => t.id === 'atributo:FOR')?.dados).toBe(7)
    expect(r.testes.find(t => t.id === 'pericia:luta')?.dados).toBe(7)
    expect(r.testes.find(t => t.id === 'atributo:AGI')?.dados).toBe(2)
    expect(resumoCombate(s, voltarAoNormal(d)).testes.find(t => t.id === 'atributo:FOR')?.dados).toBe(3)
  })

  it('d20 com modificador: o bônus sobe pela fórmula do sistema', () => {
    const s = comRolagem({ rolagem: 'd20', formulaModificador: 'piso((X - 10) / 2)' })
    const d0 = transformado(s), d = { ...d0, atributos: { FOR: 12, AGI: 10 } } // FOR 12 (+1) → 16 (+3)
    const antes = resumoCombate(s, voltarAoNormal(d)), agora = resumoCombate(s, d)
    expect(agora.testes.find(t => t.id === 'atributo:FOR')!.valor - antes.testes.find(t => t.id === 'atributo:FOR')!.valor).toBe(2)
    expect(agora.testes.find(t => t.id === 'pericia:luta')!.valor - antes.testes.find(t => t.id === 'pericia:luta')!.valor).toBe(2)
  })

  it('o dano vai para a vida da forma, e a vida normal fica intacta', async () => {
    const { aplicarNaVida, vidaAtual } = await import('./combate')
    const s = comRolagem({ rolagem: 'd20' })
    const d = transformado(s), r = resumoCombate(s, d)
    expect(r.vida).toMatchObject({ nome: 'Vida da forma', atual: 60, max: 60 })
    const depois = aplicarNaVida(d as unknown as Record<string, unknown>, r.vida!.id, 15, r.vida!.max)
    expect(vidaAtual(depois, r.vida!.id)).toBe(45)
    expect((depois.recursos as Record<string, { atual: number }>).vida?.atual ?? 0).toBe(d.recursos.vida?.atual ?? 0)
    expect(resumoCombate(s, depois).vida?.atual).toBe(45)
    // voltou ao normal: a vida é a do personagem de novo
    expect(resumoCombate(s, voltarAoNormal(depois as unknown as typeof d)).vida?.id).toBe('vida')
  })
})
