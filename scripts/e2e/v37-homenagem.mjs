// v0.37.7: Homenagem a Leste só para o perfil @lestedraco (o texto vem do servidor, só para ele).
const J='22222222-2222-4222-8222-222222222222', X='33333333-3333-4333-8333-333333333333'
const BASE=process.env.PRG_BASE || 'http://localhost:3000'; let falhas=0
async function call(quem, metodo, caminho, body){ const r=await fetch(BASE+'/api/prg/'+caminho,{method:metodo,headers:{'content-type':'application/json','x-prg-aventureiro':quem,origin:BASE},body:body===undefined?undefined:JSON.stringify(body)}); let d={}; try{d=await r.json()}catch{} return {s:r.status,d} }
function check(n,c,e){ console.log((c?'✔':'✘')+' '+n+(c?'':'  '+JSON.stringify(e).slice(0,300))); if(!c) falhas++ }
const REST=process.env.PRG_REST || 'http://localhost:3001/rest/v1', H={'content-type':'application/json',apikey:process.env.KEY,Authorization:'Bearer '+process.env.KEY}
const arroba=u=>fetch(REST+`/prg_public_adventurers?id=eq.${X}`,{method:'PATCH',headers:H,body:JSON.stringify({usuario:u})})
await arroba('lestedraco')
try {
  let r=await call(J,'GET','homenagem'); check('outro perfil: não é o Leste e não recebe o texto', r.s===200 && r.d.leste===false && !r.d.texto, r)
  r=await fetch(BASE+'/api/prg/homenagem'); check('sem perfil escolhido: nada', r.status===401, r.status)
  r=await call(X,'GET','homenagem'); check('o Leste é reconhecido pelo @ e recebe o texto', r.d.leste===true && r.d.texto?.length===2, r)
} finally { await arroba('nix') }
console.log(falhas ? `\n${falhas} falha(s)` : '\nTudo certo.'); process.exit(falhas ? 1 : 0)
