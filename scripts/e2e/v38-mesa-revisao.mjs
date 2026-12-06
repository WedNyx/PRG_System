// v0.38.4: mesa mais leve para o banco — com a revisão em mãos, o servidor responde só “igual” quando nada mudou.
const M='11111111-1111-4111-8111-111111111111', J='22222222-2222-4222-8222-222222222222'
const BASE=process.env.PRG_BASE || 'http://localhost:3000'; let falhas=0
async function call(quem, metodo, caminho, body){ const r=await fetch(BASE+'/api/prg/'+caminho,{method:metodo,headers:{'content-type':'application/json','x-prg-aventureiro':quem,origin:BASE},body:body===undefined?undefined:JSON.stringify(body)}); let d={}; try{d=await r.json()}catch{} return {s:r.status,d} }
function check(n,c,e){ console.log((c?'✔':'✘')+' '+n+(c?'':'  '+JSON.stringify(e).slice(0,400))); if(!c) falhas++ }

let r=await call(M,'POST','campanhas',{nome:'Revisões',sistema:'dnd5e-srd',modeloPadrao:'C'}); const cid=r.d.campanha.id
r=await call(M,'POST',`campanhas/${cid}/convites`,{usuario:'jogador_sol'}); await call(J,'POST','convites/'+r.d.convite.codigo,{})
await call(M,'POST','mesa/'+cid,{acao:'sessao',aberta:true})
r=await call(M,'POST','mesa/'+cid,{acao:'cena_criar',nome:'Campo',grid_cols:10,grid_rows:8}); const cena=r.d.cena.id
r=await call(M,'POST',`campanhas/${cid}/fichas`,{tipo:'jogador',jogadorId:J,sistema:'dnd5e-srd',nome:'Leste'}); const fid=r.d.ficha.id
r=await call(J,'POST','mesa/'+cid,{acao:'token_criar',cenaId:cena,fichaId:fid,nome:'Leste'}); const tid=r.d.token.id

r=await call(J,'GET','mesa/'+cid); let rev=r.d.rev
check('a mesa manda o número da revisão', typeof rev==='number' && rev>0, r.d.rev)
r=await call(J,'GET','mesa/'+cid+'?rev='+rev); check('nada mudou: responde só “igual” (pequeno)', r.d.igual===true && r.d.rev===rev && !r.d.tokens && JSON.stringify(r.d).length<200, r.d)

const mudou=async(nome, fazer)=>{ await fazer(); const x=await call(J,'GET','mesa/'+cid+'?rev='+rev); check(nome+': vem tudo de novo, com revisão nova', !x.d.igual && Array.isArray(x.d.tokens) && x.d.rev>rev, {igual:x.d.igual,rev:x.d.rev,antes:rev}); rev=x.d.rev; return x }
await mudou('mensagem no chat', ()=>call(J,'POST','mesa/'+cid,{acao:'evento',tipo:'chat',texto:'oi',visibilidade:'publica'}))
let x=await mudou('token andou', ()=>call(J,'POST','mesa/'+cid,{acao:'token_mover',tokenId:tid,x:2.5,y:3}))
check('…e a posição nova está lá', x.d.tokens.find(t=>t.id===tid)?.x===2.5, x.d.tokens)
x=await mudou('ficha mudou (vida)', async()=>{ const a=await call(J,'GET','fichas/'+fid); const d=a.d.ficha.dados; return call(J,'PUT','fichas/'+fid,{versao:a.d.ficha.versao,dados:{...d,recursos:{...d.recursos,pv:{...(d.recursos?.pv??{}),atual:3}}}}) })
await mudou('mestre mexeu na cena', ()=>call(M,'POST','mesa/'+cid,{acao:'cena_editar',cenaId:cena,encaixar:true}))
await mudou('regras de combate', ()=>call(M,'POST','mesa/'+cid,{acao:'combate_config',acerto:'automatico'}))
r=await call(J,'GET','mesa/'+cid+'?rev='+rev); check('depois disso, parado de novo: “igual”', r.d.igual===true, r.d)
r=await call(J,'GET','mesa/'+cid+'?rev=123'); check('revisão velha ou errada: vem tudo', !r.d.igual && Array.isArray(r.d.tokens), r.d)
await call(M,'POST','mesa/'+cid,{acao:'sessao',aberta:false})
r=await call(J,'GET','mesa/'+cid+'?rev='+rev); check('mestre fechou a sessão: o jogador fica sabendo (423)', r.s===423, r)
console.log(falhas ? `\n${falhas} falha(s)` : '\nTudo certo.'); process.exit(falhas ? 1 : 0)
