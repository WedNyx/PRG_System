// v0.37.6: transformações ligadas às opções do sistema (Akuma no Mi, raças): ficha, token na mesa e ataques da forma.
const M='11111111-1111-4111-8111-111111111111', J='22222222-2222-4222-8222-222222222222'
const BASE=process.env.PRG_BASE || 'http://localhost:3000'; let falhas=0
async function call(quem, metodo, caminho, body){ const r=await fetch(BASE+'/api/prg/'+caminho,{method:metodo,headers:{'content-type':'application/json','x-prg-aventureiro':quem,origin:BASE},body:body===undefined?undefined:JSON.stringify(body)}); let d={}; try{d=await r.json()}catch{} return {s:r.status,d} }
function check(n,c,e){ console.log((c?'✔':'✘')+' '+n+(c?'':'  '+JSON.stringify(e).slice(0,400))); if(!c) falhas++ }
const IMG='http://localhost:54321/storage/v1/object/public/prg-mesa/teste/dragao-completo.png'
const IMG_J='http://localhost:54321/storage/v1/object/public/prg-mesa/teste/meu-dragao.webp'
const def={ nome:'Two Piece de Teste', resumo:'Teste', dados:'d20', rolagem:'d20',
  campos:[{ id:'fruta', nome:'Akuma no Mi', tipo:'escolha', opcoes:[{ nome:'Nenhuma' },
    { nome:'Fruta do Dragão', origem:'inventada', formas:[
      { nome:'Dragão híbrido', nivel:'hibrida', texto:'Escamas e garras.', bonus:{ FOR:2 }, golpes:[{ nome:'Garra', expressao:'2d6+2' }] },
      { nome:'Dragão completo', nivel:'completa', imagem:IMG, custo:0, vidaMax:40, golpes:[{ nome:'Sopro', expressao:'4d8' }] } ] }] },
    { id:'raca', nome:'Raça', tipo:'escolha', opcoes:[{ nome:'Humano', origem:'canonica' }] }],
  atributos:[{ id:'FOR', nome:'Força', min:0, max:10, padrao:2 }], derivados:[], recursos:[{ id:'vida', nome:'Vida', maxFixo:30 }], listas:[] }

let r=await call(M,'POST','sistemas',{acao:'criar',definicao:def}); check('autor cria o sistema com transformações nas opções', r.s===201, r); const sid=r.d.id
r=await call(M,'GET','sistemas/'+sid); const op=(r.d.sistema?.campos ?? r.d.definicao?.campos ?? []).find(c=>c.id==='fruta')?.opcoes?.[1]
check('as formas da opção ficam salvas (com nível e imagem)', op?.formas?.length===2 && op.formas[1].imagem===IMG && op.formas[0].nivel==='hibrida' && op.origem==='inventada', r.d)
const completa=op?.formas?.[1]

r=await call(M,'POST','campanhas',{nome:'Mar Azul',sistema:sid,modeloPadrao:'C'}); check('campanha com o sistema', r.s===201, r); const cid=r.d.campanha.id
r=await call(M,'POST',`campanhas/${cid}/convites`,{usuario:'jogador_sol'}); await call(J,'POST','convites/'+r.d.convite.codigo,{})
await call(M,'POST','mesa/'+cid,{acao:'sessao',aberta:true})
r=await call(M,'POST',`campanhas/${cid}/fichas`,{tipo:'jogador',jogadorId:J,sistema:sid,nome:'Raiko'}); check('ficha do jogador', r.s===201, r); const fid=r.d.ficha.id
r=await call(M,'POST','mesa/'+cid,{acao:'cena_criar',nome:'Ilha',grid_cols:10,grid_rows:8}); const cena=r.d.cena.id
r=await call(J,'POST','mesa/'+cid,{acao:'token_criar',cenaId:cena,fichaId:fid,nome:'Raiko'}); check('jogador coloca o personagem', r.s===201, r); const tid=r.d.token.id

const salvar=async(mud)=>{ const a=await call(J,'GET','fichas/'+fid); const d={...a.d.ficha.dados,...mud(a.d.ficha.dados)}; return call(J,'PUT','fichas/'+fid,{versao:a.d.ficha.versao,dados:d}) }
r=await salvar(d=>({campos:{...d.campos,fruta:'Fruta do Dragão'}})); check('jogador escolhe a fruta', r.s===200, r)
r=await call(J,'GET','mesa/'+cid); let t=r.d.tokens.find(x=>x.id===tid)
check('sem transformar, o token não tem forma', t && !t.forma, t)

r=await salvar(d=>({marcas:{...(d.marcas??{}),forma_ativa:completa.id}})); check('jogador se transforma (forma completa)', r.s===200, r)
r=await call(J,'GET','mesa/'+cid); t=r.d.tokens.find(x=>x.id===tid)
check('o token mostra a forma e troca para a imagem dela', t?.forma?.nome==='Dragão completo' && t.forma.nivel==='completa' && t.imagem_url===IMG, t)
r=await call(M,'GET','mesa/'+cid); check('o mestre também vê o token transformado', r.d.tokens.find(x=>x.id===tid)?.forma?.nome==='Dragão completo', r.d.tokens)

r=await salvar(()=>({imagensFormas:{[completa.id]:IMG_J, falsa:'https://malicioso.com/a.png'}}))
r=await call(J,'GET','fichas/'+fid); check('a imagem própria do jogador fica salva (e a de fora não)', r.d.ficha.dados.imagensFormas?.[completa.id]===IMG_J && !r.d.ficha.dados.imagensFormas?.falsa, r.d.ficha.dados.imagensFormas)
r=await call(J,'GET','mesa/'+cid); check('o token usa a imagem que o jogador escolheu', r.d.tokens.find(x=>x.id===tid)?.imagem_url===IMG_J, r.d.tokens)

// Ataque com o golpe da forma (o mestre cria um alvo)
r=await call(M,'POST','mesa/'+cid,{acao:'token_criar',cenaId:cena,nome:'Marinheiro',hp_max:50,npc:true}); const alvo=r.d.token.id
await call(M,'POST','mesa/'+cid,{acao:'token_mover',tokenId:alvo,x:1,y:0}); await call(J,'POST','mesa/'+cid,{acao:'token_mover',tokenId:tid,x:0,y:0})
r=await call(J,'POST','mesa/'+cid,{acao:'ataque',atacante:tid,alvo,fonte:{tipo:'poder',id:'forma_'+completa.golpes[0].id},teste:null,bonus:0})
check('o golpe da forma serve como ataque na mesa', r.s===200 || r.s===201, r)

// v0.37.8: com vida própria, o token mostra a vida da forma e o dano sai dela (não da vida normal)
r=await call(J,'GET','mesa/'+cid); t=r.d.tokens.find(x=>x.id===tid)
check('v0.37.8: o token mostra a vida da forma', t?.hp_max===40 && t?.hp_atual===40, t)
const vidaNormal=(await call(J,'GET','fichas/'+fid)).d.ficha.dados.recursos?.vida?.atual
r=await call(J,'POST','mesa/'+cid,{acao:'token_editar',tokenId:tid,hp_atual:28}); check('dano de 12 no token', r.s===200, r)
r=await call(J,'GET','fichas/'+fid); check('v0.37.8: o dano saiu da vida da forma; a vida normal ficou igual', r.d.ficha.dados.marcas?.['fv_'+completa.id]===28 && r.d.ficha.dados.recursos?.vida?.atual===vidaNormal, { marcas:r.d.ficha.dados.marcas, vida:r.d.ficha.dados.recursos?.vida, vidaNormal })
r=await call(J,'GET','mesa/'+cid); check('o token mostra 28/40', r.d.tokens.find(x=>x.id===tid)?.hp_atual===28, r.d.tokens)
r=await salvar(d=>({marcas:{...(d.marcas??{}),forma_ativa:null}}))
r=await call(J,'GET','mesa/'+cid); t=r.d.tokens.find(x=>x.id===tid)
check('voltou ao normal: o token volta à imagem de antes', !t?.forma && t?.imagem_url!==IMG_J, t)
r=await salvar(d=>({campos:{...d.campos,fruta:'Nenhuma'},marcas:{...(d.marcas??{}),forma_ativa:completa.id}}))
r=await call(J,'GET','mesa/'+cid); check('forma de outra fruta não vale', !r.d.tokens.find(x=>x.id===tid)?.forma, r.d.tokens)
console.log(falhas ? `\n${falhas} falha(s)` : '\nTudo certo.'); process.exit(falhas ? 1 : 0)
