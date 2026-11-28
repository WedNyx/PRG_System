// v0.37.4: tentativas erradas da senha de administrador contadas no banco (valem para todos os servidores).
const BASE=process.env.PRG_BASE || 'http://localhost:3000', SENHA=process.env.ADMIN_SENHA || 'lua-roxa-teste'; let falhas=0
const REST=process.env.PRG_REST || 'http://localhost:3001/rest/v1', H={'content-type':'application/json',apikey:process.env.KEY,Authorization:'Bearer '+process.env.KEY}
async function admin(senha, ip='203.0.113.7'){ const r=await fetch(BASE+'/api/prg/admin',{method:'POST',headers:{'content-type':'application/json',origin:BASE,'x-forwarded-for':ip},body:JSON.stringify({senha,acao:'saude'})}); let d={}; try{d=await r.json()}catch{} return {s:r.status,d} }
function check(n,c,e){ console.log((c?'✔':'✘')+' '+n+(c?'':'  '+JSON.stringify(e).slice(0,300))); if(!c) falhas++ }
let r=await admin(SENHA); check('senha certa entra', r.s===200, r)
for (let i=0;i<8;i++) r=await admin('errada-'+i)
check('8 erros: senha incorreta', r.s===401, r)
r=await admin(SENHA); check('na 9ª, mesmo com a senha certa, espera 15 min', r.s===429, r)
r=await admin(SENHA,'198.51.100.9'); check('outra rede continua podendo', r.s===200, r)
const linhas=await (await fetch(REST+'/prg_admin_tentativas?select=chave,falhas',{headers:H})).json()
check('fica no banco, com o IP só em hash', Array.isArray(linhas) && linhas.some(l=>l.chave.startsWith('ip:') && l.falhas>=8) && !JSON.stringify(linhas).includes('203.0.113.7'), linhas)
await fetch(REST+'/prg_admin_tentativas?chave=neq.x',{method:'DELETE',headers:H})
console.log(falhas ? `\n${falhas} falha(s)` : '\nTudo certo.'); process.exit(falhas ? 1 : 0)
