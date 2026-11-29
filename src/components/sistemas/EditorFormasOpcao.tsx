'use client'

import { useState } from 'react'
import { ChevronDown, ChevronRight, ImagePlus, Loader2, Plus, Trash2 } from 'lucide-react'
import { enviarImagemNuvem, ErroNuvem } from '@/lib/nuvem/cliente'
import { LIM_FORMAS_OPCAO, NIVEIS_FORMA, novoId, type Forma, type Golpe, type NivelForma } from '@/lib/sistemas/extrasFicha'

const input = 'w-full min-w-0 rounded-lg border border-(--a-5e4b78) bg-(--s-151123) p-2 text-sm text-white'
const botao = 'inline-flex items-center gap-1 rounded-lg border border-(--a-5e4b78) px-2.5 py-1.5 text-xs hover:bg-(--s-34294f) disabled:opacity-40'
const num = (v: string) => v.trim() === '' ? undefined : Math.max(0, Math.round(Number(v)) || 0)

/**
 * Transformações de uma opção (v0.38.0): ex.: Akuma no Mi “Fruta do Fogo” → Híbrida e Completa; Raça “Mink” → Sulong.
 * Tudo é opcional menos o nome. Mexer nos atributos também é opcional: o autor decide.
 */
export default function EditorFormasOpcao({ formas, mudar, atributos, rotulo }: { formas: Forma[]; mudar: (f: Forma[]) => void; atributos: { id: string; nome: string }[]; rotulo: string }) {
  const [aberto, setAberto] = useState(formas.length > 0)
  const set = (i: number, f: Partial<Forma>) => mudar(formas.map((x, k) => k === i ? { ...x, ...f } : x))
  const nova = () => {
    const nivel: NivelForma = !formas.some(f => f.nivel === 'hibrida') ? 'hibrida' : !formas.some(f => f.nivel === 'completa') ? 'completa' : 'outra'
    mudar([...formas, { id: novoId(), nome: nivel === 'hibrida' ? 'Forma híbrida' : nivel === 'completa' ? 'Forma completa' : 'Nova forma', nivel, atributos: {}, golpes: [] }]); setAberto(true)
  }
  return <div className="rounded-lg border border-(--a-3d3152) p-2" data-editor-formas>
    <button type="button" onClick={() => setAberto(a => !a)} aria-expanded={aberto} className="flex w-full items-center gap-1 text-left text-xs font-semibold text-white">
      {aberto ? <ChevronDown size={14} /> : <ChevronRight size={14} />} 🐉 Transformações{formas.length ? ` (${formas.length})` : ''}
      <span className="font-normal text-(--a-a998bd)">: quem escolher {rotulo || 'esta opção'} pode se transformar</span>
    </button>
    {aberto && <div className="mt-2 space-y-2">
      {formas.map((f, i) => <FormaAutor key={f.id} f={f} atributos={atributos} mudar={x => set(i, x)} remover={() => mudar(formas.filter((_, k) => k !== i))} />)}
      {formas.length < LIM_FORMAS_OPCAO && <button type="button" className={botao} onClick={nova}><Plus size={12} /> Transformação</button>}
      {!formas.length && <p className="text-[11px] text-(--a-a998bd)">Ex.: uma forma Híbrida e uma Completa. Na ficha, o jogador toca em “Transformar” e a forma aparece por cima da ficha normal; na mesa, o token troca de imagem.</p>}
    </div>}
  </div>
}

function FormaAutor({ f, mudar, remover, atributos }: { f: Forma; mudar: (f: Partial<Forma>) => void; remover: () => void; atributos: { id: string; nome: string }[] }) {
  const [ocupado, setOcupado] = useState(false)
  const [erro, setErro] = useState('')
  const [comAtributos, setComAtributos] = useState(Object.keys(f.bonus ?? {}).length > 0)
  async function enviar(a: File) {
    setOcupado(true); setErro('')
    try { mudar({ imagem: await enviarImagemNuvem('imagens', a, 900) }) } catch (e) { setErro(e instanceof ErroNuvem ? e.message : 'Falha ao enviar a imagem.') } finally { setOcupado(false) }
  }
  const golpe = (i: number, g: Partial<Golpe>) => mudar({ golpes: f.golpes.map((x, k) => k === i ? { ...x, ...g } : x) })
  return <div className="space-y-2 rounded-lg bg-(--s-171325) p-2" data-forma-autor>
    <div className="flex flex-wrap gap-2">
      <input aria-label="Nome da transformação" value={f.nome} maxLength={80} onChange={e => mudar({ nome: e.target.value })} className={input + ' flex-1'} placeholder="Ex.: Forma do Dragão" />
      <select aria-label="Nível da transformação" value={f.nivel ?? 'outra'} onChange={e => mudar({ nivel: e.target.value as NivelForma })} className={input + ' !w-auto'}>
        {NIVEIS_FORMA.map(n => <option key={n.id} value={n.id}>{n.icone} {n.nome}</option>)}</select>
      <button type="button" aria-label={'Remover ' + f.nome} onClick={remover} className="rounded-lg px-2 text-[#f2a9c3] hover:bg-(--s-2b2140)"><Trash2 size={14} /></button>
    </div>
    <div className="flex flex-wrap items-center gap-2">
      {f.imagem && <span className="h-12 w-12 rounded-lg border border-(--a-5e4b78) bg-cover bg-center" style={{ backgroundImage: `url("${f.imagem}")` }} aria-hidden />}
      <label className={botao + ' cursor-pointer ' + (ocupado ? 'pointer-events-none opacity-60' : '')}>{ocupado ? <Loader2 size={12} className="animate-spin" /> : <ImagePlus size={12} />} {f.imagem ? 'Trocar imagem' : 'Imagem padrão (token)'}
        <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" aria-label={'Imagem de ' + f.nome} onChange={e => { const a = e.target.files?.[0]; e.target.value = ''; if (a) void enviar(a) }} /></label>
      {f.imagem && <button type="button" className={botao} onClick={() => mudar({ imagem: undefined })}>Tirar</button>}
      <span className="text-[11px] text-(--a-a998bd)">Cada jogador pode trocar pela imagem do personagem dele.</span>
    </div>
    {erro && <p role="alert" className="text-xs text-red-200">{erro}</p>}
    <textarea aria-label="Descrição da transformação" rows={3} maxLength={1500} value={f.texto ?? ''} onChange={e => mudar({ texto: e.target.value || undefined })} className={input} placeholder="Como fica, o que muda, resistências, fraquezas, quanto tempo dura…" />
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      <label className="text-[11px]">Custo para transformar<input type="number" min={0} className={input} placeholder="—" value={f.custo ?? ''} onChange={e => mudar({ custo: num(e.target.value) })} /></label>
      <label className="text-[11px]">Vida da forma<input type="number" min={0} className={input} placeholder="—" value={f.vidaMax ?? ''} onChange={e => mudar({ vidaMax: num(e.target.value) })} /></label>
      <label className="text-[11px]">Essência da forma<input type="number" min={0} className={input} placeholder="a da ficha" value={f.essenciaMax ?? ''} onChange={e => mudar({ essenciaMax: num(e.target.value) })} /></label>
      <label className="text-[11px]">Deslocamento<input className={input} maxLength={60} placeholder="—" value={f.deslocamento ?? ''} onChange={e => mudar({ deslocamento: e.target.value || undefined })} /></label>
    </div>
    <label className="block text-[11px]">Perícias ou sentidos que a forma ganha<input className={input} maxLength={300} value={f.pericias ?? ''} onChange={e => mudar({ pericias: e.target.value || undefined })} /></label>
    {atributos.length > 0 && <div>
      <label className="flex items-center gap-2 text-[11px]"><input type="checkbox" checked={comAtributos} onChange={e => { setComAtributos(e.target.checked); if (!e.target.checked) mudar({ bonus: undefined }) }} /> Esta forma muda atributos (opcional)</label>
      {comAtributos && <div className="mt-1 grid grid-cols-3 gap-2 sm:grid-cols-6">{atributos.map(a => <label key={a.id} className="text-[11px]" title={a.nome}>{a.id}
        <input type="number" className={input} placeholder="+0" value={f.bonus?.[a.id] ?? ''} onChange={e => { const b = { ...(f.bonus ?? {}) }; const n = Math.round(Number(e.target.value)) || 0; if (!n) delete b[a.id]; else b[a.id] = n; mudar({ bonus: Object.keys(b).length ? b : undefined }) }} /></label>)}</div>}
      {comAtributos && <p className="mt-1 text-[11px] text-(--a-a998bd)">Soma ao valor do personagem (use número negativo para tirar). A ficha mostra “normal → na forma”.</p>}
    </div>}
    <p className="text-[11px] font-semibold text-white">Poderes e golpes da forma</p>
    {f.golpes.map((g, i) => <div key={g.id} className="space-y-1 rounded-lg border border-(--a-3d3152) p-2">
      <div className="flex flex-wrap gap-2">
        <input aria-label="Nome do poder" value={g.nome} maxLength={80} onChange={e => golpe(i, { nome: e.target.value })} className={input + ' flex-1'} placeholder="Nome do poder" />
        <input aria-label="Dado do poder" value={g.expressao ?? ''} maxLength={40} onChange={e => golpe(i, { expressao: e.target.value || undefined })} className={input + ' !w-28'} placeholder="2d8+3" />
        <input type="number" min={0} aria-label="Custo do poder" value={g.custo ?? ''} onChange={e => golpe(i, { custo: num(e.target.value) })} className={input + ' !w-20'} placeholder="custo" />
        <button type="button" aria-label={'Remover ' + g.nome} onClick={() => mudar({ golpes: f.golpes.filter((_, k) => k !== i) })} className="rounded-lg px-2 text-[#f2a9c3] hover:bg-(--s-2b2140)"><Trash2 size={13} /></button>
      </div>
      <textarea aria-label="O que o poder faz" rows={2} maxLength={1500} value={g.texto ?? ''} onChange={e => golpe(i, { texto: e.target.value || undefined })} className={input} placeholder="O que o poder faz" />
    </div>)}
    {f.golpes.length < 12 && <button type="button" className={botao} onClick={() => mudar({ golpes: [...f.golpes, { id: novoId(), nome: '' }] })}><Plus size={12} /> Poder</button>}
  </div>
}
