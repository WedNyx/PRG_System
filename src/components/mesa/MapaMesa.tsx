'use client'

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { SUMIR_MS, type LojaCursores } from '@/lib/mesa/cursores'
import { TransformComponent, TransformWrapper, type ReactZoomPanPinchRef } from 'react-zoom-pan-pinch'
import { ligarZoomSuave } from '@/lib/zoomRoda'
import { emojiCondicao } from '@/lib/condicoes'
import { Bolinhas } from './Combate'
import { iconeNivel } from '@/lib/sistemas/extrasFicha'
import { celulasPincelRedondo, expandirNevoa, mapaDeNevoa, METROS_POR_CELULA_MESA, type AreaNevoa, type Camada, type LuzToken } from '@/lib/nuvem/mesa'
import { anguloEntre, contornoArea, tokensNaArea, type AreaEfeito, type FormaArea } from '@/lib/mesa/areasEfeito'
import { distancia } from '@/lib/sistemas/combate'
import { anguloDaAlca, casaDoToken, normalizarTamanho, pontosDoToken, posicaoNoEixo } from '@/lib/mesa/posicaoToken'
import { distanciaParede, segmentosDaForma, type FormaParede, type Parede, type TipoParede } from '@/lib/mesa/paredes'
import { alcanceDoToken, estaEscuro, iluminado, poligonoVisao, segmentosVisao, temLinhaDeVisao, type LuzCelulas, type Segmento, type VisaoToken } from '@/lib/mesa/visao'

export const CELULA = 44
export const METROS_POR_CELULA = METROS_POR_CELULA_MESA
export type ModoMesa = 'mover' | 'regua' | 'ping' | 'desenhar' | 'area-efeito' | 'paredes' | 'revelar' | 'esconder' | 'area-revelar' | 'area-esconder' | 'nevoa-area' | 'editar-mapa'
export type Ping = { id: string; x: number; y: number; autor: string }
export type CursorRemoto = { id: string; nome: string; x: number; y: number }
/** Régua de outra pessoa (v0.34.9): todos veem a medição ao vivo. */
export type ReguaRemota = { id: string; nome: string; x1: number; y1: number; x2: number; y2: number }
/** Área que outra pessoa está mirando agora (antes de soltar). */
export type PreviaArea = AreaEfeito & { quem: string }
export type TokenMapa = {
  id: string; nome: string; cor: string; imagem_url: string | null; x: number; y: number; tamanho: number
  visivel: boolean; hp_atual: number | null; hp_max: number | null; condicoes: string[]; rodadas?: Record<string, number>; morte?: { estado?: 'caido' | 'estavel' | 'morto'; sucessos?: number; falhas?: number; futuras?: number } | null; podeMover: boolean; meu: boolean
  /** Luz própria (v0.33.8) e se é personagem de jogador (a luz dele tira a névoa). */
  luz?: LuzToken | null; jogador?: boolean
  /** Visão própria (v0.35.2): alcance e visão no escuro, em metros. */
  visao?: VisaoToken | null
  /** Transformação ativa (v0.38.0): selo no token. */
  forma?: { nome: string; nivel?: string } | null
  /** Giro em graus (v0.38.2) e se eu posso girar e mudar o tamanho (dono ou mestre; v0.38.3). */
  rotacao?: number; podeGirar?: boolean
}

type Props = {
  cols: number; rows: number; fundo: string | null; camadas: Camada[]
  fogAtivo: boolean; fogRevelado: string[]; tokens: TokenMapa[]
  /** v0.33.8: partes com névoa (vazio = mapa todo), escuridão da cena (0–100) e se a luz dos personagens tira a névoa. */
  fogAreas?: AreaNevoa[]; escuridao?: number; luzRevela?: boolean
  onCriarAreaNevoa?: (r: { x: number; y: number; w: number; h: number }) => void; onTocarAreaNevoa?: (id: string) => void
  desenhos: { id: string; cor: string; pontos: number[] }[]
  /** Mouses dos outros (v0.38.2: fora do estado da mesa, deslizando sozinhos) e a cor de cada um. */
  cursores: LojaCursores; coresCursor: Record<string, string>; pings: Ping[]; admin: boolean; modo: ModoMesa; cor: string; pincel: number
  camadaSel: string | null; onSelecionarCamada: (id: string | null) => void; onAlterarCamada: (c: Camada) => void
  onMoverToken: (id: string, x: number, y: number) => void; onNevoa: (celulas: string[], revelar: boolean, retangulo?: { x: number; y: number; w: number; h: number }) => void
  onPing: (x: number, y: number) => void; onTokenClick: (id: string) => void; onDesenhar: (pontos: number[], id: string) => void; onCursor: (x: number, y: number) => void
  /** Ao vivo (para os outros verem): token sendo arrastado e traço sendo desenhado. */
  onArrastando?: (id: string, x: number, y: number) => void; onTracando?: (id: string, pontos: number[]) => void
  /** Ataque: círculo de alcance em volta do atacante e alvo marcado. */
  alcance?: { tokenId: string; metros: number | null; alvo: string | null } | null
  /** Escolhendo o alvo de um ataque: tocar num token só escolhe (não arrasta), em qualquer ferramenta. */
  mirando?: boolean
  /** Token da vez no combate (ganha um anel dourado). */
  vez?: string | null
  /** Áreas de efeito (v0.34.9): as que estão no mapa, as que outros estão mirando e a forma/tamanho/cor escolhidos. */
  areas?: AreaEfeito[]; previas?: PreviaArea[]
  formaArea?: FormaArea; metrosArea?: number; corArea?: string
  onCriarArea?: (a: Omit<AreaEfeito, 'id'>) => void; onPreviaArea?: (a: Omit<AreaEfeito, 'id'> | null) => void
  /** Régua compartilhada: a minha vai para os outros; as deles aparecem aqui. */
  reguas?: ReguaRemota[]; onRegua?: (r: { x1: number; y1: number; x2: number; y2: number } | null) => void
  /** Paredes, portas e janelas (v0.34.10). O mestre desenha; porta abre e fecha com um toque. */
  paredes?: Parede[]; tipoParede?: TipoParede | 'apagar'
  /** Forma do desenho (linha, à mão livre, retângulo, círculo, triângulo) e se as pontas encaixam na grade (v0.35.4). */
  formaParede?: FormaParede; gradeParede?: boolean
  onCriarParedes?: (p: Omit<Parede, 'id'>[]) => void; onApagarParede?: (id: string) => void; onPorta?: (id: string) => void
  /** Mestre vendo o mapa como os jogadores veem (névoa fechada, sem paredes nem tokens escondidos). */
  comoJogador?: boolean
  /** Visão dos personagens (v0.35.0): para os jogadores, só fica claro o que os tokens deles enxergam agora. */
  visaoDinamica?: boolean; visaoAlcance?: number
  /** v0.38.2: tokens andam livres; com “Encaixar na grade” ligado, de casa em casa. */
  encaixar?: boolean
  /** Girando um token pela alça: ao vivo (final = false) e ao soltar (final = true). */
  onGirarToken?: (id: string, graus: number, final: boolean) => void
  /** Mudando o tamanho pela alça do canto (v0.38.3): ao vivo e ao soltar. */
  onRedimensionarToken?: (id: string, tamanho: number, final: boolean) => void
}

const medir = (r: { x1: number; y1: number; x2: number; y2: number }) => { const n = Math.max(Math.abs(r.x2 - r.x1), Math.abs(r.y2 - r.y1)); return { n, m: Math.round(n * METROS_POR_CELULA_MESA * 10) / 10 } }

const pts = (a: number[]) => { const r: string[] = []; for (let i = 0; i + 1 < a.length; i += 2) r.push(`${a[i]},${a[i + 1]}`); return r.join(' ') }

/** Mapa da mesa: imagens em camadas, grade, névoa com pincel/área, tokens com tamanho e permissão de mover. */
export default function MapaMesa(p: Props) {
  const { cols, rows, admin, modo } = p
  const ref = useRef<HTMLDivElement>(null)
  const largura = cols * CELULA, altura = rows * CELULA
  const reveladas = useMemo(() => expandirNevoa(p.fogRevelado), [p.fogRevelado])
  const [arrastando, setArrastando] = useState<string | null>(null)
  const [dragPos, setDragPos] = useState<{ x: number; y: number } | null>(null)
  const [regua, setRegua] = useState<{ x1: number; y1: number; x2: number; y2: number } | null>(null)
  const [area, setArea] = useState<{ x1: number; y1: number; x2: number; y2: number } | null>(null)
  const [traco, setTraco] = useState<number[] | null>(null)
  const [mira, setMira] = useState<{ x: number; y: number; angulo: number } | null>(null)
  /** Parede sendo desenhada: onde começou, onde está o dedo e (à mão livre) o traço. */
  const [linha, setLinha] = useState<{ a: { x: number; y: number }; b: { x: number; y: number }; pontos: [number, number][] } | null>(null)
  const [pintura, setPintura] = useState<Set<string>>(new Set())
  const [camadaEdit, setCamadaEdit] = useState<{ c: Camada; tipo: 'mover' | 'tamanho'; ox: number; oy: number; ar: number } | null>(null)
  const inicio = useRef<{ px: number; py: number } | null>(null)
  const tracoId = useRef('')
  const houveDrag = useRef(false)
  /** Onde, dentro do token, a pessoa pegou (em casas): o token anda junto do dedo, sem pular para a casa. */
  const pega = useRef({ dx: 0, dy: 0 })
  const ultimoEnvio = useRef(0)
  /** Token com a alça de girar à mostra (o último que eu toquei) e o giro em andamento. */
  const [focado, setFocado] = useState<string | null>(null)
  const [giro, setGiro] = useState<{ id: string; graus: number } | null>(null)
  const [redim, setRedim] = useState<{ id: string; tam: number } | null>(null)
  const zoom = useRef<ReactZoomPanPinchRef>(null)
  useEffect(() => ligarZoomSuave(zoom.current, 0.05, 4), [])
  // Toque/clique num token: só vale no evento “click”. Abrir a janela no “pointerup” fazia o clique-fantasma
  // do celular (que vem depois do toque) cair na janela recém-aberta e fechá-la na hora.
  const tokenTocado = useRef<string | null>(null)
  const pintando = useRef(false)
  const editandoMapa = modo === 'editar-mapa'
  /** O que só o mestre vê (névoa transparente, tokens escondidos, paredes). “Ver como jogador” desliga. */
  const olharMestre = admin && !p.comoJogador
  const chaveParedes = JSON.stringify(p.paredes ?? [])
  const segs = useMemo(() => segmentosVisao(JSON.parse(chaveParedes) as Parede[]), [chaveParedes])
  const escuro = estaEscuro(p.escuridao)
  /** Personagens dos jogadores: o grupo enxerga junto o que qualquer um deles vê, cada um com o próprio alcance e visão no escuro (v0.35.2). */
  // Chave de texto: a lista de tokens muda de identidade a cada atualização da mesa; o desenho só refaz quando alguém anda.
  const chaveOlhos = p.visaoDinamica && p.fogAtivo && !olharMestre ? p.tokens.filter(t => t.jogador && t.visivel)
    .map(t => `${t.x + t.tamanho / 2},${t.y + t.tamanho / 2},${t.tamanho},${alcanceDoToken(t.visao, p.visaoAlcance)},${(t.visao?.escuro ?? 0) / METROS_POR_CELULA}`).join(';') : null
  const olhos = useMemo(() => chaveOlhos === null ? null : chaveOlhos ? chaveOlhos.split(';').map(k => { const [x, y, tam, raio, noEscuro] = k.split(',').map(Number); return { x, y, tam, raio, noEscuro } }) : [], [chaveOlhos])
  const visto = (t: TokenMapa, x: number, y: number) => !olhos || t.meu || t.jogador || olhos.some(o => {
    for (const [cx, cy] of pontosDoToken(x, y, t.tamanho)) {
      const d2 = (cx - o.x) ** 2 + (cy - o.y) ** 2
      if (d2 > (o.raio + o.tam / 2) ** 2 || !temLinhaDeVisao(o.x, o.y, cx, cy, segs)) continue
      if (!escuro || d2 <= (o.noEscuro + o.tam / 2) ** 2 || iluminado(cx, cy, luzesCelulas, segs)) return true
    }
    return false
  })
  // Ponta da parede: no canto da grade (encaixar) ou onde o dedo está, grudando na ponta de uma parede que já existe.
  const vertice = (e: React.PointerEvent) => {
    const q = ponto(e); if (!q) return null
    const lim = (v: number, max: number) => Math.max(0, Math.min(max, v))
    if (p.gradeParede !== false) return { x: lim(Math.round(q.px / CELULA), cols), y: lim(Math.round(q.py / CELULA), rows) }
    const x = lim(q.px / CELULA, cols), y = lim(q.py / CELULA, rows)
    let perto: { x: number; y: number } | null = null, dist = 0.3
    for (const w of p.paredes ?? []) for (const [px, py] of [[w.x1, w.y1], [w.x2, w.y2]]) { const d = Math.hypot(px - x, py - y); if (d < dist) { dist = d; perto = { x: px, y: py } } }
    return perto ?? { x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100 }
  }
  // Um botão por porta: a porta desenhada como forma (vários pedaços) mostra o botão no pedaço do meio.
  const portasDoMapa = useMemo(() => {
    const grupos = new Map<string, Parede[]>()
    for (const w of p.paredes ?? []) if (w.tipo === 'porta') grupos.set(w.grupo ?? w.id, [...(grupos.get(w.grupo ?? w.id) ?? []), w])
    return [...grupos.values()].map(l => l[Math.floor((l.length - 1) / 2)])
  }, [p.paredes])
  const segsRascunho = linha ? segmentosDaForma(p.formaParede ?? 'linha', linha.a, linha.b, linha.pontos) : []
  const areaDe = (m: { x: number; y: number; angulo: number }): Omit<AreaEfeito, 'id'> => ({ forma: p.formaArea ?? 'circulo', x: m.x, y: m.y, angulo: m.angulo, metros: p.metrosArea ?? 6, cor: p.corArea ?? '#f97316', nome: '' })
  // Tokens dentro de alguma área (colocada, mirando agora ou de outra pessoa) ganham um anel da cor da área.
  const todasAreas = useMemo(() => [...(p.areas ?? []), ...(p.previas ?? []), ...(mira ? [{ ...areaDe(mira), id: 'minha-mira' }] : [])],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [p.areas, p.previas, mira, p.formaArea, p.metrosArea, p.corArea])
  const atingidos = useMemo(() => {
    const m = new Map<string, string>()
    for (const a of todasAreas) for (const t of tokensNaArea(a, p.tokens)) if (!m.has(t.id)) m.set(t.id, a.cor)
    return m
  }, [todasAreas, p.tokens])

  const ponto = useCallback((e: React.PointerEvent) => {
    const r = ref.current?.getBoundingClientRect()
    if (!r || !r.width) return null
    const esc = r.width / largura
    return { px: (e.clientX - r.left) / esc, py: (e.clientY - r.top) / esc }
  }, [largura])
  const celula = useCallback((e: React.PointerEvent, livre = false) => {
    const q = ponto(e); if (!q) return null
    const x = Math.floor(q.px / CELULA), y = Math.floor(q.py / CELULA)
    if (!livre && (x < 0 || y < 0 || x >= cols || y >= rows)) return null
    return { x, y }
  }, [ponto, cols, rows])

  // Saiu da edição do mapa: solta a camada escolhida (ajuste durante o desenho, sem efeito extra).
  if (!editandoMapa && camadaEdit !== null) setCamadaEdit(null)

  function tokenDown(e: React.PointerEvent, t: TokenMapa) {
    if (modo !== 'mover' && !p.mirando) return
    e.preventDefault(); e.stopPropagation()
    inicio.current = { px: e.clientX, py: e.clientY }; houveDrag.current = false
    const q = ponto(e); pega.current = q ? { dx: q.px / CELULA - t.x, dy: q.py / CELULA - t.y } : { dx: t.tamanho / 2, dy: t.tamanho / 2 }
    setArrastando(t.id); setDragPos({ x: t.x, y: t.y })
    if (t.podeGirar) setFocado(t.id)
  }
  /** Alça de girar: arrasta em volta do token; com Shift, de 15 em 15 graus. */
  function alcaDown(e: React.PointerEvent, t: TokenMapa) {
    if (!t.podeGirar) return
    e.preventDefault(); e.stopPropagation()
    setGiro({ id: t.id, graus: t.rotacao ?? 0 })
  }
  /** Alça do canto: arrasta para aumentar ou diminuir (0,5 a 6 casas); com Shift ou “Encaixar na grade”, de casa em casa. */
  function tamanhoDown(e: React.PointerEvent, t: TokenMapa) {
    if (!t.podeGirar) return
    e.preventDefault(); e.stopPropagation()
    setRedim({ id: t.id, tam: t.tamanho })
  }
  function camadaDown(e: React.PointerEvent, c: Camada, tipo: 'mover' | 'tamanho') {
    if (!editandoMapa || !admin) return
    e.preventDefault(); e.stopPropagation()
    p.onSelecionarCamada(c.id)
    const cel = celula(e, true); if (!cel) return
    setCamadaEdit({ c, tipo, ox: cel.x - c.x, oy: cel.y - c.y, ar: c.h / c.w })
  }

  function move(e: React.PointerEvent) {
    const q = ponto(e)
    if (q && q.px >= 0 && q.py >= 0 && q.px < largura && q.py < altura) p.onCursor(q.px, q.py)
    if (inicio.current && Math.abs(e.clientX - inicio.current.px) + Math.abs(e.clientY - inicio.current.py) > 6) houveDrag.current = true
    if (camadaEdit) {
      const cel = celula(e, true); if (!cel) return
      const c = camadaEdit.c
      if (camadaEdit.tipo === 'mover') setCamadaEdit({ ...camadaEdit, c: { ...c, x: cel.x - camadaEdit.ox, y: cel.y - camadaEdit.oy } })
      else { const w = Math.max(1, cel.x - c.x + 1); setCamadaEdit({ ...camadaEdit, c: { ...c, w, h: Math.max(1, Math.round(w * camadaEdit.ar)) } }) }
      return
    }
    if (redim) {
      const t = p.tokens.find(x => x.id === redim.id); if (!t || !q) return
      const bruto = Math.min(Math.max(q.px / CELULA - t.x, q.py / CELULA - t.y), cols - t.x, rows - t.y)
      const tam = normalizarTamanho(bruto, p.encaixar || e.shiftKey) ?? t.tamanho
      if (tam !== redim.tam) { setRedim({ id: redim.id, tam }); p.onRedimensionarToken?.(redim.id, tam, false) }
      return
    }
    if (giro) {
      const t = p.tokens.find(x => x.id === giro.id); if (!t || !q) return
      const graus = anguloDaAlca((t.x + t.tamanho / 2) * CELULA, (t.y + t.tamanho / 2) * CELULA, q.px, q.py, e.shiftKey ? 15 : 0)
      if (graus !== giro.graus) { setGiro({ id: giro.id, graus }); p.onGirarToken?.(giro.id, graus, false) }
      return
    }
    if (arrastando) {
      if (p.mirando || !q) return
      // v0.38.2: o token segue o dedo (livre); com “Encaixar na grade”, pula de casa em casa.
      const t = p.tokens.find(x => x.id === arrastando); const tam = t?.tamanho ?? 1
      const nx = posicaoNoEixo(q.px / CELULA - pega.current.dx, cols - tam, p.encaixar) ?? 0, ny = posicaoNoEixo(q.py / CELULA - pega.current.dy, rows - tam, p.encaixar) ?? 0
      if (nx !== dragPos?.x || ny !== dragPos?.y) {
        setDragPos({ x: nx, y: ny })
        const agora = e.timeStamp
        if (houveDrag.current && t?.podeMover && (p.encaixar || agora - ultimoEnvio.current > 50)) { ultimoEnvio.current = agora; p.onArrastando?.(arrastando, nx, ny) }
      }
      return
    }
    if (regua) { const cel = celula(e); if (cel && (cel.x !== regua.x2 || cel.y !== regua.y2)) { const n = { ...regua, x2: cel.x, y2: cel.y }; setRegua(n); p.onRegua?.(n) } return }
    if (linha) {
      if (p.formaParede === 'livre') {
        const q2 = ponto(e); if (!q2) return
        const x = Math.max(0, Math.min(cols, q2.px / CELULA)), y = Math.max(0, Math.min(rows, q2.py / CELULA)), u = linha.pontos[linha.pontos.length - 1]
        if (Math.hypot(x - u[0], y - u[1]) >= 0.1) setLinha({ ...linha, b: { x, y }, pontos: [...linha.pontos, [Math.round(x * 100) / 100, Math.round(y * 100) / 100]] })
        return
      }
      const v = vertice(e); if (v && (v.x !== linha.b.x || v.y !== linha.b.y)) setLinha({ ...linha, b: v }); return
    }
    if (mira && q) {
      const angulo = anguloEntre(mira.x, mira.y, q.px / CELULA, q.py / CELULA)
      if (angulo !== mira.angulo) { const n = { ...mira, angulo }; setMira(n); p.onPreviaArea?.(areaDe(n)) }
      return
    }
    if (area) { const cel = celula(e); if (cel) setArea({ ...area, x2: cel.x, y2: cel.y }); return }
    if (traco && q) {
      if (Math.abs(q.px - traco[traco.length - 2]) + Math.abs(q.py - traco[traco.length - 1]) < 4) return
      const novo = [...traco, Math.round(q.px), Math.round(q.py)]
      setTraco(novo); p.onTracando?.(tracoId.current, novo)
      return
    }
    if (pintando.current) { const cel = celula(e); if (cel) setPintura(s => { const n = new Set(s); celulasPincelRedondo(cel.x, cel.y, p.pincel, cols, rows).forEach(k => n.add(k)); return n }) }
  }

  function up(e: React.PointerEvent) {
    if (camadaEdit) { p.onAlterarCamada(camadaEdit.c); setCamadaEdit(null) }
    if (giro) { p.onGirarToken?.(giro.id, giro.graus, true); setGiro(null) }
    if (redim) { p.onRedimensionarToken?.(redim.id, redim.tam, true); setRedim(null) }
    if (arrastando && dragPos) {
      const t = p.tokens.find(x => x.id === arrastando)
      if (houveDrag.current && t?.podeMover && !p.mirando) p.onMoverToken(arrastando, dragPos.x, dragPos.y)
      else if (!houveDrag.current || p.mirando) tokenTocado.current = arrastando
    }
    setArrastando(null); setDragPos(null); inicio.current = null
    if (regua) { setRegua(null); p.onRegua?.(null) }
    if (mira) { p.onCriarArea?.(areaDe(mira)); p.onPreviaArea?.(null); setMira(null) }
    if (linha) {
      // Forma pronta: vira segmentos; mais de um segmento ganham o mesmo grupo (apagam e abrem juntos).
      const segs = segsRascunho.filter(([x1, y1, x2, y2]) => Math.hypot(x2 - x1, y2 - y1) >= 0.05)
      const tamanho = segs.reduce((t, [x1, y1, x2, y2]) => t + Math.hypot(x2 - x1, y2 - y1), 0)
      if (segs.length && tamanho >= 0.3) {
        const grupo = segs.length > 1 ? crypto.randomUUID() : undefined, tipo = p.tipoParede === 'apagar' ? 'parede' : p.tipoParede ?? 'parede'
        p.onCriarParedes?.(segs.map(([x1, y1, x2, y2]) => ({ x1, y1, x2, y2, tipo, ...(grupo ? { grupo } : {}) })))
      }
      setLinha(null)
    }
    if (traco && traco.length >= 4) p.onDesenhar(traco, tracoId.current)
    setTraco(null)
    if (area) {
      const r = { x: Math.min(area.x1, area.x2), y: Math.min(area.y1, area.y2), w: Math.abs(area.x2 - area.x1) + 1, h: Math.abs(area.y2 - area.y1) + 1 }
      if (modo === 'nevoa-area') {
        // Toque rápido dentro de uma área: revela/esconde ela. Arrastar: cria uma área nova.
        const tocada = r.w === 1 && r.h === 1 ? [...(p.fogAreas ?? [])].reverse().find(a => r.x >= a.x && r.x < a.x + a.w && r.y >= a.y && r.y < a.y + a.h) : undefined
        if (tocada) p.onTocarAreaNevoa?.(tocada.id); else if (r.w * r.h >= 2) p.onCriarAreaNevoa?.(r)
      } else p.onNevoa([], modo === 'area-revelar', r)
      setArea(null)
    }
    if (pintando.current && pintura.size) p.onNevoa([...pintura], modo === 'revelar')
    pintando.current = false; setPintura(new Set())
    void e
  }

  function down(e: React.PointerEvent) {
    setFocado(null)
    if (editandoMapa) { p.onSelecionarCamada(null); return }
    const cel = celula(e)
    if (modo === 'ping') { if (cel) p.onPing(cel.x, cel.y); return }
    if (modo === 'regua') { if (cel) { const n = { x1: cel.x, y1: cel.y, x2: cel.x, y2: cel.y }; setRegua(n); p.onRegua?.(n) } return }
    if (modo === 'paredes' && admin) {
      if (p.tipoParede === 'apagar') {
        const q = ponto(e); if (!q) return
        const perto = [...(p.paredes ?? [])].map(w => ({ w, d: distanciaParede(w, q.px / CELULA, q.py / CELULA) })).sort((a, b) => a.d - b.d)[0]
        if (perto && perto.d < 0.4) p.onApagarParede?.(perto.w.id)
        return
      }
      if (p.formaParede === 'livre') { const q = ponto(e); if (q) { const a = { x: Math.max(0, Math.min(cols, q.px / CELULA)), y: Math.max(0, Math.min(rows, q.py / CELULA)) }; setLinha({ a, b: a, pontos: [[Math.round(a.x * 100) / 100, Math.round(a.y * 100) / 100]] }) } return }
      const v = vertice(e); if (v) setLinha({ a: v, b: v, pontos: [] }); return
    }
    if (modo === 'area-efeito') { if (cel && p.onCriarArea) { const n = { x: cel.x + 0.5, y: cel.y + 0.5, angulo: 0 }; setMira(n); p.onPreviaArea?.(areaDe(n)) } return }
    if (modo === 'desenhar') { const q = ponto(e); if (q) { tracoId.current = crypto.randomUUID(); setTraco([Math.round(q.px), Math.round(q.py)]) } return }
    if (admin && (modo === 'area-revelar' || modo === 'area-esconder' || modo === 'nevoa-area')) { if (cel) setArea({ x1: cel.x, y1: cel.y, x2: cel.x, y2: cel.y }); return }
    if (admin && (modo === 'revelar' || modo === 'esconder')) { pintando.current = true; if (cel) setPintura(new Set(celulasPincelRedondo(cel.x, cel.y, p.pincel, cols, rows))) }
  }

  // Névoa (v0.33.8): desenhada num canvas pequeno (uma célula = 4 px) com borda suave, em vez de milhares de quadrados.
  // O mestre vê a prévia do que está pintando; a luz dos personagens tira a névoa por onde passa (se a cena deixar).
  const areasNevoa = useMemo(() => p.fogAreas ?? [], [p.fogAreas])
  const chaveLuzNevoa = p.luzRevela === false ? '' : p.tokens.filter(t => t.jogador && t.luz && t.visivel).map(t => `${t.x + t.tamanho / 2},${t.y + t.tamanho / 2},${(t.luz!.brilho + t.luz!.penumbra) / METROS_POR_CELULA + t.tamanho / 2}`).join(';')
  const luzesQueRevelam = useMemo(() => chaveLuzNevoa ? chaveLuzNevoa.split(';').map(k => { const [x, y, raio] = k.split(',').map(Number)
    return { x, y, raio, ...(segs.length ? { ve: (px: number, py: number) => temLinhaDeVisao(x, y, px, py, segs) } : {}) } }) : [], [chaveLuzNevoa, segs])
  const nevoa = useMemo(() => {
    if (!p.fogAtivo) return null
    const vis = new Set(reveladas)
    if (pintura.size) for (const k of pintura) { if (modo === 'revelar') vis.add(k); else vis.delete(k) }
    const m = mapaDeNevoa({ cols, rows, areas: areasNevoa, reveladas: vis, luzes: luzesQueRevelam })
    if (area && (modo === 'area-revelar' || modo === 'area-esconder'))
      for (let y = Math.min(area.y1, area.y2); y <= Math.max(area.y1, area.y2); y++) for (let x = Math.min(area.x1, area.x2); x <= Math.max(area.x1, area.x2); x++) m[y * cols + x] = modo === 'area-revelar' ? 0 : 1
    return m
  }, [p.fogAtivo, cols, rows, areasNevoa, reveladas, pintura, area, modo, luzesQueRevelam])
  const comNevoa = (fx: number, fy: number) => { const x = casaDoToken(fx), y = casaDoToken(fy); return !!nevoa && x >= 0 && y >= 0 && x < cols && y < rows && nevoa[y * cols + x] === 1 }
  const camadaNevoa = nevoa ? <CanvasNevoa cols={cols} rows={rows} mapa={nevoa} admin={olharMestre} largura={largura} altura={altura} /> : null
  const chaveLuzes = JSON.stringify(p.tokens.filter(t => t.luz && (t.visivel || olharMestre)).map(t => [t.x + t.tamanho / 2, t.y + t.tamanho / 2, t.luz, t.tamanho]))
  const luzes = useMemo(() => (JSON.parse(chaveLuzes) as [number, number, LuzToken, number][]).map(([x, y, luz, tam]) => ({ x, y, luz, tam })), [chaveLuzes])
  const visaoNoEscuro = useMemo(() => olhos?.filter(o => o.noEscuro > 0).map(o => ({ x: o.x, y: o.y, raio: Math.min(o.raio, o.noEscuro) + o.tam / 2 })), [olhos])
  const luzesCelulas = useMemo<LuzCelulas[]>(() => luzes.map(l => ({ x: l.x, y: l.y, raio: (l.luz.brilho + l.luz.penumbra) / METROS_POR_CELULA + l.tam / 2 })), [luzes])
  const camadaEscuro = (p.escuridao ?? 0) > 0 ? <CanvasLuz cols={cols} rows={rows} largura={largura} altura={altura} escuridao={p.escuridao ?? 0} admin={olharMestre} luzes={luzes} segs={segs}
    noEscuro={visaoNoEscuro} /> : null
  const camadaVisao = olhos ? <CanvasVisao cols={cols} rows={rows} largura={largura} altura={altura} olhos={olhos} segs={segs} escuro={escuro} luzes={luzesCelulas} /> : null
  const camadaGrade = useMemo(() => <svg width={largura} height={altura} className="pointer-events-none absolute inset-0" style={{ zIndex: 2 }}>
    {Array.from({ length: cols + 1 }, (_, i) => <line key={'v' + i} x1={i * CELULA} y1={0} x2={i * CELULA} y2={altura} stroke="rgba(148,163,184,0.18)" />)}
    {Array.from({ length: rows + 1 }, (_, i) => <line key={'h' + i} x1={0} y1={i * CELULA} x2={largura} y2={i * CELULA} stroke="rgba(148,163,184,0.18)" />)}
  </svg>, [cols, rows, largura, altura])
  const linhasDesenhos = useMemo(() => p.desenhos.map(d => <polyline key={d.id} points={pts(d.pontos)} fill="none" stroke={d.cor} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" opacity={0.9} />), [p.desenhos])
  const camadas = p.camadas.map(c => camadaEdit?.c.id === c.id ? camadaEdit.c : c)
  const medida = regua ? medir(regua) : null

  return <div className="h-full w-full overflow-hidden bg-(--s-0b0a14)">
    <TransformWrapper ref={zoom} minScale={0.05} maxScale={4} centerOnInit doubleClick={{ disabled: true }} wheel={{ disabled: true }}
      panning={{ disabled: modo !== 'mover' || !!arrastando || !!giro || !!redim, velocityDisabled: true }}>
      <TransformComponent wrapperClass="!w-full !h-full" contentClass="p-6">
        <div ref={ref} className="relative select-none touch-none overflow-hidden rounded-lg border border-(--a-2c2840)"
          style={{ width: largura, height: altura, backgroundColor: '#1a2332', backgroundImage: p.fundo ? `url(${p.fundo})` : undefined, backgroundSize: '100% 100%',
            cursor: modo === 'mover' ? undefined : 'crosshair' }}
          onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerLeave={up}>
          {/* Camadas de imagem do mapa */}
          {camadas.map(c => <div key={c.id} className={'absolute ' + (editandoMapa ? 'cursor-move' : 'pointer-events-none')}
            style={{ left: c.x * CELULA, top: c.y * CELULA, width: c.w * CELULA, height: c.h * CELULA, zIndex: 1, outline: editandoMapa && p.camadaSel === c.id ? '2px solid #b99bff' : editandoMapa ? '1px dashed #6d5690' : undefined }}
            onPointerDown={e => camadaDown(e, c, 'mover')}>
            <div className="absolute inset-0 overflow-hidden">
              {/* Recorte: mostra só a parte escolhida da imagem, esticada para caber no espaço da camada. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.url} alt="" draggable={false} className="absolute max-w-none" style={{
                width: 100 / (c.cw ?? 1) + '%', height: 100 / (c.ch ?? 1) + '%',
                left: -((c.cx ?? 0) / (c.cw ?? 1)) * 100 + '%', top: -((c.cy ?? 0) / (c.ch ?? 1)) * 100 + '%' }} />
            </div>
            {editandoMapa && p.camadaSel === c.id && <div role="button" aria-label="Redimensionar imagem" onPointerDown={e => camadaDown(e, c, 'tamanho')}
              className="absolute -bottom-2 -right-2 h-6 w-6 cursor-nwse-resize rounded-full border-2 border-white bg-(--a-7654bb)" />}
          </div>)}
          {camadaGrade}
          <svg width={largura} height={altura} className="pointer-events-none absolute inset-0" style={{ zIndex: 5 }}>
            {linhasDesenhos}
            {traco && <polyline points={pts(traco)} fill="none" stroke={p.cor} strokeWidth={3} strokeLinecap="round" />}
          </svg>

          {((p.paredes ?? []).length > 0 || linha) && olharMestre && <svg width={largura} height={altura} className="pointer-events-none absolute inset-0" style={{ zIndex: 7 }} aria-hidden>
            {(p.paredes ?? []).map(w => <line key={w.id} x1={w.x1 * CELULA} y1={w.y1 * CELULA} x2={w.x2 * CELULA} y2={w.y2 * CELULA} strokeLinecap="round"
              stroke={w.tipo === 'parede' ? '#f59e0b' : w.tipo === 'janela' ? '#7dd3fc' : w.aberta ? '#86efac' : '#22c55e'} strokeWidth={w.tipo === 'parede' ? 5 : 4} strokeDasharray={w.tipo === 'janela' ? '6 4' : w.tipo === 'porta' && w.aberta ? '3 6' : undefined} opacity={0.95} />)}
            {segsRascunho.map(([x1, y1, x2, y2], i) => <line key={'r' + i} x1={x1 * CELULA} y1={y1 * CELULA} x2={x2 * CELULA} y2={y2 * CELULA} stroke="#fde68a" strokeWidth={5} strokeDasharray="8 5" strokeLinecap="round" />)}
            {modo === 'paredes' && p.gradeParede !== false && Array.from({ length: (cols + 1) * (rows + 1) }, (_, i) => <circle key={i} cx={(i % (cols + 1)) * CELULA} cy={Math.floor(i / (cols + 1)) * CELULA} r={1.6} fill="rgba(253,230,138,0.45)" />)}
          </svg>}
          {portasDoMapa.map(w => {
            const mx = (w.x1 + w.x2) / 2, my = (w.y1 + w.y2) / 2
            // Porta debaixo da névoa (dos dois lados) não aparece para os jogadores.
            const lados: [number, number][] = [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]].map(([dx, dy]) => [Math.floor(mx + dx), Math.floor(my + dy)])
            if (!olharMestre && p.fogAtivo && lados.every(([cx, cy]) => comNevoa(cx, cy))) return null
            const pode = !!p.onPorta && modo !== 'paredes' && (!w.trancada || admin)
            return <button key={'porta-' + w.id} type="button" disabled={!pode} onClick={e => { e.stopPropagation(); p.onPorta?.(w.id) }} onPointerDown={e => e.stopPropagation()}
              aria-label={(w.aberta ? 'Fechar porta' : 'Abrir porta') + (w.trancada ? ' (trancada)' : '')} title={w.trancada ? 'Porta trancada' : w.aberta ? 'Porta aberta: toque para fechar' : 'Porta fechada: toque para abrir'}
              className={'absolute flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 text-sm shadow-lg ' + (w.aberta ? 'border-emerald-300 bg-emerald-950/90' : 'border-amber-300 bg-[#2b1d0c]/95') + (pode ? ' hover:scale-110' : ' cursor-default')}
              style={{ left: mx * CELULA, top: my * CELULA, zIndex: 26 }}>{w.trancada ? '🔒' : '🚪'}</button>
          })}
          {todasAreas.length > 0 && <svg width={largura} height={altura} className="pointer-events-none absolute inset-0" style={{ zIndex: 6 }} aria-hidden>
            {todasAreas.map(a => { const c = contornoArea(a), pre = a.id === 'minha-mira' || 'quem' in a, n = tokensNaArea(a, p.tokens).length
              const rotulo = `${a.nome ? a.nome + ' · ' : ''}${a.metros} m · ${n} alvo${n === 1 ? '' : 's'}${'quem' in a ? ' · ' + (a as PreviaArea).quem : ''}`
              return <g key={a.id}>
                {c.tipo === 'circulo' ? <circle cx={c.cx * CELULA} cy={c.cy * CELULA} r={c.r * CELULA} fill={a.cor + '33'} stroke={a.cor} strokeWidth={2.5} strokeDasharray={pre ? '8 5' : undefined} />
                  : <polygon points={c.pontos.map(([x, y]) => `${x * CELULA},${y * CELULA}`).join(' ')} fill={a.cor + '33'} stroke={a.cor} strokeWidth={2.5} strokeDasharray={pre ? '8 5' : undefined} strokeLinejoin="round" />}
                <circle cx={a.x * CELULA} cy={a.y * CELULA} r={4} fill={a.cor} />
                <g transform={`translate(${a.x * CELULA + 8}, ${a.y * CELULA - 10})`}><rect x={-4} y={-14} width={rotulo.length * 6.4 + 10} height={20} rx={5} fill="rgba(2,6,23,0.85)" /><text x={2} y={1} fill={a.cor} fontSize={12} fontWeight={700}>{rotulo}</text></g>
              </g> })}
          </svg>}

          {p.tokens.map(t => {
            const emDrag = arrastando === t.id && dragPos && t.podeMover
            const x = emDrag ? dragPos.x : t.x, y = emDrag ? dragPos.y : t.y
            if (p.fogAtivo && !olharMestre && !t.meu && comNevoa(x, y)) return null
            if (!t.visivel && admin && p.comoJogador) return null
            if (!visto(t, x, y)) return null
            const tam = redim?.id === t.id ? redim.tam : t.tamanho, lado = tam * CELULA
            const pct = t.hp_max ? Math.max(0, Math.min(1, (t.hp_atual ?? 0) / t.hp_max)) : null
            const morto = t.hp_max ? (t.hp_atual ?? 0) <= 0 : false
            const graus = giro?.id === t.id ? giro.graus : t.rotacao ?? 0
            const alca = t.podeGirar && modo === 'mover' && !p.mirando && !emDrag && (focado === t.id || giro?.id === t.id || redim?.id === t.id)
            return <div key={t.id} data-token={t.nome} data-rotacao={graus} className={'group absolute ' + (emDrag ? '' : 'transition-[left,top] duration-100')} onPointerDown={e => tokenDown(e, t)}
              onClick={e => { e.stopPropagation(); if (tokenTocado.current === t.id) { tokenTocado.current = null; p.onTokenClick(t.id) } }}
              style={{ left: x * CELULA, top: y * CELULA, width: lado, height: lado, zIndex: emDrag ? 30 : 10, opacity: t.visivel ? 1 : 0.45, pointerEvents: editandoMapa ? 'none' : undefined }}>
              <div title={t.nome} className={'flex h-full w-full items-center justify-center overflow-hidden rounded-full border-2 bg-cover bg-center text-sm font-bold text-(--a-0b0a14) shadow-lg '
                + (t.podeMover && modo === 'mover' ? 'cursor-grab ' : 'cursor-pointer ') + (emDrag ? 'scale-110 border-white ' : t.meu ? 'border-(--a-b99bff) ' : 'border-black/50 ') + (morto ? 'grayscale' : '')}
                style={{ backgroundColor: t.cor, backgroundImage: t.imagem_url ? `url(${t.imagem_url})` : undefined, transform: graus ? `rotate(${graus}deg)` : undefined }}>
                {t.morte?.estado === 'morto' ? '⚰️' : morto ? '💀' : !t.imagem_url && t.nome[0]?.toUpperCase()}
              </div>
              {(graus !== 0 || alca) && <span aria-hidden className="pointer-events-none absolute inset-0" style={{ transform: `rotate(${graus}deg)` }}>
                <span className="absolute -top-[7px] left-1/2 h-0 w-0 -translate-x-1/2 border-x-[6px] border-b-[7px] border-x-transparent" style={{ borderBottomColor: t.meu ? '#b99bff' : '#f8fafc' }} /></span>}
              {t.podeGirar && modo === 'mover' && !p.mirando && !emDrag && <button type="button" data-alca-giro aria-label={'Girar ' + t.nome + ' (Shift: de 15 em 15°)'} title={'Girar (Shift: de 15 em 15°) · ' + graus + '°'}
                onPointerDown={e => alcaDown(e, t)} onClick={e => e.stopPropagation()}
                className={'absolute -right-3 -top-3 z-10 flex h-6 w-6 touch-none items-center justify-center rounded-full border border-white/70 bg-(--s-1b1530) text-[13px] leading-none text-white shadow-lg cursor-grab '
                  + (alca ? 'opacity-100' : 'pointer-events-none opacity-0 group-hover:pointer-events-auto group-hover:opacity-100')}>↻</button>}
              {t.podeGirar && modo === 'mover' && !p.mirando && !emDrag && <button type="button" data-alca-tamanho aria-label={'Mudar o tamanho de ' + t.nome + ' (Shift: de casa em casa)'} title={'Tamanho (Shift: de casa em casa) · ' + String(tam).replace('.', ',') + ' casa'}
                onPointerDown={e => tamanhoDown(e, t)} onClick={e => e.stopPropagation()}
                className={'absolute -bottom-3 -right-3 z-10 flex h-6 w-6 touch-none cursor-nwse-resize items-center justify-center rounded-full border border-white/70 bg-(--s-1b1530) text-[12px] leading-none text-white shadow-lg '
                  + (alca || redim?.id === t.id ? 'opacity-100' : 'pointer-events-none opacity-0 group-hover:pointer-events-auto group-hover:opacity-100')}>⤡</button>}
              {redim?.id === t.id && <span className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-black/80 px-1.5 py-0.5 text-[11px] font-bold text-white">{String(tam).replace('.', ',')} {tam === 1 ? 'casa' : 'casas'}</span>}
              {giro?.id === t.id && <span className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 rounded bg-black/80 px-1.5 py-0.5 text-[11px] font-bold text-white">{graus}°</span>}
              {atingidos.has(t.id) && <span aria-hidden className="pointer-events-none absolute -inset-1 rounded-full border-[3px]" style={{ borderColor: atingidos.get(t.id), boxShadow: `0 0 10px ${atingidos.get(t.id)}` }} />}
              {p.vez === t.id && <><span aria-hidden className="prg-vez pointer-events-none absolute -inset-1.5 rounded-full border-[3px] border-amber-300" />
                <span className="pointer-events-none absolute -left-2 -top-2 rounded-full bg-amber-400 px-1 text-[10px] font-bold text-(--a-1a1230) shadow" title="Vez deste token">⚔️</span></>}
              {!t.podeMover && <span className="pointer-events-none absolute -right-1 -top-1 text-[10px]" title="Travado">🔒</span>}
              {t.forma && <span data-selo-forma className="pointer-events-none absolute -bottom-1 -right-1.5 rounded-full border border-(--a-b99bff) bg-(--s-1b1530) px-1 text-[10px] shadow" title={'Transformado: ' + t.forma.nome}>{iconeNivel(t.forma.nivel)}</span>}
              {t.condicoes.length > 0 && <div className="pointer-events-none absolute -top-3 left-1/2 flex -translate-x-1/2 gap-px whitespace-nowrap rounded-full bg-black/70 px-1 text-[9px]">{t.condicoes.slice(0, 4).map(c => <span key={c}>{emojiCondicao[c] ?? '❓'}{t.rodadas?.[c] ? <sub className="font-bold text-amber-200">{t.rodadas[c]}</sub> : null}</span>)}{t.condicoes.length > 4 && <span>+{t.condicoes.length - 4}</span>}</div>}
              {t.morte?.estado === 'caido' && <div className="pointer-events-none absolute -bottom-[38px] left-1/2 flex -translate-x-1/2 rounded-full bg-black/80 px-1.5 py-1" title="Testes contra a morte"><Bolinhas m={t.morte} pequeno /></div>}
              {t.morte?.estado === 'estavel' && <span className="pointer-events-none absolute -bottom-1 -right-1 text-xs" title="Estável">🩹</span>}
              {!t.morte?.estado && !!t.morte?.futuras && <span className="pointer-events-none absolute -left-1 bottom-0 rounded-full bg-amber-500 px-1 text-[9px] font-bold text-black" title="Falhas futuras (medidas desesperadas)">⚠️{t.morte.futuras}</span>}
              {pct !== null && <div className="absolute -bottom-1.5 left-1 right-1 h-1.5 overflow-hidden rounded-full bg-black/80"><div className="h-full rounded-full" style={{ width: pct * 100 + '%', background: pct > 0.5 ? '#10b981' : pct > 0.25 ? '#f59e0b' : '#ef4444' }} /></div>}
              <div className="pointer-events-none absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-black/70 px-1.5 py-0.5 text-[10px] text-slate-200">{t.nome}{t.forma && <span className="text-(--a-d3adf0)"> · {t.forma.nome}</span>}{!t.visivel && ' 🙈'}</div>
            </div>
          })}

          {p.alcance && (() => {
            const t = p.tokens.find(x => x.id === p.alcance!.tokenId); if (!t) return null
            const cx = (t.x + t.tamanho / 2) * CELULA, cy = (t.y + t.tamanho / 2) * CELULA
            const r = p.alcance.metros !== null ? (p.alcance.metros / METROS_POR_CELULA + t.tamanho / 2) * CELULA : null
            const alvo = p.tokens.find(x => x.id === p.alcance!.alvo)
            return <svg width={largura} height={altura} className="pointer-events-none absolute inset-0" style={{ zIndex: 9 }}>
              {r !== null && <circle cx={cx} cy={cy} r={r} fill="rgba(239,68,68,0.10)" stroke="#f87171" strokeWidth={2} strokeDasharray="8 6" />}
              {alvo && (() => {
                const ax = (alvo.x + alvo.tamanho / 2) * CELULA, ay = (alvo.y + alvo.tamanho / 2) * CELULA
                const dist = distancia(t, alvo), fora = p.alcance!.metros !== null && dist > p.alcance!.metros!
                const cor = fora ? '#f87171' : '#fbbf24', txt = `${dist} m${fora ? ' · fora do alcance' : p.alcance!.metros !== null ? ' · no alcance' : ''}`
                return <><line x1={cx} y1={cy} x2={ax} y2={ay} stroke={cor} strokeWidth={2.5} strokeDasharray="6 4" />
                  <circle cx={ax} cy={ay} r={alvo.tamanho * CELULA * 0.62} fill="none" stroke={cor} strokeWidth={3} />
                  <g transform={`translate(${(cx + ax) / 2}, ${(cy + ay) / 2})`}><rect x={-4} y={-15} width={txt.length * 6.6 + 10} height={22} rx={6} fill="rgba(2,6,23,0.9)" /><text x={2} y={1} fill={cor} fontSize={13} fontWeight={700}>{txt}</text></g></>
              })()}
            </svg>
          })()}
          {camadaEscuro}
          {camadaVisao}
          {camadaNevoa}
          {olharMestre && p.fogAtivo && (modo === 'nevoa-area' || modo === 'revelar' || modo === 'esconder' || modo === 'area-revelar' || modo === 'area-esconder') && areasNevoa.map(a => <div key={a.id}
            className={'pointer-events-none absolute border-2 ' + (a.revelada ? 'border-dashed border-emerald-300/70' : 'border-sky-300/80')} style={{ zIndex: 24, left: a.x * CELULA, top: a.y * CELULA, width: a.w * CELULA, height: a.h * CELULA }}>
            <span className="absolute left-1 top-1 rounded bg-black/75 px-1.5 py-0.5 text-[11px] text-white">{a.revelada ? '👁️' : '🌫️'} {a.nome || 'Área'}</span></div>)}
          {area && <div className={'pointer-events-none absolute border-2 border-dashed ' + (modo === 'nevoa-area' ? 'border-sky-300 bg-sky-300/15' : 'border-amber-300 bg-amber-300/10')} style={{ zIndex: 25, left: Math.min(area.x1, area.x2) * CELULA, top: Math.min(area.y1, area.y2) * CELULA, width: (Math.abs(area.x2 - area.x1) + 1) * CELULA, height: (Math.abs(area.y2 - area.y1) + 1) * CELULA }} />}

          {regua && medida && <svg width={largura} height={altura} className="pointer-events-none absolute inset-0" style={{ zIndex: 40 }}>
            <line x1={regua.x1 * CELULA + CELULA / 2} y1={regua.y1 * CELULA + CELULA / 2} x2={regua.x2 * CELULA + CELULA / 2} y2={regua.y2 * CELULA + CELULA / 2} stroke="#fbbf24" strokeWidth={3} strokeDasharray="8 4" />
            <g transform={`translate(${regua.x2 * CELULA + CELULA}, ${regua.y2 * CELULA})`}><rect x={-4} y={-16} width={110} height={24} rx={6} fill="rgba(2,6,23,0.9)" /><text x={4} y={1} fill="#fbbf24" fontSize={13} fontWeight={700}>{medida.n} cél · {medida.m}m</text></g>
          </svg>}
          {(p.reguas ?? []).length > 0 && <svg width={largura} height={altura} className="pointer-events-none absolute inset-0" style={{ zIndex: 39 }} aria-hidden>
            {(p.reguas ?? []).map(g => { const md = medir(g); return <g key={g.id}>
              <line x1={g.x1 * CELULA + CELULA / 2} y1={g.y1 * CELULA + CELULA / 2} x2={g.x2 * CELULA + CELULA / 2} y2={g.y2 * CELULA + CELULA / 2} stroke="#38bdf8" strokeWidth={3} strokeDasharray="8 4" />
              <g transform={`translate(${g.x2 * CELULA + CELULA}, ${g.y2 * CELULA})`}><rect x={-4} y={-16} width={150} height={24} rx={6} fill="rgba(2,6,23,0.9)" /><text x={4} y={1} fill="#7dd3fc" fontSize={12} fontWeight={700}>{g.nome}: {md.n} cél · {md.m}m</text></g></g> })}
          </svg>}
          <MousesVivos loja={p.cursores} cores={p.coresCursor} />
          {p.pings.map(g => <div key={g.id} className="pointer-events-none absolute" style={{ left: g.x * CELULA, top: g.y * CELULA, width: CELULA, height: CELULA, zIndex: 50 }}>
            <div className="absolute inset-0 animate-ping rounded-full bg-amber-400/70" /><div className="absolute inset-2 rounded-full bg-amber-400" />
            <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-black/80 px-1.5 text-[10px] text-amber-300">{g.autor}</div></div>)}
        </div>
      </TransformComponent>
    </TransformWrapper>
  </div>
}

const PX = 4
/** Névoa num canvas: 4 px por célula, desfocada de leve para a borda ficar suave; o mestre vê transparente. */
function CanvasNevoa({ cols, rows, mapa, admin, largura, altura }: { cols: number; rows: number; mapa: Uint8Array; admin: boolean; largura: number; altura: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current; const ctx = c?.getContext('2d'); if (!c || !ctx) return
    ctx.clearRect(0, 0, c.width, c.height)
    ctx.filter = 'blur(2px)'
    ctx.fillStyle = '#07060e'
    for (let y = 0; y < rows; y++) {
      let ini = -1
      for (let x = 0; x <= cols; x++) {
        const tem = x < cols && mapa[y * cols + x] === 1
        if (tem && ini < 0) ini = x
        // Sangra 1 px para fora (a borda do mapa não fica clara com o desfoque).
        if (!tem && ini >= 0) { ctx.fillRect(ini * PX - (ini === 0 ? 4 : 0), y * PX - (y === 0 ? 4 : 0), (x - ini) * PX + (ini === 0 ? 4 : 0) + (x === cols ? 4 : 0), PX + (y === 0 ? 4 : 0) + (y === rows - 1 ? 4 : 0)); ini = -1 }
      }
    }
    ctx.filter = 'none'
  }, [cols, rows, mapa])
  return <canvas ref={ref} width={cols * PX} height={rows * PX} aria-hidden className="pointer-events-none absolute inset-0"
    style={{ width: largura, height: altura, zIndex: 20, opacity: admin ? 0.55 : 1 }} />
}

/** Escuridão da cena com a luz dos tokens: luz plena no raio de brilho, meia-luz na penumbra e a cor da luz por cima. */
function CanvasLuz({ cols, rows, largura, altura, escuridao, admin, luzes, segs = [], noEscuro }: {
  cols: number; rows: number; largura: number; altura: number; escuridao: number; admin: boolean; luzes: { x: number; y: number; luz: LuzToken; tam: number }[]
  /** Paredes e portas fechadas: a luz para nelas (v0.35.0). */
  segs?: Segmento[]
  /** Visão no escuro dos personagens (v0.35.2): clareia em parte (cinzento), até as paredes. */
  noEscuro?: LuzCelulas[]
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  const R = 6
  useEffect(() => {
    const c = ref.current; const ctx = c?.getContext('2d'); if (!c || !ctx) return
    ctx.globalCompositeOperation = 'source-over'
    ctx.clearRect(0, 0, c.width, c.height)
    ctx.fillStyle = `rgba(3,3,12,${Math.min(1, escuridao / 100) * 0.94})`
    ctx.fillRect(0, 0, c.width, c.height)
    // Cada luz só vai até as paredes: recorta o desenho pelo polígono do que ela “enxerga”.
    const recorte = (l: { x: number; y: number }) => {
      if (!segs.length) return
      const pol = poligonoVisao(l.x, l.y, segs, cols, rows)
      if (pol.length < 3) return
      ctx.beginPath(); ctx.moveTo(pol[0][0] * R, pol[0][1] * R); for (const [x, y] of pol.slice(1)) ctx.lineTo(x * R, y * R); ctx.closePath(); ctx.clip()
    }
    for (const l of luzes) {
      const cx = l.x * R, cy = l.y * R
      const b = (l.luz.brilho / METROS_POR_CELULA + l.tam / 2) * R, total = ((l.luz.brilho + l.luz.penumbra) / METROS_POR_CELULA + l.tam / 2) * R
      if (total <= 0) continue
      ctx.save(); recorte(l)
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, total)
      const f = Math.max(0.001, Math.min(0.999, b / total))
      g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(f, 'rgba(0,0,0,0.97)'); g.addColorStop(f + (1 - f) * 0.5, 'rgba(0,0,0,0.6)'); g.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.globalCompositeOperation = 'destination-out'
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, total, 0, Math.PI * 2); ctx.fill()
      ctx.restore()
    }
    // Visão no escuro: tira boa parte do véu escuro, sem cor (como enxergar na penumbra).
    for (const v of noEscuro ?? []) {
      ctx.save(); recorte(v)
      const cx = v.x * R, cy = v.y * R, raio = v.raio * R
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, raio)
      g.addColorStop(0, 'rgba(0,0,0,0.7)'); g.addColorStop(0.85, 'rgba(0,0,0,0.7)'); g.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.globalCompositeOperation = 'destination-out'
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, raio, 0, Math.PI * 2); ctx.fill()
      ctx.restore()
    }
    // Brilho colorido das luzes (bem leve).
    ctx.globalCompositeOperation = 'source-over'
    for (const l of luzes) {
      const cx = l.x * R, cy = l.y * R, total = ((l.luz.brilho + l.luz.penumbra) / METROS_POR_CELULA + l.tam / 2) * R
      if (total <= 0) continue
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, total)
      g.addColorStop(0, l.luz.cor + '1c'); g.addColorStop(1, l.luz.cor + '00')
      ctx.save(); recorte(l)
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, total, 0, Math.PI * 2); ctx.fill()
      ctx.restore()
    }
  }, [cols, rows, escuridao, luzes, segs, noEscuro])
  return <canvas ref={ref} width={cols * R} height={rows * R} aria-hidden className="pointer-events-none absolute inset-0"
    style={{ width: largura, height: altura, zIndex: 15, opacity: admin ? 0.5 : 1 }} />
}

/**
 * Visão dos personagens (v0.35.0): escurece o que o grupo não está vendo agora (o que já foi visto continua
 * aparecendo, mais escuro; o que nunca foi visto fica na névoa). Cada token clareia até as paredes e o alcance.
 */
function CanvasVisao({ cols, rows, largura, altura, olhos, segs, escuro, luzes }: { cols: number; rows: number; largura: number; altura: number
  olhos: { x: number; y: number; tam: number; raio: number; noEscuro: number }[]; segs: Segmento[]
  /** No escuro (v0.35.2): só clareia a visão no escuro do personagem e o que as luzes iluminam. */
  escuro: boolean; luzes: LuzCelulas[] }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const R = 6
  useEffect(() => {
    const c = ref.current; const ctx = c?.getContext('2d'); if (!c || !ctx) return
    ctx.globalCompositeOperation = 'source-over'
    ctx.clearRect(0, 0, c.width, c.height)
    ctx.fillStyle = 'rgba(4,4,12,0.72)'
    ctx.fillRect(0, 0, c.width, c.height)
    ctx.globalCompositeOperation = 'destination-out'
    for (const o of olhos) {
      ctx.save()
      const pol = poligonoVisao(o.x, o.y, segs, cols, rows)
      if (pol.length >= 3) { ctx.beginPath(); ctx.moveTo(pol[0][0] * R, pol[0][1] * R); for (const [x, y] of pol.slice(1)) ctx.lineTo(x * R, y * R); ctx.closePath(); ctx.clip() }
      const r = (o.raio + o.tam / 2) * R
      // Até onde o personagem enxerga (um círculo, também para recortar as luzes de longe).
      ctx.beginPath(); ctx.arc(o.x * R, o.y * R, r, 0, Math.PI * 2); ctx.clip()
      const circulo = (cx: number, cy: number, raio: number) => {
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, raio)
        g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.85, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, raio, 0, Math.PI * 2); ctx.fill()
      }
      if (!escuro) circulo(o.x * R, o.y * R, r)
      else {
        if (o.noEscuro > 0) circulo(o.x * R, o.y * R, Math.min(r, (o.noEscuro + o.tam / 2) * R))
        for (const l of luzes) {
          ctx.save()
          const pl = poligonoVisao(l.x, l.y, segs, cols, rows)
          if (pl.length >= 3) { ctx.beginPath(); ctx.moveTo(pl[0][0] * R, pl[0][1] * R); for (const [x, y] of pl.slice(1)) ctx.lineTo(x * R, y * R); ctx.closePath(); ctx.clip() }
          circulo(l.x * R, l.y * R, l.raio * R)
          ctx.restore()
        }
      }
      ctx.restore()
    }
  }, [cols, rows, olhos, segs, escuro, luzes])
  return <canvas ref={ref} width={cols * R} height={rows * R} aria-hidden className="pointer-events-none absolute inset-0" style={{ width: largura, height: altura, zIndex: 18 }} />
}

/**
 * Mouses dos outros (v0.38.2): cada um desliza até a última posição recebida (sem pular de ponto em ponto) e some quando
 * a pessoa para de mexer. Só o transform muda a cada quadro: nada da mesa é redesenhado.
 */
function MousesVivos({ loja, cores }: { loja: LojaCursores; cores: Record<string, string> }) {
  const ids = useSyncExternalStore(loja.assinar, loja.ids, loja.ids)
  const els = useRef(new Map<string, HTMLDivElement>())
  const pos = useRef(new Map<string, { x: number; y: number }>())
  useEffect(() => {
    // Anima só enquanto alguém está se mexendo: parado, o laço dorme (nada de 60 quadros por segundo à toa).
    let raf = 0, ultimo = 0
    const passo = (t: number) => {
      const dt = ultimo ? Math.min(64, t - ultimo) : 16; ultimo = t
      const k = 1 - Math.pow(0.0001, dt / 1000 * 2.2) // ~90% do caminho em ~0,12 s, igual em qualquer taxa de quadros
      let andando = false
      for (const id of loja.ids()) {
        const c = loja.pegar(id), el = els.current.get(id); if (!c || !el) continue
        const atual = pos.current.get(id) ?? { x: c.x, y: c.y }
        const dx = c.x - atual.x, dy = c.y - atual.y, perto = Math.abs(dx) < 0.4 && Math.abs(dy) < 0.4
        const nx = perto ? c.x : atual.x + dx * k, ny = perto ? c.y : atual.y + dy * k
        if (!perto) andando = true
        pos.current.set(id, { x: nx, y: ny })
        el.style.transform = `translate3d(${nx}px, ${ny}px, 0)`
      }
      raf = andando ? requestAnimationFrame(passo) : 0
      if (!andando) ultimo = 0
    }
    const acordar = () => { if (!raf) raf = requestAnimationFrame(passo) }
    const parar = loja.aoMover(acordar)
    // Quem parou de mexer fica apagadinho e depois some.
    const t = setInterval(() => {
      const agora = Date.now()
      for (const id of loja.ids()) { const c = loja.pegar(id), el = els.current.get(id); if (c && el) el.style.opacity = agora - c.visto > SUMIR_MS - 1500 ? '0.35' : '1' }
      loja.limpar(agora)
    }, 1000)
    return () => { parar(); clearInterval(t); cancelAnimationFrame(raf) }
  }, [loja])
  return <>{ids.map(id => { const c = loja.pegar(id), cor = cores[id] ?? '#38bdf8'
    return <div key={id} ref={el => { if (el) els.current.set(id, el); else { els.current.delete(id); pos.current.delete(id) } }} data-mouse-remoto={id}
      className="pointer-events-none absolute left-0 top-0 transition-opacity duration-500 will-change-transform" style={{ zIndex: 45, transform: `translate3d(${c?.x ?? 0}px, ${c?.y ?? 0}px, 0)` }}>
      <svg width="18" height="18" viewBox="0 0 16 16" aria-hidden><path d="M1 1 L15 7 L8 8.5 L6 15 Z" fill={cor} stroke="#0b0a14" strokeWidth="1.2" strokeLinejoin="round" /></svg>
      <span className="ml-2 whitespace-nowrap rounded px-1 text-[9px] font-semibold text-black" style={{ background: cor }}>{c?.nome}</span></div> })}</>
}
