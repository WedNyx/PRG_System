// v0.38.1: permissões de desenho/áreas (ferramentas somem para o jogador sem liberação) e cor do mouse no topo da mesa.
// Uso: KEY=... NODE_PATH=$(npm root -g) node scripts/tela/mesa-permissoes.cjs <pasta>  (servidor local em :3000, banco de teste).
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { chromium } = require('playwright')
const B = 'http://localhost:3000', M = '11111111-1111-4111-8111-111111111111', J = '22222222-2222-4222-8222-222222222222', O = process.argv[2] || '.'
const call = async (q, m, c, body) => { const r = await fetch(B + '/api/prg/' + c, { method: m, headers: { 'content-type': 'application/json', 'x-prg-aventureiro': q, origin: B }, body: body && JSON.stringify(body) }); let d = {}; try { d = await r.json() } catch {} return { s: r.status, d } }
const ok = (c, m) => { if (!c) { console.log('✘ ' + m); process.exitCode = 1 } else console.log('✓ ' + m) }
;(async () => {
  let r = await call(M, 'POST', 'campanhas', { nome: 'Permissões', sistema: 'dnd5e-srd', modeloPadrao: 'C' }); const cid = r.d.campanha.id
  r = await call(M, 'POST', `campanhas/${cid}/convites`, { usuario: 'jogador_sol' }); await call(J, 'POST', 'convites/' + r.d.convite.codigo, {})
  await call(M, 'POST', 'mesa/' + cid, { acao: 'sessao', aberta: true }); await call(M, 'POST', 'mesa/' + cid, { acao: 'cena_criar', nome: 'Sala', grid_cols: 12, grid_rows: 8 })
  const b = await chromium.launch(); const erros = []
  const abrir = async (quem, url) => { const c = await b.newContext({ viewport: { width: 1366, height: 860 } }); await c.addInitScript(i => { try { localStorage.setItem('prg-aventureiro-selecionado-v1', i) } catch {} }, quem)
    const p = await c.newPage(); p.on('pageerror', e => erros.push(e.message)); await p.goto(B + url, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(3500); return p }
  const ferramenta = (p, nome) => p.getByRole('button', { name: nome }).count()
  let p = await abrir(J, '/mesa?campanha=' + cid)
  ok(await ferramenta(p, /Desenhar no mapa/) === 0 && await ferramenta(p, /Área de efeito/) === 0, 'sem liberação, o jogador não vê lápis nem área de efeito')
  await p.locator('[data-cor-mouse]').click(); await p.waitForTimeout(300)
  await p.screenshot({ path: O + '/mp-1-cor-mouse.png' })
  await p.getByRole('button', { name: 'Cor #f472b6' }).click(); await p.waitForTimeout(2500)
  r = await fetch(B + '/api/aventureiros').then(x => x.json())
  ok(r.perfis.find(x => x.id === J)?.visual?.cursor === '#f472b6', 'a cor escolhida fica salva no perfil')
  ok(await p.locator('[data-cor-mouse] path').getAttribute('fill') === '#f472b6', 'o botão mostra a cor nova')
  await p.context().close()
  // Mestre libera pelo painel
  p = await abrir(M, '/mesa?campanha=' + cid)
  ok(await ferramenta(p, /Desenhar no mapa/) === 1, 'o mestre sempre tem o lápis')
  await p.getByRole('button', { name: /^Mestre$/ }).last().click().catch(() => {}); await p.waitForTimeout(500)
  await p.getByRole('tab', { name: /Combate e descanso/ }).first().click().catch(() => {}); await p.waitForTimeout(800)
  const painel = p.locator('[data-permissoes-mesa]')
  ok(await painel.count() === 1, 'o painel do mestre tem as permissões')
  if (await painel.count()) {
    await painel.locator('[data-permissao="desenhar"]').getByRole('button', { name: /Jogador Sol/ }).click(); await p.waitForTimeout(1200)
    await painel.locator('[data-permissao="areas"]').getByLabel('Todos os jogadores').click(); await p.waitForTimeout(1200)
    await painel.screenshot({ path: O + '/mp-2-painel.png' })
  }
  await p.context().close()
  r = await call(M, 'GET', 'mesa/' + cid)
  ok(r.d.combate?.permissoes?.desenhar?.jogadores?.[0] === J && r.d.combate?.permissoes?.areas?.todos === true, 'as escolhas do painel ficam salvas')
  p = await abrir(J, '/mesa?campanha=' + cid)
  ok(await ferramenta(p, /Desenhar no mapa/) === 1 && await ferramenta(p, /Área de efeito/) === 1, 'liberado: o jogador vê o lápis e a área de efeito')
  await p.context().close()
  await call(J, 'PATCH', J, { visual: null }).catch(() => {})
  await fetch(B + '/api/aventureiros/' + J, { method: 'PATCH', headers: { 'content-type': 'application/json', 'x-prg-aventureiro': J, origin: B }, body: JSON.stringify({ visual: null }) })
  ok(!erros.length, 'sem erros ' + erros.join(' | ')); await b.close()
})()
