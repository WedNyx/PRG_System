// v0.37.10: sistemas com graus de dado (ex.: Projeto N.O.V.A) na mesa — iniciativa e ataque com os dados da ficha.
const M='11111111-1111-4111-8111-111111111111', J='22222222-2222-4222-8222-222222222222'
const BASE=process.env.PRG_BASE || 'http://localhost:3000'; let falhas=0
async function call(quem, metodo, caminho, body){ const r=await fetch(BASE+'/api/prg/'+caminho,{method:metodo,headers:{'content-type':'application/json','x-prg-aventureiro':quem,origin:BASE},body:body===undefined?undefined:JSON.stringify(body)}); let d={}; try{d=await r.json()}catch{} return {s:r.status,d} }
function check(n,c,e){ console.log((c?'✔':'✘')+' '+n+(c?'':'  '+JSON.stringify(e).slice(0,400))); if(!c) falhas++ }
const def={ nome:'Graus na Mesa', resumo:'Teste', rolagem:'graus', graus:{ lados:[4,6,8,10,12], zero:4, inicialPericia:4 },
  atributos:[{ id:'FIS', nome:'Físico', min:0, max:12, padrao:6 },{ id:'PSI', nome:'Psicológico', min:0, max:12, padrao:6 }],
  pericias:{ modo:'valor', titulo:'Vivências', livres:true, total:'VALOR', lista:[{ id:'luta', nome:'luta corporal', atributo:'FIS' },{ id:'iniciativa', nome:'iniciativa', atributo:'FIS' }] },
  campos:[{ id:'defesa', nome:'defesa', tipo:'numero', padrao:6 }], derivados:[], recursos:[{ id:'vida', nome:'Vida', maxFixo:20 }], listas:[] }
let r=await call(M,'POST','sistemas',{acao:'criar',definicao:def}); const sid=r.d.id
r=await call(M,'POST','campanhas',{nome:'Mesa dos Graus',sistema:sid,modeloPadrao:'C'}); const cid=r.d.campanha.id
r=await call(M,'POST',`campanhas/${cid}/convites`,{usuario:'jogador_sol'}); await call(J,'POST','convites/'+r.d.convite.codigo,{})
await call(M,'POST','mesa/'+cid,{acao:'sessao',aberta:true})
r=await call(M,'POST',`campanhas/${cid}/fichas`,{tipo:'jogador',jogadorId:J,sistema:sid,nome:'Nova'}); const fid=r.d.ficha.id
{ const a=await call(J,'GET','fichas/'+fid); await call(J,'PUT','fichas/'+fid,{versao:a.d.ficha.versao,dados:{...a.d.ficha.dados,atributos:{FIS:8,PSI:12},pericias:{luta:6,iniciativa:4},recursos:{vida:{atual:20}}}}) }
r=await call(M,'POST','mesa/'+cid,{acao:'cena_criar',nome:'Rua',grid_cols:10,grid_rows:6}); const cena=r.d.cena.id
r=await call(J,'POST','mesa/'+cid,{acao:'token_criar',cenaId:cena,fichaId:fid,nome:'Nova'}); const tj=r.d.token.id
r=await call(M,'POST','mesa/'+cid,{acao:'token_criar',cenaId:cena,nome:'Capanga',hp_max:30,npc:true}); const tn=r.d.token.id
await call(J,'POST','mesa/'+cid,{acao:'token_mover',tokenId:tj,x:0,y:0}); await call(M,'POST','mesa/'+cid,{acao:'token_mover',tokenId:tn,x:1,y:0})
r=await call(M,'POST','mesa/'+cid,{acao:'combate_preparar',tokens:[{tokenId:tn,bonus:0}]}); check('mestre começa o combate', r.s===200||r.s===201, r)
r=await call(J,'POST','mesa/'+cid,{acao:'iniciativa_entrar',tokenId:tj}); check('jogador entra no combate', r.s===200, r)
r=await call(J,'GET','mesa/'+cid); const aviso=r.d.eventos.filter(e=>/entrou no combate/.test(e.texto??'')).at(-1)?.texto ?? ''
check('a iniciativa rola Físico + vivência Iniciativa (1d8+1d4), não 1d20 nem dado fixo', /\(1d8\+1d4:/.test(aviso), aviso)
const vi=r.d.mesa.iniciativa.find(x=>x.tokenId===tj)?.valor; check('valor da iniciativa entre 2 e 12', vi>=2 && vi<=12, vi)
r=await call(J,'POST','mesa/'+cid,{acao:'ataque',atacante:tj,alvo:tn,dano:'1d6'}); check('ataque sem escolher teste', r.s===200||r.s===201, r)
check('o ataque usa Físico + luta corporal (1d8+1d6)', r.d.evento?.expressao==='1d8+1d6', r.d.evento)
r=await call(J,'POST','mesa/'+cid,{acao:'ataque',atacante:tj,alvo:tn,dano:'1d6',teste:'combo:PSI:luta'}); check('combinação sem sentido (Psicológico + luta) não existe mais', r.d.evento?.expressao!=='1d12+1d6', r.d.evento)
console.log(falhas ? `\n${falhas} falha(s)` : '\nTudo certo.'); process.exit(falhas ? 1 : 0)
