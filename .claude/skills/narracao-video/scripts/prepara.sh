#!/usr/bin/env bash
# uso: prepara.sh PASTA [--sons]   instala a voz, o ouvido e (opcional) os sons
set -euo pipefail
P="${1:?diga a pasta, por exemplo ~/voz}"; mkdir -p "$P"; P="$(cd "$P" && pwd)"
command -v ffmpeg >/dev/null || { echo "Falta o ffmpeg (Ubuntu: apt-get install -y ffmpeg)"; exit 1; }
[ -x "$P/venv/bin/python" ] || python3 -m venv "$P/venv"
"$P/venv/bin/pip" install -q --disable-pip-version-check "piper-tts>=1.5,<2" "faster-whisper>=1.2,<2" numpy
B=https://huggingface.co/rhasspy/piper-voices/resolve/main/pt/pt_BR/faber/medium
for f in pt_BR-faber-medium.onnx pt_BR-faber-medium.onnx.json; do
  [ -s "$P/$f" ] || { curl -fsSL --retry 3 --retry-delay 5 -o "$P/$f.parte" "$B/$f" && mv "$P/$f.parte" "$P/$f"; }
done
# download comum, pelo mesmo endereço da voz (algumas redes bloqueiam o acelerado)
HF_HUB_DISABLE_XET=1 "$P/venv/bin/python" - "$P" <<'PY'
import sys
from faster_whisper import WhisperModel
WhisperModel('small', device='cpu', compute_type='int8', download_root=sys.argv[1] + '/whisper')
PY
if [ "${2:-}" = "--sons" ]; then
  [ -x "$P/sons/bin/python" ] || python3 -m venv "$P/sons"
  "$P/sons/bin/pip" install -q --disable-pip-version-check "earshot @ git+https://github.com/Leonxlnx/earshot@613c867"
  echo "Sons: $P/sons/bin/earshot make \"a soft whoosh\" -o voo.wav"
fi
echo "Pronto em $P"
