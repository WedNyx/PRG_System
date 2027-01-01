"""uso: mistura.py SAIDA [--musica musica.wav] [--efeitos efeitos.json] [--volume-musica -15]
efeitos.json: [{"t": 2.4, "som": "sons/voo.wav", "db": -8, "pico": true}]
t em segundos, ou "marca": "id" no lugar de t. pico=true alinha o ponto mais forte do som com o instante."""
import argparse, json, os, subprocess
import numpy as np
SR = 48000
a = argparse.ArgumentParser(); a.add_argument('saida'); a.add_argument('--musica'); a.add_argument('--efeitos'); a.add_argument('--volume-musica', type=float, default=-15)
a = a.parse_args(); L = json.load(open(f'{a.saida}/linha.json', encoding='utf8')); N = int(L['total'] * SR)
def le(p): return np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', p, '-ar', str(SR), '-ac', '2', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).copy()
g = lambda d: 10 ** (d / 20); rms = lambda x: float(np.sqrt((x ** 2).mean()) + 1e-9)
def suave(x, s): n = int(s * SR) | 1; c = np.cumsum(np.pad(x, (n // 2 + 1, n // 2))); return (c[n:] - c[:-n]) / n

voz = np.zeros((N, 2)); fala = np.zeros(N)
for f in L['falas']:
    i = int(f['t'] * SR); x = le(f"{a.saida}/{f['n']}.wav")[:N - i]; voz[i:i + len(x)] += x; fala[max(0, i - int(.12 * SR)):i + len(x)] = 1
voz *= g(-19) / rms(voz[fala > 0]); fala = suave(suave(fala, .35), .2)
mus = np.zeros((N, 2)); sfx = np.zeros((N, 2)); t = np.arange(N) / SR
if a.musica:
    x = le(a.musica); x = np.tile(x, (N // len(x) + 1, 1))[:N]; x *= g(-20) / rms(x)
    mus = x * ((g(a.volume_musica + 9) * (1 - fala) + g(a.volume_musica) * fala) * np.clip(t / 2, 0, 1) * np.clip((L['total'] - t) / 2.5, 0, 1))[:, None]
if a.efeitos:
    base = os.path.dirname(os.path.abspath(a.efeitos)); marca = {k['id']: k['t'] for k in reversed(L['marcas'])}
    for c in json.load(open(a.efeitos, encoding='utf8')):
        x = le(os.path.join(base, c['som'])) * g(c.get('db', -8)); i = int((marca[c['marca']] if 'marca' in c else c['t']) * SR)
        if c.get('pico'): i -= int(np.abs(x).max(1).argmax())
        x = x[max(0, -i):]; i = max(0, i); x = x[:max(0, N - i)]; sfx[i:i + len(x)] += x
    sfx *= (1 - .3 * fala)[:, None]
for n, x in (('voz', voz), ('música', mus), ('efeitos', sfx)): print(f'{n}: {20 * np.log10(rms(x[fala > .5])):.1f} dB durante a fala')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', 'loudnorm=I=-15:TP=-1.5:LRA=11', '-ar', str(SR), f'{a.saida}/trilha.wav'], input=(voz + mus + sfx).astype(np.float32).tobytes(), check=True)
print(f'{a.saida}/trilha.wav pronta')
