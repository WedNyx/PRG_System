'use client'

import { depois } from '@/lib/depois'
import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { Castle, Check, Copy, DoorOpen, Link2, Loader2, Pencil, Plus, RefreshCw, Save, Settings, Shield, Trash2, Upload, UserMinus, X } from 'lucide-react'
import { CAMPOS, REGRAS, permissoesPadrao, type Modelo, type Permissoes, type Regra } from '@/lib/campanhas/permissoes'
import { ESTADOS, ESTADO_TITULO, type EstadoCampanha } from '@/lib/nuvem/validacao'
import { api, ErroNuvem } from '@/lib/nuvem/cliente'
import PainelFichasCampanha from './PainelFichasCampanha'
import BuscarArroba from './BuscarArroba'
import Moldura from '@/components/perfil/Moldura'
import CartaoCapa, { selo } from './CartaoCapa'
import { enviarImagemNuvem } from '@/lib/nuvem/cliente'
import SeletorSistemaCampanha from './SeletorSistemaCampanha'
import SeletorFontes from '@/components/fichas/SeletorFontes'
import type { LivroBaseDnd } from '@/lib/sistemas/dndLivros'
import { lerConfiguracaoProgressao, type ConfiguracaoProgressao, type ModoProgressao } from '@/lib/sistemas/modoProgressao'
import { SISTEMAS, sistemaDaCampanha } from '@/lib/sistemas/catalogo'
import { useSistemasAutorais } from '@/lib/sistemas/cliente'
import { campanhasLocais, marcarImportado, type CampanhaLocal } from '@/lib/nuvem/locais'

type Campanha = {
  id: string; nome: string; descricao: string; sistema: string; modelo_padrao: Modelo
  permissoes: Permissoes; config_progressao?: ConfiguracaoProgressao; estado: EstadoCampanha; mestre_id: string; meuPapel: 'mestre' | 'comestre' | 'jogador' | 'espectador'; pendencias?: number; sessao_aberta?: boolean; capa_url?: string | null
}
type Membro = { aventureiro_id: string; papel: string; excecoes?: Partial<Permissoes>; aventureiro: { apelido: string; avatar: string | null; usuario?: string; moldura?: string | null } | null }
type Convite = { codigo: string; expira_em: string; usos: number; max_usos: number; situacao: string; para?: { apelido: string; usuario: string } | null }
type Pedido = { id: string; mensagem: string; aventureiro: { apelido: string; avatar: string | null } | null }
type Detalhe = { campanha: Campanha; membros: Membro[]; convites: Convite[]; solicitacoes: Pedido[] }

const modelos: { id: Modelo; nome: string; detalhe: string }[] = [
  { id: 'A', nome: 'Jogador edita', detalhe: 'O jogador edita; o mestre supervisiona.' },
  { id: 'B', nome: 'Mestre controla', detalhe: 'O mestre edita; o jogador solicita mudanças.' },
  { id: 'C', nome: 'Compartilhado', detalhe: 'Edição compartilhada com aprovações.' },
]
const corEstado: Record<EstadoCampanha, string> = {
  planejada: 'bg-(--s-3a3352) text-(--a-d6c8f0)', ativa: 'bg-[#1f4a35] text-[#a9f0c8]',
  pausada: 'bg-[#4d3f1d] text-[#f3dc9a]', encerrada: 'bg-[#3d2530] text-[#e6aebf]',
}
const btn = 'inline-flex items-center gap-2 rounded-lg border border-(--a-70588c) px-3 py-2 text-sm hover:bg-(--s-38294d) disabled:opacity-50'
const btnPrim = 'inline-flex items-center gap-2 rounded-xl bg-(--a-7652ac) px-4 py-3 font-semibold hover:bg-(--a-8b68c4) disabled:opacity-50'
const msg = (e: unknown) => e instanceof ErroNuvem ? e.message : 'Falha de conexão. Tente novamente.'

export default function CampanhasNuvem({ aventureiroId, abrirCampanha }: { aventureiroId: string; abrirCampanha?: string | null }) {
  const { lista: autorais } = useSistemasAutorais()
  for (const a of autorais ?? []) nomesAutorais.set(a.id, a.nome)
  const [campanhas, setCampanhas] = useState<Campanha[] | null>(null)
  const [tela, setTela] = useState<{ tipo: 'lista' } | { tipo: 'form'; campanha?: Campanha } | { tipo: 'gerenciar'; id: string }>(() => abrirCampanha && /^[0-9a-f-]{36}$/i.test(abrirCampanha) ? { tipo: 'gerenciar', id: abrirCampanha } : { tipo: 'lista' })
  const [erro, setErro] = useState('')
  const [codigo, setCodigo] = useState('')
  const [locais, setLocais] = useState<CampanhaLocal[]>([])
  const [ocupado, setOcupado] = useState(false)

  const carregar = useCallback(async () => {
    try { setCampanhas((await api<{ campanhas: Campanha[] }>('campanhas', { aventureiro: aventureiroId })).campanhas); setErro('') }
    catch (e) { setErro(msg(e)); setCampanhas([]) }
  }, [aventureiroId])
  useEffect(() => depois(() => {
    carregar()
    setLocais(campanhasLocais())
  }), [aventureiroId, carregar])

  async function importarLocal(c: CampanhaLocal) {
    setOcupado(true); setErro('')
    try {
      const d = c.dados
      await api('campanhas', { method: 'POST', aventureiro: aventureiroId, body: { nome: d.nome, descricao: d.descricao, sistema: d.sistema, modeloPadrao: d.modeloPadrao, permissoes: d.permissoes } })
      marcarImportado(c.chave); setLocais(campanhasLocais()); await carregar()
    } catch (e) { setErro(`Não foi possível enviar "${c.nome}": ${msg(e)}`) } finally { setOcupado(false) }
  }

  if (tela.tipo === 'form') return <FormCampanha aventureiroId={aventureiroId} campanha={tela.campanha}
    onFechar={salvou => { setTela(tela.campanha ? { tipo: 'gerenciar', id: tela.campanha.id } : { tipo: 'lista' }); if (salvou) carregar() }} />
  if (tela.tipo === 'gerenciar') return <Gerenciar aventureiroId={aventureiroId} id={tela.id}
    onVoltar={() => { setTela({ tipo: 'lista' }); carregar() }} onEditar={c => setTela({ tipo: 'form', campanha: c })} />

  return <div className="mt-6 space-y-5">
    <div className="flex flex-wrap gap-3">
      <button type="button" onClick={() => setTela({ tipo: 'form' })} className={btnPrim}><Plus size={18} /> Criar campanha</button>
      <form className="flex min-w-0 flex-1 items-center gap-2 sm:flex-none" onSubmit={e => { e.preventDefault(); const c = codigo.trim(); if (c) window.location.assign('/convite/' + encodeURIComponent(c)) }}>
        <input value={codigo} onChange={e => setCodigo(e.target.value.toUpperCase())} maxLength={12} placeholder="Código de convite"
          aria-label="Código de convite" className="min-w-0 flex-1 rounded-xl placeholder:tracking-normal sm:w-44 sm:flex-none border border-(--a-70588c) bg-(--s-151123) p-3 font-mono tracking-widest text-white" />
        <button type="submit" className={btn}><DoorOpen size={16} /> Entrar</button>
      </form>
    </div>
    {locais.length > 0 && <div className="rounded-xl border border-(--a-67517f) bg-(--s-2b2140) p-4 text-sm">
      <p className="font-semibold">Rascunhos salvos só neste navegador</p>
      <ul className="mt-3 space-y-2">{locais.map(c => <li key={c.chave} className="flex flex-wrap items-center gap-2 rounded-lg bg-(--s-171325) p-2">
        <span className="min-w-0 flex-1"><span className="font-semibold">{c.nome}</span>{c.perfil && <span className="block text-xs text-(--a-b5a5c8)">perfil local “{c.perfil}”</span>}</span>
        <button type="button" disabled={ocupado} onClick={() => importarLocal(c)} className={btn}><Upload size={16} /> Enviar para a nuvem</button>
      </li>)}</ul>
    </div>}
    {erro && <p role="alert" className="text-sm text-red-200">{erro}</p>}
    {campanhas === null && <p className="flex items-center gap-2 text-(--a-cbb9dc)"><Loader2 className="animate-spin" size={18} /> Carregando campanhas...</p>}
    {campanhas?.length === 0 && <div className="rounded-2xl border border-dashed border-(--a-594871) p-8 text-center text-(--a-cbb9dc)"><Castle className="mx-auto mb-3" size={32} />Você ainda não participa de nenhuma campanha. Crie uma ou entre com um código.</div>}
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{campanhas?.map(c => <CartaoCapa key={c.id} imagem={c.capa_url} titulo={c.nome} icone="🏰" apagado={c.estado === 'encerrada'}
      subtitulo={<>{nomeSistema(c.sistema)} · {c.meuPapel === 'jogador' ? '🛡️ Você joga' : c.meuPapel === 'espectador' ? '👁️ Você assiste' : c.meuPapel === 'mestre' ? '👑 Você é o mestre' : '👑 Co-mestre'}</>}
      selos={<>{c.sessao_aberta && <span className={selo + ' !bg-emerald-700/90'}><span className="mr-1 inline-block h-2 w-2 animate-pulse rounded-full bg-emerald-300" />Sessão agora</span>}
        <span className={selo}>{ESTADO_TITULO[c.estado]}</span>
        {!!c.pendencias && <span className={selo + ' !bg-(--a-7652ac)'}>🔔 {c.pendencias}</span>}</>}
      acaoPrincipal={{ rotulo: 'Abrir campanha', onClick: () => setTela({ tipo: 'gerenciar', id: c.id }) }}>
      {c.descricao && <p className="mb-3 line-clamp-2 whitespace-pre-wrap break-words text-sm text-(--a-d1c4df)">{c.descricao}</p>}
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setTela({ tipo: 'gerenciar', id: c.id })} className={btn}><Settings size={16} /> Abrir</button>
        <Link href={'/mundo?campanha=' + c.id} className="inline-flex items-center gap-2 rounded-lg border border-(--a-6d5690) px-3 py-2 text-sm hover:bg-(--s-2b2143)">🌍 Mundo</Link>
        {(c.sessao_aberta || c.meuPapel === 'mestre' || c.meuPapel === 'comestre') && <Link href={'/mesa?campanha=' + c.id} className="inline-flex items-center gap-2 rounded-lg bg-(--a-7652ac) px-3 py-2 text-sm font-semibold hover:bg-(--a-8b68c4)">🗺️ {c.sessao_aberta && c.meuPapel !== 'mestre' && c.meuPapel !== 'comestre' ? 'Entrar na sessão' : 'Mesa'}</Link>}
      </div>
    </CartaoCapa>)}</div>
    <p className="text-xs text-(--a-ab9bbc)">Campanhas sincronizadas: aparecem em qualquer dispositivo ao escolher seu aventureiro.</p>
  </div>
}

function FormCampanha({ aventureiroId, campanha, onFechar }: { aventureiroId: string; campanha?: Campanha; onFechar: (salvou: boolean) => void }) {
  const [nome, setNome] = useState(campanha?.nome ?? '')
  const [descricao, setDescricao] = useState(campanha?.descricao ?? '')
  const [sistema, setSistema] = useState(campanha?.sistema ?? '')
  const [modelo, setModelo] = useState<Modelo>(campanha?.modelo_padrao ?? 'C')
  const [regras, setRegras] = useState<Permissoes>(campanha?.permissoes ?? permissoesPadrao('C'))
  const modoProgressao: ModoProgressao = lerConfiguracaoProgressao(campanha?.config_progressao).modo
  const [baseLivro, setBaseLivro] = useState<LivroBaseDnd>(lerConfiguracaoProgressao(campanha?.config_progressao).baseLivro ?? 'phb2024')
  const [fontes, setFontes] = useState<string[]>(lerConfiguracaoProgressao(campanha?.config_progressao).fontes ?? [])
  const [fontesExtras, setFontesExtras] = useState<string[]>(lerConfiguracaoProgressao(campanha?.config_progressao).fontesExtras ?? [])
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)
  // v0.37.0: já na criação dá para chamar os jogadores pelo @ (cada um recebe o convite no sino).
  const [chamados, setChamados] = useState<string[]>([])
  async function salvar(e: React.FormEvent) {
    e.preventDefault(); setSalvando(true); setErro('')
    try {
      const body = { nome, descricao, sistema, modeloPadrao: modelo, permissoes: regras, ...(sistemaDaCampanha(sistema) === 'dnd5e-srd' ? { configProgressao: { modo: modoProgressao, baseLivro, fontes, fontesExtras } } : {}) }
      const r = await api<{ campanha?: { id: string } }>(campanha ? 'campanhas/' + campanha.id : 'campanhas', { method: campanha ? 'PATCH' : 'POST', body, aventureiro: aventureiroId })
      const falhas: string[] = []
      if (!campanha && r.campanha?.id) for (const u of chamados) {
        try { await api(`campanhas/${r.campanha.id}/convites`, { method: 'POST', body: { usuario: u }, aventureiro: aventureiroId }) } catch (er) { falhas.push(`@${u}: ${msg(er)}`) }
      }
      if (falhas.length) window.alert('A campanha foi criada, mas alguns convites não foram:\n' + falhas.join('\n'))
      onFechar(true)
    } catch (e) { setErro(msg(e)); setSalvando(false) }
  }
  return <form onSubmit={salvar} className="mt-6 max-w-2xl space-y-5 rounded-2xl border border-(--a-55456e) bg-(--s-201a32) p-5 sm:p-7">
    <div className="flex items-center justify-between gap-3"><h2 className="text-xl font-semibold">{campanha ? 'Editar campanha' : 'Nova campanha'}</h2><button type="button" onClick={() => onFechar(false)} aria-label="Cancelar" className="rounded-lg p-2 hover:bg-(--s-38294d)"><X size={20} /></button></div>
    <label className="block text-sm font-medium">Nome da campanha<input required minLength={3} maxLength={80} value={nome} onChange={e => setNome(e.target.value)} className="mt-2 w-full rounded-xl border border-(--a-70588c) bg-(--s-151123) p-3 text-white" placeholder="Ex.: Ecos da Lua Partida" /></label>
    <label className="block text-sm font-medium">Descrição<textarea maxLength={600} rows={3} value={descricao} onChange={e => setDescricao(e.target.value)} className="mt-2 w-full rounded-xl border border-(--a-70588c) bg-(--s-151123) p-3 text-white" /></label>
    <div className="block text-sm font-medium">Sistema de RPG<SeletorSistemaCampanha valor={sistema} onChange={setSistema} classe="mt-2 w-full rounded-xl border border-(--a-70588c) bg-(--s-151123) p-3 text-white" /></div>
    {sistemaDaCampanha(sistema) === 'dnd5e-srd' && <SeletorFontes baseLivro={baseLivro} onBaseChange={setBaseLivro} fontes={fontes} extras={fontesExtras} onChange={(f, x) => { setFontes(f); setFontesExtras(x) }} />}
    <fieldset className="space-y-3"><legend className="mb-3 font-semibold">Modelo padrão de edição das fichas</legend>
      {modelos.map(m => <label key={m.id} className={'flex cursor-pointer gap-3 rounded-xl border p-4 ' + (modelo === m.id ? 'border-(--a-b79aff) bg-(--s-3a2a53)' : 'border-(--a-55456e)')}>
        <input type="radio" name="modelo" checked={modelo === m.id} onChange={() => { setModelo(m.id); setRegras(permissoesPadrao(m.id)) }} className="accent-(--a-b79aff)" />
        <span><strong>{m.id} — {m.nome}</strong><span className="mt-1 block text-sm text-(--a-c9b9d8)">{m.detalhe}</span></span>
      </label>)}
    </fieldset>
    <fieldset className="space-y-3"><legend className="font-semibold">Permissões por área da ficha</legend>
      {CAMPOS.map(campo => <label key={campo.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-(--a-55456e) p-3 text-sm"><span>{campo.titulo}</span>
        <select value={regras[campo.id]} onChange={e => setRegras(a => ({ ...a, [campo.id]: e.target.value as Regra }))} className="rounded-lg border border-(--a-70588c) bg-(--s-151123) p-2 text-white">{REGRAS.map(r => <option key={r.id} value={r.id}>{r.titulo}</option>)}</select></label>)}
    </fieldset>
    {!campanha && <div className="space-y-2" data-chamar-na-criacao>
      <p className="font-semibold">Chamar jogadores <span className="text-xs font-normal text-(--a-ab9bbc)">(opcional)</span></p>
      <p className="text-xs text-(--a-ab9bbc)">Digite o @ de cada um. Eles recebem o convite no sino e entram direto ao aceitar. Dá para chamar mais gente depois.</p>
      <BuscarArroba aventureiroId={aventureiroId} esconder={chamados} escolher={u => setChamados(c => c.includes(u) || c.length >= 20 ? c : [...c, u])} />
      {chamados.length > 0 && <ul className="flex flex-wrap gap-1.5">{chamados.map(u => <li key={u} className="inline-flex items-center gap-1 rounded-full bg-(--s-3a2a53) py-1 pl-3 pr-1 text-sm">@{u}
        <button type="button" onClick={() => setChamados(c => c.filter(x => x !== u))} aria-label={'Tirar @' + u} className="rounded-full p-1 hover:bg-white/10"><X size={13} /></button></li>)}</ul>}
    </div>}
    {erro && <p role="alert" className="text-sm text-red-200">{erro}</p>}
    <button type="submit" disabled={salvando} className={btnPrim}>{salvando ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />} Salvar</button>
  </form>
}

function Avatar({ a }: { a: { apelido: string; avatar: string | null; moldura?: string | null } | null }) {
  return <Moldura id={a?.moldura}><span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-(--a-8d70b6) bg-(--s-342749) text-sm font-semibold">
    {a?.avatar ? <img src={a.avatar} alt="" className="h-full w-full object-cover" /> : (a?.apelido?.[0] ?? '?').toUpperCase()}</span></Moldura>
}

function Gerenciar({ aventureiroId, id, onVoltar, onEditar }: { aventureiroId: string; id: string; onVoltar: () => void; onEditar: (c: Campanha) => void }) {
  const [d, setD] = useState<Detalhe | null>(null)
  const [erro, setErro] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const [copiado, setCopiado] = useState('')
  const [tick, setTick] = useState(0)
  const carregar = useCallback(async () => {
    try { setD(await api<Detalhe>('campanhas/' + id, { aventureiro: aventureiroId })); setErro(''); setTick(t => t + 1) } catch (e) { setErro(msg(e)) }
  }, [id, aventureiroId])
  useEffect(() => depois(carregar), [carregar])
  async function acao(fn: () => Promise<unknown>, confirmar?: string) {
    if (confirmar && !window.confirm(confirmar)) return
    setOcupado(true); setErro('')
    try { await fn(); await carregar() } catch (e) { setErro(msg(e)) } finally { setOcupado(false) }
  }
  const call = (caminho: string, method: string, body?: unknown) => api(caminho, { method, body, aventureiro: aventureiroId })
  async function copiar(codigo: string) {
    const link = window.location.origin + '/convite/' + codigo
    try { await navigator.clipboard.writeText(link); setCopiado(codigo); setTimeout(() => setCopiado(''), 2000) } catch { window.prompt('Copie o link do convite:', link) }
  }

  if (!d) return <div className="mt-6">{erro ? <><p role="alert" className="text-red-200">{erro}</p><button type="button" onClick={onVoltar} className={btn + ' mt-3'}>Voltar</button></> : <p className="flex items-center gap-2 text-(--a-cbb9dc)"><Loader2 className="animate-spin" size={18} /> Carregando...</p>}</div>
  const c = d.campanha
  const admin = c.meuPapel === 'mestre' || c.meuPapel === 'comestre'
  const mestre = c.meuPapel === 'mestre'
  return <div className="mt-6 space-y-5">
    <button type="button" onClick={onVoltar} className="text-sm text-(--a-c7a8ff) hover:underline">← Todas as campanhas</button>
    <section className="overflow-hidden rounded-2xl border border-(--a-55456e) bg-(--s-201a32)">
      <div className="relative h-40 sm:h-56" style={{ background: c.capa_url ? `center / cover no-repeat url("${c.capa_url}")` : 'linear-gradient(135deg,#3b2470,#7a3b8f 55%,#1b1530)' }}>
        {!c.capa_url && <span aria-hidden className="absolute inset-0 flex items-center justify-center text-7xl opacity-30">🏰</span>}
        <div className="absolute inset-0 bg-gradient-to-t from-(--s-201a32) via-(--s-201a32)/30 to-transparent" />
        {admin && <div className="absolute right-3 top-3 flex gap-2">
          <label className={'cursor-pointer rounded-lg bg-black/60 px-3 py-1.5 text-xs font-semibold backdrop-blur hover:bg-black/80 ' + (ocupado ? 'pointer-events-none opacity-50' : '')}>🖼️ {c.capa_url ? 'Trocar capa' : 'Colocar capa'}
            <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={ev => { const f = ev.target.files?.[0]; ev.target.value = ''; if (f) void acao(async () => { const url = await enviarImagemNuvem(`mesa/${c.id}/upload`, f, 1600); await call('campanhas/' + id, 'PATCH', { capa: url }) }) }} /></label>
          {c.capa_url && <button type="button" disabled={ocupado} onClick={() => acao(() => call('campanhas/' + id, 'PATCH', { capa: null }), 'Tirar a capa da campanha?')} className="rounded-lg bg-black/60 px-3 py-1.5 text-xs backdrop-blur hover:bg-black/80">Remover</button>}
        </div>}
      </div>
      <div className="-mt-10 relative p-5 pt-0 sm:p-6 sm:pt-0">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0"><h2 className="break-words text-2xl font-bold drop-shadow-[0_2px_6px_rgba(0,0,0,.8)]">{c.nome}</h2><p className="mt-1 text-sm text-(--a-c4b6d4)">{nomeSistema(c.sistema)} · Modelo {c.modelo_padrao}</p></div>
        <span className={'rounded-full px-3 py-1 text-sm ' + corEstado[c.estado]}>{ESTADO_TITULO[c.estado]}</span>
      </div>
      {c.descricao && <p className="mt-3 whitespace-pre-wrap break-words text-sm text-(--a-d1c4df)">{c.descricao}</p>}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className={'rounded-full px-3 py-1 text-xs font-semibold ' + (c.sessao_aberta ? 'bg-emerald-800/70 text-emerald-100' : 'bg-(--s-2b2140) text-(--a-c4b6d4)')}>{c.sessao_aberta ? '🟢 Sessão aberta' : '🌙 Sessão fechada'}</span>
        {admin && <button type="button" disabled={ocupado} onClick={() => acao(() => call('mesa/' + c.id, 'POST', { acao: 'sessao', aberta: !c.sessao_aberta }), c.sessao_aberta ? 'Encerrar a sessão? Jogadores e espectadores saem da mesa e a música para.' : undefined)}
          className={'rounded-xl px-3 py-2 text-sm font-semibold ' + (c.sessao_aberta ? 'border border-[#8a4a62] text-red-100 hover:bg-[#4b253a]' : 'bg-emerald-700 text-white hover:bg-emerald-600')}>{c.sessao_aberta ? '⏹ Encerrar sessão' : '▶ Abrir sessão'}</button>}
      </div>
      {admin || c.sessao_aberta
        ? <Link href={'/mesa?campanha=' + c.id} className="mt-3 inline-flex items-center gap-2 rounded-xl bg-(--a-7652ac) px-4 py-2.5 font-semibold hover:bg-(--a-8b68c4)">🗺️ {admin ? 'Abrir mesa virtual' : 'Entrar na sessão'}</Link>
        : <p className="mt-3 text-sm text-(--a-cfc0df)">A mesa abre quando o mestre começar a sessão.</p>}
      {admin && <div className="mt-4 flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => onEditar(c)} className={btn}><Pencil size={16} /> Editar</button>
        <label className="flex items-center gap-2 text-sm">Estado
          <select value={c.estado} disabled={ocupado} onChange={e => acao(() => call('campanhas/' + id, 'PATCH', { estado: e.target.value }), e.target.value === 'encerrada' ? 'Encerrar a campanha? Novos convites deixarão de funcionar.' : undefined)}
            className="rounded-lg border border-(--a-70588c) bg-(--s-151123) p-2 text-white">{ESTADOS.map(s => <option key={s} value={s}>{ESTADO_TITULO[s]}</option>)}</select></label>
      </div>}
      </div>
    </section>
    {erro && <p role="alert" className="text-sm text-red-200">{erro}</p>}

    {admin && d.solicitacoes.length > 0 && <section className="rounded-2xl border border-(--a-b79aff) bg-(--s-2b2140) p-5">
      <h3 className="font-semibold">Pedidos para entrar ({d.solicitacoes.length})</h3>
      <ul className="mt-3 space-y-2">{d.solicitacoes.map(p => <li key={p.id} className="flex flex-wrap items-center gap-3 rounded-xl bg-(--s-171325) p-3">
        <Avatar a={p.aventureiro} /><div className="min-w-0 flex-1"><p className="font-semibold">{p.aventureiro?.apelido}</p>{p.mensagem && <p className="break-words text-sm text-(--a-c4b6d4)">“{p.mensagem}”</p>}</div>
        <button type="button" disabled={ocupado} onClick={() => acao(() => call(`campanhas/${id}/solicitacoes/${p.id}`, 'POST', { decisao: 'aceitar' }))} className={btn + ' border-[#4f9a75]'}><Check size={16} /> Aceitar</button>
        <button type="button" disabled={ocupado} onClick={() => acao(() => call(`campanhas/${id}/solicitacoes/${p.id}`, 'POST', { decisao: 'recusar' }))} className={btn}><X size={16} /> Recusar</button>
      </li>)}</ul>
    </section>}

    <section className="rounded-2xl border border-(--a-55456e) bg-(--s-201a32) p-5">
      <h3 className="font-semibold">Participantes ({d.membros.length})</h3>
      <ul className="mt-3 space-y-2">{d.membros.map(m => {
        const souEu = m.aventureiro_id === aventureiroId
        return <li key={m.aventureiro_id} className="flex flex-wrap items-center gap-3 rounded-xl bg-(--s-171325) p-3">
          <Avatar a={m.aventureiro} />
          <div className="min-w-0 flex-1"><p className="font-semibold">{m.aventureiro?.apelido}{souEu && ' (você)'}{m.aventureiro?.usuario && <span className="ml-1.5 text-xs font-normal text-(--a-b5a5c8)">@{m.aventureiro.usuario}</span>}</p>
            <p className="text-xs text-(--a-b5a5c8)">{m.papel === 'mestre' ? '👑 Mestre' : m.papel === 'comestre' ? '👑 Co-mestre' : m.papel === 'espectador' ? '👁️ Espectador (só assiste)' : '⚔️ Jogador'}{m.excecoes && Object.keys(m.excecoes).length ? ' · com exceções de permissão' : ''}</p></div>
          {mestre && m.papel !== 'mestre' && <select aria-label={'Papel de ' + m.aventureiro?.apelido} value={m.papel} disabled={ocupado}
            onChange={e => acao(() => call(`campanhas/${id}/membros/${m.aventureiro_id}`, 'PATCH', { papel: e.target.value }))}
            className="rounded-lg border border-(--a-70588c) bg-(--s-151123) p-2 text-sm text-white"><option value="jogador">Jogador</option><option value="espectador">Espectador</option><option value="comestre">Co-mestre</option></select>}
          {mestre && m.papel !== 'mestre' && <Excecoes campanha={c} membro={m} ocupado={ocupado} salvar={ex => acao(() => call(`campanhas/${id}/membros/${m.aventureiro_id}`, 'PATCH', { excecoes: ex }))} />}
          {m.papel !== 'mestre' && (souEu || (admin && !(c.meuPapel === 'comestre' && m.papel === 'comestre'))) &&
            <button type="button" disabled={ocupado} title={souEu ? 'Sair da campanha' : 'Remover'} aria-label={souEu ? 'Sair da campanha' : 'Remover ' + m.aventureiro?.apelido}
              onClick={() => acao(async () => { await call(`campanhas/${id}/membros/${m.aventureiro_id}`, 'DELETE'); if (souEu) onVoltar() },
                souEu ? 'Sair desta campanha? Suas fichas dela voltam para as suas fichas avulsas.' : `Remover ${m.aventureiro?.apelido}? As fichas dele nesta campanha voltam para ele como fichas avulsas.`)}
              className="rounded-lg p-2 text-[#f2a9c3] hover:bg-[#4b253a]">{souEu ? <DoorOpen size={18} /> : <UserMinus size={18} />}</button>}
        </li>
      })}</ul>
    </section>

    <PainelFichasCampanha key={tick} aventureiroId={aventureiroId} campanhaId={id} admin={admin} membros={d.membros} sistemaPadrao={sistemaDaCampanha(c.sistema)} />

    {admin && <section className="rounded-2xl border border-(--a-55456e) bg-(--s-201a32) p-5">
      <div className="flex flex-wrap items-center justify-between gap-3"><h3 className="font-semibold">Convites</h3>
        <button type="button" disabled={ocupado || c.estado === 'encerrada'} onClick={() => acao(() => call(`campanhas/${id}/convites`, 'POST', { dias: 7, maxUsos: 20 }))} className={btn}><Link2 size={16} /> Gerar convite (7 dias)</button></div>
      <div className="mt-3" data-convidar-arroba>
        <BuscarArroba aventureiroId={aventureiroId} ocupado={ocupado || c.estado === 'encerrada'}
          esconder={[...d.membros.map(m => m.aventureiro?.usuario ?? ''), ...d.convites.filter(v => v.situacao === 'valido' && v.para).map(v => v.para!.usuario)]}
          escolher={u => acao(() => call(`campanhas/${id}/convites`, 'POST', { usuario: u }))} />
        <p className="mt-1.5 text-xs text-(--a-ab9bbc)">Pelo @, a pessoa recebe o convite no sino e entra direto ao aceitar. Pelo link, quem usar envia um pedido e você aceita ou recusa aqui.</p>
      </div>
      <ul className="mt-3 space-y-2">{d.convites.map(v => <li key={v.codigo} className={'flex flex-wrap items-center gap-3 rounded-xl bg-(--s-171325) p-3 ' + (v.situacao !== 'valido' ? 'opacity-60' : '')}>
        {v.para ? <span className="font-semibold">✉️ @{v.para.usuario}</span> : <span className="font-mono text-lg tracking-widest">{v.codigo}</span>}
        <span className="flex-1 text-xs text-(--a-b5a5c8)">{v.para
          ? (v.situacao === 'valido' ? `Esperando ${v.para.apelido} aceitar · até ${new Date(v.expira_em).toLocaleDateString('pt-BR')}` : v.situacao === 'esgotado' ? `${v.para.apelido} aceitou` : v.situacao === 'revogado' ? 'Revogado' : 'Expirou sem resposta')
          : v.situacao === 'valido' ? `Válido até ${new Date(v.expira_em).toLocaleDateString('pt-BR')} · ${v.usos}/${v.max_usos} usos` : v.situacao === 'revogado' ? 'Revogado' : v.situacao === 'expirado' ? 'Expirado' : 'Limite de usos atingido'}</span>
        {v.situacao === 'valido' && <>
          {!v.para && <button type="button" onClick={() => copiar(v.codigo)} className={btn}>{copiado === v.codigo ? <Check size={16} /> : <Copy size={16} />} {copiado === v.codigo ? 'Copiado' : 'Copiar link'}</button>}
          <button type="button" disabled={ocupado} onClick={() => acao(() => call(`campanhas/${id}/convites?codigo=${v.codigo}`, 'DELETE'), 'Revogar este convite?')} className="rounded-lg p-2 text-[#f2a9c3] hover:bg-[#4b253a]" aria-label="Revogar convite"><Trash2 size={18} /></button>
        </>}
      </li>)}</ul>
      {d.convites.length === 0 && <p className="mt-3 text-sm text-(--a-c4b6d4)">Nenhum convite ainda.</p>}
    </section>}
    <button type="button" onClick={carregar} className={btn}><RefreshCw size={16} /> Atualizar</button>
    {mestre && <ExcluirCampanha nome={c.nome} excluir={async confirmar => { await call('campanhas/' + id, 'DELETE', { confirmar }); onVoltar() }} />}
  </div>
}

/** Zona de perigo do mestre: excluir a campanha escrevendo o nome dela. */
function ExcluirCampanha({ nome, excluir }: { nome: string; excluir: (confirmar: string) => Promise<void> }) {
  const [aberto, setAberto] = useState(false), [texto, setTexto] = useState(''), [erro, setErro] = useState(''), [ocupado, setOcupado] = useState(false)
  const confere = texto.trim().toLowerCase() === nome.trim().toLowerCase()
  return <section className="rounded-2xl border border-red-900/60 bg-[#1d0f17]/90 p-4" aria-label="Excluir campanha">
    <h3 className="flex items-center gap-1.5 font-semibold text-red-200"><Trash2 size={16} /> Excluir campanha</h3>
    <p className="mt-1 text-xs text-(--a-c4b6d4)">Some tudo da campanha: mesa, mapas, diário, músicas, convites e as fichas que estão nela. As fichas avulsas originais dos jogadores continuam com eles. Para só parar de jogar, prefira “Encerrada”.</p>
    {!aberto ? <button type="button" onClick={() => setAberto(true)} className="mt-2 rounded-lg border border-red-800/70 px-3 py-1.5 text-sm text-red-200 hover:bg-red-950/50">Excluir campanha…</button> : <div className="mt-3 space-y-2">
      <label className="block text-sm text-(--a-c4b6d4)">Para confirmar, escreva <b className="text-white">{nome}</b>
        <input value={texto} onChange={e => setTexto(e.target.value)} autoComplete="off" className="mt-1 w-full rounded-lg border border-(--a-70588c) bg-(--s-151123) p-2.5 text-white" /></label>
      {erro && <p role="alert" className="text-sm text-red-200">{erro}</p>}
      <div className="flex gap-2">
        <button type="button" disabled={ocupado} onClick={() => { setAberto(false); setTexto('') }} className={btn}>Cancelar</button>
        <button type="button" disabled={!confere || ocupado} onClick={async () => { setOcupado(true); setErro(''); try { await excluir(texto) } catch (e) { setErro(msg(e)); setOcupado(false) } }}
          className="rounded-lg bg-red-700 px-3 py-2 text-sm font-semibold text-white hover:bg-red-600 disabled:opacity-40">{ocupado ? 'Excluindo…' : 'Excluir para sempre'}</button>
      </div>
    </div>}
  </section>
}

function Excecoes({ campanha, membro, ocupado, salvar }: { campanha: Campanha; membro: Membro; ocupado: boolean; salvar: (ex: Partial<Permissoes>) => void }) {
  const [aberto, setAberto] = useState(false)
  const [ex, setEx] = useState<Partial<Permissoes>>(membro.excecoes ?? {})
  if (!aberto) return <button type="button" onClick={() => setAberto(true)} className={btn} title="Exceções de permissão para este jogador"><Shield size={16} /> Exceções</button>
  return <div className="w-full space-y-2 rounded-xl border border-(--a-55456e) p-3">
    <p className="text-xs text-(--a-c4b6d4)">“Padrão” segue a regra da campanha. As regras passam a valer no servidor na próxima fase (edição pelo mestre e aprovações).</p>
    {CAMPOS.map(campo => <label key={campo.id} className="flex flex-wrap items-center justify-between gap-2 text-sm"><span>{campo.titulo}</span>
      <select value={ex[campo.id] ?? ''} onChange={e => setEx(a => { const n = { ...a }; if (e.target.value) n[campo.id] = e.target.value as Regra; else delete n[campo.id]; return n })}
        className="rounded-lg border border-(--a-70588c) bg-(--s-151123) p-1 text-white">
        <option value="">Padrão ({REGRAS.find(r => r.id === campanha.permissoes?.[campo.id])?.titulo ?? '—'})</option>
        {REGRAS.map(r => <option key={r.id} value={r.id}>{r.titulo}</option>)}</select></label>)}
    <div className="flex gap-2"><button type="button" disabled={ocupado} onClick={() => { salvar(ex); setAberto(false) }} className={btn}><Save size={16} /> Salvar exceções</button>
      <button type="button" onClick={() => setAberto(false)} className={btn}>Cancelar</button></div>
  </div>
}

/** Campanhas antigas podem guardar o id do sistema; mostra o nome bonito. */
/** Nome bonito: catálogo, autoral (pelo id) ou o texto livre digitado. */
const nomeSistema = (v: string) => SISTEMAS.find(x => x.id === v)?.nome ?? (/^autoral-[0-9a-f]{32}$/.test(v) ? (nomesAutorais.get(v) ?? 'Sistema autoral') : v)
const nomesAutorais = new Map<string, string>()

