// v0.38.0: combate de graus de dado (N.O.V.A) — construtor, ficha com vivências por atributo, janela de ataque e defesa na mesa.
// Uso: KEY=... NODE_PATH=$(npm root -g) node scripts/tela/duelo-graus.cjs <pasta>  (servidor local em :3000, banco de teste).
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { chromium, devices } = require('playwright')
const B = 'http://localhost:3000', M = '11111111-1111-4111-8111-111111111111', J = '22222222-2222-4222-8222-222222222222', O = process.argv[2] || '.'
const call = async (q, m, c, body) => { const r = await fetch(B + '/api/prg/' + c, { method: m, headers: { 'content-type': 'application/json', 'x-prg-aventureiro': q, origin: B }, body: body && JSON.stringify(body) }); let d = {}; try { d = await r.json() } catch {} return { s: r.status, d } }
const ok = (c, m) => { if (!c) { console.log('✘ ' + m); process.exitCode = 1 } else console.log('✓ ' + m) }
;(async () => {
  const def = { nome: 'N.O.V.A (teste)', resumo: 'Teste', rolagem: 'graus', graus: { lados: [4, 6, 8, 10, 12], zero: 4, inicialPericia: 4 },
    atributos: [{ id: 'FIS', nome: 'Físico', min: 0, max: 12, padrao: 6 }, { id: 'PSI', nome: 'Psicológico', min: 0, max: 12, padrao: 6 }, { id: 'ALM', nome: 'Alma', min: 0, max: 12, padrao: 6 }],
    pericias: { modo: 'valor', titulo: 'Vivências', livres: true, total: 'VALOR', lista: [{ id: 'luta', nome: 'luta corporal', atributo: 'FIS' }, { id: 'fortitude', nome: 'fortitude', atributo: 'FIS' }, { id: 'reflexos', nome: 'reflexos', atributo: 'FIS' }, { id: 'pontaria', nome: 'pontaria', atributo: 'FIS' }, { id: 'investigacao', nome: 'investigação', atributo: 'PSI' }, { id: 'labia', nome: 'lábia', atributo: 'ALM' }] },
    campos: [], derivados: [], recursos: [{ id: 'vida', nome: 'Vida', maxFixo: 40 }], listas: [] }
  let r = await call(M, 'POST', 'sistemas', { acao: 'criar', definicao: def }); const sid = r.d.id
  const b = await chromium.launch(); const erros = []
  const abrir = async (quem, disp, url) => { const c = await b.newContext(disp); await c.addInitScript(i => { try { localStorage.setItem('prg-aventureiro-selecionado-v1', i) } catch {} }, quem)
    const p = await c.newPage(); p.on('pageerror', e => erros.push(e.message)); p.on('dialog', d => d.accept()); await p.goto(B + url, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(3200); return p }
  // 1) Construtor: o autor usa o modelo e salva
  let p = await abrir(M, { viewport: { width: 1366, height: 900 } }, '/sistemas/criar?id=' + sid)
  await p.getByRole('button', { name: /Ataques na mesa/ }).click(); await p.waitForTimeout(400)
  await p.getByRole('button', { name: /Usar o modelo/ }).click(); await p.waitForTimeout(400)
  ok(await p.locator('[data-ataque-graus]').count() === 2, 'construtor: o modelo traz curta e longa distância')
  await p.locator('[data-editor-combate-graus]').screenshot({ path: O + '/dg-1-construtor.png' })
  await p.getByRole('button', { name: 'Salvar' }).click(); await p.waitForTimeout(1800); await p.context().close()
  r = await call(M, 'GET', 'sistemas/' + sid); ok(r.d.sistema?.combateGraus?.ataques?.length === 2, 'construtor: salvo no sistema')

  r = await call(M, 'POST', 'campanhas', { nome: 'Beco Escuro', sistema: sid, modeloPadrao: 'C' }); const cid = r.d.campanha.id
  r = await call(M, 'POST', `campanhas/${cid}/convites`, { usuario: 'jogador_sol' }); await call(J, 'POST', 'convites/' + r.d.convite.codigo, {})
  await call(M, 'POST', 'mesa/' + cid, { acao: 'sessao', aberta: true }); await call(M, 'POST', 'mesa/' + cid, { acao: 'combate_config', acerto: 'automatico' })
  const preencher = async (quem, fid, dados) => { const a = await call(quem, 'GET', 'fichas/' + fid); return call(quem, 'PUT', 'fichas/' + fid, { versao: a.d.ficha.versao, dados: { ...a.d.ficha.dados, ...dados } }) }
  r = await call(M, 'POST', `campanhas/${cid}/fichas`, { tipo: 'jogador', jogadorId: J, sistema: sid, nome: 'Íris' }); const fj = r.d.ficha.id
  await preencher(J, fj, { atributos: { FIS: 10, PSI: 6, ALM: 8 }, pericias: { luta: 8, fortitude: 4, reflexos: 6, pontaria: 6, investigacao: 8, labia: 4 }, periciasExtras: [{ id: 'x_furtiva', nome: 'furtividade', atributo: 'FIS' }], recursos: { vida: { atual: 40 } } })
  r = await call(M, 'POST', `campanhas/${cid}/fichas`, { tipo: 'npc', sistema: sid, nome: 'Capanga' }); const fn = r.d.ficha.id
  await preencher(M, fn, { atributos: { FIS: 8, PSI: 4, ALM: 4 }, pericias: { luta: 6, fortitude: 6, reflexos: 4 }, recursos: { vida: { atual: 40 } } })
  r = await call(M, 'POST', 'mesa/' + cid, { acao: 'cena_criar', nome: 'Beco', grid_cols: 12, grid_rows: 8 }); const cena = r.d.cena.id
  r = await call(J, 'POST', 'mesa/' + cid, { acao: 'token_criar', cenaId: cena, fichaId: fj, nome: 'Íris' }); const tj = r.d.token.id
  r = await call(M, 'POST', 'mesa/' + cid, { acao: 'token_criar', cenaId: cena, fichaId: fn, nome: 'Capanga' }); const tn = r.d.token.id
  await call(J, 'POST', 'mesa/' + cid, { acao: 'token_mover', tokenId: tj, x: 4, y: 3 }); await call(M, 'POST', 'mesa/' + cid, { acao: 'token_mover', tokenId: tn, x: 5, y: 3 })

  // 2) Ficha: vivências agrupadas por atributo
  p = await abrir(J, devices['Pixel 7'], '/ficha?nuvem=' + fj)
  await p.locator('nav[aria-label="Seções da ficha"] button').filter({ hasText: /Atribut|Vivên/ }).first().click(); await p.waitForTimeout(900)
  ok(await p.locator('[data-grupo-vivencias]').count() === 3, 'ficha: vivências em 3 grupos (Físico, Psicológico, Alma)')
  ok(await p.locator('[data-grupo-vivencias="FIS"]').getByText('furtividade').count() === 1, 'ficha: a vivência criada pelo jogador fica no Físico')
  await p.locator('[data-grupo-vivencias="FIS"]').scrollIntoViewIfNeeded(); await p.screenshot({ path: O + '/dg-2-ficha-vivencias.png' })
  await p.context().close()

  // 3) Mesa (jogadora): janela de ataque com os dois tipos
  p = await abrir(J, { viewport: { width: 1366, height: 860 } }, '/mesa?campanha=' + cid)
  await p.locator('div[title="Íris"]').click(); await p.waitForTimeout(800)
  await p.getByRole('button', { name: /Atacar/ }).first().click(); await p.waitForTimeout(800)
  ok(await p.locator('[data-modos-ataque] button[aria-pressed]').count() === 2, 'mesa: a janela mostra Curta e Longa distância')
  await p.screenshot({ path: O + '/dg-3-janela.png' })
  await p.context().close()

  // 4) Mesa (jogadora): o Capanga ataca e ela escolhe a defesa
  r = await call(M, 'POST', 'mesa/' + cid, { acao: 'ataque', atacante: tn, alvo: tj, dano: '1d6', modo: 'curta' })
  p = await abrir(J, { viewport: { width: 1366, height: 860 } }, '/mesa?campanha=' + cid)
  ok(await p.locator('[data-defesas-pendentes]').count() === 1, 'mesa: aparece o aviso para escolher a defesa')
  await p.screenshot({ path: O + '/dg-4-defesa.png' })
  await p.locator('[data-defesas-pendentes] button').filter({ hasText: 'Lutar de volta' }).click(); await p.waitForTimeout(2500)
  ok(await p.locator('[data-defesas-pendentes]').count() === 0, 'mesa: depois de escolher, o aviso some')
  await p.screenshot({ path: O + '/dg-5-resultado.png' })
  await p.waitForTimeout(5000); await p.getByRole('tab', { name: /Combate/ }).click().catch(() => p.getByText('Combate').first().click()); await p.waitForTimeout(800)
  ok(await p.locator('[data-duelo]').count() >= 1, 'chat: o cartão mostra ataque, defesa e resultado')
  await p.screenshot({ path: O + '/dg-6-chat.png' })
  await p.context().close()
  ok(!erros.length, 'sem erros ' + erros.join(' | '))
  await b.close()
})()
