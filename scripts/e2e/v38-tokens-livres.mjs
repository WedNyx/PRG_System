// v0.38.2 (sugestão do Leste): tokens andam livres (frações de casa), o mestre liga “Encaixar na grade” por cena e o token gira 360°.
const M='11111111-1111-4111-8111-111111111111', J='22222222-2222-4222-8222-222222222222'
const BASE=process.env.PRG_BASE || 'http://localhost:3000'; let falhas=0
async function call(quem, metodo, caminho, body){ const r=await fetch(BASE+'/api/prg/'+caminho,{method:metodo,headers:{'content-type':'application/json','x-prg-aventureiro':quem,origin:BASE},body:body===undefined?undefined:JSON.stringify(body)}); let d={}; try{d=await r.json()}catch{} return {s:r.status,d} }
function check(n,c,e){ console.log((c?'✔':'✘')+' '+n+(c?'':'  '+JSON.stringify(e).slice(0,400))); if(!c) falhas++ }

let r=await call(M,'POST','campanhas',{nome:'Mesa Livre',sistema:'dnd5e-srd',modeloPadrao:'C'}); check('campanha', r.s===201, r); const cid=r.d.campanha.id
r=await call(M,'POST',`campanhas/${cid}/convites`,{usuario:'jogador_sol'}); await call(J,'POST','convites/'+r.d.convite.codigo,{})
await call(M,'POST','mesa/'+cid,{acao:'sessao',aberta:true})
r=await call(M,'POST','mesa/'+cid,{acao:'cena_criar',nome:'Campo',grid_cols:10,grid_rows:8}); const cena=r.d.cena.id
r=await call(J,'POST','mesa/'+cid,{acao:'token_criar',cenaId:cena,nome:'Leste'}); check('jogador coloca o token', r.s===201, r); const tid=r.d.token.id
r=await call(M,'POST','mesa/'+cid,{acao:'token_criar',cenaId:cena,nome:'Lobo',npc:true,hp_max:10}); const npc=r.d.token.id
const tok=async(id,quem=J)=>(await call(quem,'GET','mesa/'+cid)).d.tokens.find(t=>t.id===id)

r=await call(J,'POST','mesa/'+cid,{acao:'token_mover',tokenId:tid,x:3.374,y:2.5}); check('move livre (frações de casa)', r.s===200, r)
let t=await tok(tid); check('o token para onde soltou (3,37; 2,5)', t.x===3.37 && t.y===2.5, t)
r=await call(J,'POST','mesa/'+cid,{acao:'token_mover',tokenId:tid,x:50,y:-3}); t=await tok(tid); check('não sai do mapa', t.x===9 && t.y===0, t)

r=await call(J,'POST','mesa/'+cid,{acao:'cena_editar',cenaId:cena,encaixar:true}); check('só o mestre liga o encaixe', r.s===403, r)
r=await call(M,'POST','mesa/'+cid,{acao:'cena_editar',cenaId:cena,encaixar:true}); check('mestre liga “Encaixar na grade”', r.s===200, r)
r=await call(J,'GET','mesa/'+cid); check('a cena diz que encaixa', r.d.cenaAtiva?.encaixar===true || r.d.cenas?.find(c=>c.id===cena)?.encaixar===true, r.d.cenaAtiva)
await call(J,'POST','mesa/'+cid,{acao:'token_mover',tokenId:tid,x:3.6,y:2.4}); t=await tok(tid); check('com encaixe, vai para a casa mais perto (4, 2)', t.x===4 && t.y===2, t)
await call(M,'POST','mesa/'+cid,{acao:'cena_editar',cenaId:cena,encaixar:false})
await call(J,'POST','mesa/'+cid,{acao:'token_mover',tokenId:tid,x:5.25,y:1.75}); t=await tok(tid); check('desligado, volta a andar livre', t.x===5.25 && t.y===1.75, t)

check('token novo começa sem giro', t.rotacao===0, t)
r=await call(J,'POST','mesa/'+cid,{acao:'token_editar',tokenId:tid,rotacao:450}); check('dono gira o próprio token', r.s===200, r)
t=await tok(tid); check('450° vira 90°', t.rotacao===90, t)
await call(J,'POST','mesa/'+cid,{acao:'token_editar',tokenId:tid,rotacao:-15}); t=await tok(tid); check('−15° vira 345°', t.rotacao===345, t)
r=await call(J,'POST','mesa/'+cid,{acao:'token_editar',tokenId:tid,rotacao:'abc'}); check('ângulo inválido é recusado', r.s===400, r)
r=await call(J,'POST','mesa/'+cid,{acao:'token_editar',tokenId:npc,rotacao:90}); check('jogador não gira o token dos outros', r.s===403, r)
r=await call(M,'POST','mesa/'+cid,{acao:'token_editar',tokenId:tid,rotacao:180}); t=await tok(tid,M); check('mestre gira qualquer token', r.s===200 && t.rotacao===180, t)

// Token novo sem casa escolhida não cai em cima de um token livre (que está “na casa” arredondada)
await call(M,'POST','mesa/'+cid,{acao:'token_mover',tokenId:npc,x:5.1,y:3.9})
r=await call(M,'POST','mesa/'+cid,{acao:'token_criar',cenaId:cena,nome:'Corvo',npc:true}); const novo=r.d.token
check('token novo vai para uma casa livre inteira', Number.isInteger(novo.x) && Number.isInteger(novo.y) && !(novo.x===5 && novo.y===4), novo)
console.log(falhas ? `\n${falhas} falha(s)` : '\nTudo certo.'); process.exit(falhas ? 1 : 0)
