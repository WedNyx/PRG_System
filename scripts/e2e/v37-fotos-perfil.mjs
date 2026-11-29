// v0.37.9: fotos de perfil no Storage (bucket prg-mesa, perfis/<id>/…). O perfil guarda só o endereço.
const M='11111111-1111-4111-8111-111111111111', J='22222222-2222-4222-8222-222222222222'
const BASE=process.env.PRG_BASE || 'http://localhost:3000'; let falhas=0
const FOTO1='data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAAIAAgDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDl6KKK8c/Rz//Z', FOTO2='data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAAIAAgDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDzmiiiv0c4z//Z'
async function req(quem, metodo, caminho, body){ const r=await fetch(BASE+caminho,{method:metodo,headers:{'content-type':'application/json',...(quem?{'x-prg-aventureiro':quem}:{}),origin:BASE},body:body===undefined?undefined:JSON.stringify(body)}); let d={}; try{d=await r.json()}catch{} return {s:r.status,d} }
function check(n,c,e){ console.log((c?'✔':'✘')+' '+n+(c?'':'  '+JSON.stringify(e).slice(0,300))); if(!c) falhas++ }
const REST=process.env.PRG_REST || 'http://localhost:3001/rest/v1', H={'content-type':'application/json',apikey:process.env.KEY,Authorization:'Bearer '+process.env.KEY}
const existe=async u=>(await fetch(u)).ok
const linha=async id=>(await (await fetch(REST+`/prg_public_adventurers?select=avatar&id=eq.${id}`,{headers:H})).json())[0]?.avatar

let r=await req(null,'POST','/api/aventureiros',{apelido:'Foto Teste',avatar:FOTO1,grupo:'de-fora'}); const id=r.d.perfil?.id
check('perfil novo com foto: a foto vai para o Storage', r.s===201 && typeof r.d.perfil.avatar==='string' && r.d.perfil.avatar.includes(`/prg-mesa/perfis/${id}/`), r)
const url1=r.d.perfil.avatar
check('o banco guarda só o endereço (não a foto)', (await linha(id))===url1, await linha(id))
check('a foto abre pelo endereço', await existe(url1))
r=await req(id,'PATCH','/api/aventureiros/'+id,{apelido:'Foto Teste',avatar:url1}); check('editar sem trocar a foto mantém o mesmo endereço', r.s===200 && r.d.perfil.avatar===url1, r)
r=await req(id,'PATCH','/api/aventureiros/'+id,{apelido:'Foto Teste',avatar:FOTO2}); const url2=r.d.perfil?.avatar
check('trocar a foto: endereço novo', r.s===200 && url2 && url2!==url1 && url2.includes(`/perfis/${id}/`), r)
check('a foto antiga sai do Storage', !(await existe(url1)) && await existe(url2))
r=await req(J,'PATCH','/api/aventureiros/'+J,{apelido:'Jogador Sol',avatar:url2}); check('não dá para usar a foto de outro perfil', r.s===400, r)
r=await req(id,'PATCH','/api/aventureiros/'+id,{apelido:'Foto Teste',avatar:'https://malicioso.com/a.jpg'}); check('endereço de fora é recusado', r.s===400, r)
r=await req(id,'PATCH','/api/aventureiros/'+id,{apelido:'Foto Teste',avatar:null}); check('tirar a foto apaga do Storage', r.s===200 && r.d.perfil.avatar===null && !(await existe(url2)), r)

// Perfis antigos (foto em base64 dentro do perfil) migram quando a lista abre
await fetch(REST+`/prg_public_adventurers?id=eq.${M}`,{method:'PATCH',headers:H,body:JSON.stringify({avatar:FOTO1})})
r=await req(null,'GET','/api/aventureiros'); const pm=r.d.perfis.find(p=>p.id===M)
check('foto antiga: a lista já devolve o endereço do Storage', pm?.avatar?.includes(`/prg-mesa/perfis/${M}/`), pm)
check('e o banco foi atualizado', (await linha(M))===pm?.avatar && await existe(pm.avatar))
r=await req(null,'GET','/api/aventureiros'); check('na segunda vez não migra de novo', r.d.perfis.find(p=>p.id===M)?.avatar===pm?.avatar)
check('a lista não leva nenhuma foto em base64', !JSON.stringify(r.d).includes('data:image'))
await fetch(REST+`/prg_public_adventurers?id=eq.${M}`,{method:'PATCH',headers:H,body:JSON.stringify({avatar:null})})

r=await req(id,'PATCH','/api/aventureiros/'+id,{apelido:'Foto Teste',avatar:FOTO1}); const url3=r.d.perfil.avatar
r=await req(id,'DELETE','/api/aventureiros/'+id,{confirmar:'Foto Teste'}); check('apagar o perfil apaga a foto', r.s===200 && !(await existe(url3)), r)
console.log(falhas ? `\n${falhas} falha(s)` : '\nTudo certo.'); process.exit(falhas ? 1 : 0)
