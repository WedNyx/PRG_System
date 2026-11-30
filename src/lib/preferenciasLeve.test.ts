import { describe, expect, it } from 'vitest'
import { dados3dAtivos, limparPreferencias, mesaLeve, PREFERENCIAS_PADRAO } from './preferencias'

describe('mesa leve (v0.38.1)', () => {
  it('guarda a escolha (ligada/desligada) e sem escolha fica automática', () => {
    expect(limparPreferencias({ mesaLeve: true }).mesaLeve).toBe(true)
    expect(limparPreferencias({ mesaLeve: false }).mesaLeve).toBe(false)
    expect('mesaLeve' in limparPreferencias({ mesaLeve: 'sim' })).toBe(false)
  })
  it('ligada, os dados 3D não valem (mesmo ligados nas preferências)', () => {
    expect(dados3dAtivos({ ...PREFERENCIAS_PADRAO, dados3d: true, mesaLeve: true })).toBe(false)
    expect(dados3dAtivos({ ...PREFERENCIAS_PADRAO, dados3d: true, mesaLeve: false })).toBe(true)
    expect(dados3dAtivos({ ...PREFERENCIAS_PADRAO, dados3d: false, mesaLeve: false })).toBe(false)
  })
  it('a escolha da pessoa vale mais que o palpite do aparelho', () => {
    expect(mesaLeve({ ...PREFERENCIAS_PADRAO, mesaLeve: false })).toBe(false)
    expect(mesaLeve({ ...PREFERENCIAS_PADRAO, mesaLeve: true })).toBe(true)
  })
})
