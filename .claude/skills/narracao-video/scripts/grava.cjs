// uso: node grava.cjs video.html trilha.wav video.mp4 [--tamanho 1920x1080] [--fps 30] [--partes 3] [--quadro 2.5,8 previa.png]
// a página define window.quadro(t) e pode ter window.pronto (promessa). O total vem do tamanho da trilha.
const { chromium } = require('playwright'), { spawn, execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
const A = process.argv.slice(2), op = (n, d) => { const i = A.indexOf('--' + n); return i < 0 ? d : A[i + 1]; };
const [pagina, trilha, saida] = A, [w, h] = op('tamanho', '1920x1080').split('x').map(Number), fps = +op('fps', 30), K = +op('partes', 3);
const abre = async b => {
  const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', e => { console.error('ERRO na página:', e.message); process.exitCode = 1; });
  await p.goto(/^https?:/.test(pagina) ? pagina : 'file://' + path.resolve(pagina)); await p.evaluate(async () => { await document.fonts.ready; await window.pronto; if (!window.quadro) throw new Error('falta window.quadro(t)'); }); return p;
};
const fim = f => new Promise((ok, erro) => f.on('close', c => c ? erro(new Error('ffmpeg saiu com ' + c)) : ok()));
(async () => {
  const b = await chromium.launch(), total = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', trilha]);
  if (A.includes('--quadro')) { // só confere alguns instantes, sem gravar
    const p = await abre(b), base = A[A.indexOf('--quadro') + 2] || 'previa.png';
    for (const t of op('quadro').split(',')) { await p.evaluate(t => window.quadro(t), +t); const f = base.replace(/\.png$/, `-${t}.png`); await p.screenshot({ path: f }); console.log(f); }
    return b.close();
  }
  const N = Math.round(total * fps), tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'video-'));
  await Promise.all([...Array(K)].map(async (_, k) => {
    const p = await abre(b), ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', fps, '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', `${tmp}/${k}.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] }), acabou = fim(ff);
    for (let i = Math.floor(N * k / K), z = Math.floor(N * (k + 1) / K); i < z; i++) { await p.evaluate(t => window.quadro(t), i / fps); if (!ff.stdin.write(await p.screenshot({ type: 'jpeg', quality: 93 }))) await new Promise(r => ff.stdin.once('drain', r)); }
    ff.stdin.end(); await acabou;
  }));
  await b.close(); fs.writeFileSync(`${tmp}/lista.txt`, [...Array(K)].map((_, k) => `file '${k}.mp4'`).join('\n'));
  await fim(spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', `${tmp}/lista.txt`, '-i', trilha, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', '-shortest', saida], { stdio: 'inherit' }));
  fs.rmSync(tmp, { recursive: true }); console.log(`${saida}: ${N} quadros, ${total.toFixed(1)} s`);
})().catch(e => { console.error(e.message); process.exit(1); });
