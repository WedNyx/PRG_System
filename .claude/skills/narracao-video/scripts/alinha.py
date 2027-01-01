"""uso: alinha.py PASTA_DA_VOZ SAIDA   põe o segundo exato em cada marca e cria a legenda"""
import difflib, json, os, re, subprocess, sys, unicodedata
import numpy as np
from faster_whisper import WhisperModel

voz, saida = os.path.expanduser(sys.argv[1]), sys.argv[2]
L = json.load(open(f'{saida}/linha.json', encoding='utf8'))
m = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=os.cpu_count() or 1, download_root=f'{voz}/whisper', local_files_only=True)
limpa = lambda s: re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode())

for f in L['falas']:
    som = np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f"{saida}/{f['n']}.wav", '-ar', '16000', '-ac', '1', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
    ouvidas = [(w.word.strip(), float(w.start)) for s in m.transcribe(som, language='pt', beam_size=2, word_timestamps=True)[0] for w in s.words]
    ouvidas = [w for w in ouvidas if limpa(w[0])]
    P = [(x.group(), x.start()) for x in re.finditer(r'\S+', f['fala']) if limpa(x.group())]; tempo = [None] * len(P)
    for tipo, i1, i2, j1, j2 in difflib.SequenceMatcher(None, [limpa(p[0]) for p in P], [limpa(w[0]) for w in ouvidas], autojunk=False).get_opcodes():
        if tipo == 'equal' or (tipo == 'replace' and i2 - i1 == j2 - j1):
            for d in range(i2 - i1): tempo[i1 + d] = ouvidas[j1 + d][1]
    falta = sum(x is None for x in tempo)
    # palavra não reconhecida: fica no lugar proporcional entre as vizinhas
    certos = [(-1, 0.0)] + [(p[1], x) for p, x in zip(P, tempo) if x is not None] + [(len(f['fala']), f['d'])]
    tempo = [x if x is not None else float(np.interp(p[1], *zip(*certos))) for p, x in zip(P, tempo)]
    for k in L['marcas']:
        if k['fala'] == f['n']:
            k['t'] = round(f['t'] + next((x for p, x in zip(P, tempo) if p[1] >= k['pos']), f['d']), 3)
    print(f"{f['n']}: {len(P) - falta}/{len(P)} palavras | ouvi: {' '.join(w[0] for w in ouvidas)}")
L['alinhado'] = True
json.dump(L, open(f'{saida}/linha.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)

def hora(t): ms = round(t * 1000); return f'{ms // 3600000:02}:{ms // 60000 % 60:02}:{ms // 1000 % 60:02},{ms % 1000:03}'
with open(f'{saida}/legenda.srt', 'w', encoding='utf8') as s:
    for i, f in enumerate(L['falas'], 1): s.write(f"{i}\n{hora(f['t'])} --> {hora(f['t'] + f['d'])}\n{f['texto']}\n\n")
