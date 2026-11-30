// v0.38.0: ataques do N.O.V.A na mesa (graus de dado): curta/longa distância, defesa escolhida pelo alvo, empate = metade, lutar de volta.
const M='11111111-1111-4111-8111-111111111111', J='22222222-2222-4222-8222-222222222222'
const BASE=process.env.PRG_BASE || 'http://localhost:3000'; let falhas=0
async function call(quem, metodo, caminho, body){ const r=await fetch(BASE+'/api/prg/'+caminho,{method:metodo,headers:{'content-type':'application/json','x-prg-aventureiro':quem,origin:BASE},body:body===undefined?undefined:JSON.stringify(body)}); let d={}; try{d=await r.json()}catch{} return {s:r.status,d} }
function check(n,c,e){ console.log((c?'✔':'✘')+' '+n+(c?'':'  '+JSON.stringify(e).slice(0,500))); if(!c) falhas++ }
const fis=[{ id:'FIS', nome:'Físico', min:0, max:12, padrao:6 },{ id:'PSI', nome:'Psicológico', min:0, max:12, padrao:6 }]
const modelo={ ataques:[
  { id:'curta', nome:'Curta distância', icone:'⚔️', atributo:'FIS', pericia:'luta corporal', defesas:[
    { id:'aguentar', nome:'Aguentar', atributo:'FIS', pericia:'fortitude' }, { id:'desviar', nome:'Desviar', atributo:'FIS', pericia:'reflexos' }, { id:'revidar', nome:'Lutar de volta', atributo:'FIS', pericia:'luta corporal', revidar:true }] },
  { id:'distancia', nome:'Longa distância', icone:'🏹', atributo:'FIS', pericia:'pontaria', distancia:true, defesas:[{ id:'desviar_d', nome:'Desviar', atributo:'FIS', pericia:'reflexos' }] } ] }
const def={ nome:'NOVA Duelo', resumo:'Teste', rolagem:'graus', graus:{ lados:[4,6,8,10,12], zero:4, inicialPericia:4 }, atributos:fis,
  pericias:{ modo:'valor', titulo:'Vivências', livres:true, total:'VALOR', lista:[{ id:'luta', nome:'luta corporal', atributo:'FIS' },{ id:'fortitude', nome:'fortitude', atributo:'FIS' },{ id:'reflexos', nome:'reflexos', atributo:'FIS' },{ id:'pontaria', nome:'pontaria', atributo:'FIS' }] },
  campos:[], derivados:[], recursos:[{ id:'vida', nome:'Vida', maxFixo:200 }], listas:[], combateGraus:modelo }
let r=await call(M,'POST','sistemas',{acao:'criar',definicao:def}); const sid=r.d.id
r=await call(M,'GET','sistemas/'+sid); check('o sistema guarda os tipos de ataque', r.d.sistema?.combateGraus?.ataques?.length===2, r.d.sistema?.combateGraus)
r=await call(M,'POST','campanhas',{nome:'Duelo',sistema:sid,modeloPadrao:'C'}); const cid=r.d.campanha.id
r=await call(M,'POST',`campanhas/${cid}/convites`,{usuario:'jogador_sol'}); await call(J,'POST','convites/'+r.d.convite.codigo,{})
await call(M,'POST','mesa/'+cid,{acao:'sessao',aberta:true}); await call(M,'POST','mesa/'+cid,{acao:'combate_config',acerto:'automatico'})
const preencher=async(quem,fid,dados)=>{ const a=await call(quem,'GET','fichas/'+fid); return call(quem,'PUT','fichas/'+fid,{versao:a.d.ficha.versao,dados:{...a.d.ficha.dados,...dados}}) }
r=await call(M,'POST',`campanhas/${cid}/fichas`,{tipo:'jogador',jogadorId:J,sistema:sid,nome:'Heroína'}); const fj=r.d.ficha.id
await preencher(J,fj,{atributos:{FIS:10,PSI:6},pericias:{luta:8,fortitude:4,reflexos:6,pontaria:6},recursos:{vida:{atual:200,max:200}}})
r=await call(M,'POST',`campanhas/${cid}/fichas`,{tipo:'npc',sistema:sid,nome:'Bandido'}); const fn=r.d.ficha.id
await preencher(M,fn,{atributos:{FIS:8,PSI:6},pericias:{luta:6,fortitude:6,reflexos:4,pontaria:4},recursos:{vida:{atual:200,max:200}}})
r=await call(M,'POST','mesa/'+cid,{acao:'cena_criar',nome:'Beco',grid_cols:20,grid_rows:6}); const cena=r.d.cena.id
r=await call(J,'POST','mesa/'+cid,{acao:'token_criar',cenaId:cena,fichaId:fj,nome:'Heroína'}); const tj=r.d.token.id
r=await call(M,'POST','mesa/'+cid,{acao:'token_criar',cenaId:cena,fichaId:fn,nome:'Bandido'}); const tn=r.d.token.id
await call(J,'POST','mesa/'+cid,{acao:'token_mover',tokenId:tj,x:0,y:0}); await call(M,'POST','mesa/'+cid,{acao:'token_mover',tokenId:tn,x:1,y:0})
r=await call(J,'GET','mesa/'+cid+'?fichas=1'); const minha=r.d.fichas?.find(f=>f.id===fj)
check('a mesa mostra os tipos de ataque com os dados da ficha', minha?.combate?.modosAtaque?.map(m=>m.expressao).join()==='1d10+1d8,1d10+1d6', minha?.combate?.modosAtaque)
const vidaDe=async(tid)=>(await call(M,'GET','mesa/'+cid)).d.tokens.find(t=>t.id===tid)?.hp_atual

// 1) Curta distância: o Bandido (NPC) escolhe a defesa
const antes=await vidaDe(tn)
r=await call(J,'POST','mesa/'+cid,{acao:'ataque',atacante:tj,alvo:tn,dano:'2d6',modo:'curta'}); let ev=r.d.evento
check('ataque curto já sai rolado (1d10+1d8) e espera a defesa', ev?.expressao==='1d10+1d8' && ev?.dados?.status==='defesa' && ev.dados.duelo.opcoes.length===3, ev)
check('as defesas vêm com os dados do alvo', ev.dados.duelo.opcoes.map(o=>o.expressao).join()==='1d8+1d6,1d8+1d4,1d8+1d6', ev.dados.duelo.opcoes)
r=await call(J,'POST','mesa/'+cid,{acao:'ataque_defesa',eventoId:ev.id,defesa:'desviar'}); check('o jogador não escolhe a defesa do NPC', r.s===403, r)
r=await call(M,'POST','mesa/'+cid,{acao:'ataque_defesa',eventoId:ev.id,defesa:'desviar'}); let dd=r.d.dados
const esperado={acerta:dd?.dano?.total, empate:dd?.dano?.total, defende:0}[dd?.duelo?.desfecho]
check('mestre escolhe Desviar: rola 1d8+1d4 e resolve', r.s===200 && dd.duelo.defesa.expressao==='1d8+1d4' && ['acerta','empate','defende'].includes(dd.duelo.desfecho), r)
check('o desfecho bate com os totais', dd.duelo.desfecho===(ev.total>dd.duelo.defesa.total?'acerta':ev.total===dd.duelo.defesa.total?'empate':'defende'), dd.duelo)
check('o dano saiu da vida do alvo', await vidaDe(tn)===antes-(esperado??0), { antes, depois: await vidaDe(tn), esperado })
r=await call(M,'POST','mesa/'+cid,{acao:'ataque_defesa',eventoId:ev.id,defesa:'aguentar'}); check('não dá para defender duas vezes', r.s===409, r)

// 2) Longa distância: uma defesa só (Desviar) resolve na hora
await call(M,'POST','mesa/'+cid,{acao:'token_mover',tokenId:tn,x:8,y:0})
r=await call(J,'POST','mesa/'+cid,{acao:'ataque',atacante:tj,alvo:tn,dano:'1d8',modo:'distancia'}); ev=r.d.evento
check('longa distância: Físico + pontaria contra Desviar, resolvido na hora', ev?.expressao==='1d10+1d6' && ev.dados.duelo.defesa?.expressao==='1d8+1d4' && ev.dados.status!=='defesa', ev?.dados)

// 3) Lutar de volta: o Bandido ataca a Heroína, e ela (dona do token) escolhe lutar de volta
await call(M,'POST','mesa/'+cid,{acao:'token_mover',tokenId:tn,x:1,y:0})
let revidou=false, empatou=false
for (let i=0;i<12 && !revidou;i++) {
  const vj=await vidaDe(tj), vn=await vidaDe(tn)
  r=await call(M,'POST','mesa/'+cid,{acao:'ataque',atacante:tn,alvo:tj,dano:'1d4',modo:'curta'}); ev=r.d.evento
  r=await call(J,'POST','mesa/'+cid,{acao:'ataque_defesa',eventoId:ev.id,defesa:'revidar'}); dd=r.d.dados
  if (r.s!==200) { check('a dona do token escolhe a defesa', false, r); break }
  if (dd.duelo.desfecho==='revida') { revidou=true
    check('lutou de volta e venceu: o dano vai para quem atacou', dd.danoEm?.id===tn && await vidaDe(tn)===vn-dd.dano.total && await vidaDe(tj)===vj, { dd, vn, vj, agoraN: await vidaDe(tn) }) }
  if (dd.duelo.desfecho==='empate') { empatou=true; check('empate: metade do dano', dd.dano.total<=2 && await vidaDe(tj)===vj-dd.dano.total, dd) }
}
check('em algumas tentativas, a Heroína (d10+d8 contra d8+d6) revida', revidou, null)
console.log(empatou ? '(houve empate nesta rodada)' : '(sem empate nesta rodada)')
console.log(falhas ? `\n${falhas} falha(s)` : '\nTudo certo.'); process.exit(falhas ? 1 : 0)
