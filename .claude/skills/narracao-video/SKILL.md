---
name: narracao-video
description: Narração em português do Brasil para vídeos feitos por código, com voz natural gratuita e offline (Piper, voz "faber"), tempo de cada palavra (Whisper), mixagem de voz + música + efeitos e gravação de uma página HTML em MP4. Use quando a pessoa pedir vídeo com voz, narração, locução, personagem falando, vídeo explicativo narrado, tour de um site com voz, legenda sincronizada, ou quiser juntar voz, trilha e efeitos sonoros em um vídeo. Combina com as skills director (direção), bang-motion (movimento) e earshot (sons).
---

# Narração para vídeo

Da ideia ao MP4 com voz. A regra que organiza tudo: **a voz vem primeiro, e a imagem segue a voz.**

## Preparar (uma vez por ambiente)

```bash
bash scripts/prepara.sh ~/voz            # Piper, Whisper e a voz faber (~1 GB em disco)
bash scripts/prepara.sh ~/voz --sons     # também instala o earshot (+0,4 GB)
```

Precisa de Python 3.10+, `ffmpeg`, Node com Playwright (para gravar) e acesso a `pypi.org`, `huggingface.co` (ele redireciona para `*.hf.co`) e `github.com` (só para o earshot). Se a rede bloquear um deles, diga à pessoa qual endereço liberar. Não troque a voz por uma robótica sem avisar.

## Passo a passo

1. **Roteiro.** Escreva `roteiro.txt` (formato abaixo) e mostre à pessoa antes de gravar. Uma ideia por frase, frases curtas, jeito de conversa.
2. **Voz.** `~/voz/venv/bin/python scripts/narra.py ~/voz roteiro.txt saida/` cria uma gravação por linha e `saida/linha.json`. Rodar de novo só refaz as linhas que mudaram.
3. **Tempo das palavras.** `~/voz/venv/bin/python scripts/alinha.py ~/voz saida/` ouve a narração, põe o segundo certo em cada marca e cria `saida/legenda.srt`. Leia o que ele "ouviu": palavra comum trocada quer dizer pronúncia ruim (nomes inventados e termos em inglês ele costuma errar mesmo quando a voz acertou: confira pelo som ou pergunte à pessoa). Corrija em `pronuncia.txt` e repita o passo 2.
4. **Imagem.** Faça uma página com `window.quadro(t)`, que desenha o vídeo no segundo `t`, sem relógio nem sorteio. Cada cena entra na marca da palavra que fala dela. Para direção e movimento, use `director` e `bang-motion`.
5. **Sons.** Efeitos e música com `earshot` (ou gravações licenciadas), listados em `efeitos.json`.
6. **Mixagem.** `~/voz/venv/bin/python scripts/mistura.py saida/ --musica musica.wav --efeitos efeitos.json` cria `saida/trilha.wav`. A música abaixa sozinha quando há fala.
7. **Gravar.** `node scripts/grava.cjs video.html saida/trilha.wav video.mp4` grava quadro a quadro, em partes ao mesmo tempo.
8. **Conferir.** Olhe quadros do começo de cada cena e transcreva um trecho do MP4 final, para ter certeza de que a voz continua clara com a música.

A pasta `exemplo/` traz um roteiro e uma página pequenos que passam por todos os passos.

## Formato do roteiro

```text
# abre | Boas-vindas
Oi! Eu sou o {nome}Nyx, e vou te mostrar o site.
{aula}Na aula, você escreve o código {botao}e roda aqui mesmo.
```

- `# id | Título` começa um capítulo.
- Cada linha é uma fala. Linha vazia é ignorada.
- `{marca}` não é falada: guarda o segundo exato da palavra seguinte, para a imagem reagir nela.

`linha.json` traz `total`, `capitulos`, `marcas` (`[{t, id, fala}]`) e `falas` (`t` = começo, `d` = duração).

## Pronúncia

A voz lê português. Nomes, siglas e palavras em inglês vão em `pronuncia.txt`, ao lado do roteiro, um por linha. A legenda continua com a escrita certa.

```text
Nyx = Nícs
C# = Cê Xárp
Console.WriteLine = consôle ponto ráite láine
feedback = fídibéqui
```

Números: escreva por extenso ("cinco pontos").

## Ajustes que funcionaram

- Ritmo: `--ritmo 1.0` é calmo; `0.97` é mais animado; acima de `1.08` arrasta.
- Pausa entre falas: 0,45 s; entre capítulos: 1,1 s.
- Voz perto de -19 dB, música uns 15 dB abaixo dela durante a fala, e o vídeo todo em -15 LUFS.
- Efeitos: poucos e baixos. Um por entrada importante, com o pico no instante em que a coisa aparece.
- Vídeo longo: grave em 3 ou 4 partes ao mesmo tempo e, antes disso, confira só alguns quadros.

## Créditos

Voz: `pt_BR-faber-medium`, do projeto Piper, treinada em gravações CC0 (domínio público). É uma voz pronta: não imite a voz de uma pessoa real com esta skill.
