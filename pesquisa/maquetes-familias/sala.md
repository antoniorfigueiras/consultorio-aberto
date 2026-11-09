# Sala: entrar numa sala calma

Maquete de uma família nova, com o exemplo da Inês (psicologia clínica para adultos, Braga e online, `app/modelos/exemplos/ines.json`). Abre-se com dois cliques e não tem scripts.

| Ficheiro | O que é |
|---|---|
| `sala.html` | o site inteiro |
| `sala.html#sem-retrato`, `#sem-fotografias`, `#clinica` e `#sem-vagas` | os outros casos do primeiro ecrã (ver «A abertura e os seus casos») |
| `capturas/sala-390-ecra.png` e `sala-390-inteira.png` | o telemóvel (390 × 844) |
| `capturas/sala-1280-ecra.png` e `sala-1280-inteira.png` | o computador (1280 × 800) |
| `capturas/sala-lado-a-lado-390-ecra.png` | o primeiro ecrã ao lado das quatro famílias de hoje e do Caderno |

**As capturas:**
- os dois primeiros ecrãs foram tirados com o movimento ligado e já parado, como quase toda a gente os vê, com a barra de marcar escondida enquanto o botão da abertura está no ecrã;
- as páginas inteiras foram tiradas com «reduzir movimento», paradas e completas.

## A direção

O site é a entrada num consultório, e é a família mais próxima da marca: o consultório aberto. Quem chega vê a parede da entrada, com a placa de latão do nome à altura dos olhos, e ao lado a porta aberta. No vão da porta está a Inês. Lê-se como «a porta está aberta e a Inês está lá dentro». Depois, várias secções são objetos da sala, e o sol de uma janela cai na parede e muda de ângulo de secção para secção, como ao longo do dia.

**O que muda em relação às outras não é a cor, é a composição.** As quatro famílias de hoje abriam todas com o mesmo esqueleto: as iniciais e o nome, a etiqueta, o título, o parágrafo, as vagas, a ligação e dois botões. A Sala abre assim:
1. a parede, com a placa de latão (o nome e, por baixo, o título em letra pequena, como gravados) e, por baixo, a linha das vagas;
2. ao lado, a porta aberta, desenhada em traço fino: o aro, a folha aberta para quem chega (a ponta livre mais alta, a tapar o vão de cima a baixo, sem triângulos de fundo) com os almofadados e o puxador, e o rodapé da parede;
3. no vão, o retrato da Inês, alto e estreito, recortado no rosto, e no chão a luz que sai da sala;
4. só depois a frase de abertura, o botão de marcar e o aviso de férias.

No computador, o texto fica à esquerda e, à direita, a placa e a porta, todos em cima do mesmo chão (o rodapé e a linha do chão atravessam o ecrã). O topo tem a morada («Rua do Exemplo, 10 · 1.º andar · Braga») e o menu.

**Os limites que segui:**
- linhas retas e traço fino; o redondo fica nos pormenores (o ponto das vagas, os botões da campainha, o prego), para não se parecer com a Atelier, que tem arcos e seixos;
- sem corpos, a não ser a cara da Inês no retrato: o «Para quem» é uma frase e o «Como trabalho» são duas cadeiras vazias;
- sem pressão: as vagas são uma linha pequena, sem números grandes nem urgência;
- os textos são os do JSON.

## A abertura e os seus casos

| Caso | O que se vê no vão | Na parede |
|---|---|---|
| Com retrato (o normal) | o retrato da Inês | a placa com o nome e o título; «Aceito novos pacientes» |
| `#sem-retrato` | a sala (a segunda fotografia da galeria: as plantas e a janela) | igual |
| `#sem-fotografias` | só a luz | igual |
| `#clinica` | a sala | a placa da clínica e, por baixo, uma placa pequena por profissional |
| `#sem-vagas` | o retrato | «Lista de espera», com um ponto cinzento, que leva aos contactos |

**A porta fica sempre aberta.** Sem vagas também, porque fechada leria-se «não entre».

**O retrato:**
- o recorte vem do `.json` da fotografia (`ines-exemplo-5.jpg.json`): a proporção (1200 × 1500) e o foco (47 %, 41 %);
- o rosto fica a meio da largura e a um terço da altura do vão;
- a fotografia é ampliada 1,32 vezes, para se ver da cabeça à cintura e não de corpo inteiro;
- tudo em CSS, com unidades de contentor (`cqh`, `cqw`), e sem scripts: o motor só tem de escrever o foco e a proporção como variáveis.

**A placa:**
- fica na parede, ao lado do aro, à altura dos olhos (a 23 % da altura da porta, a contar de cima);
- mede 124 × 55 px no telemóvel e 196 × 77 px no computador, perto de metade da largura do vão;
- é de latão escovado, com quatro parafusos e o filete gravado;
- o nome está em Spectral 500 e o título em itálico pequeno, com um fio de luz por baixo das letras, como se fossem gravadas.

**As vagas:**
- são uma linha sóbria por baixo da placa, com um ponto cheio, sem anel e sem caixa;
- levam às horas livres;
- no computador cabem numa linha; no telemóvel partem-se em «Aceito novos / pacientes».

## A revisão

**As perguntas, nas três voltas:**
- *«Quem vir o primeiro ecrã no telemóvel acha que é o mesmo modelo de outra família com outra cor?»* Não. A porta aberta com a Inês e a placa na parede ocupam o primeiro ecrã, e o nome está numa placa, não num cabeçalho. Ver `sala-lado-a-lado-390-ecra.png`.
- *«Parece o site de uma psicóloga de confiança, calmo e profissional?»* Para o manter assim:
  - a cara da Inês está no primeiro ecrã;
  - a paleta é baixa (areia, terracota apagada, verde-oliva);
  - os títulos são uma serifa leve (Spectral 300) e há muito espaço entre as secções;
  - os objetos são poucos e sóbrios, e todos do consultório;
  - os dados legais e a caixa de crise estão em papel liso, numa letra normal.
- *«Está dentro do mundo do consultório, como o Caderno?»* Sim: a porta, a placa à entrada, o horário à porta, a estante, o balcão, a janela, as molduras, as placas do corredor, o correio e a campainha. Até o rodapé é um rodapé.

**Corrigido na primeira volta:**
- a lista das áreas tinha ficado fora da secção `#ajuda`;
- no computador, os textos das paragens e das áreas desciam de alturas diferentes (`align-content: start`);
- os diplomas tinham uma moldura dentro da outra, e agora são molduras à medida do texto, como numa parede;
- nas placas de direção, o parafuso parecia um marcador de lista, e agora há quatro, nos cantos;
- as horas livres partiam-se em duas linhas no telemóvel;
- «cognitivo-comportamental» preso num parágrafo deixava a primeira linha curta; ficou preso só no diploma, que é um título;
- a frase de abertura acabava uma linha em «em», e agora fica «em Braga» junto;
- por baixo do rodapé via-se a parede (o espaço da barra passou para o chão do rodapé).

**Mudado na terceira volta, depois de o dono ver o primeiro ecrã** («As placas na porta estão estranhas e onde fica a foto de perfil?»):
- **as placas estavam grandes demais para a porta e tapavam os almofadados.** A placa do nome passou para a parede, ao lado do aro, pequena e à altura dos olhos;
- **a placa das vagas, com o círculo verde, parecia um botão de formulário.** Passou a uma linha com um ponto cheio, na parede, por baixo da placa;
- **o retrato só aparecia no «Sobre mim».** Agora a porta está aberta e o vão é a moldura do retrato. Sem retrato vê-se a sala, sem fotografias só a luz, e numa clínica a sala;
- **a cena tinha de caber e respirar a 360 e a 390 px.** A porta mede entre 186 e 222 px de largura (`clamp`), e a coluna da placa fica sempre com 124 px. No computador, a cena desceu um pouco e a porta cresceu para 380 px, para o chão ficar à altura do fim do texto;
- **as decisões do LEIA-ME:**
  - saíram o bengaleiro (o «Para quem» é uma frase) e o expositor (os textos são uma lista simples, sem a caixa vazia por baixo);
  - as lombadas crescem com o nome (`min-height`, em vez de uma altura fixa), a letra encolheu de 15,5 para 14,5 px, e abaixo de 380 px sai o vaso da prateleira. Confirmado a 360, 390 e 1280 px: o nome de cada lombada está inteiro dentro do livro;
  - sem vagas, a linha diz «Lista de espera».

## Para quem é e a que gosto responde

É para a psicologia, sobretudo com adultos, e para quem quer parecer calmo, sério e acolhedor ao mesmo tempo. Serve também a nutrição e a fisioterapia de consultório, em tons de areia.

No /comecar responde ao gosto **«Em boas mãos»**:
- em primeiro na psicologia;
- nas outras profissões, logo a seguir à Essencial.

Em segundo plano responde a «Em casa» (depois da Atelier e do Caderno), porque é quente. No «Com energia» fica no fim. Três palavras para a proposta: *Serena, Acolhedora, Discreta*.

**Proposta de ordem** (`ORDEM` em `lib/sites/identidade/propostas.js`), com as quatro de hoje, o Caderno e a Sala:

| Gosto | Ordem |
|---|---|
| `maos` (psicologia) | sala, essencial, editorial, atelier, mosaico, caderno |
| `maos` (as outras) | essencial, sala, editorial, atelier, mosaico, caderno |
| `casa` | atelier, caderno, sala, essencial, editorial, mosaico |
| `energia` | mosaico, caderno, atelier, essencial, editorial, sala |

## Os componentes próprios

Nenhuma das outras famílias (nem das maquetes) tem estes doze:

1. **A porta aberta com o retrato no vão.**
   - O aro, a folha aberta para quem chega (com dois almofadados e o puxador; desde 9/11/2026, a abrir para fora, porque para dentro deixava triângulos de fundo por cima e por baixo da folha) e o rodapé da parede são de traço fino, em SVG.
   - O vão é a moldura do retrato. Sem retrato mostra a sala, e sem fotografias só a luz.
   - A luz sai da sala e cai no chão, em gradiente.
2. **A placa de latão na parede.** O nome e o título como gravados, com quatro parafusos e o filete. Numa clínica, a placa da clínica e uma placa pequena por profissional, como à entrada de um prédio.
3. **O sol da janela.** É um retângulo de luz com a cruz do caixilho (duas colunas e três vidros), desfocado nas bordas e com o linho por cima.
   - Em cada uma das catorze secções muda de sítio e de inclinação: de 32° deitado para um lado, de manhã, a 38° para o outro, ao fim da tarde.
   - A cor também aquece: `--luz-manha`, `--luz`, `--luz-tarde`.
4. **A placa do horário**, à porta: as próximas horas livres por dia, em papel, com quatro parafusos e o filete por dentro, e o horário da semana no fundo.
5. **A estante** (Como posso ajudar):
   - seis lombadas ao alto, com o nome, de alturas e larguras diferentes;
   - a última está inclinada e há um vaso no fim da prateleira (só a partir de 380 px);
   - por baixo, cada área tem uma marca da cor da sua lombada.
6. **Os cartões de visita pousados no balcão** (Consultas). Cada cartão tem «Inês Exemplo · Psicóloga» em cima e o serviço, a nota, a duração e o preço. Estão ligeiramente rodados, num tampo de madeira.
7. **O caminho, de porta em porta** (O consultório):
   - cada paragem é um vão, um aro duplo com o desenho de traço dentro: a rua, a porta (com a cruz da farmácia), o elevador, a cadeira e, «ou de casa», o portátil (num vão tracejado);
   - no computador, os cinco vãos estão no mesmo chão, como um corredor;
   - no fim, a fotografia da sala de consulta num aro.
8. **As duas cadeiras** (Como trabalho): duas cadeiras de perfil, uma em frente da outra, com uma mesa baixa e uma planta.
9. **A janela** (A primeira consulta): a fotografia da chávena num caixilho com o parapeito, ao lado da frase em letra grande.
10. **O ecrã** (Consultas online): o texto dentro do ecrã de um portátil desenhado, com a câmara e a base.
11. **A parede** (Sobre mim): o retrato numa moldura de madeira com passe-partout, pendurado de um prego por um arame. A formação está em diplomas emoldurados, de tamanhos diferentes.
12. **A campainha do prédio** (Contactos): uma placa com a grelha do intercomunicador, «1.º andar · Inês Exemplo» e um botão de latão para cada contacto (telefone, WhatsApp, email).

E ainda:
- **as placas de direção do corredor** (Quando não sou a pessoa certa): uma placa com parafusos e uma seta por linha;
- **as cartas** (Perguntas frequentes): cada pergunta é um envelope com a aba em V. Ao abrir, a aba vira para cima e a resposta aparece numa folha;
- **o rodapé, que é um rodapé**: a tábua de madeira pintada com o friso, e por baixo o chão, com os dados legais;
- **o botão de marcar** com um filete gravado por dentro, como as placas;
- **a textura de linho** em toda a parede (dois fios cruzados, em CSS).

## O movimento

Tudo em CSS, sem scripts. Só sem «reduzir movimento» (`@media (prefers-reduced-motion: no-preference)`), e o que está ligado ao scroll fica dentro de `@supports (animation-timeline: view())`. Sem o suporte, ou com «reduzir movimento», tudo aparece parado e completo.

**À chegada**, com o tempo, em cerca de 2,3 segundos:
- a porta abre-se: a folha vem de quase fechada até aberta, e o retrato (ou a sala, ou a luz) aparece aos poucos;
- a luz no chão alarga-se com ela.

**Ao descer**, ligado ao scroll:

| Onde | O que mexe |
|---|---|
| O sol, em todas as secções | desliza na diagonal pela parede enquanto a secção passa (`view-timeline` da secção, no `::before`) |
| A estante | os livros entram um a um, de cima, até à prateleira |
| O balcão | os cartões pousam com uma ligeira rotação, um depois do outro |
| O caminho e as duas cadeiras | os desenhos de traço desenham-se (`stroke-dashoffset`, com `pathLength="1"`) |
| As placas de direção, os diplomas, os textos e as cartas | sobem um pouco e aparecem |
| O retrato do «Sobre mim» | assenta na parede: roda de 2,4° para 0°, a partir do prego |
| A barra de marcar (telemóvel) | sai de baixo enquanto o botão da abertura está no ecrã (é o mesmo botão) e volta quando ele sai |

**As regras:**
- cada animação acaba quando o elemento chega mais ou menos a meio do ecrã (ou quando acaba de entrar, nos que estão perto do fim);
- por isso nada fica a meio: confirmado no fim da página, com tudo opaco;
- só há deslocações pequenas e rotações de poucos graus;
- nada passa da largura, confirmado a percorrer a página de meio em meio ecrã com o movimento ligado.

## As letras

| Para quê | Letra | Pesos |
|---|---|---|
| Títulos, a frase de abertura, a placa, as lombadas, os preços e os cartões | **Spectral** (OFL, Production Type), uma serifa leve e calma, feita para ecrã | 300, 400, 500 e 400 itálico |
| Texto corrido, horas, dados e rodapé legal | **Figtree** (OFL), que já existe no projeto | 400 a 700 (variável) |

**Na maquete:**
- a Spectral vem do Google Fonts;
- a Figtree vem dos ficheiros do projeto, por caminho relativo (`../../app/modelos/sites/letras/figtree-v1.woff2` e o `-ext`).

**Decidido a 9/11/2026:** a Spectral, para não se aproximar da Editorial, que usa a Newsreader.

**Para o projeto ficariam em `app/modelos/sites/letras/`, com a licença:**
- `spectral-300-v1.woff2`, `spectral-400-v1.woff2`, `spectral-500-v1.woff2` e `spectral-italico-v1.woff2`, cada um com o seu `-ext`;
- a Spectral não tem versão variável, por isso são quatro ficheiros;
- para poupar um, a placa e as lombadas podem passar a 400 e fica sem o 500.

## A paleta e os contrastes

O contraste foi calculado com a fórmula WCAG (luminância relativa), por um script que lê as cores do `:root` da maquete. As cores com transparência (os fios do linho) foram misturadas por cima do fundo antes da conta.

O pior caso para o texto é ficar em cima de dois fios do linho cruzados (`parede + 2 fios`). Todos os pares passam.

**Decidido a 9/11/2026:** a areia, o latão e a madeira ficam fixos, e o acento (o botão e as ligações) sai da paleta de cada site.

| Variável | Cor | O que é | Contraste |
|---|---|---|---|
| `--parede` | `#EEE6DA` | a parede, areia, com o linho | |
| `--papel` | `#FCFAF6` | as placas, os cartões, as cartas, a caixa de crise | |
| `--chao` | `#E4D8C6` | o chão do rodapé, com os dados legais | |
| `--tinta` | `#2C2621` | o texto, os títulos e a linha das vagas | 12,1:1 na parede; 10,8:1 em dois fios; entre 11,7 e 12,3:1 no sol; 14,3:1 no papel; 10,6:1 no chão |
| `--tinta-suave` | `#5B5047` | o texto secundário | 6,3:1 na parede; 5,7:1 em dois fios; 7,5:1 no papel; 5,6:1 no chão |
| `--acento` | `#9A4C33` | terracota apagada: o botão de marcar | o texto branco: 6,1:1 (7,7:1 com o rato, em `--acento-escuro` `#82402B`); o botão contra a parede: 4,9:1 |
| `--acento-texto` | `#8A432D` | as ligações | 5,8:1 na parede; 5,2:1 em dois fios; 6,9:1 no papel; 5,1:1 no chão |
| `--oliva` | `#56653A` | o ponto das vagas e o «online» das horas | o ponto na parede: 5,1:1 (4,6:1 em dois fios); o «online» no papel: 6,1:1 (texto de 13,5 px) |
| `--traco` | `#6F5E4F` | os desenhos de traço, os ícones e o ponto da «Lista de espera» | 5,0:1 na parede; 4,5:1 em dois fios; 5,9:1 no papel; 4,9:1 no sol da tarde |
| `--latao`, `--latao-claro`, `--latao-escuro` | `#D4BF99` `#E8DCC2` `#8C7450` | a placa da parede, os parafusos, os botões da campainha | o texto da placa: 8,3:1 no latão e 11,0:1 no brilho |
| `--lombada-1` a `-6` | `#9A4C33` `#D8C8AC` `#56653A` `#E7D3C1` `#6C5949` `#CBD1B3` | as lombadas e as marcas das áreas | letra clara nas escuras: 5,8, 6,1 e 6,4:1; letra escura nas claras: 9,1, 10,3 e 9,5:1 |
| `--luz-manha`, `--luz`, `--luz-tarde` | `#F9F6EF` `#FAF4E9` `#FBEFDD` | o sol na parede | 1,15, 1,13 e 1,09:1 com a parede, sempre mais claro. O texto por cima ganha contraste em vez de perder |
| `--luz-forte` | `#FFF8EB` | a luz da sala e a folha das cartas abertas | o texto: 14,1:1 |
| `--porta`, `--tampo`, `--madeira`, `--madeira-escura`, `--parede-funda` | `#E7DDCF` `#E2D4BF` `#A9876A` `#765A42` `#E3D9CA` | a folha da porta, o balcão, a estante, a moldura, o fundo do vão | sem texto por cima |
| `--linha`, `--linha-forte` | `#D3C6B4` `#A3927C` | filetes e contornos | decorativos (as horas livres têm o texto, que as identifica) |
| `--fio`, `--veio`, `--faixa`, `--faixa-escura`, `--sombra`, `--sombra-leve`, `--luz-chao-fim` | com transparência | o linho, o veio da madeira, os filetes das lombadas, as sombras, o fim da luz no chão | decorativos. Um fio do linho dá 1,06:1 com a parede |
| `--foco` | `#8A432D` | o anel do foco | 5,8:1 na parede; 6,9:1 no papel; 5,1:1 no chão |

**O que fica por cima do quê:**
- **o sol nunca escurece o fundo.** O texto por cima dele tem mais contraste do que na parede. A cruz do caixilho é pintada com a cor da parede;
- **os blocos com mais texto estão em papel liso:** as horas, os cartões, as cartas, o ecrã, a caixa de crise e a campainha. Os dados legais estão no chão liso, sem veio;
- **a luz da sala** só cai no chão, por baixo da porta, e desvanece antes da frase de abertura.

Nenhuma cor está escrita fora do `:root` (confirmado por procura no CSS e no HTML). Os gradientes do linho e dos parafusos também são variáveis do `:root`, feitas com as outras cores. Todas as variáveis do `:root` são usadas (a `--vidro`, do expositor, saiu com ele).

## No cartão de proposta do «Experimenta» (150 × 80 px)

O cartão de hoje (`AmostraProposta.js`) mostra o nome na letra da família, o botão no acento e três blocos de cor. Na Sala, para se reconhecer naquele tamanho:
- **o fundo:** areia, com o sol da janela na diagonal à esquerda (um paralelogramo mais claro com a cruz do caixilho). O linho não se veria a esse tamanho;
- **a porta aberta, à direita:** um aro de 34 × 54 px em traço fino, a folha aberta e, no vão, o recorte do rosto do retrato (ou uma faixa de `--luz-forte`, sem retrato). É o que mais a distingue;
- **a placa:** uma plaquinha de latão de 22 × 8 px na parede, à esquerda do aro;
- **o nome:** «Inês Exemplo» em Spectral 300, à esquerda, em cima;
- **o botão:** um retângulo de terracota com o filete claro por dentro, com «Marcar»;
- **as três cores:** três lombadas ao alto em cima de uma linha de prateleira, em vez de três blocos.

Ao lado das outras propostas, é o único cartão com uma porta aberta.

## As verificações

- **A largura:**
  - `document.documentElement.scrollWidth` é igual à largura a 360, 390 e 1280 px, parado e com o movimento ligado, a percorrer a página toda de meio em meio ecrã;
  - nenhum elemento passa das bordas (medido com as transformações). O sol, o rodapé da parede e a linha do chão passam de propósito, mas ficam recortados por `overflow-x: clip`.
- **O primeiro ecrã a 360, 390 e 1280 px**, revisto nos cinco casos:
  - a placa e a porta não se tocam (do aro à placa vão 25 px a 360, 27 px a 390 e 55 px a 1280);
  - a placa fica à altura dos olhos;
  - o rosto aparece inteiro no vão;
  - a frase de abertura, o botão e o aviso cabem no primeiro ecrã a 390 px.
- **As lombadas:** o nome de cada uma está inteiro dentro do livro, a 360, 390 e 1280 px (medido).
- **As secções:** `inicio`, `horarios`, `para-quem`, `ajuda`, `consultas`, `caminho`, `como-trabalho`, `primeira-consulta`, `online`, `sobre`, `quando-nao`, `textos`, `perguntas` e `contactos`, cada uma com o título `t-<id>` (`h1` no início, `h2` nas outras). Não há `equipa`, porque a Inês trabalha sozinha.
- **Sem scripts:** `document.scripts.length` é 0.
- **O conteúdo obrigatório:**
  - o selo das vagas (a linha por baixo da placa);
  - o aviso de férias, logo a seguir ao botão;
  - as próximas horas livres: cada uma abre o WhatsApp com a mensagem do motor («Olá, vi no seu site o horário livre de …»);
  - os serviços com a duração e o preço;
  - as perguntas frequentes: as duas próprias, as seis da psicologia e a de desmarcar, pela ordem do `perguntasDoSite`;
  - os contactos, com o botão de marcar, e a barra fixa no telemóvel.
- **A caixa de crise:** está junto dos botões de contacto, em papel liso, com o texto do motor (`TEXTO_DAS_URGENCIAS`). O 112 e o 808 24 24 24 são ligações para ligar.
- **O rodapé legal inteiro, em letra normal:**
  - a titular e a cédula (n.º 00000, emitida pela Ordem dos Psicólogos Portugueses);
  - a ERS, o NIF e a morada;
  - as regras da profissão (o Estatuto da Ordem e o Código Deontológico, como o `regrasDoSite` escreve);
  - o aviso de privacidade e o Livro de Reclamações Eletrónico.
- **As palavras com hífen:** «cognitivo-comportamental» não se parte no diploma (`white-space: nowrap` num `<span>`). Nos outros títulos não há hífenes.
- **O foco:** o anel vê-se em cima da parede, da porta e do papel (contrastes acima).

**Os textos que não vêm do JSON.** São textos de sempre da família, curtos, e a confirmar:
- «O caminho até à consulta, da rua à cadeira.» (a introdução de «O consultório»);
- os nomes das paragens («1 · A rua», «2 · A porta», «3 · O elevador», «4 · A cadeira», «Ou de casa»);
- «Ao lado da farmácia» e «A sala de consulta»;
- «A sala de consulta, no 1.º andar.» (a legenda da fotografia);
- no caso `#clinica`, «Clínica Exemplo», «Ana Exemplo» e «Carla Exemplo» só servem para mostrar as placas.

Os outros seguem os do motor («Acompanho …», «Toque num horário…», «Marque a sua primeira consulta», «Lista de espera») ou os do Caderno («Também há consultas online», a legenda das horas «online»).

## O que falta decidir

**Decidido a 9/11/2026** (no `LEIA-ME.md` desta pasta, «As decisões da Sala e do Movimento»): a letra, as cores, a «Lista de espera» com a porta aberta, a clínica, a saída do bengaleiro e do expositor, e as lombadas e a caixa vazia (já corrigidas aqui).

1. **A placa da clínica: na porta ou na parede?** O LEIA-ME diz «a placa da clínica na porta». Depois da opinião do dono sobre o primeiro ecrã, a placa passou para a parede em todos os casos, e as placas pequenas de cada profissional ficam por baixo dela. Com mais de quatro profissionais, a coluna de placas fica comprida no telemóvel: mostrar as quatro primeiras e «e mais 2»?
2. **O caminho precisa de dados por paragem.**
   - Hoje, «Como chegar» é texto livre (`comoChegar`), e aqui repartia-o à mão: o estacionamento e o autocarro na rua, a entrada na porta, o andar e o elevador.
   - A sala de espera não entrou, porque o JSON da Inês não fala dela.
   - **Proposta:** campos curtos e opcionais para a rua (estacionamento e transportes), a entrada, o andar (e se há elevador) e a sala de espera. Cada paragem só aparece com o seu campo; sem nenhum, ficam a rua (com a morada) e a sala. Pode juntar-se ao campo «Acesso» decidido para o Movimento.
3. **O recorte do retrato no vão.** Usei uma ampliação fixa de 1,32 e o rosto a um terço da altura. Com retratos muito fechados (só a cara), a ampliação devia baixar para 1. O motor pode escolhê-la pela proporção da fotografia, ou o cliente pode ajustá-la em «O aspeto».
4. **Que fotografia vai para o vão quando não há retrato.** Usei a segunda da galeria (as plantas e a janela), porque a primeira, a das cadeiras, se lê melhor larga, no fim do caminho. **Proposta:** a fotografia da galeria com o foco mais à direita vai para o vão, e a mais larga para o fim do caminho.
5. **O aviso de férias.** Ficou num cartão de papel logo a seguir ao botão. A alternativa mais «Sala» é um bilhete na parede, por baixo das vagas, mas no telemóvel a coluna é estreita demais para 95 caracteres.
6. **A frase de abertura com «em&nbsp;Braga».** Juntei «em» à palavra seguinte para não ficar sozinho no fim da linha. O motor podia fazê-lo com as palavras de uma ou duas letras na frase de abertura, como já faz o `semPartir` com os hífenes.
7. **As peças que podem ir para as outras famílias** (o passo 3 da ordem do `08`, as composições alternativas de cada secção): a estante nas áreas, as cartas nas perguntas, os cartões de visita nos serviços, a placa do horário nas horas livres e a campainha nos contactos.

## No motor (9/11/2026)

A Sala entrou no motor dos sites como a sexta família e a **primeira exclusiva de uma profissão: só a psicologia** (`17-avaliacao-e-plano.md`: até ao lançamento, das exclusivas só a Sala entra). O exemplo é a Inês outra vez, em `/exemplos/ines-sala` (`modelos/exemplos/ines-sala.json`, com as fotografias de `modelos/exemplo/`); o `/exemplos/ines` continua na Editorial, porque a página principal e o marketing o usam.

Aparece:
- nos sites de psicologia (de quem trabalha sozinho, ou de uma clínica só de psicólogos);
- em primeiro nas propostas do `/comecar`, com «Feita para a psicologia» no cartão;
- em «O aspeto do site», no painel e na app, só a quem é de psicologia (em primeiro, com a mesma nota);
- em «Os desenhos» da página principal, que passaram a seis, com «Feito para a psicologia».

### O que entrou

| Onde | O quê |
|---|---|
| `app/src/lib/sites/familias/sala.js` | A família: o cabeçalho e as secções, com os ids, os títulos `t-<id>` e os atributos de sempre |
| `app/modelos/sites/familias/sala.css` | O CSS: só variáveis de cor, o computador e o movimento |
| `familias/index.js`, `identidade/index.js` | O registo, os glifos (`spectral`), as aberturas (retrato, sala, tipográfica) e a família que a substitui noutra profissão (`emVez: 'atelier'`, `comFamiliaQueServe`); `normalizarIdentidade(bruta, dados)` passa a saber os dados do site |
| `identidade/paleta.js` | O perfil `sala` (a areia, o papel, o chão e a tinta fixos) e as peças fixas (`PECAS_DA_SALA`). As cores fixas do Caderno e da Sala passaram a uma tabela só (`FIXAS`), com o contraste garantido em cada peça com texto |
| `identidade/monograma.js` | O estilo `sala`: as iniciais na Spectral gravadas numa pequena placa de latão, com o filete (também o favicon) |
| `identidade/propostas.js` | As famílias exclusivas (`EXCLUSIVAS`), as profissões de um site (`profissoesDe`), `exclusivasPara`, `familiaServe`, `familiasPara`, `feitaPara` e `propostasPara({ profissoes })`; as três palavras (*Serena, Acolhedora, Discreta*) |
| `sites/contexto.js` | A proporção de cada fotografia, ao lado do foco (para o recorte do retrato no vão) |
| `sites/index.js`, `aspetoDoSite.js`, `api/pedidos/route.js` | A identidade normalizada com os dados do site (a Sala só se desenha, se publica e se guarda na psicologia) |
| `componentes/pedido/AssistentePedido.js`, `globals.css` | As propostas com as profissões, a nota «Feita para a psicologia» e uma escolha que deixou de servir (mudou a profissão) fica de fora; a letra das propostas (`Proposta Spectral`) |
| `componentes/editar/AspetoDoSite.js`, `app/painel/[id]/page.js`, `app/meu/site/[parte]/page.js`, `app/meu/site/dadosDoEditor.js` | «O aspeto do site» com as famílias da profissão; o aspeto inicial é o que o site mostra |
| `modelos/sites/letras/` | A Spectral a 300, a 400 e em itálico (400), cada uma no recorte latino e no latino estendido do Google Fonts, com a licença OFL (`LICENCA-spectral.txt`); a Figtree já existia |
| `modelos/sites/glifos/spectral.json`, `modelos/sites/letras-imagem/spectral.ttf` | Os glifos do monograma (`node scripts/glifos.cjs`, da Spectral Regular do repositório google/fonts) e a letra para a imagem de partilha |
| `modelos/principal/index.html`, `estilos.css`, `exemplos/ines-sala.webp`, `scripts/exemplos.cjs` | «Os desenhos» com seis, a Sala com «Feito para a psicologia», e os textos que diziam cinco |
| `pecas.js`, `partilha.js`, `documentos/imprimir.js` | O que as peças fora do site precisam para não partirem (a composição da Essencial, com o monograma na placa) |

### Os componentes, no motor

Os da maquete, menos o bengaleiro e o expositor (decidido):
- **a entrada**: na parede, a placa de latão com o nome e o título gravados, a linha das vagas e «Ver os horários livres»; ao lado, a porta aberta para quem chega (o mesmo desenho da maquete, num quadro de 300 × 472), com o rodapé e a linha do chão de ponta a ponta e a luz da sala a cair no chão;
- **no vão**: o retrato recortado no rosto; numa clínica com «A equipa», as caras (até três) umas por cima das outras; com «A sala», a primeira fotografia do espaço; sem fotografias, só a luz;
- **o sol da janela** em todas as secções, com a cruz do caixilho, a mudar de sítio, de inclinação e de cor;
- **a textura de linho** em toda a parede;
- **a placa do horário** à porta, com o «Com quem?» de sempre numa clínica;
- **a estante**: uma lombada por área (até oito; a primeira no acento do site), com o nome inteiro e as áreas por baixo, cada uma com a marca da cor da sua lombada;
- **numa clínica, a equipa** em retratos emoldurados, com a cédula de cada um;
- **os cartões de visita** no balcão, com o nome em cima, o serviço, a nota, a duração e o preço;
- **o caminho de porta em porta** e as fotografias do espaço emolduradas;
- **as duas cadeiras**, **a janela** da primeira consulta e **o ecrã** do online;
- **a parede do «Sobre mim»**: o retrato pendurado de um prego por um arame, numa moldura de madeira, e a formação em diplomas;
- **as placas de direção**, **as perguntas em envelopes** e **a campainha** nos contactos (um botão de latão por contacto: o telefone, o WhatsApp e o email), com **a caixa de crise comum** junto dos botões;
- **o rodapé de madeira**, com os dados legais de sempre no chão.

### O que ficou diferente da maquete, e porquê

1. **As letras:** sem a Spectral 500. A placa e as lombadas ficaram a 400, como a maquete já admitia. O limite é de 90 KB, e cada peso da Spectral pesa cerca de 22 KB: com a 300, a 400, o itálico e a Figtree, ficam 85,0 KB.
2. **O cabeçalho:** o motor precisa do monograma (ou do logótipo) no topo, por isso há uma placa pequena com as iniciais. No computador, ao lado, ficam a morada e o menu de sempre (`menuHtml`), em vez do menu escrito à mão da maquete.
3. **As vagas** são uma linha de texto, com o ponto cheio das cores das vagas do motor. Por baixo, «Ver os horários livres», a ligação que todas as famílias têm (no telemóvel, parte-se em duas linhas). Sem vagas, a linha diz «Lista de espera», com o ponto cinzento; com «Não mostrar», não há linha.
4. **Numa clínica** (a pergunta 1 de «O que falta decidir»):
   - a placa da clínica fica na parede e, por baixo, uma placa pequena por profissional, até quatro. Com mais de quatro, ficam as três primeiras e «e mais N na equipa», que leva à equipa;
   - as placas começam mais acima (a 12% da porta, em vez de 23%). Se mesmo assim não couberem (a 360 px, com o nome da clínica em duas ou três linhas), a cena cresce e a porta fica assente no chão. O que está escrito na parede nunca chega ao rodapé.
5. **O retrato no vão** usa o foco e a proporção de cada fotografia (o `contexto.js` passou a dar a proporção) e a ampliação de 1,32 da maquete. O recorte tem um limite (`clamp`): com um foco muito perto de uma beira, nunca fica um bocado do vão vazio, o que na maquete podia acontecer.
6. **A frase de abertura:** as palavras de uma ou duas letras ficam com a seguinte («em Braga», «e online»), como na maquete (a pergunta 6, resolvida para a Sala). No computador, a ordem é a da maquete: a frase, a apresentação, os botões e o aviso. No telemóvel: a frase, os botões, o aviso e a apresentação.
7. **O sol:** em vez das catorze classes com as posições escritas à mão, cada secção leva `--sol` (de 0, à chegada, a 14, ao fim da tarde). O CSS tira daí a inclinação (de 32° para um lado a 38° para o outro) e a cor (de `--luz-manha` a `--luz-tarde`), e o lado alterna de secção para secção. O efeito é o mesmo, com muito menos CSS.
8. **O caminho** faz-se com o que o motor sabe:
   - a rua é a morada, com o primeiro parágrafo de «Como chegar»;
   - cada parágrafo seguinte é uma porta, sem nome, porque o motor não sabe o que cada um diz;
   - no fim, a cadeira («A sala de consulta», com «As consultas duram 50 minutos.» e «Como é a primeira») e, com consultas online, «Ou de casa».

   A farmácia, o elevador e o 1.º andar da maquete eram escritos à mão (a pergunta 2 continua aberta). Sem morada nem «Como chegar», a secção só tem as fotografias.
9. **As fotografias do espaço:** todas as que sobram, cada uma numa moldura fina; na abertura «A sala», a do vão sai do caminho. No computador, a primeira fica larga e as outras, duas a duas. Ficam sem legenda, porque o motor ainda não as tem.
10. **A janela da primeira consulta** é desenhada, com a luz, o caixilho e duas colinas nas cores das lombadas. A chávena da maquete era uma fotografia do marketing, e as do cliente já estão no caminho.
11. **Os cartões de visita** têm só o nome em cima, sem «· Psicóloga» (um título comprido partia-se em duas linhas).
12. **A caixa de crise** é a comum, com o texto do motor (`urgenciasHtml`), em papel liso. Ficou sem as ligações para ligar que a maquete tinha no 112 e no 808 24 24 24, porque o texto é igual em todas as famílias.
13. **O aviso** aparece na entrada e junto dos contactos, como nas outras famílias. O aviso do topo da página (o de `pagina.js`) sai da página inicial, porque já está na entrada.
14. **A campainha:** por cima do nome fica a cidade (ou «Consultas online»), e não «1.º andar», que não é um campo.
15. **O movimento ficou mais simples, para o CSS caber nos 12 KB comprimidos** (fica em 11,4 KB, com o `base.css`):
    - continuam a porta a abrir e a luz no chão à chegada, o sol a deslizar em cada secção, os livros a entrar, os cartões a pousar, os desenhos de traço a desenhar-se, as cartas, as placas de direção, os diplomas e os textos a subir, e o retrato a assentar;
    - há uma só animação para entrar, com variáveis, e os livros entram em dois grupos (os pares e os ímpares), em vez de um a um;
    - a barra de marcar do telemóvel esconde-se com o `site.js`, como nas outras famílias, e não com a `view-timeline` da maquete.

    Pela mesma razão, os comentários do CSS são curtos: o que cada parte faz está em `sala.js` e aqui.

### A família exclusiva

- **Quem a pode ter:** um site em que todas as profissões são psicologia: a de quem trabalha sozinho ou, numa clínica, as da equipa (`profissoesDe` e `familiaServe`, em `identidade/propostas.js`).
- **Se a profissão mudar** (ou se uma clínica de psicólogos juntar outra profissão), faz-se o equivalente ao que o motor já fazia com uma família que não existe:
  - `normalizarIdentidade` recebe os dados do site e dá a família para todos que substitui a Sala (`emVez`: o Atelier, o mais parecido, com a areia, o calor e a serifa), com as mesmas cores e a mesma abertura;
  - o site desenha-se e publica-se assim, com as letras do Atelier;
  - a escolha guardada fica como estava, e o site volta à Sala se voltar à psicologia;
  - em «O aspeto do site», o aspeto de partida é o que o site mostra, e guardar a Sala noutra profissão guarda o Atelier.

  O teste `familias` verifica as três coisas.
- **Preparado para mais:** `EXCLUSIVAS` aceita até três famílias por profissão (a lista do `08`); cada uma entra lá quando passar para o motor.

### As propostas

- **No `/comecar`:** com uma só profissão que tenha famílias próprias (hoje, a psicologia), elas vêm primeiro, com «Feita para a psicologia», e as outras propostas vêm das cinco famílias para todos, pelo gosto. «Ver outras três» continua pela mesma lista: na psicologia, a primeira ronda é a Sala e duas para todos, a segunda são três para todos e a terceira volta à Sala. Numa clínica com várias profissões, e nas outras três profissões, só as famílias para todos.
- **Uma escolha que deixou de servir** (escolheu a Sala e depois mudou a profissão) fica de fora: o `/comecar` volta à primeira proposta, e o servidor também a troca, se chegar.
- **O «Experimenta» da página principal fica sem a Sala.** A página não sabe a profissão de quem visita. Mostrar a Sala a um nutricionista era mostrar-lhe uma proposta que ele não pode ter, e o «Continuar» levava-a para o `/comecar`. Deixá-la de fora é o mais simples: não muda nada no «Experimenta», e a Sala aparece à mesma em «Os desenhos», com «Feito para a psicologia», e em primeiro no `/comecar` de quem escolhe psicologia.

### Os casos que verifiquei

A 390, 360 e 1280 px, na app de testes (o script `capturas.cjs` do scratchpad, com medidas tiradas no browser):
- a Inês do exemplo;
- um consultório com o retrato, as horas livres, o aviso à vista, consultório e online, e o inglês;
- o mesmo consultório com a sala no vão, e só com a luz;
- só online, com poucas vagas, um nome muito comprido em três linhas na placa e oito áreas (os nomes compridos das lombadas partem-se em duas colunas, dentro do livro);
- a clínica com as caras de três pessoas e as horas de duas (o «Com quem?»), e a mesma com a sala;
- uma clínica de seis («e mais 3 na equipa»);
- sem vagas, sem fotografia, com logótipo e sem horas;
- o aviso de privacidade e a página de um texto.

**As medidas da entrada,** iguais às da maquete:
- a porta mede 222 × 349 a 390 px, 192 × 302 a 360 e 380 × 598 a 1280;
- a placa mede 124 × 55 no telemóvel e 196 × 77 no computador, a 23% da altura da porta;
- da placa ao aro vão 27, 25 e 55 px;
- o rosto fica a 50% da largura e a 34% da altura do vão.

**Em todos os casos:**
- nada passa da largura;
- a frase é o único `h1`, e o primeiro contacto da abertura é o botão principal;
- o que está escrito na parede acaba antes do rodapé;
- o nome de cada lombada está inteiro dentro do livro.

**Com o movimento ligado:** a porta abre sem triângulos de fundo em nenhum instante (as capturas a 0,6 s, 1,2 s e 2,8 s estão em `porta-a-abrir.png`), e a página percorrida de meio em meio ecrã nunca passa da largura, a 360, 390 e 1280 px.

As capturas estão em `capturas/sala-motor/`:
- `<caso>-<largura>-ecra.png`: o primeiro ecrã, sem a faixa «Este é um site de exemplo»;
- a Inês e a clínica também em página inteira (`-inteira.png`);
- `lado-a-lado-390.png`: a maquete e o motor;
- `porta-a-abrir.png`;
- `desenhos-1280.png` e `desenhos-390.png`: «Os desenhos» na página principal;
- `aspeto-app-psicologia-390.png` e `aspeto-app-nutricao-390.png`: «O aspeto do site» na app, com e sem a Sala;
- `estante-oito-areas.png`: a estante com oito áreas e nomes compridos, a 360, 390 e 1280 px.

### Os testes

Com a app de testes compilada de novo e o código final:

| Teste | Resultado |
|---|---|
| `npm test -- familias identidade pesos personalizar clinicas novidades agenda vagas textos aspeto unicidade biblioteca` | todos passaram: `familias` 129, `identidade` 44, `pesos` 18, `personalizar` 67, `clinicas` 22, `novidades` 87, `agenda` 42, `vagas` 12, `textos` 56, `aspeto` 23, `unicidade` 17, `biblioteca` 27 |
| `npm run test:larguras` | 82 de 82 (as 80 de antes e as duas páginas da Inês na Sala) |
| `npm run test:contraste` | 10 de 10 (as 48 pré-visualizações do `/comecar`, já de psicologia e com a Sala em primeiro, as 6 famílias com os tons difíceis, os 6 exemplos e o pedido em 3 toques) |
| `npm run test:velocidade` | 18 de 18: na Sala, o LCP entre 1,82 e 2,23 s (até 2,5) e o CLS a 0. Nas seis famílias, de 1,34 a 2,35 s. Numa primeira volta, a correr ao mesmo tempo que as capturas, a Editorial chegou aos 2,55 s; sozinho, passa |

**Os pesos da Sala** (o teste `pesos`, nos três casos completos):
- o HTML tem de 11,7 a 11,8 KB (até 15);
- o CSS tem 11,4 KB (até 12; sobram cerca de 600 bytes comprimidos);
- o JS tem 3,6 KB (até 5);
- as letras pesam 85,0 KB (até 90);
- a imagem do topo vai de 24,7 a 63,9 KB (até 150).

**O que mudou nos testes:**
- `familias`:
  - a Inês na Sala na lista dos exemplos;
  - verificações novas da Sala: a parte legal e a caixa de crise junto dos botões; a entrada (a placa, as vagas, a porta e o retrato recortado pelo foco); a frase com «em Braga»; o monograma na placa; a placa do horário, a estante, os cartões, o caminho e as fotografias; as cadeiras, a janela, o ecrã, o retrato pendurado, os diplomas, as placas de direção, as cartas e a campainha; o sol de secção para secção; e «consulta», sempre;
  - a publicação com as letras e as licenças, e sem fotografias, só a luz no vão;
  - a Sala num site que deixa de ser de psicologia: publica-se no Atelier, a escolha fica guardada, e volta à Sala;
  - a pré-visualização do `/comecar` na psicologia e na nutrição;
  - os seis desenhos na página principal, com «Feito para a psicologia»;
- `identidade`: a Sala só da psicologia, as profissões de um site, as propostas (a Sala em primeiro na psicologia, nunca nas outras, numa clínica com várias nem sem profissão, e «Ver outras três»), «Feita para a psicologia», as peças fixas e o monograma. As 7.776 paletas (as seis famílias) cumprem o contraste;
- `clinicas`, `contraste`, `sitesCompletos` (`pesos` e `velocidade`), `larguras` e `biblioteca`: a Sala e a Inês na Sala nas listas. No `contraste`, as propostas da pré-visualização passaram a ser de psicologia, com a Sala em primeiro.

**O que falhou pelo caminho e corrigi:**
- numa clínica, as caras no vão ficavam com faixas vazias entre elas: dentro de um `<picture>` (que é `display: contents`), o `<source>` contava como uma linha da grelha;
- a 360 px, numa clínica, as placas desciam até ao rodapé. Agora começam mais acima e, se não couberem, a cena cresce, com a porta assente no chão;
- no `test:larguras`, os nomes das lombadas saíam 2 px da caixa: a Spectral é mais alta do que a entrelinha de 1,1 (passou a 1,45). Para continuarem a caber, as lombadas têm menos margem e, abaixo de 390 px, ficam até seis;
- a 280 e a 320 px, os cartões de visita saíam da largura: com o `aspect-ratio`, a altura do texto alargava a coluna da grelha (passou a `minmax(0, 1fr)`). A frase de abertura encolhe até 28 px nesses ecrãs.

### O que fica por fazer

1. **As peças fora do site** (a imagem de partilha dos links, a imagem das vagas da app, os cartões e o cartaz) usam, por agora, a composição da Essencial, com o monograma na placa de latão e a Spectral, como o Caderno. Ficam para quando estas peças passarem a seguir os primeiros ecrãs de todas as famílias.
2. **O cartão da proposta** no `/comecar` e em «O aspeto» é o de todas as famílias (o nome, o botão e três cores, que na Sala são o acento, o latão e a madeira escura), com «Feita para a psicologia». O cartão próprio descrito acima («No cartão de proposta do «Experimenta»») entra com as miniaturas.
3. **As perguntas 2, 3, 4 e 5** de «O que falta decidir» continuam abertas: os campos por paragem do caminho, a ampliação do retrato (fixa em 1,32), a fotografia do vão sem retrato (a primeira da galeria) e o aviso (ficou num cartão de papel).
4. **O «Experimenta» sem a Sala:** se o dono a quiser lá, pode entrar como quarta proposta marcada «Feita para a psicologia». O «Continuar» já a deixa de fora se a profissão escolhida no `/comecar` não for psicologia.
5. **«Ver os horários livres»** parte-se em duas linhas na coluna estreita da parede, no telemóvel.
6. **O peso:** sobram cerca de 600 bytes comprimidos no CSS e 5 KB nas letras. Uma mudança que junte CSS à Sala tem de tirar outro tanto.
7. **A segunda e a terceira famílias da psicologia** (o Jardim e o Horizonte) e as das outras profissões entram em `EXCLUSIVAS` quando passarem para o motor. O código já as põe em primeiro e as marca com a profissão.
8. **O modo escuro:** como as outras famílias, não tem.
