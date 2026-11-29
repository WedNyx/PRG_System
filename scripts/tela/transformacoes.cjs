// v0.37.6: transformações das opções (Akuma no Mi, raças). Construtor (autor), ficha (jogador transforma, troca a imagem) e token na mesa.
// Uso: KEY=... NODE_PATH=$(npm root -g) node scripts/tela/transformacoes.cjs <pasta>  (servidor local em :3000, banco de teste; o proxy em :3001 guarda as imagens).
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { chromium, devices } = require('playwright')
// eslint-disable-next-line @typescript-eslint/no-require-imports
const fs = require('fs')
const B = 'http://localhost:3000', ST = 'http://localhost:3001/storage/v1/object/', M = '11111111-1111-4111-8111-111111111111', J = '22222222-2222-4222-8222-222222222222', O = process.argv[2] || '.'
const call = async (q, m, c, body) => { const r = await fetch(B + '/api/prg/' + c, { method: m, headers: { 'content-type': 'application/json', 'x-prg-aventureiro': q, origin: B }, body: body && JSON.stringify(body) }); let d = {}; try { d = await r.json() } catch {} return { s: r.status, d } }
const ok = (c, m) => { if (!c) { console.log('✘ ' + m); process.exitCode = 1 } else console.log('✓ ' + m) }
const enviar = async (nome, arq) => { await fetch(ST + 'prg-mesa/teste/' + nome, { method: 'POST', headers: { 'content-type': 'image/png', 'x-upsert': 'true' }, body: fs.readFileSync(arq) }); return ST + 'public/prg-mesa/teste/' + nome }
;(async () => {
  const pasta = process.env.IMGS
  const IMG_H = await enviar('hibrida.png', pasta + '/hibrida.png'), IMG_C = await enviar('completa.png', pasta + '/completa.png'), IMG_R = await enviar('retrato.png', pasta + '/retrato.png')
  const def = { nome: 'Two Piece (teste)', resumo: 'Piratas, frutas e mares.', dados: 'd20', rolagem: 'd20',
    campos: [{ id: 'raca', nome: 'Raça', tipo: 'escolha', opcoes: [{ nome: 'Humano', origem: 'canonica' }, { nome: 'Povo da Lua', origem: 'inventada', descricao: 'Asas e sangue antigo.',
      formas: [{ nome: 'Despertar Lunar', nivel: 'completa', texto: 'As asas acendem; brilha no escuro.', golpes: [{ nome: 'Rajada Lunar', expressao: '3d6' }] }] }] },
    { id: 'fruta', nome: 'Akuma no Mi', tipo: 'escolha', opcoes: [{ nome: 'Nenhuma' }, { nome: 'Fruta do Dragão', origem: 'inventada', descricao: 'Zoan mítica (inventada).',
      formas: [
        { nome: 'Dragão híbrido', nivel: 'hibrida', imagem: IMG_H, texto: 'Escamas nos braços, garras e cauda. Resiste a fogo.', deslocamento: '12 m', bonus: { FOR: 2, AGI: 1 }, golpes: [{ nome: 'Garra Dracônica', expressao: '2d6+2', custo: 1, texto: 'Corte em arco.' }] },
        { nome: 'Dragão completo', nivel: 'completa', imagem: IMG_C, custo: 3, vidaMax: 60, texto: 'Vira um dragão enorme. Voa.', bonus: { FOR: 4, AGI: -1 }, golpes: [{ nome: 'Sopro Flamejante', expressao: '4d8', custo: 2 }, { nome: 'Voo', texto: 'Voa 30 m por turno.' }] }] }] }],
    atributos: [{ id: 'FOR', nome: 'Força', min: 0, max: 10, padrao: 3 }, { id: 'AGI', nome: 'Agilidade', min: 0, max: 10, padrao: 2 }, { id: 'MEN', nome: 'Mente', min: 0, max: 10, padrao: 2 }],
    derivados: [], recursos: [{ id: 'vida', nome: 'Vida', maxFixo: 30 }, { id: 'essencia', nome: 'Essência', maxFixo: 10 }], listas: [{ id: 'anotacoes', nome: 'Anotações' }] }
  let r = await call(M, 'POST', 'sistemas', { acao: 'criar', definicao: def }); ok(r.s === 201, 'sistema criado'); const sid = r.d.id
  r = await call(M, 'POST', 'campanhas', { nome: 'Grand Line', sistema: sid, modeloPadrao: 'C' }); const cid = r.d.campanha.id
  r = await call(M, 'POST', `campanhas/${cid}/convites`, { usuario: 'jogador_sol' }); await call(J, 'POST', 'convites/' + r.d.convite.codigo, {})
  await call(M, 'POST', 'mesa/' + cid, { acao: 'sessao', aberta: true })
  r = await call(M, 'POST', `campanhas/${cid}/fichas`, { tipo: 'jogador', jogadorId: J, sistema: sid, nome: 'Raiko' }); const fid = r.d.ficha.id
  { const a = await call(J, 'GET', 'fichas/' + fid); await call(J, 'PUT', 'fichas/' + fid, { versao: a.d.ficha.versao, dados: { ...a.d.ficha.dados, retrato: IMG_R, campos: { ...a.d.ficha.dados.campos, fruta: 'Fruta do Dragão', raca: 'Povo da Lua' }, recursos: { ...a.d.ficha.dados.recursos, essencia: { atual: 10 } } } }) }
  r = await call(M, 'POST', 'mesa/' + cid, { acao: 'cena_criar', nome: 'Ilha', grid_cols: 12, grid_rows: 8 }); const cena = r.d.cena.id
  r = await call(J, 'POST', 'mesa/' + cid, { acao: 'token_criar', cenaId: cena, fichaId: fid, nome: 'Raiko' }); const tid = r.d.token.id
  await call(J, 'POST', 'mesa/' + cid, { acao: 'token_mover', tokenId: tid, x: 4, y: 3 })
  r = await call(M, 'POST', 'mesa/' + cid, { acao: 'token_criar', cenaId: cena, nome: 'Marinheiro', hp_max: 20, npc: true, cor: '#60a5fa' }); await call(M, 'POST', 'mesa/' + cid, { acao: 'token_mover', tokenId: r.d.token.id, x: 7, y: 3 })

  const b = await chromium.launch(); const erros = []
  const abrir = async (quem, disp, url) => {
    const c = await b.newContext(disp); await c.addInitScript(i => { try { localStorage.setItem('prg-aventureiro-selecionado-v1', i) } catch {} }, quem)
    const p = await c.newPage(); p.on('pageerror', e => erros.push(e.message)); p.on('dialog', d => d.accept())
    await p.goto(B + url, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(3200); return p
  }
  // 1) Construtor (autor, computador): opção com as transformações
  let p = await abrir(M, { viewport: { width: 1366, height: 900 } }, '/sistemas/criar?id=' + sid)
  await p.getByRole('button', { name: '🪪 Campos de identidade' }).click(); await p.waitForTimeout(600)
  const ed = p.locator('[data-editor-formas]').filter({ hasText: /\(2\)/ }).first()
  ok(await ed.count() === 1, 'construtor: a Fruta do Dragão mostra as 2 transformações')
  if (await ed.count()) { await ed.scrollIntoViewIfNeeded(); await p.waitForTimeout(300)
    await ed.screenshot({ path: O + '/tf-1-construtor.png' }) }
  await p.context().close()

  // 2) Ficha (jogador, celular): Transformações → transformar na completa → camada no Principal
  for (const [nome, disp] of [['celular', devices['Pixel 7']], ['pc', { viewport: { width: 1366, height: 900 } }]]) {
    p = await abrir(J, disp, '/ficha?nuvem=' + fid)
    const secao = async re => { await p.locator('nav[aria-label="Seções da ficha"] button').filter({ hasText: re }).first().click(); await p.waitForTimeout(900) }
    await secao(/Transforma/)
    ok(await p.locator('[data-forma-sistema]').count() === 3, `${nome}: as 3 transformações (fruta + raça) aparecem`)
    await p.screenshot({ path: `${O}/tf-2-${nome}-formas.png`, fullPage: nome === 'celular' })
    if (nome === 'celular') {
      await p.locator('section[aria-label="Transformação: Dragão completo"]').getByRole('button', { name: /Transformar/ }).click(); await p.waitForTimeout(1500)
      ok(await p.locator('[data-forma-atual]').getByText('Dragão completo').count() === 1, 'celular: transformou (e pagou 3 de essência)')
    }
    if (nome === 'celular') {
      // v0.37.8: transformado, o teste de Força usa a da forma (3 + 4 = 7) e a rolagem mostra o nome da forma
      await secao(/Atributos/)
      await p.locator('[data-bloco="teste"] button').filter({ hasText: /^FOR/ }).first().click(); await p.waitForTimeout(2500)
      ok(await p.getByText(/Força · Dragão completo/).count() > 0 && await p.locator('[data-bloco="teste"] button').filter({ hasText: /^FOR \+7/ }).count() === 1, 'celular: o teste de Força usa a Força da forma (+7)')
      await p.screenshot({ path: `${O}/tf-6-teste-forma.png` })
      await p.keyboard.press('Escape'); await p.waitForTimeout(500)
    }
    await secao(/Principal/)
    ok(await p.locator('[data-camada-forma]').count() === 1, `${nome}: a forma aparece por cima da ficha no Principal`)
    await p.locator('[data-camada-forma]').scrollIntoViewIfNeeded(); await p.waitForTimeout(300)
    await p.screenshot({ path: `${O}/tf-3-${nome}-camada.png` })
    ok(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth <= 1), `${nome}: sem rolagem para o lado`)
    await p.context().close()
  }
  r = await call(J, 'GET', 'fichas/' + fid); ok(r.d.ficha.dados.recursos.essencia.atual === 7, 'a essência caiu de 10 para 7')

  // 3) Mesa (mestre, computador): token com a imagem da forma e o selo
  p = await abrir(M, { viewport: { width: 1366, height: 860 } }, '/mesa?campanha=' + cid)
  ok(await p.locator('[data-selo-forma]').count() === 1, 'mesa: o token ganhou o selo da forma')
  const bg = await p.locator('[data-selo-forma]').locator('xpath=..').locator('div[title="Raiko"]').evaluate(e => getComputedStyle(e).backgroundImage).catch(() => '')
  ok(bg.includes('completa.png'), 'mesa: o token usa a imagem da forma completa')
  await p.screenshot({ path: O + '/tf-4-mesa.png' })
  await p.locator('div[title="Raiko"]').click(); await p.waitForTimeout(900)
  ok(await p.locator('[data-token-forma]').count() === 1, 'mesa: a janela do token diz que está transformado')
  await p.screenshot({ path: O + '/tf-5-mesa-token.png' })
  await p.context().close()
  ok(!erros.length, 'sem erros ' + erros.join(' | '))
  await b.close()
})()
