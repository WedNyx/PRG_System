// v0.38.3 (sugestão do Leste): tamanho do token livre (0,5 a 6 casas); dono e mestre mudam.
const M='11111111-1111-4111-8111-111111111111', J='22222222-2222-4222-8222-222222222222'
const BASE=process.env.PRG_BASE || 'http://localhost:3000'; let falhas=0
async function call(quem, metodo, caminho, body){ const r=await fetch(BASE+'/api/prg/'+caminho,{method:metodo,headers:{'content-type':'application/json','x-prg-aventureiro':quem,origin:BASE},body:body===undefined?undefined:JSON.stringify(body)}); let d={}; try{d=await r.json()}catch{} return {s:r.status,d} }
function check(n,c,e){ console.log((c?'✔':'✘')+' '+n+(c?'':'  '+JSON.stringify(e).slice(0,400))); if(!c) falhas++ }

let r=await call(M,'POST','campanhas',{nome:'Tamanhos',sistema:'dnd5e-srd',modeloPadrao:'C'}); const cid=r.d.campanha.id
r=await call(M,'POST',`campanhas/${cid}/convites`,{usuario:'jogador_sol'}); await call(J,'POST','convites/'+r.d.convite.codigo,{})
await call(M,'POST','mesa/'+cid,{acao:'sessao',aberta:true})
r=await call(M,'POST','mesa/'+cid,{acao:'cena_criar',nome:'Campo',grid_cols:12,grid_rows:8}); const cena=r.d.cena.id
r=await call(J,'POST','mesa/'+cid,{acao:'token_criar',cenaId:cena,nome:'Leste'}); const tid=r.d.token.id
r=await call(M,'POST','mesa/'+cid,{acao:'token_criar',cenaId:cena,nome:'Dragão',npc:true,tamanho:2.5}); const npc=r.d.token.id
check('mestre cria token com tamanho quebrado (2,5)', r.s===201 && r.d.token.tamanho===2.5, r.d)
const tok=async id=>(await call(M,'GET','mesa/'+cid)).d.tokens.find(t=>t.id===id)

r=await call(J,'POST','mesa/'+cid,{acao:'token_editar',tokenId:tid,tamanho:1.5}); check('dono muda o tamanho do próprio token', r.s===200, r)
let t=await tok(tid); check('tamanho 1,5', t.tamanho===1.5, t)
await call(J,'POST','mesa/'+cid,{acao:'token_editar',tokenId:tid,tamanho:0.1}); t=await tok(tid); check('mínimo 0,5', t.tamanho===0.5, t)
await call(J,'POST','mesa/'+cid,{acao:'token_editar',tokenId:tid,tamanho:20}); t=await tok(tid); check('máximo 6', t.tamanho===6, t)
r=await call(J,'POST','mesa/'+cid,{acao:'token_editar',tokenId:tid,tamanho:'x'}); check('tamanho inválido é recusado', r.s===400, r)
r=await call(J,'POST','mesa/'+cid,{acao:'token_editar',tokenId:npc,tamanho:1}); check('jogador não muda o tamanho do token dos outros', r.s===403, r)
r=await call(M,'POST','mesa/'+cid,{acao:'token_editar',tokenId:tid,tamanho:3}); t=await tok(tid); check('mestre muda qualquer token', r.s===200 && t.tamanho===3, t)

console.log(falhas ? `\n${falhas} falha(s)` : '\nTudo certo.'); process.exit(falhas ? 1 : 0)
