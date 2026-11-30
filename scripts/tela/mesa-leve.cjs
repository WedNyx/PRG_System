// v0.38.1: Mesa leve — liga sozinha em aparelho simples, botão ⚡ no topo, preferência em Perfil › Jogabilidade.
// Uso: KEY=... NODE_PATH=$(npm root -g) node scripts/tela/mesa-leve.cjs <pasta>  (servidor local em :3000, banco de teste).
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { chromium, devices } = require('playwright')
const B = 'http://localhost:3000', M = '11111111-1111-4111-8111-111111111111', J = '22222222-2222-4222-8222-222222222222', O = process.argv[2] || '.'
const call = async (q, m, c, body) => { const r = await fetch(B + '/api/prg/' + c, { method: m, headers: { 'content-type': 'application/json', 'x-prg-aventureiro': q, origin: B }, body: body && JSON.stringify(body) }); let d = {}; try { d = await r.json() } catch {} return { s: r.status, d } }
const ok = (c, m) => { if (!c) { console.log('✘ ' + m); process.exitCode = 1 } else console.log('✓ ' + m) }
;(async () => {
  let r = await call(M, 'POST', 'campanhas', { nome: 'Mesa Leve', sistema: 'dnd5e-srd', modeloPadrao: 'C' }); const cid = r.d.campanha.id
  r = await call(M, 'POST', `campanhas/${cid}/convites`, { usuario: 'jogador_sol' }); await call(J, 'POST', 'convites/' + r.d.convite.codigo, {})
  await call(M, 'POST', 'mesa/' + cid, { acao: 'sessao', aberta: true }); await call(M, 'POST', 'mesa/' + cid, { acao: 'cena_criar', nome: 'Sala', grid_cols: 12, grid_rows: 8 })
  const b = await chromium.launch(); const erros = []
  const abrir = async (disp, prefs, nucleos) => { const c = await b.newContext(disp)
    await c.addInitScript(([i, p, n]) => { try { localStorage.setItem('prg-aventureiro-selecionado-v1', i); if (p) localStorage.setItem('prg-preferencias-v1', JSON.stringify(p)); Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => n }) } catch {} }, [J, prefs, nucleos])
    const p = await c.newPage(); p.on('pageerror', e => erros.push(e.message)); await p.goto(B + '/mesa?campanha=' + cid, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(3500); return p }
  const leve = p => p.evaluate(() => document.documentElement.dataset.mesaLeve === '1')
  let p = await abrir(devices['Pixel 7'], null, 2)
  ok(await leve(p), 'aparelho simples (2 núcleos): a mesa leve liga sozinha')
  ok(await p.locator('[data-botao-mesa-leve][aria-pressed="true"]').count() === 1, 'o botão ⚡ aparece ligado')
  await p.screenshot({ path: O + '/ml-1-celular.png' })
  await p.locator('[data-botao-mesa-leve]').click(); await p.waitForTimeout(500)
  ok(!(await leve(p)) && await p.evaluate(() => JSON.parse(localStorage.getItem('prg-preferencias-v1') || '{}').mesaLeve === false), 'tocando no ⚡: volta à mesa completa e lembra a escolha')
  await p.context().close()
  p = await abrir({ viewport: { width: 1366, height: 860 } }, null, 12)
  ok(!(await leve(p)), 'aparelho forte (12 núcleos): mesa completa por padrão')
  await p.locator('[data-botao-mesa-leve]').click(); await p.waitForTimeout(500)
  ok(await leve(p) && await p.evaluate(() => document.documentElement.dataset.efeitos === 'leves'), 'ligando no ⚡: efeitos leves na hora')
  await p.screenshot({ path: O + '/ml-2-pc.png' })
  await p.goto(B + '/central?secao=perfil&aba=jogabilidade', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(2500)
  ok(await p.evaluate(() => document.documentElement.dataset.mesaLeve === undefined), 'saindo da mesa, o resto do site volta ao normal')
  ok(await p.locator('[data-pref-mesa-leve] [role="radio"][aria-checked="true"]').innerText() === 'Sempre ligada', 'Perfil › Jogabilidade mostra “Sempre ligada”')
  await p.locator('[data-pref-mesa-leve]').screenshot({ path: O + '/ml-3-perfil.png' })
  await p.context().close()
  ok(!erros.length, 'sem erros ' + erros.join(' | ')); await b.close()
})()
