// v0.38.1: desenhar e áreas de efeito precisam da liberação do mestre; cor do mouse no perfil.
const M='11111111-1111-4111-8111-111111111111', J='22222222-2222-4222-8222-222222222222'
const BASE=process.env.PRG_BASE || 'http://localhost:3000'; let falhas=0
async function call(quem, metodo, caminho, body, raiz='/api/prg/'){ const r=await fetch(BASE+raiz+caminho,{method:metodo,headers:{'content-type':'application/json','x-prg-aventureiro':quem,origin:BASE},body:body===undefined?undefined:JSON.stringify(body)}); let d={}; try{d=await r.json()}catch{} return {s:r.status,d} }
function check(n,c,e){ console.log((c?'✔':'✘')+' '+n+(c?'':'  '+JSON.stringify(e).slice(0,300))); if(!c) falhas++ }
let r=await call(M,'POST','campanhas',{nome:'Permissões',sistema:'dnd5e-srd',modeloPadrao:'C'}); const cid=r.d.campanha.id
r=await call(M,'POST',`campanhas/${cid}/convites`,{usuario:'jogador_sol'}); await call(J,'POST','convites/'+r.d.convite.codigo,{})
await call(M,'POST','mesa/'+cid,{acao:'sessao',aberta:true})
r=await call(M,'POST','mesa/'+cid,{acao:'cena_criar',nome:'Sala',grid_cols:10,grid_rows:8}); const cena=r.d.cena.id
const desenhar=q=>call(q,'POST','mesa/'+cid,{acao:'desenho',cenaId:cena,cor:'#ff0000',pontos:[1,1,20,20]})
const area=q=>call(q,'POST','mesa/'+cid,{acao:'area_criar',cenaId:cena,area:{forma:'circulo',x:3,y:3,angulo:0,metros:3,cor:'#f97316'}})
r=await desenhar(J); check('sem liberação, o jogador não desenha', r.s===403 && /mestre/.test(r.d.erro), r)
r=await area(J); check('sem liberação, o jogador não põe área de efeito', r.s===403, r)
r=await desenhar(M); check('o mestre sempre desenha', r.s===201, r)
r=await area(M); check('o mestre sempre põe área', r.s===200 || r.s===201, r)
r=await call(J,'POST','mesa/'+cid,{acao:'combate_config',permissoes:{desenhar:{todos:true}}}); check('jogador não muda as permissões', r.s===403, r)
await call(M,'POST','mesa/'+cid,{acao:'combate_config',acerto:'automatico'})
r=await call(M,'POST','mesa/'+cid,{acao:'combate_config',permissoes:{desenhar:{jogadores:[J]},areas:{}}}); check('mestre libera desenhar só para o Jogador Sol', r.s===200 && r.d.combate.permissoes.desenhar.jogadores?.[0]===J, r)
check('liberar não apaga as outras regras de combate', r.d.combate.acerto==='automatico', r.d.combate)
r=await desenhar(J); check('liberado: o jogador desenha', r.s===201, r)
r=await area(J); check('área continua só do mestre', r.s===403, r)
r=await call(M,'POST','mesa/'+cid,{acao:'combate_config',permissoes:{desenhar:{jogadores:[J]},areas:{todos:true}}})
r=await area(J); check('áreas liberadas para todos: o jogador põe', r.s===200 || r.s===201, r)
r=await call(J,'GET','mesa/'+cid); check('a mesa manda as permissões para todos', r.d.combate?.permissoes?.areas?.todos===true && r.d.eventos.some(e=>/mudou quem pode desenhar/.test(e.texto??'')), r.d.combate)
// cor do mouse
r=await call(J,'PATCH',J,{visual:{cursor:'#f472b6'}},'/api/aventureiros/'); check('cor do mouse fica no perfil', r.d.perfil?.visual?.cursor==='#f472b6', r)
r=await call(J,'PATCH',J,{visual:{cursor:'#123456'}},'/api/aventureiros/'); check('cor fora da lista é ignorada', !r.d.perfil?.visual?.cursor, r)
await call(J,'PATCH',J,{visual:{cursor:'#f472b6'}},'/api/aventureiros/')
r=await call(M,'GET','mesa/'+cid); check('na mesa vem a cor do mouse de cada um', r.d.membros.find(m=>m.aventureiro_id===J)?.aventureiro?.cursor==='#f472b6', r.d.membros)
await call(J,'PATCH',J,{visual:null},'/api/aventureiros/')
console.log(falhas ? `\n${falhas} falha(s)` : '\nTudo certo.'); process.exit(falhas ? 1 : 0)
