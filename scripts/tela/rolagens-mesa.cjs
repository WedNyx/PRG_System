// v0.38.1: rolagens não travam a tela; com a ficha aberta na mesa, as dos outros ficam num cartão pequeno no canto.
// E no N.O.V.A (graus), rolar uma vivência rola junto o atributo dela.
// Uso: KEY=... NODE_PATH=$(npm root -g) node scripts/tela/rolagens-mesa.cjs <pasta>  (servidor local em :3000, banco de teste).
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { chromium } = require('playwright')
const B = 'http://localhost:3000', M = '11111111-1111-4111-8111-111111111111', J = '22222222-2222-4222-8222-222222222222', O = process.argv[2] || '.'
const call = async (q, m, c, body) => { const r = await fetch(B + '/api/prg/' + c, { method: m, headers: { 'content-type': 'application/json', 'x-prg-aventureiro': q, origin: B }, body: body && JSON.stringify(body) }); let d = {}; try { d = await r.json() } catch {} return { s: r.status, d } }
const ok = (c, m) => { if (!c) { console.log('✘ ' + m); process.exitCode = 1 } else console.log('✓ ' + m) }
;(async () => {
  const def = { nome: 'NOVA rolagens', resumo: 'Teste', rolagem: 'graus', graus: { lados: [4, 6, 8, 10, 12], zero: 4, inicialPericia: 4 },
    atributos: [{ id: 'FIS', nome: 'Físico', min: 0, max: 12, padrao: 6 }, { id: 'PSI', nome: 'Psicológico', min: 0, max: 12, padrao: 6 }],
    pericias: { modo: 'valor', titulo: 'Vivências', livres: true, total: 'VALOR', lista: [{ id: 'luta', nome: 'luta corporal', atributo: 'FIS' }, { id: 'investigacao', nome: 'investigação', atributo: 'PSI' }] },
    campos: [], derivados: [], recursos: [{ id: 'vida', nome: 'Vida', maxFixo: 20 }], listas: [] }
  let r = await call(M, 'POST', 'sistemas', { acao: 'criar', definicao: def }); const sid = r.d.id
  r = await call(M, 'POST', 'campanhas', { nome: 'Rolagens', sistema: sid, modeloPadrao: 'C' }); const cid = r.d.campanha.id
  r = await call(M, 'POST', `campanhas/${cid}/convites`, { usuario: 'jogador_sol' }); await call(J, 'POST', 'convites/' + r.d.convite.codigo, {})
  await call(M, 'POST', 'mesa/' + cid, { acao: 'sessao', aberta: true }); await call(M, 'POST', 'mesa/' + cid, { acao: 'cena_criar', nome: 'Sala', grid_cols: 12, grid_rows: 8 })
  r = await call(M, 'POST', `campanhas/${cid}/fichas`, { tipo: 'jogador', jogadorId: J, sistema: sid, nome: 'Íris' }); const fj = r.d.ficha.id
  { const a = await call(J, 'GET', 'fichas/' + fj); await call(J, 'PUT', 'fichas/' + fj, { versao: a.d.ficha.versao, dados: { ...a.d.ficha.dados, atributos: { FIS: 8, PSI: 6 }, pericias: { luta: 6, investigacao: 4 } } }) }
  const b = await chromium.launch(); const erros = []
  const c = await b.newContext({ viewport: { width: 1366, height: 860 } }); await c.addInitScript(i => { try { localStorage.setItem('prg-aventureiro-selecionado-v1', i); localStorage.setItem('prg-preferencias-v1', JSON.stringify({ mesaLeve: false })) } catch {} }, J)
  const p = await c.newPage(); p.on('pageerror', e => erros.push(e.message)); await p.goto(B + '/mesa?campanha=' + cid, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(3500)
  // 1) Rolagem de outra pessoa sem ficha aberta: cartão no meio, mas a tela continua tocável
  await call(M, 'POST', 'mesa/' + cid, { acao: 'evento', tipo: 'rolagem', expressao: '1d20+3', texto: 'Percepção', personagem: 'Mestra' })
  await p.waitForTimeout(5500)
  const bloqueia = await p.evaluate(() => { const el = document.elementFromPoint(innerWidth / 2, 120); return !!el && getComputedStyle(el).position === 'fixed' && el.getAttribute('aria-hidden') === 'true' && getComputedStyle(el).pointerEvents !== 'none' })
  ok(!bloqueia, 'a rolagem dos outros não trava a tela (o fundo deixa tocar)')
  await p.waitForTimeout(6000)
  // 2) Ficha aberta: a rolagem dos outros vira um cartão pequeno no canto
  await p.getByRole('button', { name: /minha ficha aqui/i }).first().click(); await p.waitForTimeout(4000)
  await call(M, 'POST', 'mesa/' + cid, { acao: 'evento', tipo: 'rolagem', expressao: '2d6', texto: 'Dano do goblin', personagem: 'Goblin' })
  const viu = await p.locator('[data-rolagem-discreta]').waitFor({ timeout: 7000 }).then(() => true, () => false)
  ok(viu && await p.locator('[data-rolagem-discreta]').count() === 1, 'com a ficha aberta, a rolagem do outro aparece pequena no canto')
  await p.screenshot({ path: O + '/rm-1-discreta.png' })
  const noIframe = await p.evaluate(() => { const f = document.querySelector('iframe'); if (!f) return false; const r = f.getBoundingClientRect(); return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === f })
  ok(noIframe, 'a ficha continua tocável enquanto a rolagem aparece')
  // 3) Na ficha (N.O.V.A): rolar a vivência rola o atributo junto
  const f = p.frameLocator('iframe')
  await f.locator('nav[aria-label="Seções da ficha"] button').filter({ hasText: /Atribut|Vivên/ }).first().click(); await p.waitForTimeout(1200)
  await f.getByRole('button', { name: 'Rolar luta corporal' }).click(); await p.waitForTimeout(3500)
  r = await call(M, 'GET', 'mesa/' + cid); const ev = r.d.eventos.filter(x => x.tipo === 'rolagem').at(-1)
  ok(ev?.expressao === '1d8+1d6' && /Físico \+ luta corporal/.test(ev?.texto ?? ''), 'rolar “luta corporal” rola Físico d8 + luta corporal d6 e vai para a mesa')
  await p.screenshot({ path: O + '/rm-2-vivencia.png' })
  ok(await p.locator('[data-rolagem-discreta]').count() === 0, 'a minha rolagem não aparece repetida por cima da ficha')
  await c.close()
  ok(!erros.length, 'sem erros ' + erros.join(' | ')); await b.close()
})()
