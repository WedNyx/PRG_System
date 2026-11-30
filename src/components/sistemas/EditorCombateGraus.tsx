'use client'

import { Plus, Trash2 } from 'lucide-react'
import { modeloCombateGraus, type AtaqueGraus, type CombateGraus, type DefesaGraus } from '@/lib/sistemas/combateGraus'

const input = 'w-full min-w-0 rounded-lg border border-(--a-5e4b78) bg-(--s-151123) p-2 text-sm text-white'
const botao = 'inline-flex items-center gap-1 rounded-lg border border-(--a-5e4b78) px-2.5 py-1.5 text-xs hover:bg-(--s-34294f) disabled:opacity-40'

/**
 * Ataques na mesa para sistemas com graus de dado (v0.38.0): cada tipo de ataque diz o atributo e a vivência de quem ataca
 * e as defesas que o alvo pode escolher. Vivência é pelo nome (vale também para as que o jogador cria).
 */
export default function EditorCombateGraus({ valor, mudar, atributos, pericias }: { valor: CombateGraus | undefined; mudar: (v: CombateGraus | undefined) => void; atributos: { id: string; nome: string }[]; pericias: string[] }) {
  const ataques = valor?.ataques ?? []
  const set = (l: AtaqueGraus[]) => mudar(l.length ? { ataques: l } : undefined)
  const mudarAtaque = (i: number, a: Partial<AtaqueGraus>) => set(ataques.map((x, k) => k === i ? { ...x, ...a } : x))
  const parte = (v: { atributo: string; pericia?: string }, m: (p: { atributo?: string; pericia?: string }) => void, rotulo: string) => <div className="grid grid-cols-2 gap-2">
    <label className="text-[11px]">{rotulo}: atributo<select value={v.atributo} onChange={e => m({ atributo: e.target.value })} className={input}>{atributos.map(a => <option key={a.id} value={a.id}>{a.nome}</option>)}</select></label>
    <label className="text-[11px]">vivência (nome)<input list="vivencias-combate" value={v.pericia ?? ''} maxLength={60} onChange={e => m({ pericia: e.target.value || undefined })} className={input} placeholder="ex.: luta corporal" /></label>
  </div>
  return <div className="space-y-3" data-editor-combate-graus>
    <p className="text-xs text-(--a-a998bd)">Na mesa, o jogador escolhe o tipo de ataque e ele já sai rolado com os dados da ficha. O alvo escolhe a defesa (se houver mais de uma) e quem tirar mais vence. Empate: o golpe entra com metade do dano. “Lutar de volta”: se quem defende vencer, é ele quem causa o dano.</p>
    <datalist id="vivencias-combate">{pericias.map(p => <option key={p} value={p} />)}</datalist>
    {!ataques.length && <button type="button" className={botao} onClick={() => mudar(modeloCombateGraus({ atributos: atributos.map(a => ({ ...a, min: 0, max: 0, padrao: 0 })) }))}>⚔️ Usar o modelo: curta distância (luta corporal × aguentar, desviar ou lutar de volta) e longa distância (pontaria × desviar)</button>}
    {ataques.map((a, i) => <div key={a.id} className="space-y-2 rounded-xl bg-(--s-171325) p-2" data-ataque-graus={a.id}>
      <div className="flex flex-wrap gap-2">
        <input aria-label="Ícone" value={a.icone ?? ''} maxLength={4} onChange={e => mudarAtaque(i, { icone: e.target.value || undefined })} className={input + ' !w-14 text-center'} />
        <input aria-label="Nome do ataque" value={a.nome} maxLength={40} onChange={e => mudarAtaque(i, { nome: e.target.value })} className={input + ' flex-1'} />
        <label className="flex items-center gap-1 text-xs"><input type="checkbox" checked={!!a.distancia} onChange={e => mudarAtaque(i, { distancia: e.target.checked || undefined })} /> à distância</label>
        <button type="button" aria-label={'Remover ' + a.nome} onClick={() => set(ataques.filter((_, k) => k !== i))} className="rounded-lg px-2 text-[#f2a9c3] hover:bg-(--s-2b2140)"><Trash2 size={14} /></button>
      </div>
      {parte(a, p => mudarAtaque(i, p as Partial<AtaqueGraus>), 'Quem ataca')}
      <p className="pt-1 text-[11px] font-semibold text-white">Defesas do alvo</p>
      {a.defesas.map((df, j) => { const mudarDef = (x: Partial<DefesaGraus>) => mudarAtaque(i, { defesas: a.defesas.map((y, k) => k === j ? { ...y, ...x } : y) })
        return <div key={df.id} className="space-y-1 rounded-lg border border-(--a-3d3152) p-2">
          <div className="flex flex-wrap gap-2">
            <input aria-label="Ícone da defesa" value={df.icone ?? ''} maxLength={4} onChange={e => mudarDef({ icone: e.target.value || undefined })} className={input + ' !w-14 text-center'} />
            <input aria-label="Nome da defesa" value={df.nome} maxLength={40} onChange={e => mudarDef({ nome: e.target.value })} className={input + ' flex-1'} />
            <label className="flex items-center gap-1 text-xs"><input type="checkbox" checked={!!df.revidar} onChange={e => mudarDef({ revidar: e.target.checked || undefined })} /> lutar de volta</label>
            <button type="button" aria-label={'Remover ' + df.nome} onClick={() => mudarAtaque(i, { defesas: a.defesas.filter((_, k) => k !== j) })} className="rounded-lg px-2 text-[#f2a9c3] hover:bg-(--s-2b2140)"><Trash2 size={13} /></button>
          </div>
          {parte(df, p => mudarDef(p as Partial<DefesaGraus>), 'Quem defende')}
        </div> })}
      {a.defesas.length < 4 && <button type="button" className={botao} onClick={() => mudarAtaque(i, { defesas: [...a.defesas, { id: 'def' + Date.now().toString(36), nome: 'Defesa', atributo: a.atributo }] })}><Plus size={12} /> Defesa</button>}
      {!a.defesas.length && <p className="text-[11px] text-amber-200">Sem defesa, o ataque compara com o campo/valor “Defesa” do alvo.</p>}
    </div>)}
    {ataques.length > 0 && ataques.length < 4 && atributos.length > 0 && <button type="button" className={botao} onClick={() => set([...ataques, { id: 'atq' + Date.now().toString(36), nome: 'Novo ataque', atributo: atributos[0].id, defesas: [] }])}><Plus size={12} /> Tipo de ataque</button>}
  </div>
}
