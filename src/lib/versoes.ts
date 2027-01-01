/**
 * Histórico de versões mostrado em /novidades. A versão atual é a do package.json.
 * Ao publicar uma atualização: aumente "version" no package.json e adicione uma entrada no topo.
 */
export type Versao = { versao: string; data: string; titulo: string; itens: string[] }

/** Versão no formato definido pela plataforma: MAIOR.MENOR.REVISÃO.
 * Revisão varia de 0 a 10; menor de 0 a 99; só então sobe a maior.
 * Exemplos: 0.0.10 -> 0.1.0, 0.99.10 -> 1.0.0.
 */
export function proximaVersao(atual: string): string {
  const match = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.exec(atual)
  if (!match) throw new Error('Versão inválida; use MAIOR.MENOR.REVISÃO.')
  let [maior, menor, revisao] = match.slice(1).map(Number)
  if (![maior, menor, revisao].every(Number.isSafeInteger) || menor > 99 || revisao > 10)
    throw new Error('Faixa inválida: menor até 99, revisão até 10.')
  revisao += 1
  if (revisao > 10) { revisao = 0; menor += 1 }
  if (menor > 99) { menor = 0; maior += 1 }
  if (!Number.isSafeInteger(maior)) throw new Error('Versão acima do limite seguro.')
  return `${maior}.${menor}.${revisao}`
}

export function versaoValida(versao: string): boolean {
  try { return proximaVersao(versao).length > 0 } catch { return false }
}

export const VERSOES: Versao[] = [
  {
    versao: '0.38.5', data: '2026-12-30',
    titulo: 'Mais economia de saída na mesa',
    itens: [
      'O mestre via a lista de cenas inteira (paredes, névoa revelada, camadas) a cada atualização da mesa, mesmo das cenas que não estão em jogo. Agora só a cena ativa vai inteira; as outras aparecem só com nome, para a lista "Cenas" do mestre.',
      'Quando o tempo real cai (rede instável, celular trocando de conexão), a mesa buscava tudo de novo a cada 4 segundos por pessoa conectada; numa sessão longa e cheia de gente, isso somava bastante. Agora é a cada 15 segundos.',
    ],
  },
  {
    versao: '0.38.4', data: '2026-12-06',
    titulo: 'Mesa mais leve para o servidor e arsenal com comidas',
    itens: [
      'A mesa gastava muita “saída” do banco: cada jogador baixava a mesa inteira (cenas, tokens, chat, fichas e o sistema) a cada poucos segundos, mesmo sem nada mudar. Agora a mesa pergunta só se algo mudou; quando nada mudou, a resposta é minúscula. Quando muda, vem tudo como antes.',
      'A vida dos tokens ligados a fichas não baixa mais a ficha inteira a cada atualização: só quando a ficha muda. O sistema autoral também fica guardado por 1 minuto no servidor.',
      'As playlists da mesa conferem novidades a cada 60 segundos e só com a aba visível.',
      'Imagens novas (mapas, tokens, retratos) ficam guardadas no navegador por muito mais tempo, sem baixar de novo a cada sessão.',
      'O rodapé da página inicial mostra a versão certa logo de cara (antes aparecia “v0.33.8” por um instante).',
      'Arsenal pronto maior: três ambientações novas — Piratas e mares, Oriental e ninjas, e Comidas e bebidas (mais de 50 comidas e bebidas, de ração de viagem a lámen e pizza) — e mais armas, equipamentos e comidas nas ambientações que já existiam. Comidas são consumíveis; algumas trazem uma rolagem ao usar, que o mestre decide se cura ou dá outro efeito.',
    ],
  },
  {
    versao: '0.38.3', data: '2026-12-01',
    titulo: 'Tamanho do token livre (sugestão do Leste)',
    itens: [
      'Mude o tamanho do token arrastando a alça ⤡ do canto: livre de 0,5 a 6 casas (por exemplo, 1,5). Segurando Shift, ou com “Encaixar na grade” ligado na cena, muda de casa em casa. Os outros veem o token crescer ao vivo.',
      'Na janela do token: tamanhos prontos (Miúdo, Médio, Grande, Enorme, Colossal) ou o número exato.',
      'Agora o dono do token também muda o tamanho do próprio token, não só o mestre.',
      'Paredes, visão, névoa e áreas de efeito levam em conta o tamanho novo, mesmo quebrado.',
    ],
  },
  {
    versao: '0.38.2', data: '2026-12-01',
    titulo: 'Tokens livres e girando 360° (sugestão do Leste)',
    itens: [
      'Os tokens agora andam livres pelo mapa: param exatamente onde você soltar, em vez de pular de casa em casa. Para os outros, o token desliza junto com o seu dedo ou mouse.',
      'O mestre pode ligar “Encaixar na grade” em Mestre › Névoa e luz, para a cena voltar a andar de casa em casa.',
      'Gire os tokens 360°: arraste a alça ↻ que aparece no token (segure Shift para girar de 15 em 15°) ou digite o ângulo exato na janela do token. O dono do token e o mestre podem girar; uma setinha mostra para onde ele está virado.',
      'Alcance dos ataques, névoa, visão e áreas de efeito continuam funcionando com os tokens livres; o alcance conta pela casa mais perto.',
    ],
  },
  {
    versao: '0.38.1', data: '2026-12-01',
    titulo: 'Mesa mais leve, mouses coloridos e fluidos, e permissões de desenho',
    itens: [
      'Nova “⚡ Mesa leve”: sem dados 3D, confetes, vidro desfocado, sombras grandes e animações contínuas. Liga sozinha em celulares e computadores mais simples, e qualquer um pode ligar ou desligar no botão ⚡ do topo da mesa ou em Perfil › Jogabilidade.',
      'Os dados 3D ficaram mais leves: as sombras só aparecem em aparelhos fortes. Nos testes, a animação ficou com quase o dobro de quadros.',
      'A mesa não redesenha tudo quando nada mudou desde a última atualização. A lista de fichas também não recarrega a cada mensagem do chat, só quando algo do combate muda.',
      'Mouses mais fluidos: os mouses dos outros deslizam até a posição nova em vez de pular, param no lugar certo e somem quando a pessoa para de mexer. Também deixaram de redesenhar a mesa inteira a cada movimento.',
      'Cada um escolhe a cor do próprio mouse no botão 🖱️ do topo da mesa (fica salva no perfil). Sem escolha, cada pessoa ganha uma cor fixa.',
      'Desenhar no mapa e pôr áreas de efeito agora precisam da liberação do mestre (Painel do mestre › Regras): para todos os jogadores ou só para alguns. O mestre e o co-mestre sempre podem.',
      'Rolagens não atrapalham mais: a tela não trava enquanto alguém rola. Com a ficha aberta na mesa, as rolagens dos outros aparecem num cartão pequeno no canto, e as suas aparecem só uma vez, dentro da ficha.',
      'Graus de dado (N.O.V.A): o botão de rolar de cada vivência rola junto o dado do atributo dela (ex.: Físico d8 + luta corporal d6) e diz quanto saiu em cada um.',
    ],
  },
  {
    versao: '0.38.0', data: '2026-11-30',
    titulo: 'Combate do N.O.V.A na mesa: curta e longa distância, defesas e lutar de volta',
    itens: [
      'Sistemas com graus de dado ganharam “⚔️ Ataques na mesa” no construtor: cada tipo de ataque diz o atributo e a vivência de quem ataca e como o alvo pode se defender. Tem um modelo pronto: curta distância (Físico + luta corporal, contra aguentar, desviar ou lutar de volta) e longa distância (Físico + pontaria, contra desviar).',
      'Na mesa, o ataque já sai rolado pelo tipo, sem a lista enorme de testes. Quem foi atacado escolhe a defesa num aviso (o mestre escolhe pelos NPCs), e ela rola com os dados da ficha dele. Quem tirar mais vence; no empate, o golpe entra com metade do dano. Lutando de volta, se quem defende vencer, é ele quem causa o dano.',
      'Na ficha, as vivências aparecem agrupadas no atributo de cada uma. No Teste, a lista de vivências mostra só as do atributo escolhido, e quem cria uma vivência já escolhe o atributo dela.',
    ],
  },
  {
    versao: '0.37.10', data: '2026-11-30',
    titulo: 'Dados com cor e símbolo nos graus, e a mesa usando os dados da ficha',
    itens: [
      'Nos sistemas com graus de dado (como o Projeto N.O.V.A), cada dado ganhou cor e forma próprias: d4 triângulo verde, d6 quadrado azul, d8 losango roxo, d10 estrela amarela e d12 pentágono laranja. Pontinhos mostram o degrau, do menor ao maior.',
      'Uma legenda com os dados, do menor ao maior, aparece em Atributos e Vivências, e os seletores mostram o símbolo de cada dado.',
      'No Teste, o resultado diz quanto saiu em cada dado (ex.: “⬟ Alma (d12): 9 · ◆ Luta (d8): 3”).',
      'Na mesa, a iniciativa desses sistemas rola os dados da ficha: o atributo e a vivência “Iniciativa” (ou “Reflexos”). Antes era um dado fixo.',
      'Os testes de combate só juntam a vivência com o atributo dela (ex.: Físico + luta corporal). A sugestão de ataque escolhe a vivência de luta.',
    ],
  },
  {
    versao: '0.37.9', data: '2026-11-30',
    titulo: 'Fotos de perfil mais leves',
    itens: [
      'As fotos de perfil agora ficam guardadas como imagens, fora do perfil. A lista de perfis do portal e a mesa carregam mais rápido, porque não levam mais todas as fotos juntas a cada atualização.',
      'As fotos antigas passam para o novo lugar sozinhas na primeira vez que alguém abre o portal. Nada muda para quem usa: trocar e tirar a foto continuam iguais.',
    ],
  },
  {
    versao: '0.37.8', data: '2026-11-29',
    titulo: 'Transformações valendo no combate',
    itens: [
      'Transformado, os testes e ataques usam os atributos da forma, tanto na mesa quanto nas rolagens da ficha. Na parada de dados, a Força da forma decide quantos dados rolam; nos sistemas com modificador, o bônus sobe pela fórmula do sistema. A rolagem mostra o nome da forma.',
      'Se a forma tem vida própria, o token mostra a vida da forma e o dano e a cura saem dela. A vida normal do personagem fica guardada. Ao voltar ao normal, o token volta para a vida de antes.',
    ],
  },
  {
    versao: '0.37.7', data: '2026-11-29',
    titulo: 'Homenagem a Leste só para ele',
    itens: [
      'O botão “Homenagem a Leste” agora só aparece no perfil do Leste.',
      'O texto da homenagem passou a ficar no servidor e só é enviado para o perfil dele.',
    ],
  },
  {
    versao: '0.37.6', data: '2026-11-28',
    titulo: 'Transformações nas opções da ficha (Akuma no Mi, raças…)',
    itens: [
      'No construtor de sistemas, cada opção de uma escolha (ex.: uma Akuma no Mi ou uma raça) pode ter até 4 transformações: híbrida, completa ou outra. Cada uma tem imagem, descrição, poderes, custo, vida e essência próprias. Mudar atributos é opcional.',
      'As opções podem ser marcadas como canônicas ou inventadas, só para organizar. Agora cabem até 80 opções numa escolha.',
      'Na ficha, quem escolheu a opção vê as transformações dela. Ao tocar em “Transformar”, a forma aparece por cima da ficha normal, que fica guardada por baixo. Cada jogador pode trocar a imagem da forma pela do personagem dele.',
      'Na mesa, o token de quem se transformou troca para a imagem da forma, ganha um selo e mostra o nome dela. Os poderes da forma que têm dado entram nos ataques.',
    ],
  },
  {
    versao: '0.37.5', data: '2026-11-28',
    titulo: 'Proteções do navegador e código mais saudável',
    itens: [
      'Proteções do navegador em todas as páginas: nenhum outro site consegue “embrulhar” a plataforma para enganar alguém, links para fora não levam o endereço completo da página e câmera, microfone e localização ficam desligados.',
      'Limpeza por dentro: algumas telas (Central, portal, campanhas, fichas, mundo e mesa) se desenhavam duas vezes seguidas ao abrir; agora uma só.',
    ],
  },
  {
    versao: '0.37.4', data: '2026-11-28',
    titulo: 'Segurança: Next.js atualizado e senha de administrador mais protegida',
    itens: [
      'Next.js e React atualizados para as versões mais novas, com as correções de segurança (nenhuma peça usada no site publicado tem aviso pendente).',
      'As tentativas erradas da senha de administrador agora são contadas no banco, valendo para todos os servidores: 8 erros por rede e 30 no total a cada 15 minutos.',
      'Ajustes pequenos no banco: índices que faltavam no Cinema Secreto e uma função do @ mais protegida.',
    ],
  },
  {
    versao: '0.37.3', data: '2026-11-28',
    titulo: 'Três correções que o Leste achou',
    itens: [
      'O fundo não “dá zoom” mais ao passar de uma tela curta para uma comprida (o espaço da barra de rolagem agora fica sempre reservado).',
      'Os botões do canto (Homenagem a Leste e feedback) ficam presos no canto da tela também nas páginas compridas.',
      'No portal, perfil com senha só aplica o tema, as cores e o tamanho do texto depois que a senha é aceita (antes valia já no toque).',
    ],
  },
  {
    versao: '0.37.2', data: '2026-11-28',
    titulo: 'Molduras com cara de verdade',
    itens: [
      'Todas as molduras foram redesenhadas: fogo de verdade, gelo lapidado com neve, lua com crateras e luar, nebulosa com cometa, floresta com vagalumes, corda de navio com o mar, tubos de neon com raios, círculo de runas com fumaça e ouro com luz passeando e gemas lapidadas.',
      'Na foto grande (perfil, portal e a prévia em Aparência) a moldura ganha vida; nos tamanhos pequenos fica só o desenho, leve. Com “movimento reduzido” ou “efeitos leves”, tudo fica parado.',
      'Molduras especiais: a Coroa do Mestre agora libera para quem já mestrou na mesa por 15 minutos ou mais (as sessões antigas contam), e a nova Criador de Mundos libera para quem criou um sistema no site.',
    ],
  },
  {
    versao: '0.37.1', data: '2026-11-27',
    titulo: 'Molduras de perfil e dados com a sua cara',
    itens: [
      'Molduras de perfil: em Perfil › Aparência, escolha um enfeite em volta da sua foto (Lua Minguante, Constelação, Chamas, Gelo, Floresta, Pirata, Neon, Ritual, Ouro Real). Todo mundo vê no portal, na Central e nas campanhas.',
      'Molduras especiais: a Coroa do Mestre libera para quem mestra uma campanha, e as Escamas do Dragão são a homenagem para quem ajudou a plataforma.',
      'Seus dados: 23 estilos prontos, vários com textura de verdade — Mármore, Céu Estrelado, Mar Astral, Escamas de Dragão, Pele de Lagarto, Chamas, Caveiras, Vitral, Água, Gelo, Purpurina, Pergaminho, Carvalho, metais escovados (Ouro, Prata, Cobre) e mais. Os dados 3D e o cartão do resultado usam o seu estilo, e na mesa todo mundo vê os dados com a cara de quem rolou.',
    ],
  },
  {
    versao: '0.37.0', data: '2026-11-27',
    titulo: '@ para chamar jogadores, desvincular personagem, feedback e a Homenagem a Leste',
    itens: [
      'Cada perfil ganhou um @ (tipo Discord): ele aparece no seu perfil e dá para trocar em “Editar perfil”. Os perfis antigos receberam um @ feito a partir do nome.',
      'Convidar pelo @: na campanha (e já na hora de criar), digite o @ ou o nome de quem você quer chamar. A pessoa recebe o convite no sino e entra direto ao aceitar. O link de convite continua funcionando.',
      'Desvincular personagem: o próprio jogador pode tirar a ficha dele da campanha (“Desvincular”), ou cancelar uma ficha enviada que ainda espera o mestre. A ficha volta para as fichas avulsas, nada se perde.',
      'Ao sair (ou ser tirado) de uma campanha, as fichas voltam para as suas fichas avulsas em vez de ficarem arquivadas. As que tinham ficado arquivadas antes também voltaram.',
      'Balão de feedback no canto da Central: mande uma ideia, um problema ou um elogio direto para o Wed (sem e-mail), com limite para ninguém lotar.',
      'Homenagem a Leste: uma aba no canto com um agradecimento e o link para o código da plataforma no GitHub.',
    ],
  },
  {
    versao: '0.36.10', data: '2026-11-24',
    titulo: 'Grimório da Ordem Paranormal com todos os rituais do livro',
    itens: [
      'Ordem Paranormal: o Grimório agora tem os rituais do Livro de Regras dos cinco elementos e dos quatro círculos, cada um com o custo em PE e um resumo curto nosso. Aprender um ritual o coloca em Meus rituais; os detalhes completos (execução, alcance, dados, versões Discente e Verdadeiro) continuam no livro.',
    ],
  },
  {
    versao: '0.36.9', data: '2026-11-24',
    titulo: 'Two Piece, do Raijin (pirata), espaços em aberto na árvore e menus com a cara de cada sistema',
    itens: [
      'Novo sistema autoral: Two Piece, do Raijin — d20 com atributos contados em dados (fica com o maior), perícias +2, PV, MP, SN e EM, Esquiva, Bloqueio e Desvio técnico, e a árvore com Classe, Raça, Fruta, Haki e Rokushiki. Só o Raijin edita no construtor.',
      'Árvore com espaços em aberto: o autor marca um hexágono como “espaço em aberto” e, depois de liberar, o jogador escreve a habilidade que combinou com o mestre (nome, descrição, dados de dano, custo e usos por combate). Ela entra sozinha em Poderes e habilidades, com rolagem e custo.',
      'Two Piece com estética de pirata: mar à noite com carta náutica, cartões de pergaminho com rebites dourados, atributos em moedas e a árvore como mapa do tesouro com rosa dos ventos. O tema “🏴‍☠️ Pirata” e o mapa do tesouro também ficam no Estúdio para qualquer autor.',
      'O menu das fichas ganhou a cara de cada sistema, como o de D&D: ícones e nomes do próprio jogo (Dossiê e Rituais na Ordem, Canalha e Truques em Blades, Tripulante e Baú no Two Piece…) e, no celular, uma barra única com as cores do sistema.',
    ],
  },
  {
    versao: '0.36.8', data: '2026-11-23',
    titulo: 'Um segredo no portal',
    itens: [
      'Há uma sala escondida na plataforma para assistir vídeos com os amigos, no mesmo segundo, com fila, chat e a lista de quem está assistindo. Quem achar, achou. ✦',
    ],
  },
  {
    versao: '0.36.7', data: '2026-11-22',
    titulo: 'Árvore em constelação, árvore mais personalizável e mestre tira ou exclui fichas da campanha',
    itens: [
      'A árvore que o autor monta no construtor aparece na ficha como ele desenhou: cresce do centro para fora, em constelação, com anéis, zoom, minimapa e visual moderno. A lista continua ao lado.',
      'Pontos da árvore mais claros: quantos dá para gastar, de onde vêm (árvore + tabela de níveis), quanto entra ao subir de nível e um aviso quando falta a escolha (ex.: Destaque) que libera os pontos de cada nível.',
      'No construtor, cada hexágono ganha símbolo (emoji ou letras), forma (hexágono, círculo, losango, quadrado) e tamanho; no Estúdio da ficha dá para escolher as ligações (tracejadas, retas, curvas, circuito) e o fundo da árvore.',
      'Novo desenho de árvore “Moderno (tempo atual)”; a Rede N.O.V.A ficou com esse visual.',
      'Mestre: nas fichas dos jogadores da campanha, “Tirar da campanha” devolve a ficha ao jogador como avulsa (nada se perde) e “Excluir de vez” apaga para sempre, digitando o nome da ficha para confirmar. Só o mestre exclui de vez; o jogador recebe um aviso.',
    ],
  },
  {
    versao: '0.36.6', data: '2026-11-21',
    titulo: 'Fichas com a cara de cada jogo, Ordem da PR #68 e mesa organizada',
    itens: [
      'Ordem Paranormal com a estética da PR #68, terminada: o símbolo Hexatombe nos atributos, selos de treino nas perícias, testes com os símbolos dos elementos, rituais por elemento e círculo, inventário operacional e o Arsenal da Ordem (só números, textos nossos).',
      'Cada sistema ganhou um fundo com o clima do jogo atrás da ficha e as próprias cores no menu e no resumo. D&D, Pathfinder e Tormenta mostram vida e defesas logo depois da identidade, como na ficha de papel.',
      'No modo ✏️ Criação, “Ordem da ficha de papel deste jogo” mostra como a ficha oficial é organizada (pesquisa em docs/sistemas/FICHAS_OFICIAIS.md). Nada é calculado.',
      'Árvore de habilidades: novo 🗺️ Mapa completo com todos os ramos de uma vez, com zoom, arrastar e minimapa, no visual de cada sistema.',
      'Mesa: o painel do mestre foi separado em Cenas e mapa, Névoa e luz, Combate e descanso, Biblioteca e Tabelas. Música e Mesa de Som ficam juntas em 🎵 Som.',
      'Arraste para reordenar a iniciativa e as músicas das playlists. Na Mesa de Som, a aba 🎙️ Meus permite enviar seus próprios áudios para tocar para todos.',
      'Arsenal do sistema: Pathfinder 2e, Ordem, Tormenta20, Call of Cthulhu, BRP, MÖRK BORG, Fate e Blades têm armas com o dano e a rolagem de crítico do próprio jogo. O Arsenal genérico continua numa aba ao lado.',
      'Origens, trilhas, divindades, ocupações e antecedentes agora sugerem a lista do jogo ao digitar (o campo continua livre). Nos sistemas comerciais, só os nomes: o que cada um dá está no livro.',
      'Estúdio da ficha no construtor de sistemas: o autor arrasta as abas e as partes da ficha, escolhe a largura de cada uma, esconde e renomeia, envia logo, fundo e moldura e escolhe cores, letras, cartões, formatos dos atributos e das barras, com a prévia mudando na hora.',
    ],
  },
  {
    versao: '0.36.5', data: '2026-11-21',
    titulo: 'Repaginação (teste): identidade lunar, navegação nova e Mesa de Som',
    itens: [
      'Identidade nova: tema Noite lunar (azul-noturno, violeta e dourado) como padrão, letra Inter no texto e botões e abas padronizados. Os temas antigos continuam em Aparência.',
      'Central em cinco lugares: Início, Personagens, Campanhas, Ferramentas e Meu perfil. Menu lateral recolhível no computador e barra embaixo no celular.',
      'Busca universal: 🔎 ou Ctrl+K acha fichas, campanhas, mesas, ferramentas e configurações.',
      'Meu perfil separado em Aparência (com Reduzir movimento e Efeitos leves), Jogabilidade (dados 3D, sons, confetes), Notificações e Dados e privacidade.',
      'Ficha com modos: 🎲 Jogo (ações e recursos primeiro), ✏️ Criação (passos com ✓) e 📖 Consulta (só leitura). Nada é calculado.',
      'Mesa de Som do mestre (Música › Mesa de som): 24 efeitos, 8 ambientes em camadas e cenas prontas (taverna, tempestade, masmorra…). Sons gerados pela própria plataforma; cada um escolhe o volume e pode desligar os sons de susto.',
    ],
  },
  {
    versao: '0.36.4', data: '2026-11-21',
    titulo: 'Mesa mais fácil',
    itens: [
      'O mapa agora ocupa a maior parte da tela; as ferramentas ficam numa barra (embaixo no celular, na lateral no computador) e abrem num painel que recolhe com um toque.',
      'Chat novo numa aba lateral recolhível: balões, abas Conversa/Dados/Combate/Mestre, rolagens em cartões e aviso de mensagens novas quando o chat está fechado.',
      'Música da campanha compacta: vira uma pílula pequena no canto do mapa, com o vídeo em miniatura; expanda só quando quiser ver o vídeo ou mexer no volume.',
    ],
  },
  {
    versao: '0.36.3', data: '2026-11-21',
    titulo: 'Árvore do autor e aparência do sistema',
    itens: [
      'A árvore que o autor monta no construtor agora aparece na ficha, com o visual do sistema (o Projeto N.O.V.A ganhou uma rede de circuitos). Fichas antigas recebem a árvore sozinhas.',
      'Liberar e devolver habilidades da árvore direto na ficha, gastando os pontos (os da tabela de níveis do autor também contam).',
      'Construtor: escolha o grau com que as perícias começam (ex.: vivências em d4) e a aparência da ficha: cores, letra dos títulos e o desenho da árvore.',
    ],
  },
  {
    versao: '0.36.2', data: '2026-11-21',
    titulo: 'Uma árvore para cada sistema',
    itens: [
      'A aba Árvore de habilidades agora existe em todos os sistemas, com os ramos do próprio jogo e um visual para cada um: círculo ritual (Ordem), constelação (Opositores), tempestade (Tormenta20), estandartes (Pathfinder), trilha do Oeste, quadro de pistas (Call of Cthulhu e BRP), escada (Fate), becos (Blades), ruína (Mörk Borg) e rastro (Marcas). Também dá para ver em lista.',
      'Ordem Paranormal pelo NEX; Pathfinder 2e, Tormenta20, Faroeste Arcano e Opositores pelo nível: o que já tem, o próximo marco e os futuros.',
      'Fate, Blades in the Dark, Call of Cthulhu, BRP e Mörk Borg viram um guia de como o personagem evolui. Em Marcas, cada marca é um ramo.',
      'Em cada marco dá para anotar o que você escolheu. Nada é aplicado na ficha sozinho; as habilidades extras do mestre continuam no último ramo.',
    ],
  },
  {
    versao: '0.36.1', data: '2026-11-21',
    titulo: 'Fichas mais organizadas',
    itens: [
      'Menu da ficha em grade no celular, sem botões cortados, e a barra de vida e recursos fica menor quando você desce a página.',
      'Inventário: “Adicionar equipamentos” separado de “Meus equipamentos”, busca e filtros em todos os sistemas. O mesmo modelo do Arsenal soma na quantidade em vez de duplicar.',
      'Arsenal pronto com busca, ambientação, categoria e ordem por peso. Editor de itens em três etapas: Identidade, Mecânicas e Aparência.',
      'Poderes com nomes e grupos de cada sistema, busca e filtros. Em D&D, as características da progressão ficam separadas das adições personalizadas.',
      'D&D: a Árvore de habilidades volta como aba própria, com a visão Yggdrasil e a lista. Só o mestre (ou o dono de uma ficha avulsa) concede habilidades nela.',
    ],
  },
  {
    versao: '0.36.0', data: '2026-11-20',
    titulo: 'Marcas, transformações e invocações',
    itens: [
      'Novo sistema autoral: Marcas, do JOJO (só ele edita). Fichas prontas de Hawkins, Lucy, Tiamat e Karloy para importar.',
      'Construtor: “Partes extras da ficha”. Qualquer autor pode ligar Marcas com níveis, Transformações, Invocações e Efeitos.',
      'Marcas: cada nível libera uma habilidade, com dado, custo e usos por combate. As de nível acima ficam trancadas.',
      'Transformações com vida, essência, atributos e golpes próprios, sem mexer na ficha normal. Invocações com vida, ataques e duração.',
      'Usar, Transformar e Invocar só marcam o uso e tiram o custo que você escreveu. Nada é calculado sozinho.',
    ],
  },
  { versao: '0.35.10', data: '2026-11-17', titulo: 'Dados de Assimilação', itens: ['D6, D10 e D12 com símbolos personalizados e animação poliédrica.', 'Movimento e colisões aproximadas, preservando o resultado sorteado.', 'Assistência de dados na ficha e animações na mesa virtual.'] },
  {
    versao: '0.35.9', data: '2026-11-17',
    titulo: 'Cada ficha com a cara do seu sistema',
    itens: [
      'Toda ficha ganhou uma faixa no alto com o clima do jogo, e uma parte própria para marcar o que é a cara de cada sistema. Nada é calculado sozinho: você marca.',
      'D&D: salvaguardas contra a morte e espaços de magia para marcar. Pathfinder: três ações e a reação do turno, heroísmo, morrendo e ferido.',
      'Fate: pontos de destino, caixas de estresse e consequências. Blades in the Dark: estresse de 9 casas, traumas e relógios de progresso.',
      'Call of Cthulhu e BRP: perícias num dossiê, com a metade e o quinto do valor (CoC) ou o especial e o crítico (BRP), e a marca de experiência.',
      'Faroeste Arcano: cartaz de PROCURADO com recompensa e crimes. Tormenta20 e Ordem Paranormal: condições para marcar. Mörk Borg: Presságios em caveiras. Assimilação: o cabo de guerra entre Determinação e Assimilação.',
    ],
  },
  {
    versao: '0.35.8', data: '2026-11-17',
    titulo: 'Lunethernnyis: Opositores nos sistemas autorais',
    itens: [
      'O sistema Lunethernnyis: Opositores entrou nos sistemas autorais, criado pelo Wed (só ele edita): sete atributos, 24 perícias com treinamento, Defesa Passiva, esquivas e guarda, PV, testes de morte e as regras em capítulos.',
      'Novo jeito de mostrar os atributos: formando uma lua minguante. Qualquer autor pode escolher no construtor, em Atributos.',
    ],
  },
  {
    versao: '0.35.7', data: '2026-11-16',
    titulo: 'Call of Cthulhu e rifles novos no arsenal',
    itens: [
      'Novo sistema: Call of Cthulhu 7ª edição (estrutura de ficha). Características em %, perícias que já começam no valor-base, PV, Pontos de Magia, Sanidade e Sorte. O d100 mostra sucesso difícil, extremo, crítico e desastre. Use com o seu livro.',
      'Arsenal pronto (moderno): o “Rifle” virou Rifle de caça, Rifle de assalto e Rifle de precisão, cada um com o seu ícone. Também chegou a Bandoleira, no moderno e no faroeste, e a Azagaia, no medieval.',
      'O rifle do arsenal moderno mostrava o ícone de uma bala. Agora mostra o rifle.',
    ],
  },
  {
    versao: '0.35.6', data: '2026-11-16',
    titulo: 'Criador de sistemas mais livre e o Projeto N.O.V.A',
    itens: [
      'Novo sistema autoral: Projeto N.O.V.A, do godgamer (investigação e combate, atributos em graus de dado). Só ele edita.',
      'Graus de dado: no construtor, os atributos e as perícias podem valer um dado (d4, d6, d8…) em vez de um número. O teste rola o dado do atributo e o da perícia juntos.',
      'Perícias criadas pelo jogador: o autor pode deixar cada um criar as suas (vivências, ofícios…) com o nome que quiser.',
      'Regras em capítulos: o autor escreve as regras do sistema, e elas aparecem na ficha, em Anotações e regras.',
      'Tabelas para rolar: efeitos, traumas, encontros… a ficha rola, mostra a linha e pode guardar o resultado num campo.',
      'Explicações em atributos, perícias, campos e recursos, e nomes próprios para as partes da ficha.',
      'A prévia do construtor mostra a ficha como ela é de verdade (modelo manual).',
    ],
  },
  {
    versao: '0.35.5', data: '2026-11-16',
    titulo: 'Guia da plataforma novo, com fotos atuais',
    itens: [
      'O Guia começa por “Por onde começar”: um caminho curto para quem vai jogar, para quem vai mestrar e para quem vai criar um sistema.',
      'Dúvidas comuns respondidas logo no começo (não consigo entrar na mesa, meu token não anda, a ficha não soma, o mapa está escuro…).',
      'O resto do guia está dividido em capítulos (primeiros passos, ficha, campanha, mesa, ferramentas do mestre, sistemas e conta), com fotos novas de tudo, incluindo ações rápidas, arsenal, paredes e escuridão.',
      'Janelas como “Editar perfil” não passam mais da tela do celular, e os títulos delas não ficam mais escuros em celulares no modo claro.',
    ],
  },
  {
    versao: '0.35.4', data: '2026-11-16',
    titulo: 'Paredes que travam de verdade e desenhadas do jeito que você quiser',
    itens: [
      'As paredes agora travam o token: ele anda em linha reta e não “pula” uma parede só porque existe um caminho em volta. Para contornar, mova em etapas.',
      'O mestre também é bloqueado pelas paredes. Para pôr um token do outro lado, ligue 👻 Atravessar paredes na ferramenta Paredes.',
      'Paredes, portas e janelas podem ser desenhadas em linha, à mão livre, retângulo, círculo ou triângulo, encaixando na grade ou soltas, seguindo o desenho do mapa.',
      'Uma forma vira uma peça só: apagar um lado apaga a forma inteira, e uma porta em forma abre e fecha inteira.',
      'Janela: ninguém passa, mas a luz e a visão atravessam.',
      'A barra de ferramentas da mesa não bloqueia mais o toque no mapa ao lado dela.',
    ],
  },
  {
    versao: '0.35.3', data: '2026-11-16',
    titulo: 'Ações rápidas, arsenal pronto e os 4.170 ícones do Game-Icons',
    itens: [
      'Ações rápidas: no Principal da ficha aparecem as armas e itens equipados e os poderes com dados. Um toque rola (na campanha, vai também para o chat da mesa).',
      'Cada item pode ter até 6 rolagens prontas (Acerto, Dano, Crítico ou o nome que quiser). Viram botões no inventário e nas ações rápidas, com “Rolar tudo”.',
      '📦 Arsenal pronto: itens prontos em cinco estilos (medieval e fantasia, faroeste, moderno, ficção científica e terror), com busca. Também na biblioteca do mestre.',
      'O acervo completo do Game-Icons (4.170 ícones) entrou na plataforma: no editor do item, “Buscar entre todos os ícones”, com busca em português e filtros por tema.',
      'A Forja (os desenhos próprios dos itens) saiu. Agora cada item mostra um ícone do Game-Icons ou a foto que você enviar.',
      'Itens que usavam um desenho da Forja ganharam sozinhos o ícone equivalente; quem quiser troca o ícone ou põe uma foto.',
      'A raridade continua: a moldura e o ícone pegam a cor dela, e do Raro para cima o item brilha.',
    ],
  },
  {
    versao: '0.35.2', data: '2026-11-16',
    titulo: 'Mesa: visão de cada personagem e visão no escuro',
    itens: [
      'Cada token pode ter a própria visão: até onde enxerga e visão no escuro (elfo, anão, criaturas da noite…). Toque no token › Visão do personagem.',
      'Com a escuridão da cena em 50 ou mais e a “Visão dos personagens” ligada, cada um só vê o que alguma luz ilumina ou o que está dentro da visão no escuro dele.',
      'A luz de qualquer token (tocha, fogueira, magia) revela o que ilumina, e para nas paredes.',
    ],
  },
  {
    versao: '0.35.1', data: '2026-11-16',
    titulo: 'Cada sistema com a sua cara',
    itens: [
      'As fichas ganharam cores e letras inspiradas em cada jogo (sem logos nem artes oficiais).',
      'D&D e Faroeste: modificador grande no meio do atributo e o valor numa “moeda” embaixo; círculos de proficiência nas perícias.',
      'Pathfinder 2e: atributos em blocos, graus de proficiência (D, T, E, M, L) e talentos por categoria (ancestralidade, classe, perícia e gerais).',
      'Fate: pirâmide de perícias — cada degrau mostra as perícias daquele nível, e um toque rola.',
      'Blades in the Dark: ações agrupadas em Perspicácia, Proeza e Determinação, com bolinhas para marcar os pontos.',
      'Ordem Paranormal: NEX, classe, trilha, origem, PE e Sanidade em destaque no começo da ficha, e rituais destacados.',
      'Tormenta20: atributos em blocos e perícias com marca de treinado. MÖRK BORG: ficha preta e amarela, com letras grossas e fácil de ler no celular.',
    ],
  },
  {
    versao: '0.35.0', data: '2026-11-16',
    titulo: 'Mesa: visão dos personagens e luz que para nas paredes',
    itens: [
      'Nova opção da cena 👁️ Visão dos personagens (Mestre › Controles): a névoa se abre sozinha pelo que os personagens dos jogadores enxergam. Paredes e portas fechadas bloqueiam; janelas e portas abertas deixam ver.',
      'O que o grupo já viu continua aparecendo, mais escuro; o que nunca viu fica na névoa. Inimigos e NPCs só aparecem para os jogadores quando estão à vista de algum personagem.',
      'O mestre escolhe até onde os personagens enxergam (sem limite, 9 m, 18 m…).',
      'A luz dos tokens agora para nas paredes e nas portas fechadas (e passa pelas janelas), para todo mundo.',
    ],
  },
  {
    versao: '0.34.10', data: '2026-11-16',
    titulo: 'Mesa: paredes, portas e névoa melhor',
    itens: [
      'Nova ferramenta do mestre 🧱 Paredes e portas: arraste de um canto da grade a outro para criar parede, porta ou janela. Os tokens dos jogadores não atravessam; o mestre põe o token onde quiser.',
      'Portas abrem e fecham com um toque (qualquer jogador). O mestre pode trancar: aí só ele abre.',
      'Os jogadores não veem as linhas das paredes, só as portas, e as portas debaixo da névoa ficam escondidas.',
      'Névoa: pincel redondo (até 9 células), “Revelar tudo” e “Esconder tudo” direto na barra do mapa.',
      'Novo botão 👓 Ver como jogador: o mestre vê o mapa como o grupo vê (névoa fechada, sem paredes nem tokens escondidos).',
    ],
  },
  {
    versao: '0.34.9', data: '2026-11-16',
    titulo: 'Mesa: medir, mirar e áreas de efeito',
    itens: [
      'Nova ferramenta 🔥 Área de efeito: círculo, cone, linha e quadrado. Escolha o tamanho em metros e a cor, toque no ponto e arraste para mirar; quem está dentro ganha um anel da cor da área.',
      'As áreas ficam no mapa até alguém tirar (quem colocou ou o mestre). O mestre aplica dano ou cura em todos os atingidos de uma vez.',
      'Régua compartilhada: todos veem quem está medindo e a distância, ao vivo.',
      'Ataque: a linha até o alvo mostra a distância e avisa quando está fora do alcance.',
      'A decisão do mestre (acertou, metade, não acertou) saiu do chat e virou um aviso próprio sobre o mapa: “Ataques esperando você”.',
      'O chat agora tem quatro abas: Conversa, Dados, Combate (ataques, turnos e tudo o que foi rolado durante o combate) e Mestre (rolagens e tabelas do mestre).',
    ],
  },
  {
    versao: '0.34.8', data: '2026-11-15',
    titulo: 'Fichas manuais no modelo de cada sistema',
    itens: [
      'Todas as fichas agora são preenchidas pelo jogador e pelo mestre: atributos, modificadores, valores (CA, Defesa…), perícias e o máximo de cada recurso. A plataforma não calcula nem confere mais nada.',
      'Os dados rolam com o número digitado; na campanha, a rolagem continua indo para o chat da mesa.',
      'Saíram da ficha a criação guiada, a conferência, os avisos de limite, a Árvore de habilidades, o guia de criação e os catálogos obrigatórios do D&D.',
      'Fichas que já existiam continuam mostrando os mesmos números: na primeira vez que abrem, guardam os valores que tinham e daí em diante só mudam quando alguém digitar.',
      'Classe, espécie e outros campos de escolha viraram texto livre (com sugestões ao digitar).',
    ],
  },
  {
    versao: '0.34.7', data: '2026-11-15',
    titulo: 'Fase 1 concluída: dados, D&D 2014 e Ordem Paranormal juntos',
    itens: [
      'Ficha de campanha do jogador volta a abrir (antes aparecia “Falha de conexão”).',
      'Motor de dados, D&D 2014 e Ordem Paranormal conferidos juntos: testes, tipos, compilação e 45 testes de ponta a ponta.',
      'Todas as fichas (D&D 2024 e 2014, PF2e, Fate, Blades, BRP, Faroeste, Ordem, Tormenta20, MÖRK BORG, Assimilação e Livre) abertas seção por seção no celular pequeno, no celular e no computador, sem rolagem lateral nem erros de acessibilidade.',
      'Grimório do D&D 2014: o texto em destaque aparece em negrito, sem asteriscos.',
    ],
  },
  {
    versao:'0.34.6', data:'2026-11-15',
    titulo:'D&D: edição correta e regras explicadas na Árvore',
    itens:[
      '📚 Cabeçalho da ficha mostra a edição do Livro do Jogador selecionada: 2014 (SRD 5.1) ou 2024 (SRD 5.2.1), inclusive quando a campanha determina a edição.',
      '🌳 A Árvore substitui Consultar livro por Ver detalhes e apresenta explicações práticas diretamente no cartão, também no celular.',
      '🏹 Patrulheiro 2014: escolha e idioma do Inimigo Favorito apresentados no guia, com aviso da variante de Patrulheiro Revisado encontrada no PDF fornecido e sem bônus de combate inventados.',
      '🧬 Tiferino e 📜 Forasteiro: traços, equipamento, idiomas e escolhas registrados diretamente nos detalhes da Árvore.',
      '🛡️ Regra de 2024 e regra de 2014 permanecem separadas; testes verificam a edição, as informações e a origem dos cartões.',
    ],
  },
  {
    versao:'0.34.5', data:'2026-11-15',
    titulo:'D&D 2014: gasto assistido de Metamagia',
    itens:[
      '🪄 Metamagia: as opções aprendidas podem descontar diretamente o recurso Pontos de Feitiçaria já existente na ficha.',
      '🔢 Custos de 2014: Acelerada 2, Aumentada 3, Duplicada 1 por truque ou nível da magia, demais Metamagias 1; o jogador confirma as condições do livro.',
      '🛡️ Uso bloqueado sem a opção escolhida, nível de Feiticeiro adequado ou pontos suficientes; descanso longo recupera o recurso existente.',
      '🧪 Testes para custos, saldo, uso indevido e recuperação sem criar contadores duplicados.',
      '🌙 Restauração Mística 2014: Feiticeiro de nível 20 recupera até 4 Pontos de Feitiçaria após cada descanso curto.',
    ],
  },
  {
    versao:'0.34.4', data:'2026-11-15',
    titulo:'D&D 2014: escolhas de subclasses, talentos e conjuração avançada',
    itens:[
      '🌳 Decisões internas de 2014: Totens do Bárbaro, manobras do Mestre de Batalha, Terrenos do Círculo da Terra e opções do Caçador por nível de classe.',
      '✨ Talentos: escolhas de atributos e elementos, bônus verificáveis até 20 e proficiência em salvaguarda de Resiliente; sem somar bônus a fichas legadas não confirmadas.',
      '🧙 Bruxo e Feiticeiro: Dádiva do Pacto e opções de Metamagia com limites próprios, inclusive multiclasse.',
      '🔮 Arcana Mística de Bruxo: círculos 6º a 9º, uma conjuração por círculo sem espaços; usos recuperados no descanso longo.',
      '📚 Magias: componentes V/S/M, materiais e custo, tempo de conjuração e magias do Círculo da Terra sempre preparadas sem consumir cota diária.',
      '🛡️ Todas as novas escolhas têm validação, persistência e categorias de permissão. Efeitos condicionais continuam exigindo o livro e decisão do mestre.',
      '🌳 Árvore de Constelações: manobras, totens, metamagia, pacto e atributos de talentos aparecem como referências a escolhas já registradas, nunca como poderes inventados.',
      '⚔️ Mestre de Batalha: Dados de Superioridade com 4d8 iniciais, progressão até 6d12 e recuperação no descanso curto/longo; efeitos das manobras continuam interpretativos.',
    ],
  },
  {
    versao:'0.34.3', data:'2026-11-14',
    titulo:'D&D 2014: Etapa 3 — talentos, arquétipos e grimório',
    itens:[
      '✨ Talentos 2014: pré-requisitos numéricos conferidos, alertas de proficiência/conjuração e bloqueio de uso simultâneo de talento e incremento no mesmo marco.',
      '🌿 Subclasses do PHB 2014: árvore mostra marcos por nível de classe, inclusive opções comerciais, sem reproduzir texto do livro ou conceder efeitos não implementados.',
      '📚 Magias: limites de preparação e conhecimento por classe em 2014, com separação de truques, magias extras e grimório do Mago.',
      '✨ Truques com limites por classe e rituais guiados para classes habilitadas, sem confundir os espaços de magia de 2014.',
      '🌀 Concentração: marque as magias que exigem concentração, mantenha uma concentração ativa, encerre manualmente e confira a CD após sofrer dano.',
      '🛡️ Novos campos persistentes protegidos pelas permissões; magias e talentos aparecem como referências na Árvore de Constelações.',
      '🧪 Esta é a primeira entrega da Etapa 3; efeitos situacionais específicos de talentos, subclasses comerciais e magias ainda são conferidos pelo mestre.',
    ],
  },
  {
    versao:'0.34.2', data:'2026-11-14',
    titulo:'D&D 2014: homologação de criação e aprovação do ouro inicial',
    itens:[
      'Rolagem de ouro inicial confirmada na prévia: o resultado e a carteira permanecem após recarregar a ficha.',
      'Nova rolagem do mesmo equipamento inicial não substitui os dados anteriores nem permite rerrolagens por clique repetido.',
      'Em campanhas, a entrada de ouro inicial aguarda a mesma permissão do mestre aplicada à escolha de equipamentos.',
      'Teste transacional com mestre, jogador, campanha e ficha temporários aprovou persistência, versão e dono sem deixar dados no Supabase.',
      'Homologação em dispositivo móvel físico e fluxo HTTP em ambiente de testes seguem pendentes.',
    ],
  },
  {
    versao: '0.34.1', data: '2026-11-14',
    titulo: 'D&D 2014: atributos guiados e progressão por classe',
    itens: [
      'Criação com conjunto padrão, compra de 27 pontos e seis rolagens de 4d6 com descarte do menor; distribuição incompleta sinalizada no checklist.',
      'Incrementos de Atributo por nível individual de classe, com limite de 20 e controle para não consumir o mesmo benefício com pontos e talentos.',
      'PV por nível com média fixa ou resultado rolado; Constituição retroativa, mínimo de 1 PV por nível e totais manuais preservados.',
      'Novos campos respeitam as permissões da campanha e são preservados ao salvar e reabrir a ficha. Homologação com banco e celular ainda pendente.',
      '📈 XP de D&D 2014 com tabela de avanço do nível 1 ao 20, progresso até o próximo nível e compatibilidade com avanço por marcos.',
      '🎒 Equipamento inicial 2014: alternativas de classe/antecedente e ouro rolado, sem duplicar inventário nem substituir a carteira do personagem.',
      '🧰 Antecedentes: idiomas e ferramentas das 13 origens, com registro de escolhas; árvore de classes com incrementos e marcos complementares do nível 1 ao 20.',
    ],
  },
  {
    versao: '0.34.0', data: '2026-11-14',
    titulo: 'Fase 2: quatro árvores verticais integradas de D&D',
    itens: [
      '🌳 A ficha D&D agora apresenta quatro árvores por abas: Classe/Subclasse, Raça/Espécie, Antecedente/Origem e habilidades adicionais do Mestre.',
      '📜 Cartões arredondados com progressão vertical, detalhes do livro e estado da característica substituem os dois mapas de hexágonos da ficha D&D.',
      '✨ A árvore do mestre preserva pontos, requisitos, concessões, poderes e histórico antigos. Os ramos oficiais são calculados pelas escolhas 2014 ou 2024 sem serem gravados ou concedidos novamente.',
      '📱 Cada ramo é exibido separadamente no celular e no computador, com cartões legíveis; outros sistemas mantêm seu visual atual nesta etapa.',
      '📖 Livro 2014 revisado: Clava Grande, peso traduzido da Lança Longa e característica Andarilho do Forasteiro.',
      '🛡️ Sub-raças incompatíveis bloqueadas na troca de raça; subclasses secundárias da multiclasse recebem escolha, validação por nível e referência na árvore.',
    ],
  },
  {
    versao: '0.33.10', data: '2026-11-14',
    titulo: 'Correção da publicação após a Fase 1',
    itens: [
      '🛠️ Corrige falha de build em produção ligada ao carregamento de fontes Google pelo Next.js.',
      '🎨 Mantém as opções de fontes Fantasia, Elegante e Simples, com carregamento CSS no navegador e fontes alternativas se a rede estiver indisponível.',
      '🌙 Preserva as regras e fichas de D&D 2014 e 2024 integradas pela PR #50.',
    ],
  },
  {
    versao: '0.33.9', data: '2026-11-14',
    titulo: 'D&D 2014: fidelidade às regras e livros por edição',
    itens: [
      '⚔️ Revisão de D&D: tabelas e escolhas específicas das regras de 2014 (SRD 5.1) isoladas das regras revisadas de 2024 (SRD 5.2.1), com indicadores claros do que é automático e do que depende do livro e do mestre.',
      '📜 Nova ficha D&D: escolha primeiro o Livro do Jogador 2014 (5e) ou 2024 (5.5e). A edição é registrada imediatamente e direciona as raças, antecedentes, recursos e a criação guiada apropriada, sem duplicar o sistema.',
      '🛡️ Prontidão e segurança: avisos de opções incompatíveis com o livro selecionado e nova checagem de fontes e escolhas de magia do talento humano após aplicar as permissões do mestre.',
      '📚 Criação de personagens 2014: novas escolhas de classe e subclasse aberta, com marcos na árvore e acompanhamento por nível; suplementos comerciais continuam como referência até confirmação das regras no livro escolhido.',
      '🧙 Multiclasse e conjuração: revisão de diferenças entre 2014 e 2024, especialmente arredondamento dos níveis de conjurador; sem conceder automaticamente magias ou efeitos de outra edição.',
      '📖 Grimório de 2014: catálogo pesquisável de 845 entradas de magias do PHB, organizadas por classe e nível; conjuração com espaços superiores, Magia de Pacto entre classes e recuperação separada no descanso curto ou longo.',
      '✨ Talentos 2014: 42 opções do Livro do Jogador, incluindo limites dos incrementos de atributos de cada classe e o talento adicional do Humano Variante; efeitos dependentes do mestre continuam manuais.',
      '🎲 Regras e qualidade: testes de regressão para decisões de personagens e cálculos por livro, mantendo fichas anteriores, itens, fotos personalizadas e permissões do mestre.',
      '🌙 Mesa pronta: descanso curto e longo de 2014 separados de 2024, recuperação de Dados de Vida de 2014 no longo e gasto registrado de Dados de Vida para curar no curto. Recursos de classe como Pacto, Ki e Surto de Ação retornam conforme a edição.',
      '✅ Criação guiada: painel Pronto para jogar? sinaliza escolhas pendentes e o que depende do mestre, com simulações de salvar, reabrir e evoluir fichas 2014 e 2024.',
      '✨ Versões: nova sequência MAIOR.MENOR.REVISÃO. A revisão vai de 0 a 10; depois cresce a menor (até 99); após 0.99.10, começa 1.0.0. O histórico de Novidades continua exibindo cada atualização.',
    ],
  },

  {
    versao: '0.33.8', data: '2026-11-13', titulo: 'Mesa: mapa, névoa, luz, fichas e combate',
    itens: [
      '📜 Fichas e tokens na mesa: o botão “Ficha” no topo da mesa abre a ficha inteira ao lado do mapa (no celular, por cima) — o jogador vê e usa a(s) ficha(s) dele sem sair da mesa, e o mestre abre qualquer uma. Tudo funciona como na ficha normal: perícias, atributos, poderes, itens, árvore e as rolagens do sistema, que vão para o chat e aparecem no meio da tela para todos. Quando a mesa muda a vida do personagem, a ficha aberta se atualiza sozinha. O token também ganhou “Abrir a ficha”. Tokens importados das fichas usam sempre o retrato mais novo da ficha. NPCs repetidos: na aba Fichas, o mestre coloca de 1 a 10 cópias de um NPC (Goblin 1, Goblin 2…), cada uma com a própria vida, mas com a imagem, os ataques, os poderes, os testes e a iniciativa da ficha.',
      '⚔️ Iniciativa e combate: o topo da aba Iniciativa mostra a rodada, de quem é a vez (com a foto) e quem vem depois, com Atacar, Adiar e Próximo turno (ou “Terminar meu turno”). Quem chega no meio da luta entra no lugar certo com a iniciativa rolada pela ficha, sem mudar de quem é a vez — o mestre escolhe vários de uma vez, e o jogador entra com o próprio personagem. O mestre toca no número para mudar a iniciativa, desempata com ↑↓ (empates aparecem marcados) e tira alguém do combate sem bagunçar a ordem. “Adiar” troca quem está na vez com o próximo. Novo “Dano em vários”: rola uma vez (ex.: 8d6) e aplica em todos os alvos escolhidos, com “metade” para quem passou na resistência, ou cura o grupo. A lista ficou maior e mais fácil de tocar no celular, com a barra de vida e as condições de cada um.',
      '✍️ Sistemas autorais: dá para dar outro nome às partes da ficha — “Aspectos” no lugar de Atributos, “Ofícios” no lugar de Perícias —, e a ficha usa esses nomes nas abas e nos títulos.',
      '🎒 Inventário: o peso agora aceita gramas e vírgula (“0,25”, “250 g”, “1,5 kg”) e guarda até milésimos; abaixo de 1 kg a ficha mostra em gramas. Corrigido o “Salvar” do item que não fazia nada quando o peso (ex.: 0,25) ou o alcance (ex.: 2 m) não batiam com o passo do campo. E quando a mesa mexe na ficha ao mesmo tempo que você (dano, cura), as suas mudanças não se perdem mais: a ficha junta as duas e salva, em vez de avisar “alterada em outro aparelho” e descartar o item novo.',
      '🗺️ Mesa — mapa maior, névoa por partes e luz dos tokens: o mapa agora vai até 200 × 200 quadrados (300 m de lado), com os tamanhos prontos “Região” e “Mundo”, e o zoom afasta bem mais para ver tudo. A névoa ficou mais bonita e leve (borda suave, desenhada de uma vez em vez de milhares de quadrados) e o mestre escolhe QUE PARTES do mapa têm névoa: com a ferramenta “Partes com névoa” ele arrasta um retângulo em cima de cada sala ou região, dá nome, e revela ou esconde cada parte com um toque (no mapa ou na lista do painel); sem partes marcadas, a névoa cobre o mapa todo, como antes. “Revelar tudo”, o pincel e o retângulo continuam e agora funcionam em mapas enormes. Iluminação: o mestre escolhe a escuridão da cena (de dia claro a breu) e cada token pode ter luz própria — luz plena e penumbra em metros e a cor, com atalhos de Vela, Tocha, Lanterna, Magia de luz e Fogueira; o dono do token e o mestre definem. A luz dos personagens dos jogadores também tira a névoa por onde eles passam (o mestre pode desligar isso). O mestre vê a névoa e a escuridão mais claras para conseguir trabalhar.',
    ],
  },
  {
    versao: '0.33.7', data: '2026-11-13', titulo: 'Criação livre, fontes e revisão dos sistemas',
    itens: [
      '🧪 Criação livre e pedidos que não somem: ficha de jogador criada pelo mestre agora começa em “criação livre” — atributos, perícias, habilidades, itens e nível salvam na hora, sem pedir aprovação a cada mudança, até o jogador tocar em “Terminei a criação”. O mestre liga e desliga a criação livre na própria ficha (vale para todos os sistemas; fichas que ainda aguardam a aprovação de entrada também ficam livres). Depois da criação, as áreas “com aprovação” continuam virando pedido, mas agora o que o jogador mudou continua aparecendo na ficha dele ao recarregar (antes voltava ao valor antigo e parecia que não tinha salvo, e uma mudança nova podia apagar o pedido anterior).',
      '✅ Qualidade: teste novo de dispositivos (11 telas em celular pequeno, celular, iPhone, tablet em pé e deitado, computador e tela grande) que confere rolagem para o lado, erros e acessibilidade; nenhuma tela rola para o lado nem dá erro. Correções de acessibilidade: a faixa de barras de vida da ficha agora dá para rolar pelo teclado, os números das barras ficaram maiores para o dedo, a lista do chat da mesa ficou certa para leitores de tela e o botão de esconder o aviso da sessão cresceu. O GitHub agora roda todos os testes, os tipos, o lint dos módulos novos e o build em toda PR, e há um passo a passo de deploy com checagem rápida da produção.',
      '🔎 Revisão dos outros sistemas: as fórmulas de Pathfinder 2e, Tormenta20, Ordem Paranormal, BRP, Fate, Blades, Faroeste Arcano, RPG PUNK e Assimilação foram conferidas nos níveis 1, 5 e 20 (nenhum cálculo vazio ou quebrado) e todas as fichas foram abertas no celular e no computador, aba por aba, sem rolagem para o lado nem erro na tela. Todas as fichas (menos a livre e as autorais) ganharam a “Conferência da ficha” na aba Principal: o que falta escolher (classe, raça, cartilha…), atributos ainda no valor inicial, limites da criação passados e PV sem máximo, com “Ir” para a aba certa. A ajuda da aba de atributos agora explica certo cada caso (valor que já é o bônus, pontos que viram dados ou Instintos de Assimilação), e o guia da ficha livre não cita mais Assimilação como sistema que falta.',
      '📚 Livros e fontes da campanha de D&D: em Editar campanha, o mestre marca os livros que a mesa usa. O SRD 5.2.1 vem sempre, com as regras; Livro do Jogador (2024), Guia do Mestre (2024) e Manual dos Monstros (2025) entram só pelo nome, e dá para anotar outros suplementos. Com o Livro do Jogador liberado, a escolha de subclasse ganha as outras 3 de cada classe (36 no total), a espécie ganha o Aasimar e o antecedente ganha mais 12, todos marcados com 📕; a Árvore mostra em que níveis a subclasse do livro ganha características (“consulte o livro”), sem nenhum texto do livro na plataforma. Opções de livro não liberado não aparecem, e o servidor recusa se alguém tentar escolher (o mestre pode tudo; fichas avulsas também). A ficha mostra as fontes liberadas na aba Árvore.',
    ],
  },
  {
    versao: '0.33.6', data: '2026-11-12', titulo: 'Progressão de D&D 2024',
    itens: [
      '🧰 Guia do mestre de D&D 2024 interativo: “Ferramentas do mestre” (no Guia do mestre do D&D e na aba Mestre da mesa) monta encontros pelo orçamento de XP do SRD 5.2.1 (grupo puxado das fichas da campanha, dificuldade Baixa, Moderada ou Alta, criaturas por Nível de Desafio, barra com as faixas, avisos de muitas criaturas, ND acima do grupo e fichas demais, e “Dar XP ao grupo” em um toque), tem as CDs típicas e como funciona o d20, XP e níveis com patamares e a tabela de XP e proficiência por ND, as 15 condições, as ações do turno e os descansos, e confere as fichas do grupo. Cada ficha de D&D ganhou a “Conferência da ficha” na aba Principal: classe, espécie, antecedente, atributos, requisitos de multiclasse, escolhas pendentes, magias acima ou abaixo do limite, PV, armadura e XP para subir de nível, com “Ir” para a aba certa.',
      '🌳 Árvore de habilidades: o mestre agora pode dar exceções. “Conceder sem custo” libera um hexágono sem gastar pontos, sem requisitos e sem nível mínimo (aparece com 🎁, e só o mestre retira — o servidor confere). Hexágonos podem ter nível mínimo (“libera a partir do nível 5”). A árvore guarda um histórico das últimas 40 mudanças (liberar, devolver, conceder, criar, editar, excluir, pontos) com “Desfazer” em cada uma, e o botão “Desfazer” no topo volta a última. Em campanhas de D&D, o mestre escolhe na aba Árvore o modo só daquela ficha (Híbrido, Automático ou Manual) ou deixa seguir a campanha; antes a exceção ficava salva mas a ficha não usava.',
      '👥 Multiclasse de D&D 2024: na aba Árvore, “Classes” mostra cada classe com o seu nível e o nível total. O “+” sobe um nível naquela classe, e “Multiclasse” pega o 1º nível de uma classe nova, avisando o que se ganha ao entrar e os requisitos (13 no atributo principal da classe nova e das atuais; o servidor confere, e o mestre pode liberar mesmo assim). A proficiência usa o nível total; as características, as subclasses, os talentos e os recursos (fúrias, foco, surto…) usam o nível de cada classe; as salvaguardas vêm só da classe inicial; os PV dos outros níveis usam a média do dado de cada classe; e só uma Defesa sem Armadura vale. Os espaços de magia seguem a tabela de Conjurador Multiclasse (Paladino e Patrulheiro contam metade, arredondando para cima; o Pacto do Bruxo fica à parte), e cada classe prepara as próprias magias como se fosse única, com o atributo dela: na janela de magias você escolhe por qual classe preparar. A Árvore separa as características por classe.',
      '✨ Magias de D&D 2024: as 339 magias do SRD 5.2.1 com nome em português, escola, tempo de conjuração, alcance (em metros), componentes, duração, Concentração e Ritual, um resumo do efeito e o texto original em “Detalhes”. Na aba Poderes, “Adicionar magias” busca por nome (português ou inglês), filtra pela lista da classe e por nível e respeita a tabela: truques e magias preparadas até o limite, só níveis com espaço de magia, Arcana Mística do Bruxo, Segredos Mágicos do Bardo, truque a mais do Taumaturgo e do Mágico e os truques do Guerreiro Abençoado e do Guerreiro Druídico (nova opção do Estilo de Luta). Magias de subclasse, talento ou item entram como “extra”, fora do limite. Cada magia mostra o botão de ataque, o dano ou a cura já crescendo com o espaço escolhido (e os truques nos níveis 5, 11 e 17), e “Conjurar” gasta o espaço de magia. O servidor confere as magias novas; no modo Manual não há limites.',
      '⚙️ Efeitos automáticos de D&D 2024, sem contar nada duas vezes: proficiência nas salvaguardas da classe e nas perícias do antecedente e das escolhas (aparecem com ✔ e a origem; se você também marcar, não soma de novo), recursos da classe pela tabela (Fúrias, Inspiração de Bardo, Canalizar Divindade, Forma Selvagem, Retomar o Fôlego, Surto de Ação, Indomável, Foco, Feitiçaria, Cura pelas Mãos, Marca do Caçador, espaços de magia e de Pacto), Defesa sem Armadura e Resiliência Dracônica na CA e nos PV, Alerta na Iniciativa, Pau para Toda Obra e deslocamento com os bônus da classe. Recursos que a sua classe não tem nem aparecem. No modo Manual tudo isso fica desligado.',
      '📚 Catálogo completo do SRD 5.2.1 na aba Árvore: as 12 classes do nível 1 ao 20, com a subclasse aberta de cada uma (as características dela aparecem quando é escolhida), as 9 espécies com traços e escolhas (linhagem élfica e gnômica, ancestral dracônico e gigante, legado ínfero, talento do Humano) e os 4 antecedentes com atributos, talento de origem, perícias, ferramenta e equipamento.',
      '✋ Escolhas de verdade: Estilo de Luta, Ordem Divina, Ordem Primal, Golpes Abençoados, Fúria Elemental, Presa do Caçador e outras viraram seletores; Aumento de Atributo e Dádiva Épica agora pedem a escolha do talento (antes apareciam como “Adquirida”). A ficha avisa quantas escolhas estão pendentes.',
      '📊 A Árvore mostra a tabela da classe no nível atual (fúrias, dado de inspiração, truques, magias preparadas, espaços de magia, pontos de foco…) e agrupa as características por nível, com os próximos níveis escondidos até você pedir.',
      '🌳 D&D 2024 — modo de progressão da campanha: o mestre escolhe Híbrido (padrão), Automático ou Manual em Editar campanha. Na aba Árvore da ficha aparecem os marcos oficiais com selos de Adquirida, Escolha pendente e Futura.',
      '🛡️ O servidor confere a escolha de subclasse: só a partir do nível 3, da classe certa e de uma opção existente. Um nível pedido pelo jogador e ainda não aprovado não libera escolhas.',
      'Armadura pesada não usa mais a Destreza na CA (nem quando ela é negativa).',
      'Campanhas antigas continuam iguais e passam a usar o modo Híbrido. Trocar o modo não apaga as exceções feitas para uma ficha.',
      '🪟 Janelas da ficha e da mesa (novo poder, novo item, descanso, passar item, árvore, combate, biblioteca e outras) agora abrem centralizadas por cima de tudo e rolam por dentro. Antes, dentro de um cartão com efeito de vidro, a janela ficava presa e cortada no celular, e não dava para chegar nos outros campos.',
      '📱 Ajustes para celular: o campo do código de convite cabe inteiro e as janelas não grudam mais no rodapé.',
    ],
  },
  {
    versao: '0.33.5', data: '2026-11-12', titulo: 'Chat separado na mesa',
    itens: [
      '💬 Chat separado na mesa: a aba Chat agora tem “Conversa”, só com as mensagens do grupo, e “Dados e mesa”, com as rolagens, ataques, turnos e avisos. Cada uma mostra quantas novidades chegaram na outra, e os dados para rolar ficam em “Dados e mesa” (o /r da conversa continua funcionando).',
    ],
  },
  {
    versao: '0.33.4', data: '2026-11-12', titulo: 'Cartões ilustrados e Assimilação na mesa',
    itens: [
      '🃏 Cartões dos sistemas no estilo ilustrado, com as capas novas de todos os sistemas (artes do Wed): a ilustração fica à direita e se funde com o fundo, com título grande, selos, descrição e os botões “Guia do mestre” e “Criar ficha” por cima. Cada sistema ganhou a sua cor na borda brilhante e no botão de criar ficha (vermelho no D&D, azul no Pathfinder, verde no BRP, âmbar no Faroeste…).',
      '🧬 Assimilação na mesa virtual: o ataque rola o Instinto em d6 e a aptidão em d10 (escolha a dupla, como Reação + Armas), mantém o melhor dado e acerta com pelo menos 1 Sucesso. O dano das armas em d10 conta um ponto por símbolo e desce pelos níveis de Saúde (do 6 ao 1); a cura enche de volta. A ordem do combate usa a Reação em d6. No chat e no histórico, as rolagens de Assimilação aparecem com os dados e os símbolos (Sucesso, Adaptação e Pressão), em vez da soma dos números.',
    ],
  },
  {
    versao: '0.33.3', data: '2026-11-12', titulo: 'Dois sistemas novos',
    itens: [
      '🩸 Novo sistema: RPG PUNK — MÖRK BORG (estrutura). Agilidade, Presença, Força e Resistência de −3 a +6, testes de d20 contra CD 12 ao tocar no valor, as seis classes opcionais (com dado de PV, Presságios e prata na descrição), armadura que muda a CD da defesa e dos testes de Agilidade, carga de Força + 8 itens e listas para armas e pergaminhos.',
      '🧬 Novo sistema: Assimilação RPG (estrutura). Origens, Geração, Propósitos, os seis Instintos, Conhecimentos e Práticas, o cabo de guerra entre Determinação e Assimilação, Pressões e os seis níveis de Saúde calculados por Potência e Resolução. A ficha avisa se passar dos pontos da criação.',
      '🎲 Dados de Assimilação: a ficha monta a pilha (d6 do Instinto + d10 do Conhecimento ou Prática), rola e mostra Sucessos, Adaptações e Pressões em cada dado, com ícones próprios da plataforma (pegada no d6, broto no d10 e esporo no d12). Toque para escolher os mantidos (a ficha sugere os melhores). Gastar Determinação, ativar as Origens e Agir por Instinto (tudo vira d12) mantêm mais dados, até 4, e os pontos gastos saem da ficha. Tem também o Teste de Assimilação (1d10 + 1d12 por nível, que anota as Pressões) e a rolagem de dano. Na campanha, os dados vão para o chat da mesa.',
      '🖼️ Os dois sistemas novos já chegam com capa própria.',
    ],
  },
  {
    versao: '0.33.2', data: '2026-11-12', titulo: 'Sua conta nas suas mãos',
    itens: [
      '🗝️ Código de recuperação: ao criar a senha do perfil você recebe um código (como ABCD-EFGH-JKLM-NPQR). Guarde num lugar seguro: se esquecer a senha, toque em “Esqueci a senha”, digite o código e escolha outra, sem precisar do administrador. Cada código vale uma vez; dá para gerar um novo em Editar perfil.',
      '🗑️ Apagar o próprio perfil: em Editar perfil → “Apagar perfil…”. Você escolhe se os personagens das campanhas de outros mestres ficam com eles como NPC e confirma digitando o nome do perfil. Se você for mestre de alguma campanha, ela vai junto (a janela avisa quais).',
      '👑 O mestre pode excluir a própria campanha (no fim da campanha, em Central → Campanhas), digitando o nome dela para confirmar.',
      '⬇️ Baixar e importar fichas: na ficha, toque em “Baixar” para guardar um arquivo .json do personagem. Em Central → Fichas, “Importar ficha” traz o arquivo de volta como ficha nova (serve para backup ou para passar a ficha para outro perfil).',
    ],
  },
  {
    versao: '0.33.1', data: '2026-11-12', titulo: 'Temas novos e visual revisado',
    itens: [
      '🌲 Quatro temas novos que mudam a plataforma inteira: Floresta encantada (verde, com riacho e arco de runas), Fundo do mar (turquesa, com ruínas submersas e águas-vivas), Taverna (âmbar, com lareira e velas) e Sombrio (roxo e vermelho, com castelo sob a lua vermelha). Agora são 11 temas em Central → Aparência.',
      '💎 Prisma ganhou imagem nova: o dado de cristal que divide a luz num arco-íris de dados.',
      '🔍 Revisão do visual nas telas que faltavam (Guia, Tutoriais, Novidades, Sistemas, criar sistema, convite, histórico, rolagens, Mundo e janelas) em todos os temas.',
      'A janela de Editar perfil agora acompanha as cores do tema (antes ficava sempre roxa).',
      'Mundo sem mapa: o aviso ganhou um cartão, para ler bem sobre qualquer fundo.',
      'Prisma: os botões e destaques voltaram a ter cor (antes ficavam cinza demais).',
    ],
  },
  {
    versao: '0.33.0', data: '2026-11-11', titulo: 'Fichas de acordo com as regras (parte 2)',
    itens: [
      '📜 Fichas de acordo com as regras, parte 2: Fate, Blades in the Dark, BRP e Faroeste Arcano.',
      '🎲 Fate: agora rola 4dF + perícia ao tocar no valor. Escada até Fantástico (+6), recarga que desconta as façanhas extras, consequência suave extra com Vigor ou Vontade Excepcional e caixas de estresse que começam vazias.',
      '🗡️ Blades in the Dark: cartilha, herança e antecedente em lista. As ações rolam um d6 por ponto e a ficha diz o resultado (sucesso total, com custo, falha ou crítico); a resistência mostra quanto custa de estresse. Escolha da carga da missão, armaduras e estresse, trauma e XP começando em zero.',
      '🔎 BRP: a ficha nova já vem com o valor-base de cada perícia (50 perícias, por categoria), Carisma no lugar de Aparência, Educação, ferimento grave, bônus de experiência, Charme e Saber. O teste mostra crítico, especial, sucesso, falha e desastre, e o nível de poder avisa o máximo das perícias.',
      '🤠 Faroeste Arcano: XP para o próximo nível e dano contusivo que some no descanso.',
      'Marcadores (estresse, exaustão, trauma, Morrendo…) agora começam vazios e não mostram aviso de “zerado”.',
    ],
  },
  {
    versao: '0.32.10', data: '2026-11-11', titulo: 'Fichas de acordo com as regras (parte 1)',
    itens: [
      '📜 Fichas revisadas sistema por sistema, seguindo as regras de cada um (parte 1 de 2): Tormenta20, Ordem Paranormal, D&D 5e e Pathfinder 2e.',
      '⚔️ Tormenta20: escolha raça e classe na lista. A ficha calcula PV e PM pela classe e pelo nível, Defesa (armadura pesada não soma Destreza), CD das magias e espaços de carga, e avisa se passar das perícias treinadas.',
      '🩸 Ordem Paranormal: escolha a classe e o NEX. PV, PE, Sanidade, limite de PE por turno, DT dos rituais e Defesa (também com Esquiva) saem sozinhos. Os testes agora rolam um d20 por ponto do atributo e ficam com o maior, inclusive ataques e iniciativa na mesa.',
      '🐉 D&D 5e (regras de 2024): classe, espécie e antecedente em lista com o que cada um dá; Dado de Vida pela classe, CD e ataque de magia, XP, Inspiração Heroica e Exaustão.',
      '🗡️ Pathfinder 2e: ancestralidade e classe em lista (16 ancestralidades e 23 classes) com PV automáticos, atributo-chave, CD de classe, CD e ataque de magia, Pontos de Foco, Morrendo e Ferido.',
      'PV, PM, PE e Sanidade calculados são só a sugestão: se você digitar outro máximo na barra, ele passa a valer.',
    ],
  },
  {
    versao: '0.32.9', data: '2026-11-11', titulo: 'Plataforma mais bonita e do seu jeito',
    itens: [
      '🎨 Cada tema agora muda as cores da plataforma inteira, não só o fundo: Lua cheia fica azul, Céu carmesim fica vermelho, Nuvens de algodão fica rosa, Grimório celestial fica anil e Prisma fica prateado.',
      '🪟 Visual novo: cartões de vidro que deixam o fundo aparecer desfocado, sombras mais suaves, botões com brilho e títulos com letra de fantasia. O texto também ganhou uma letra mais bonita e legível.',
      '✨ Central → Aparência: personalize do seu jeito — foto de fundo da sua galeria (com ajuste para escurecer e desfocar), cor principal, cor, claridade e transparência dos cartões, fonte dos títulos (Fantasia, Elegante ou Simples) e tamanho do texto.',
      '☁️ A aparência fica salva no seu perfil: vale no celular e no computador, e cada pessoa do grupo pode ter a sua. Tudo muda na hora, e “Voltar ao padrão do tema” desfaz.',
    ],
  },
  {
    versao: '0.32.8', data: '2026-11-11', titulo: 'Ficha organizada e ajuda nas telas',
    itens: [
      '📜 Ficha com topo novo: o nome do personagem, o sistema e se a ficha é avulsa ou de campanha, com um selo colorido mostrando se já salvou (verde) ou se ainda está salvando (amarelo).',
      '❔ Botão “Ajuda” na ficha com o passo a passo: menu, salvar, rolar dados, vida e recursos, inventário e o que muda numa campanha.',
      'Cada parte da ficha começa com uma linha explicando para que serve, e no fim há um atalho “Próxima parte →”.',
      '📱 No celular, os campos curtos (nível, números) ficam lado a lado, a barra de vida não é mais cortada (“CA” no lugar de “Classe de Armadura”) e o menu da ficha acompanha a parte escolhida.',
      '❔ Ajuda também no Portal (escolher e criar perfil) e no Histórico de rolagens em tela cheia.',
    ],
  },
  {
    versao: '0.32.7', data: '2026-11-11', titulo: 'Central e menus',
    itens: [
      '🧭 Central reorganizada: o menu lateral mostra seu perfil no topo, cada seção com uma descrição curta e os atalhos separados em “Conta” (Editar perfil, Temas, Trocar aventureiro) e “Ajuda” (Guia, Tutoriais, Novidades).',
      '📱 No celular, uma barra fixa embaixo leva direto para Início, Fichas, Campanhas, Sistemas e Rolagens — sem precisar abrir o menu.',
      '❔ Cada seção da Central tem um título com explicação e um botão “Como funciona?” com o passo a passo.',
      '↩️ “Continuar de onde parou” no Início: suas campanhas (com botão para a Mesa) e as últimas fichas mexidas, a um toque.',
      '📜 Fichas com nomes mais claros: “Avulsas” (só suas) e “Em campanhas”.',
    ],
  },
  {
    versao: '0.32.6', data: '2026-11-11', titulo: 'Mesa organizada',
    itens: [
      '🗺️ Mesa reorganizada: o painel agora tem 5 grupos — 💬 Chat, ⚔️ Jogo (Fichas, Iniciativa e Tokens), 🎵 Música, 📖 Diário e 👑 Mestre (Controles, Biblioteca e Tabelas) — em vez de 10 abas espremidas.',
      '❔ Cada parte do painel tem uma linha explicando para que serve, e a ferramenta escolhida no mapa mostra o nome e o que fazer (ex.: “Régua: arraste para medir a distância”).',
      'Barra de cima mais limpa: nome da campanha com a cena e a vez do combate embaixo; no celular, Mundo, Histórico de rolagens, som e Dicas ficam no menu “⋯”.',
      'Em Mestre → Controles, as cenas e o mapa vêm primeiro, depois as regras de combate e o descanso do grupo.',
    ],
  },
  {
    versao: '0.32.5', data: '2026-11-11', titulo: 'Histórico de rolagens e inventário com fotos',
    itens: [
      '🎲 Histórico de rolagens novo: filtre por período (esta sessão, hoje, 7 dias, tudo), tipo (dados, ataques, mensagens, avisos da mesa), pessoa, personagem, texto e “só críticos” ou “só falhas”. Críticos e falhas aparecem destacados.',
      '📊 Resumo da sessão: rolagens, ataques, acertos, críticos, falhas, maior dano e maior rolagem, e uma tabela por personagem com a média do d20 (quem está com sorte e quem está com azar).',
      'O histórico abre no chat da mesa, em tela cheia, e pela Central → Histórico, mesmo com a sessão fechada. Rolagens “só o mestre” continuam só para o mestre.',
      '📷 Foto do item: no editor de item, escolha uma imagem da galeria do celular ou do computador; ela aparece no lugar do desenho (dá para voltar para o desenho da forja).',
      '✨ Itens mágicos: marque “Item mágico” e ele vai para uma ala própria com brilho, sem deixar de ser arma, armadura etc.',
      '🗂️ Abas no inventário: Todos, Armas, Armaduras, Consumíveis, Equipamento, Tesouros e Mágicos (só as que têm itens). Alguns sistemas usam nomes próprios, como “Proteções” e “Itens paranormais” em Ordem Paranormal ou “Itens arcanos” no Faroeste Arcano.',
    ],
  },
  {
    versao: '0.32.4', data: '2026-11-11', titulo: 'Biblioteca da campanha',
    itens: [
      '📚 Biblioteca na mesa: o mestre ganhou a aba “Biblioteca” (antes ficava escondida no Diário). Procure pelo nome, filtre por tipo e veja cada item com o desenho da forja e a cor da raridade.',
      '🎁 Dar direto da biblioteca: escolha jogadores e NPCs e a quantidade; os itens iguais se juntam na ficha, o chat avisa (se quiser) e quem recebe ganha um aviso.',
      '✨ Prontos para usar: 34 itens e poderes da plataforma (armas, proteção, poções, equipamento de aventura, tesouros e poderes) para copiar para a campanha com um toque, ou um grupo inteiro de uma vez.',
      'Duplicar uma entrada para fazer variações (ex.: “Espada +1” a partir da Espada longa).',
    ],
  },
  {
    versao: '0.32.3', data: '2026-11-11', titulo: 'Descanso curto e longo',
    itens: [
      '🌙 Descanso curto e longo: na ficha, o botão “🌙 Descansar” (em Valores e recursos e em Poderes) abre as duas opções.',
      'Descanso longo: vida e recursos voltam ao máximo, valores temporários (como PV temporários) zeram e todos os usos de poderes voltam.',
      'Descanso curto: voltam os usos dos poderes marcados “descanso curto” e dá para curar a vida com um número ou com dados (ex.: 1d8+2; na campanha a rolagem vai para o chat).',
      'No editor de poderes, escolha se os usos voltam no descanso curto ou só no longo.',
      'Mestre: na aba Mestre da mesa, “🌙 Descanso do grupo” dá o descanso curto ou longo para todos de uma vez (NPCs se marcar). O chat mostra o que cada um recuperou, e no longo quem estava caído levanta.',
    ],
  },
  {
    versao: '0.32.2', data: '2026-11-11', titulo: 'Primeiros passos e mesa cheia',
    itens: [
      '✨ Comece por aqui: quem acabou de chegar vê na Central os primeiros passos (entrar numa campanha, criar o personagem, entrar na mesa e, se quiser, criar uma senha), com o progresso e um botão para cada passo.',
      'Convite mais claro: quem abre o link sem perfil vê o passo a passo (criar perfil → volta sozinho para o convite → pedir para entrar). Depois do pedido, aparece o que dá para fazer enquanto o mestre aceita.',
      '❔ Dicas da mesa: na primeira vez na mesa aparecem dicas rápidas para jogador, mestre ou espectador (tocar no token, atacar, terminar o turno, preparar combate…). O botão “❔ Dicas” mostra de novo.',
      '👥 Mesa cheia: testamos 6 jogadores e o mestre agindo ao mesmo tempo e corrigimos o que aparecia: ataques juntos no mesmo alvo não perdem dano, o clique duplo do mestre não aplica dano duas vezes, “terminar turno” repetido passa só uma vez e vários personagens entrando juntos não ficam na mesma casa.',
      'Segurança e desempenho: revisão com o verificador do Supabase (tudo fechado para acesso direto) e índices novos para o banco responder mais rápido.',
    ],
  },
  {
    versao: '0.32.1', data: '2026-11-11', titulo: 'Lua dinâmica',
    itens: [
      '🌙 Lua dinâmica: a lua ao lado de “PRG System” (no portal e na Central) agora é a lua de hoje, na fase de verdade, calculada pela data e desenhada como se vê no Brasil.',
      'Toque nela para ver a fase, a porcentagem iluminada, quantos dias faltam para a lua cheia e as datas das próximas fases (nova, quarto crescente, cheia e quarto minguante).',
      'Cada fase traz uma frase de clima para a sessão (ex.: na lua cheia, cuidado com lobisomens), que aparece também nas boas-vindas da Central.',
    ],
  },
  {
    versao: '0.32.0', data: '2026-11-11', titulo: 'Passar itens e capas dos sistemas',
    itens: [
      '🎁 Passar item: na ficha de campanha, toque em “Passar” no item, escolha o personagem e a quantidade. O item sai da sua ficha e entra na outra na hora, e o chat da mesa avisa.',
      'Quem recebe ganha um aviso. Itens iguais empilham; o item chega desequipado. O mestre também passa itens de e para NPCs (esses avisos ficam só para o mestre).',
      'Se o mestre travou o inventário de uma das fichas, a troca não acontece.',
      '🖼️ Capas dos sistemas: cada sistema da plataforma ganhou uma ilustração própria no clima do jogo (fantasia, cidade sombria, faroeste arcano, tempestade, investigação…). As capas aparecem nos cartões e na hora de escolher o sistema.',
      'Sistemas autorais: o autor envia a capa no construtor (em “Sobre o sistema”). Sem imagem, o sistema ganha uma capa de constelação com uma cor só dele.',
    ],
  },
  {
    versao: '0.31.0', data: '2026-11-11', titulo: 'Senha do perfil',
    itens: [
      '🔒 Senha do perfil (opcional): em Editar perfil → “Senha do perfil”, crie uma senha. Daí em diante, só entra no seu perfil quem souber a senha. Não precisa de e-mail.',
      'Cada aparelho fica lembrado por 30 dias depois de digitar a senha. Em “Aparelhos lembrados” dá para ver onde você está conectado e desconectar todos.',
      'No portal, perfis com senha aparecem com 🔒 e pedem a senha antes de entrar. Trocar a senha desconecta os outros aparelhos.',
      'Esqueceu a senha? O administrador (com a senha de administrador) toca no 🔑 do perfil para apagar a senha, e você cria outra.',
      'Segurança: a senha fica guardada só embaralhada (scrypt), o servidor confere em todas as ações, e 5 erros seguidos travam as tentativas por 10 minutos.',
    ],
  },
  {
    versao: '0.30.0', data: '2026-11-11', titulo: 'Tabelas do mestre e subir de nível guiado',
    itens: [
      '🎲 Tabelas do mestre (aba “Tabelas” na mesa, só para o mestre): role na hora nomes, personalidade e segredo de NPC, tavernas, rumores, ganchos, complicações, tesouros, encontros, clima e itens curiosos. “NPC completo” e “Missão completa” juntam várias tabelas num resultado só.',
      '“Rolar” mostra o resultado no chat para todos; “Só eu” fica visível só para o mestre. O sorteio é feito no servidor.',
      'Crie as tabelas da sua campanha: um resultado por linha, com {1d6} para rolar números e [[código]] para puxar outra tabela.',
      '⬆️ Subir de nível guiado: ao subir, abre uma janela com tudo o que o nível deu. Se o sistema dá pontos de atributo, dá para distribuir ali mesmo com + e −; se dá pontos da árvore, um botão leva direto para a árvore.',
      'A ficha avisa quando sobram pontos de atributo para distribuir (e quando há pontos demais depois de descer de nível).',
    ],
  },
  {
    versao: '0.29.1', data: '2026-11-11', titulo: 'Estrelinhas sonhadoras como tema principal',
    itens: [
      'Estrelinhas sonhadoras agora é o tema principal da plataforma. O Céu estrelado saiu; quem estava com ele passa para as Estrelinhas sozinho.',
    ],
  },
  {
    versao: '0.29.0', data: '2026-11-11', titulo: 'Temas para escolher',
    itens: [
      '🎨 Nova aba Temas (menu → Temas): 8 fundos para escolher com prévia, e o tema muda na hora: Nuvens de algodão, Lua cheia, Céu carmesim, Grimório celestial, Prisma e Noite clássica (e o Céu estrelado, que saiu na v0.29.1).',
      'Cada tema com imagem tem duas versões, uma em pé para o celular e outra deitada para o computador, recortadas e ajustadas para cada tela (sem marca d’água).',
      'Corrigido: no celular (principalmente iPhone), o fundo esticava pela página inteira e ficava borrado. Agora ele fica parado atrás do conteúdo, nítido, em qualquer tela.',
      'Grimório celestial e Prisma são desenhos próprios da plataforma, inspirados nas referências.',
    ],
  },
  {
    versao: '0.28.0', data: '2026-11-10', titulo: 'Mundo da campanha',
    itens: [
      '🌍 Mundo da campanha (botão “🌍 Mundo” na mesa e nas campanhas): o mestre envia o mapa-múndi e toca em “Marcar lugar” para pôr alfinetes. Cada alfinete abre uma página com imagem, descrição e relações.',
      'Páginas de lugares, personagens, facções, perigos, segredos e relíquias, com 32 ícones. Dá para procurar e filtrar por tipo, e o mestre arrasta os alfinetes para ajustar.',
      '🕸️ Teia de relações: quem é aliado, inimigo, rival, família, amor, quem serve a quem e conhecidos, cada um com uma cor e texto na linha (ex.: “quer o trono”). O mestre arrasta para organizar; tocar abre a página.',
      '🙈 “Só o mestre vê” em páginas e ligações: os jogadores só descobrem quando o mestre mostrar (o servidor esconde de verdade).',
      'O mapa tem zoom suave, os alfinetes ficam do mesmo tamanho em qualquer zoom e “Ver no mapa” acende o lugar. Os jogadores veem as mudanças sem recarregar.',
      'Migração 021: mundo da campanha.',
    ],
  },
  {
    versao: '0.27.0', data: '2026-11-10', titulo: 'Forja de itens',
    itens: [
      '⚒️ Forja de itens: no editor de item, escolha entre 19 formas desenhadas pela plataforma (espada, adaga, machado, martelo, lança, arco, cajado, escudo, armadura, elmo, poção, pergaminho, livro, tocha, chave, anel, amuleto, gema e bolsa de moedas), a cor principal, a cor do detalhe (ou qualquer cor) e a raridade.',
      'Raridades com moldura colorida: Comum, Incomum, Raro, Épico, Lendário e Único. Do Raro para cima o item brilha, e Lendário e Único ganham uma faísca.',
      '“🎲 Surpreenda-me” sorteia forma, cores e raridade combinando com o tipo do item; “✨ Sugerir um nome” cria nomes como “Lâmina do Crepúsculo”.',
      'Itens que já existem ganham arte sozinhos, pelo nome e pelo tipo (uma “Adaga” vira adaga, um “Elixir” vira poção…).',
      'A arte aparece no inventário, na biblioteca do mestre e na mesa: na escolha da arma ao atacar e na aba Fichas.',
    ],
  },
  {
    versao: '0.26.0', data: '2026-11-10', titulo: 'À beira da morte e barras vivas',
    itens: [
      'À beira da morte: quando a vida chega a 0, o personagem cai e faz um teste contra a morte (d20) sozinho no começo de cada turno. 10+ é sucesso, 9 ou menos é falha, 1 conta duas falhas e 20 levanta com 1 de vida.',
      '3 sucessos deixam estável; 3 falhas, morreu (⚰️). Dano em quem está caído conta falha (crítico conta duas), e qualquer cura levanta e zera a contagem.',
      'As bolinhas de sucesso e falha aparecem embaixo do token no mapa e na janela do token. O dono pode rolar na hora, e o mestre ajusta na mão (+✅, +❌, estabilizar, zerar).',
      'Regra opcional ⚠️ Medidas desesperadas (aba Mestre → Regras de combate): de pé, o jogador aceita 1 falha futura (fugir, correr o dobro ou +5 num d20) ou 3 (ataque extra ou recuperar uma magia). As falhas entram na conta quando ele cair.',
      'Barras melhores: o pedaço perdido fica claro e some devagar, a barra treme, o número sobe (−5 / +3) e a barra pulsa quando passa de 25% para baixo. Mini-barras de PV, PE e Sanidade no topo da ficha.',
      'Migração 020: estado “à beira da morte” nos tokens.',
    ],
  },
  {
    versao: '0.25.0', data: '2026-11-10', titulo: 'Barras de vida, esforço e sanidade',
    itens: [
      'Fichas: PV, PE, Sanidade, Mana e os outros recursos viraram barras grossas e coloridas, no estilo das fichas de Ordem Paranormal: vida vermelha, sanidade azul, esforço laranja, mana anil.',
      'Botões dos lados da barra: ‹ › mudam 1 e « » mudam 5. Toque no número para digitar o valor ou, quando o sistema não calcula sozinho, o máximo.',
    ],
  },
  {
    versao: '0.24.0', data: '2026-11-10', titulo: 'Dano por turno e dados certos',
    itens: [
      'Dano por turno: Queimando (1d6), Envenenado (1d4) e Sangrando (1d4) já entram causando dano. Na janela do token, o campo 💥 de cada condição muda o dano (ex.: 2d4+1 ou 3) ou tira, se ficar vazio.',
      'O dano é rolado no começo do turno de quem tem a condição e sai da vida dele (ou da ficha ligada). O chat mostra os dados e a vida que sobrou, e a condição continua até as rodadas acabarem.',
      'Corrigido: fichas novas começavam com a vida em 0, então o dano não tinha de onde sair. Agora vida, mana e afins começam cheias quando o sistema calcula o máximo.',
      'Janela do token: botão “❤️ Vida cheia” e aviso quando a ficha ligada está sem vida preenchida.',
      'Dados 3D: o d100 agora cai como dois dados (dezenas + unidades) e mostra o número certo. Os dados assentam mais rápido e tremem menos no fim.',
      'Cartão da rolagem: o bônus aparece separado (ex.: dado 13 e +5 = 18) e os dados descartados (vantagem, 4d6kh3) aparecem riscados, para o número do dado bater com o total.',
      'Tokens colocados na mesa sem posição entram na casa livre mais perto do meio (antes ficavam um em cima do outro, e tocar num pegava o outro).',
      'Migração 019: dano por turno das condições.',
    ],
  },
  {
    versao: '0.23.1', data: '2026-11-10', titulo: 'Zoom suave no mapa',
    itens: [
      'Zoom do mapa da mesa e da árvore de habilidades com a rodinha do mouse ficou suave: cada clique aproxima ou afasta só um pouco, mirando onde está o mouse. Antes, um movimento pequeno pulava do zoom mínimo ao máximo.',
    ],
  },
  {
    versao: '0.23.0', data: '2026-11-10', titulo: 'Condições com duração e toque no celular',
    itens: [
      'Corrigido: no celular, tocar num token (para abrir a janela dele ou escolher o alvo do ataque) abria e fechava na hora. Agora o toque funciona.',
      'Escolher o alvo funciona com qualquer ferramenta do mapa selecionada, e o token não sai do lugar enquanto você mira.',
      'Condições com duração: na janela do token, cada condição pode durar de 1 a 10 rodadas (ou sem limite). A contagem desce no fim do turno daquele token, e o chat avisa quando ela acaba.',
      'O número de rodadas aparece em cima do token no mapa e na lista de iniciativa. Quando chega a vez de alguém, o chat mostra as condições dele.',
      'Novas condições: 🩸 Sangrando, 🔥 Queimando, 🐌 Lento e ⛓️ Paralisado.',
      'O jogador pode tocar em “✅ Terminar meu turno” quando é a vez dele, sem esperar o mestre.',
      'Migração 018: duração das condições nos tokens.',
    ],
  },
  {
    versao: '0.22.0', data: '2026-11-10', titulo: 'Classe com a sua tabela de níveis',
    itens: [
      'A classe escolhida define a tabela de níveis: numa “Lista de opções” (Classe), cada opção pode ter a sua “📈 Tabela de níveis”. Na ficha, só vale a tabela da classe escolhida.',
      'Construtor, em “Progressão por nível”: botão “🔗 Uma tabela para cada opção de…”. Ele cria uma tabela para Guerreiro, Mago… (começando igual à atual) e já liga tudo.',
      'Multiclasse: crie “Segunda classe” e “Nível 2” e diga que o nível dessa escolha fica em “Nível 2”. A ficha soma as duas tabelas.',
      'Na ficha, o cartão de progressão mostra a classe escolhida e o nível dela, e avisa quando ainda falta escolher a classe.',
    ],
  },
  {
    versao: '0.21.0', data: '2026-11-10', titulo: 'Grupos de perfis e classes para escolher',
    itens: [
      'Portal com grupos: antes dos perfis aparecem dois cartões, 🧭 De Fora e 🌙 Lunethernnyis. Cada um mostra só os perfis do seu grupo, e o aparelho lembra a escolha (“Trocar grupo” volta aos cartões).',
      'Todos os perfis que já existiam estão em Lunethernnyis. Cada pessoa pode trocar o próprio grupo em “Editar perfil”; perfis novos escolhem o grupo ao serem criados.',
      'Construtor: novo tipo de campo “Lista de opções” para Classe, Espécie, Origem… Cada opção tem descrição e bônus automáticos (ex.: Guerreiro → +1 Força, +2 Luta).',
      'Na ficha, o jogador escolhe a opção numa lista, vê a descrição e os bônus, e eles já entram nos cálculos.',
      'O “Exemplo simples” do construtor agora vem com Classe (Guerreiro, Batedor, Sábio) e Espécie (Humano, Elfo).',
      'Guia: novo tópico “🧪 Exemplo: o seu primeiro sistema”, um passo a passo com valores prontos para quem está começando.',
      'Migração 017: coluna “grupo” nos perfis.',
    ],
  },
  {
    versao: '0.20.0', data: '2026-11-10', titulo: 'Árvore padrão e progressão por nível',
    itens: [
      'Construtor de sistemas: nova seção “🌠 Árvore de habilidades padrão”. Monte os hexágonos uma vez e toda ficha nova do sistema já começa com eles.',
      'Fichas que já existem trazem a árvore com “🌠 Usar a árvore do sistema”, ou “🔄 Atualizar” quando o autor mudar algo (o que já foi liberado continua).',
      'Construtor: nova seção “📈 Progressão por nível”. Diga quanto se ganha em cada nível (pontos da árvore, vida, pontos de atributo ou o que quiser) e a ficha soma sozinha.',
      'Na ficha: botão “Subir de nível” mostra o que o personagem ganhou; os pontos do nível entram direto na árvore.',
      'Cada coluna da progressão vira a variável prog_nome nas fórmulas (ex.: Vida máxima = 10 + prog_vida). Dá para ter mais de uma classe (multiclasse).',
      'Sistemas do catálogo com progressão (como D&D 5e) agora podem ser usados como modelo no construtor.',
    ],
  },
  {
    versao: '0.19.0', data: '2026-11-11', titulo: 'Preparar combate',
    itens: [
      'Preparar combate (aba Iniciativa → ⚔️ Preparar combate): marque quem luta (todos, só jogadores, só NPCs) e role a iniciativa de todos de uma vez, com o bônus da ficha (Destreza, Agilidade ou “Iniciativa”) ou o que o mestre escrever.',
      'A ordem de turnos já vem organizada (maior primeiro; empate: maior bônus) e o chat anuncia o começo do combate e de quem é a vez.',
      '“Próximo turno” passa a vez e conta as rodadas; “🏳️ Encerrar” termina o combate.',
      'O token da vez ganha um anel dourado no mapa. O jogador recebe um aviso quando chega a vez dele e um botão “⚔️ Sua vez: atacar” no topo.',
      'A lista de iniciativa mostra a imagem e a vida de cada um, com atalho para atacar na vez.',
    ],
  },
  {
    versao: '0.18.0', data: '2026-11-11', titulo: 'Combate na mesa',
    itens: [
      'Combate na mesa: toque no seu token e em “⚔️ Atacar”, escolha a arma ou o poder da ficha, mire no alvo (o alcance aparece no mapa) e ataque. O ataque é rolado contra a Defesa do alvo e o dano aparece em seguida, com os dados no meio da tela.',
      'Regras de combate (aba Mestre): o dano sai automaticamente ou o mestre confirma no chat, com “Aplicar”, “Metade” ou “Anular”.',
      'Tokens a partir das fichas: o token entra com nome, imagem e vida da ficha, e a vida fica sempre igual à da ficha (dano na mesa muda a ficha).',
      'Poderes descontam o custo sozinhos (PM, esforço…) e não deixam usar sem recurso suficiente.',
      'Nova aba “📜 Fichas” na mesa: o mestre vê todas as fichas da campanha (jogadores e NPCs) com vida, defesa e ataques, abre a ficha e coloca na mesa. O jogador vê as dele.',
      'Itens e poderes ganharam o campo “Alcance (m)”.',
    ],
  },
  {
    versao: '0.17.0', data: '2026-11-10', titulo: 'Tutoriais práticos',
    itens: [
      'Tutoriais práticos (/tutorial): 5 lições com missões que se marcam sozinhas: rolar dados, árvore de habilidades, rolagem personalizada, retrato e capa, mesa virtual.',
      'Campo de treino dentro do tutorial: dá para rolar dados, montar e liberar uma árvore e criar uma regra de rolagem sem mexer nas suas fichas.',
      'Barra de progresso e “lição concluída” com atalho para a próxima. O progresso fica guardado neste navegador.',
      'Atalhos: botão “🎓 Tutoriais práticos” no Guia e no menu da Central, e “Praticar no tutorial” nos tópicos do Guia.',
    ],
  },
  {
    versao: '0.16.1', data: '2026-11-10', titulo: 'Dado 3D mostra o número certo',
    itens: [
      'Dados 3D agora caem exatamente no número sorteado: a face de cima do dado é a mesma do resultado (antes o 3D rolava por conta própria e podia mostrar outro número).',
      'O cartão com o total aparece quando os dados param de rolar.',
      'Dados que não existem em 3D (ex.: d1000) ou rolagens com mais de 20 dados aparecem só no cartão, sem dado “errado” na tela.',
    ],
  },
  {
    versao: '0.16.0', data: '2026-11-10', titulo: 'Rolagem personalizada',
    itens: [
      'Rolagem personalizada no construtor de sistemas: em “Como se rola”, escolha 🎲 Rolagem personalizada e use um dos 12 modelos (vantagem, 2d6, pool de dados, contar sucessos, rola e mantém, Fate…) ou monte a sua fórmula.',
      'A fórmula usa VALOR no lugar do atributo/perícia em que a pessoa toca na ficha (ex.: 2d20kh1+VALOR, VALORd6s5). Botões ajudam a montar e dá para testar a rolagem na hora.',
      'Dados novos em qualquer rolagem (chat, poderes, itens): contar sucessos (6d6s5), dados Fate (4dF), rerrolar 1 (2d6r1) e explodir mantendo os maiores (5d10!kh2).',
      'As fichas do sistema rolam com a regra dele, com o resultado no meio da tela; em campanhas, o servidor rola e manda para o chat da mesa.',
    ],
  },
  {
    versao: '0.15.0', data: '2026-11-10', titulo: 'Árvore de habilidades',
    itens: [
      'Árvore de habilidades em todas as fichas (menu da ficha → 🌠 Árvore de habilidades): hexágonos ligados num céu estrelado, com custo em pontos e pré-requisitos.',
      'Liberar um hexágono gasta pontos e acende o caminho; os que já podem ser liberados piscam a borda. “Devolver pontos” desfaz (se nenhum outro depender dele).',
      'Efeitos automáticos: bônus (atributo, valor calculado, perícia ou máximo de recurso) e habilidades novas, com dados, custo de uso e descrição, que aparecem sozinhas em “Poderes e habilidades”.',
      '“Montar árvore”: criar hexágonos, arrastar para organizar, ligar um ao outro e editar. Dá para começar com um exemplo pronto.',
      'Recompensas do mestre agora podem dar pontos de habilidade, que vão direto para a árvore das fichas.',
      'Nas campanhas, a árvore segue a regra da área “Habilidades” (livre, com aprovação ou só o mestre).',
    ],
  },
  {
    versao: '0.14.0', data: '2026-11-10', titulo: 'Dados no centro e cartões com imagem',
    itens: [
      'Dados 3D no meio da tela: os dados caem numa área central e, quando param, aparece um cartão com o total bem grande e cada dado que caiu (crítico em dourado, falha em vermelho). Toque para fechar.',
      'Vale na mesa e também nas fichas: rolar um atributo, perícia, poder ou item mostra a rolagem no centro.',
      'Fichas em cartões com imagem: cada personagem pode ter um retrato (toque no quadro ao lado do nome, na ficha). Sem imagem, o cartão ganha uma cor própria.',
      'Campanhas em cartões com capa: o mestre coloca a capa dentro da campanha (🖼️ Colocar capa). O cartão mostra sessão acontecendo, estado, pendências e o botão direto para a mesa.',
      'Dentro da campanha, a capa aparece grande no topo, e a lista de fichas do mestre mostra o retrato de cada personagem.',
      'Imagens enviadas são diminuídas no aparelho antes de subir: mais rápido e sem gastar espaço à toa.',
    ],
  },
  {
    versao: '0.13.1', data: '2026-11-10', titulo: 'Mesa sem atraso',
    itens: [
      'Mesa sem atraso: o token acompanha o dedo/mouse na hora e fica onde você soltou, sem voltar nem pular enquanto o servidor salva.',
      'Desenhar sem atraso: o traço fica na tela assim que você solta, sem sumir e reaparecer.',
      'Os outros jogadores veem o token sendo arrastado e o traço sendo desenhado ao vivo, sem esperar o salvamento.',
      'Mapa mais leve: grade, névoa e desenhos não são redesenhados a cada movimento (melhora em celulares e mapas grandes).',
      'Cursor dos outros enviado com menos mensagens, para não congestionar o canal ao vivo.',
    ],
  },
  {
    versao: '0.13.0', data: '2026-11-09', titulo: 'Segurança, cópias de segurança e saúde da plataforma',
    itens: [
      'O login antigo por e-mail saiu de vez (telas, código e banco de dados). A entrada é só pelo portal de perfis.',
      'Três funções antigas do banco que ficavam abertas foram removidas, junto com as tabelas vazias do sistema antigo.',
      'Cópia de segurança automática todos os dias, numa pasta privada (ficam as últimas 14). O administrador também pode guardar ou baixar uma cópia na hora.',
      'Saúde da plataforma (área do administrador): banco no ar, versão publicada e os erros inesperados registrados, com detalhes.',
      'Se uma tela quebrar, aparece um aviso amigável com “Tentar de novo”, e o erro é registrado automaticamente.',
      'O importar/exportar sistemas por arquivo foi retirado, e a Ficha V8 não entra mais na plataforma nem por importação.',
    ],
  },
  {
    versao: '0.12.1', data: '2026-11-09', titulo: 'Créditos do criador',
    itens: [
      '“✍️ Criado por” com o nome de quem fez o sistema, em destaque na lista de sistemas, na escolha de sistema e dentro das fichas.',
      'Lunethernnyis (ficha automática e Ficha V8) saiu da plataforma por enquanto, para revisão do autor. Fichas que já existiam continuam abrindo normalmente; não dá para criar novas.',
    ],
  },
  {
    versao: '0.12.0', data: '2026-11-09', titulo: 'Construtor de sistemas autorais',
    itens: [
      'Construtor de sistemas autorais: monte seu próprio RPG com identidade, atributos, valores calculados por fórmula, perícias (por graus ou por número), recursos, espaços de texto, limites de criação, carga e lembretes de regras.',
      'Comece com um exemplo simples ou copiando a estrutura de um sistema da plataforma (os créditos de licença aberta vão junto).',
      'Prévia ao vivo da ficha e conferência das fórmulas: o construtor avisa, em português, qualquer variável que não existe ou conta com erro.',
      'Rascunho (só você vê e testa) ou publicado (aparece em “Sistemas autorais” para todos, com o seu nome). Fichas, campanhas, inventário, poderes e permissões funcionam igual aos outros sistemas.',
      'Os balões de aviso agora aparecem logo abaixo do topo, sem cobrir os botões.',
    ],
  },
  {
    versao: '0.11.0', data: '2026-11-09', titulo: 'Avisos (notificações)',
    itens: [
      'Avisos dentro da plataforma (🔔 no topo da Central e da mesa), sem nada por e-mail: número de não lidos, balão quando chega algo novo e toque para ir direto ao lugar certo.',
      'Jogadores são avisados de: entrada aceita ou recusada, ficha aprovada/recusada/ajustes, ficha travada, recompensas, sessão começando, mudança de papel, anotações compartilhadas e resumos novos no diário.',
      'O mestre é avisado de: pedidos para entrar, fichas e playlists enviadas e pedidos de alteração de ficha.',
      '“Ler todos” e “Apagar os já lidos”; avisos com mais de 60 dias somem sozinhos.',
      'Links diretos para uma campanha na Central (usados pelos avisos).',
    ],
  },
  {
    versao: '0.10.0', data: '2026-11-09', titulo: 'Sessões, espectadores e música do mestre',
    itens: [
      'Sessão aberta/fechada: só o mestre abre a mesa (“▶ Abrir sessão”). Com a sessão fechada, ninguém além do mestre entra; quem estiver esperando entra sozinho quando ela abrir.',
      '“⏹ Encerrar sessão” tira todo mundo da mesa e para a música (o histórico continua disponível).',
      'Espectadores: o mestre escolhe em “Participantes” quem é jogador e quem é espectador. Espectadores assistem, ouvem a música e conversam no chat, sem mexer em nada.',
      'Cores no chat: 👑 mestre em dourado, ⚔️ jogadores em azul e 👁️ espectadores em verde.',
      'Música: só o mestre pausa, continua, volta/avança 10 s e passa para a anterior/próxima. Sem loop, a próxima da playlist começa sozinha. O vídeo do YouTube não aceita mais cliques; o volume continua individual.',
    ],
  },
  {
    versao: '0.9.0', data: '2026-11-09', titulo: 'Inventário, poderes e biblioteca do mestre',
    itens: [
      'Inventário de verdade nas fichas: itens com tipo, quantidade, peso, dano e bônus. Item equipado soma sozinho na ficha (ex.: escudo +2 na CA, anel +1 numa resistência).',
      'Barra de carga com o limite de cada sistema (D&D, Pathfinder, Tormenta20 e Blades) e carteira para moedas.',
      'Poderes e magias com custo em recurso (PM, PE…), usos até descansar e rolagem: “Usar” desconta e rola; em campanha, a rolagem vai para o chat da mesa.',
      'Biblioteca do mestre (aba Diário da mesa): monte itens e poderes uma vez e entregue em Recompensas; eles chegam prontos na ficha.',
      'Recompensas de item e moedas agora entram no inventário e na carteira em vez de virar texto (na Ficha V8 continuam anotadas).',
    ],
  },
  {
    versao: '0.8.2', data: '2026-11-09', titulo: 'Entrada animada nos perfis',
    itens: [
      'Animação ao escolher um perfil: a foto voa para o centro com um brilho e estrelas, mostra “Bem-vindo de volta” e mergulha na Central (toque para pular).',
      'A Central aparece suavemente depois da animação. Quem ativou “reduzir movimento” no aparelho entra direto, sem animação.',
    ],
  },
  {
    versao: '0.8.1', data: '2026-11-09', titulo: 'Sistemas publicados e autorais',
    itens: [
      'Sistemas de RPG separados em duas abas: “Sistemas publicados” (RPGs já existentes) e “Sistemas autorais” (criados por jogadores).',
      'Lunethernnyis deixou de ser o destaque: agora fica junto dos outros autorais, e as listas de escolha mostram primeiro os sistemas publicados.',
      'Campanhas novas não vêm mais com um sistema escolhido: o mestre escolhe na lista.',
    ],
  },
  {
    versao: '0.8.0', data: '2026-11-09', titulo: 'Céu estrelado, perfis e guias',
    itens: [
      'Novo tema principal “Céu estrelado” (céu roxo com nuvens, estrelas e lua). A “Noite clássica” continua disponível no menu “Tema”.',
      'Editar perfil: cada pessoa muda o próprio nome e foto pelo menu da Central (ou tocando na própria foto).',
      'Gerenciar perfis protegido por senha de administrador (configurada na Vercel): só quem sabe a senha remove perfis da plataforma.',
      'Guia da plataforma com fotos: botão “Guia” ao lado da foto de perfil, explicando cada parte e como fazer cada coisa.',
      'Guia do mestre em cada sistema de RPG (na lista de sistemas e dentro da ficha): passo a passo de criação e o que a ficha calcula sozinha.',
      'Fichas revisadas: D&D 5e com CA por armadura e limite de Destreza e PV pela média; Pathfinder 2e com PV e CA pelas regras; pirâmide de perícias do Fate; pontos de ação do Blades; modificador de dano do BRP.',
    ],
  },
  {
    versao: '0.7.0', data: '2026-11-09', titulo: 'Música na mesa',
    itens: [
      'Nova aba 🎵 Música na mesa: cada pessoa cria e organiza as próprias playlists (links do YouTube, links de áudio ou arquivos de até 15 MB).',
      'Jogadores enviam playlists ao mestre (e podem cancelar o envio). O mestre vê as recebidas separadas pelo nome de quem enviou.',
      'O mestre escolhe a música e ela toca para todo mundo da sessão, no mesmo ponto da música, com botões de 🔁 Loop e ⏹ Parar.',
      'Mini player no canto do mapa com volume e “mudo” só para você, e botão “🔊 Ouvir a música da mesa” quando o navegador bloquear o som.',
      'Busca de músicas no YouTube direto na aba (quando a chave da API do YouTube estiver configurada).',
    ],
  },
  {
    versao: '0.6.1', data: '2026-11-09', titulo: 'Tamanho do mapa e recorte de imagens',
    itens: [
      'O mestre escolhe o tamanho do mapa (Pequeno, Médio, Grande, Enorme ou personalizado), vendo quantos metros ele tem.',
      '✂️ Recortar: escolha qual parte da imagem entra no mapa, arrastando o quadro e puxando os cantos.',
      '⛶ Esticar uma imagem para ocupar o mapa inteiro, e lista das imagens do mapa com miniaturas.',
      'Mapas enviados ao criar a cena já podem ser recortados; cenas antigas podem virar editáveis.',
    ],
  },
  {
    versao: '0.6.0', data: '2026-11-09', titulo: 'Mapas montados, tokens controlados e diário do mestre',
    itens: [
      'Monte o mapa juntando várias imagens enviadas do aparelho: arraste e mude o tamanho de cada pedaço.',
      'Névoa com pincel (1×1, 3×3, 5×5), revelar/esconder uma área inteira de uma vez e botões “Revelar tudo” e “Esconder tudo”.',
      'Tokens com imagem e tamanho (até 4×4). O mestre escolhe quem move cada um (o dono, todos ou só o mestre) e pode travar todos os tokens da cena.',
      'Jogadores colocam o próprio token na mesa, mesmo sem ficha aprovada.',
      'Rolagens com painel grande mostrando cada dado que caiu e o total.',
      'Rolagens feitas nas fichas de campanha (Ficha V8 e outros sistemas) aparecem no chat da mesa; dá para rolar em segredo para o mestre.',
      'Aba “Diário” na mesa: sessões com preparação secreta do mestre e resumo publicado para os jogadores.',
      'Anotações privadas, só para o mestre, para toda a campanha ou para uma pessoa.',
      'Recompensas: o mestre dá XP, itens e moedas direto nas fichas, com registro no histórico e aviso no chat.',
    ],
  },
  {
    versao: '0.5.0', data: '2026-11-08', titulo: 'Mesa virtual e ajustes',
    itens: [
      'Mesa virtual nas campanhas: cenas com mapa, névoa de guerra, tokens, régua, marcações e desenhos.',
      'Chat e rolagens feitas no servidor, com visibilidade para todos, só o mestre ou privada.',
      'Histórico permanente de rolagens com busca por jogador, personagem e tipo.',
      'Iniciativa com turnos e rodadas, controlada pelo mestre.',
      'Sistema da campanha escolhido numa lista; “Nova ficha” pergunta o sistema.',
      'Fichas dos outros sistemas com menu por seções; Ficha V8 volta para o início.',
    ],
  },
  {
    versao: '0.4.0', data: '2026-11-08', titulo: 'Fichas nas campanhas e permissões do mestre',
    itens: [
      'Enviar uma cópia da ficha ao mestre, que aprova, recusa ou pede ajustes.',
      'Permissões por área valendo no servidor, com exceções por jogador e travas.',
      'Pedidos de alteração com antes e depois, histórico da ficha e registro de decisões.',
      'NPCs do mestre e criação de ficha junto com o jogador; aviso de pendências.',
    ],
  },
  {
    versao: '0.3.0', data: '2026-11-08', titulo: 'Sistemas de RPG',
    itens: [
      'Fichas que calculam sozinhas: Lunethernnyis automático, D&D 5e, Pathfinder 2e, Fate, Blades in the Dark, BRP e Faroeste Arcano.',
      'Ordem Paranormal e Tormenta20 como estrutura de ficha, mais a Ficha livre.',
      'Importar para a nuvem as fichas e campanhas salvas no navegador.',
    ],
  },
  {
    versao: '0.2.0', data: '2026-11-08', titulo: 'Base na nuvem',
    itens: [
      'Campanhas no servidor com convites por código ou link e pedidos de entrada.',
      'Participantes, co-mestres, estados da campanha e várias campanhas por aventureiro.',
      'Fichas sincronizadas entre celular e computador, com modo sem internet.',
    ],
  },
  {
    versao: '0.1.0', data: '2026-11-01', titulo: 'Primeira versão',
    itens: ['Portal de aventureiros, Central e Ficha V8 de Lunethernnyis salva no navegador.'],
  },
]
