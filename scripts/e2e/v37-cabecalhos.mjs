// v0.37.5: cabeçalhos de segurança em páginas e na API.
const BASE=process.env.PRG_BASE || 'http://localhost:3000'; let falhas=0
function check(n,c,e){ console.log((c?'✔':'✘')+' '+n+(c?'':'  '+JSON.stringify(e).slice(0,300))); if(!c) falhas++ }
for (const caminho of ['/portal', '/central', '/api/version']) {
  const r=await fetch(BASE+caminho,{redirect:'manual'}), h=Object.fromEntries(r.headers)
  check(`${caminho}: não pode ser embrulhado por outro site`, /frame-ancestors 'self'/.test(h['content-security-policy']||'') && h['x-frame-options']==='SAMEORIGIN', h)
  check(`${caminho}: nosniff, referrer e permissões`, h['x-content-type-options']==='nosniff' && h['referrer-policy']==='strict-origin-when-cross-origin' && /camera=\(\)/.test(h['permissions-policy']||''), h)
  check(`${caminho}: não anuncia o servidor`, !h['x-powered-by'], h['x-powered-by'])
}
console.log(falhas ? `\n${falhas} falha(s)` : '\nTudo certo.'); process.exit(falhas ? 1 : 0)
