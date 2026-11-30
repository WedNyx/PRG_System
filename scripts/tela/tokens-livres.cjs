// v0.38.2 (sugestão do Leste): arrastar o token livre (sem pular de casa em casa), girar pela alça ↻ (Shift = 15°),
// ângulo exato na janela do token e “Encaixar na grade” do mestre.
// Uso: KEY=... NODE_PATH=$(npm root -g) node scripts/tela/tokens-livres.cjs <pasta>  (servidor local em :3000, banco de teste com a migração 043).
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { chromium, devices } = require('playwright')
const B = 'http://localhost:3000', M = '11111111-1111-4111-8111-111111111111', J = '22222222-2222-4222-8222-222222222222', O = process.argv[2] || '.'
const call = async (q, m, c, body) => { const r = await fetch(B + '/api/prg/' + c, { method: m, headers: { 'content-type': 'application/json', 'x-prg-aventureiro': q, origin: B }, body: body && JSON.stringify(body) }); let d = {}; try { d = await r.json() } catch {} return { s: r.status, d } }
const ok = (c, m) => { if (!c) { console.log('✘ ' + m); process.exitCode = 1 } else console.log('✓ ' + m) }
;(async () => {
  let r = await call(M, 'POST', 'campanhas', { nome: 'Campo Aberto', sistema: 'dnd5e-srd', modeloPadrao: 'C' }); const cid = r.d.campanha.id
  r = await call(M, 'POST', `campanhas/${cid}/convites`, { usuario: 'jogador_sol' }); await call(J, 'POST', 'convites/' + r.d.convite.codigo, {})
  await call(M, 'POST', 'mesa/' + cid, { acao: 'sessao', aberta: true })
  r = await call(M, 'POST', 'mesa/' + cid, { acao: 'cena_criar', nome: 'Campo', grid_cols: 12, grid_rows: 8 }); const cena = r.d.cena.id
  r = await call(J, 'POST', 'mesa/' + cid, { acao: 'token_criar', cenaId: cena, nome: 'Leste', cor: '#f59e0b' }); const tid = r.d.token.id
  await call(J, 'POST', 'mesa/' + cid, { acao: 'token_mover', tokenId: tid, x: 3, y: 3 })
  r = await call(M, 'POST', 'mesa/' + cid, { acao: 'token_criar', cenaId: cena, nome: 'Lobo', npc: true, cor: '#60a5fa' }); const npc = r.d.token.id
  await call(M, 'POST', 'mesa/' + cid, { acao: 'token_mover', tokenId: npc, x: 8, y: 4 })
  const tok = async id => (await call(M, 'GET', 'mesa/' + cid)).d.tokens.find(t => t.id === id)

  const b = await chromium.launch(); const erros = []
  const abrir = async (quem, disp) => { const c = await b.newContext(disp); await c.addInitScript(i => { try { localStorage.setItem('prg-aventureiro-selecionado-v1', i) } catch {} }, quem)
    const p = await c.newPage(); p.on('pageerror', e => erros.push(e.message)); await p.goto(B + '/mesa?campanha=' + cid, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(3500); return p }

  // 1) Jogador no computador: arrasta o token um pedaço de casa
  let p = await abrir(J, { viewport: { width: 1366, height: 860 } })
  const token = p.locator('[data-token="Leste"]')
  let bx = await token.boundingBox(); const lado = bx.width
  await p.mouse.move(bx.x + lado / 2, bx.y + lado / 2); await p.mouse.down()
  for (let i = 1; i <= 10; i++) { await p.mouse.move(bx.x + lado / 2 + lado * 1.4 * i / 10, bx.y + lado / 2 + lado * 0.5 * i / 10); await p.waitForTimeout(16) }
  await p.mouse.up(); await p.waitForTimeout(1800)
  let t = await tok(tid)
  ok(Math.abs(t.x - 4.4) < 0.15 && Math.abs(t.y - 3.5) < 0.15, `arrastou livre: parou em (${t.x}; ${t.y}), não pulou para a casa`)
  // 2) A alça aparece no meu token (e não no do lobo); girar arrastando em volta
  const alca = token.locator('[data-alca-giro]')
  ok(await alca.isVisible() && await p.locator('[data-token="Lobo"] [data-alca-giro]').count() === 0, 'a alça ↻ aparece no meu token e não no dos outros')
  bx = await token.boundingBox(); const cx = bx.x + bx.width / 2, cy = bx.y + bx.height / 2
  const ab = await alca.boundingBox()
  await p.mouse.move(ab.x + ab.width / 2, ab.y + ab.height / 2); await p.mouse.down()
  for (let i = 1; i <= 8; i++) { const a = (45 + (100 - 45) * i / 8) * Math.PI / 180; await p.mouse.move(cx + 60 * Math.sin(a), cy - 60 * Math.cos(a)); await p.waitForTimeout(16) }
  ok(await p.getByText(/^(99|100|101)°$/).count() === 1, 'enquanto gira, mostra o ângulo (~100°)')
  await p.screenshot({ path: O + '/tl-1-girando.png', clip: { x: cx - 160, y: cy - 120, width: 320, height: 240 } })
  await p.mouse.up(); await p.waitForTimeout(1800)
  t = await tok(tid); ok(Math.abs(t.rotacao - 100) <= 1, `girou livre: ${t.rotacao}° (ficou salvo)`)
  // 3) Com Shift: de 15 em 15
  const ab2 = await alca.boundingBox()
  await p.mouse.move(ab2.x + ab2.width / 2, ab2.y + ab2.height / 2); await p.keyboard.down('Shift'); await p.mouse.down()
  for (let i = 1; i <= 6; i++) { const a = (100 + 97 * i / 6) * Math.PI / 180; await p.mouse.move(cx + 60 * Math.sin(a), cy - 60 * Math.cos(a)); await p.waitForTimeout(16) }
  await p.mouse.up(); await p.keyboard.up('Shift'); await p.waitForTimeout(1800)
  t = await tok(tid); ok(t.rotacao % 15 === 0 && Math.abs(t.rotacao - 195) <= 15, `com Shift gira de 15 em 15 (${t.rotacao}°)`)
  ok(Number(await token.getAttribute('data-rotacao')) === t.rotacao, 'o token aparece girado')
  // 4) Ângulo exato na janela do token
  await token.locator('div[title="Leste"]').click(); await p.waitForTimeout(900)
  const campo = p.getByLabel('Ângulo do token (graus)')
  ok(await campo.count() === 1, 'a janela do token tem o campo do ângulo')
  await campo.fill('270'); await campo.press('Enter'); await p.waitForTimeout(1800)
  await p.locator('[data-giro-token]').screenshot({ path: O + '/tl-2-janela.png' })
  t = await tok(tid); ok(t.rotacao === 270, 'ângulo exato: 270°')
  // v0.38.3: tamanho — campo na janela e alça ⤡ do canto
  ok(await p.locator('[data-tamanho-token]').count() === 1, 'a janela do token tem o tamanho')
  await p.getByRole('button', { name: 'Grande' }).click(); await p.waitForTimeout(1800)
  t = await tok(tid); ok(t.tamanho === 2, 'tamanho pronto: Grande (2 casas)')
  await p.locator('[data-tamanho-token]').screenshot({ path: O + '/tl-6-tamanho-janela.png' })
  await p.keyboard.press('Escape'); await p.waitForTimeout(300)
  await p.mouse.click(5, 300); await p.waitForTimeout(200)
  await token.locator('div[title="Leste"]').hover(); await p.waitForTimeout(300)
  const canto = token.locator('[data-alca-tamanho]'); const cb = await canto.boundingBox(); bx = await token.boundingBox()
  const casa = bx.width / 2
  await p.mouse.move(cb.x + cb.width / 2, cb.y + cb.height / 2); await p.mouse.down()
  for (let i = 1; i <= 8; i++) { const alvo = 2 - (2 - 1.5) * i / 8; await p.mouse.move(bx.x + casa * alvo, bx.y + casa * alvo); await p.waitForTimeout(16) }
  ok(await p.getByText(/^1,[4-5]\d* casas$/).count() === 1, 'enquanto muda, mostra o tamanho (~1,5 casas)')
  await p.screenshot({ path: O + '/tl-7-tamanho.png', clip: { x: bx.x - 120, y: bx.y - 90, width: 320, height: 260 } })
  await p.mouse.up(); await p.waitForTimeout(1800)
  t = await tok(tid); ok(Math.abs(t.tamanho - 1.5) <= 0.05, `alça do canto: tamanho livre (${t.tamanho})`)
  ok(Math.abs((await token.boundingBox()).width - casa * t.tamanho) < 2, 'o token aparece com o tamanho novo')
  await p.context().close()

  // 5) Mestre: liga “Encaixar na grade” (Névoa e luz) e o arrasto volta a pular de casa em casa
  p = await abrir(M, { viewport: { width: 1366, height: 860 } })
  await p.getByRole('button', { name: /^Mestre$/ }).last().click().catch(() => {}); await p.waitForTimeout(500)
  await p.getByRole('tab', { name: /Névoa e luz/ }).first().click().catch(() => {}); await p.waitForTimeout(800)
  const chk = p.locator('[data-encaixar]')
  ok(await chk.count() === 1, 'o mestre tem “Encaixar na grade”')
  await chk.click(); await p.waitForTimeout(1800)
  await chk.locator('xpath=..').screenshot({ path: O + '/tl-3-encaixar.png' })
  r = await call(M, 'GET', 'mesa/' + cid); ok(r.d.cenaAtiva?.encaixar === true, 'a cena ficou encaixando')
  await p.context().close(); p = await abrir(M, { viewport: { width: 1366, height: 860 } })
  const lobo = p.locator('[data-token="Lobo"]'); bx = await lobo.boundingBox()
  await p.mouse.move(bx.x + bx.width / 2, bx.y + bx.height / 2); await p.mouse.down()
  for (let i = 1; i <= 10; i++) { await p.mouse.move(bx.x + bx.width / 2 - bx.width * 1.3 * i / 10, bx.y + bx.height / 2 + bx.height * 0.4 * i / 10); await p.waitForTimeout(16) }
  await p.mouse.up(); await p.waitForTimeout(1800)
  t = await tok(npc); ok(t.x === 7 && t.y === 4, `com encaixe, parou numa casa inteira (${t.x}; ${t.y})`)
  await p.screenshot({ path: O + '/tl-4-mestre.png' })
  await p.context().close()

  // 6) Celular: o jogador vê o token girado e a alça depois de tocar nele
  p = await abrir(J, devices['Pixel 7'])
  const tk = p.locator('[data-token="Leste"]')
  ok(Number(await tk.getAttribute('data-rotacao')) === 270, 'celular: o token aparece girado (270°)')
  await p.screenshot({ path: O + '/tl-5-celular.png' })
  ok(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth <= 1), 'celular: sem rolagem para o lado')
  await p.context().close()
  ok(!erros.length, 'sem erros ' + erros.join(' | ')); await b.close()
})()
