"""uso: narra.py PASTA_DA_VOZ roteiro.txt SAIDA [--ritmo 1.0] [--pausa 0.45] [--pausa-capitulo 1.1] [--inicio 0.5]"""
import argparse, json, os, re, subprocess, wave
from concurrent.futures import ThreadPoolExecutor

a = argparse.ArgumentParser()
a.add_argument('voz'); a.add_argument('roteiro'); a.add_argument('saida')
a.add_argument('--ritmo', type=float, default=1.0); a.add_argument('--pausa', type=float, default=0.45)
a.add_argument('--pausa-capitulo', type=float, default=1.1); a.add_argument('--inicio', type=float, default=0.5)
a = a.parse_args()
voz = os.path.abspath(os.path.expanduser(a.voz)); os.makedirs(a.saida, exist_ok=True)

trocas = []
pron = os.path.join(os.path.dirname(os.path.abspath(a.roteiro)), 'pronuncia.txt')
if os.path.exists(pron):
    for l in open(pron, encoding='utf8'):
        if '=' in l and not l.startswith('//'):
            k, v = l.rsplit('=', 1); trocas.append((k.strip(), v.strip()))
trocas.sort(key=lambda x: -len(x[0]))

def falado(t):
    for k, v in trocas:
        t = re.sub(r'(?<!\w)' + re.escape(k) + r'(?!\w)', lambda m: v, t, flags=re.I)
    return t

falas, capitulos = [], []
for l in open(a.roteiro, encoding='utf8'):
    l = l.strip()
    if not l: continue
    if l.startswith('#'):
        i, _, t = l[1:].partition('|'); capitulos.append({'id': i.strip(), 'titulo': (t or i).strip()}); continue
    if not capitulos: capitulos.append({'id': 'video', 'titulo': 'Vídeo'})
    c = capitulos[-1]['id']; escrito = fala = ''; marcas = []
    for p in re.split(r'(\{[^}]*\})', l):
        if p.startswith('{'): marcas.append([len(fala), p[1:-1]])
        else: escrito += p; fala += falado(p)
    n = sum(f['cap'] == c for f in falas) + 1
    falas.append({'n': f'{c}-{n}', 'cap': c, 'texto': ' '.join(escrito.split()), 'fala': fala, '_m': marcas})
assert falas, 'roteiro vazio'

def grava(f):
    w = f"{a.saida}/{f['n']}.wav"; nota = f"{a.saida}/{f['n']}.txt"; chave = f"{a.ritmo}|{f['fala']}"
    if not (os.path.exists(w) and os.path.exists(nota) and open(nota, encoding='utf8').read() == chave):
        r = subprocess.run([f'{voz}/venv/bin/piper', '-m', f'{voz}/pt_BR-faber-medium.onnx', '--length-scale', str(a.ritmo), '--sentence-silence', '0.26', '-f', w], input=f['fala'], text=True, capture_output=True)
        if r.returncode: raise SystemExit(f"a voz falhou em {f['n']}: {r.stderr[-400:]}")
        open(nota, 'w', encoding='utf8').write(chave)
    with wave.open(w) as x: f['d'] = round(x.getnframes() / x.getframerate(), 3)
with ThreadPoolExecutor(min(4, os.cpu_count() or 1)) as e: list(e.map(grava, falas))

t, antes, marcas = a.inicio, None, []
for f in falas:
    if antes: t += a.pausa if f['cap'] == antes else a.pausa_capitulo
    if f['cap'] != antes: next(c for c in capitulos if c['id'] == f['cap'])['t'] = round(t, 3)
    f['t'] = round(t, 3); t += f['d']; antes = f['cap']
    for pos, i in f['_m']: marcas.append({'t': round(f['t'] + f['d'] * pos / max(1, len(f['fala'])), 3), 'id': i, 'fala': f['n'], 'pos': pos})
    del f['_m']
json.dump({'total': round(t + 1.5, 3), 'alinhado': False, 'capitulos': [c for c in capitulos if 't' in c], 'marcas': marcas, 'falas': falas}, open(f'{a.saida}/linha.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print(f"{len(falas)} falas, {t + 1.5:.1f} s no total. Agora rode alinha.py para o tempo exato das marcas.")
