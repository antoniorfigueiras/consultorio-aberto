# Movimento: o goniómetro e as linhas de um gesto

Maquete de uma família nova para a fisioterapia, com o exemplo da Rita (fisioterapeuta em Lisboa, Arroios: só consultório, poucas vagas, com licença de funcionamento, sem consultas online; `app/modelos/exemplos/rita.json`). Abre-se com dois cliques e não tem scripts. A letra vem do Google Fonts, por isso é preciso internet para a ver como deve ser.

| Ficheiro | O que é |
|---|---|
| `movimento.html` | o site inteiro. A fotografia vem do projeto por um caminho relativo, por isso tem de ficar nesta pasta |
| `capturas/movimento-390-ecra.png` e `movimento-390-inteira.png` | o telemóvel (390 × 844) |
| `capturas/movimento-1280-ecra.png` e `movimento-1280-inteira.png` | o computador (1280 × 800) |
| `capturas/movimento-lado-a-lado-390-ecra.png` | o primeiro ecrã ao lado das quatro famílias de hoje e do Caderno |

As capturas do primeiro ecrã têm o movimento ligado e foram tiradas depois de a chegada acabar: o ponteiro já está em repouso e, no telemóvel, a barra fixa ainda não entrou, porque o botão «Marcar sessão» está à vista. As da página inteira estão paradas (com «reduzir movimento»): mostram tudo completo, com a barra do telemóvel no fim.

## A direção

Um laboratório de movimento, nunca um ginásio. A metáfora vem dos instrumentos e dos registos da própria fisioterapia:

- **o goniómetro**, com que se mede a amplitude de uma articulação;
- **a fotografia de longa exposição de um gesto**, como na análise do movimento;
- **a sequência de um exercício**, da posição de partida à de chegada;
- **a ficha de exercício** que se leva para casa.

Tudo é traço fino sobre quase branco, com um verde-água e um laranja moderado só nos pontos que mexem. Não há corpos, nem «antes e depois», nem pressão de vendas: as vagas dizem-se em letra normal, com um ponto pequeno.

**O primeiro ecrã não usa o esqueleto das outras.** No telemóvel:

1. a barra de cima: o sinal (um goniómetro pequeno), «Fisioterapia · Arroios, Lisboa» e «Ligar»;
2. **o goniómetro**, a toda a largura:
   - um semicírculo de 0° a 180°, com uma marca a cada 5° e os números de 30° em 30°;
   - a amplitude a verde-água até ao ângulo do site (gerado a partir da semente) e o ponteiro com a ponta laranja;
   - dentro da curva, por cima do eixo, o nome (o `h1`) e «Fisioterapeuta»;
3. **as leituras**, por baixo da base do arco, como as de um aparelho: «As vagas · Poucas vagas» e «Próxima hora livre · 15:00 · Terça, 10 nov.»;
4. a frase de abertura, o botão «Marcar sessão» a toda a largura e «Ou ligue: 900 000 001»;
5. o aviso de férias, numa nota verde-água;
6. a fotografia da sala no visor (os cantos de medição e uma régua por baixo), que já espreita no fundo do ecrã.

No computador, o goniómetro ocupa sete colunas à esquerda, com o nome em 58 px dentro da curva. À direita ficam as leituras, a frase, o botão com «Ou ligue» e o aviso. Por baixo vêm a fotografia larga no visor e a apresentação.

Não há as iniciais com o nome numa linha, nem a etiqueta, nem os dois botões lado a lado. O `h1` é o nome, como no Cartaz, e a frase passa a parágrafo (ver «O que falta decidir»).

**A revisão (duas voltas):**

- *«Quem vir o primeiro ecrã no telemóvel acha que é o mesmo modelo de outra família com outra cor?»* Não: ver `movimento-lado-a-lado-390-ecra.png`. A metade de cima (o goniómetro e as leituras) não existe em nenhuma outra. A de baixo (a frase e o botão) é a parte comum que o primeiro ecrã tem de ter, mas sem a etiqueta, sem o ponto das vagas solto e sem o segundo botão.
- *«Parece o site de uma fisioterapeuta de confiança, um ginásio ou um cartaz?»* De uma fisioterapeuta de confiança:
  - o fundo é quase branco, os números são finos e o verde-água é sóbrio;
  - o laranja só aparece em pontos: a ponta do ponteiro, o ponto das vagas, as pontas dos desenhos, a porta do percurso e o batente;
  - não há números grandes de urgência nem maiúsculas;
  - os graus são só decorativos: o site nunca mostra uma leitura («139°») que se possa tomar por um resultado.

  Na primeira volta, o arco sem o «°» lia-se como um conta-quilómetros, o que o puxava para o desempenho e o desporto. Com o «°» e o 0° e o 180° por baixo do eixo, passou a ler-se como um transferidor, ou seja, um goniómetro.
- *«Está dentro do mundo da fisioterapia?»* Sim: o goniómetro, a amplitude, as articulações como pontos, as fases de um exercício, a ficha de exercícios e o plano para casa.
- **O que a primeira volta corrigiu:**
  - os cantos do visor enquadravam também a legenda; passaram a enquadrar só a fotografia;
  - nas áreas:
    - «Dor nas costas» tinha marcas que pareciam vértebras (ficou anatómico); passou a um eixo tracejado com uma curva;
    - «Ombro, joelho e anca» eram três símbolos soltos que pareciam letras; passou a uma ligação de três articulações;
    - «Postura» perdeu o peso do fio de prumo (um «x» por baixo da base), que confundia;
  - no batente, a barra laranja ficava paralela ao braço; passou a uma marca no fim do arco;
  - na régua da primeira sessão, o rótulo «60 min» chegava à borda a 360 px; ficaram só os números;
  - a trajetória de «Sobre mim» era igual à faixa de cima e, no computador, saía do painel; passou a outro ângulo, por dentro do painel;
  - o mapa do percurso repetia «3 min a pé», que já está nas medidas;
  - nas fichas:
    - saíram rótulos inventados («Para começar», «Cada sessão»);
    - saiu «Inclui: técnicas manuais e exercício», que não vem do serviço;
    - saiu o «Inclui:», que dava dois pontos seguidos;
  - no computador, a primeira sessão tinha a metade direita vazia; a duração e o preço passaram para lá;
  - os links das horas livres só diziam a hora aos leitores de ecrã; passaram a dizer também o dia.
- **As quebras de linha**, vistas a 360, 390 e 1280 px:
  - a frase parte-se em «Fisioterapia para / voltar a mexer-se com / confiança, em Lisboa.» (`text-wrap: balance`);
  - «mexer-se», «rés-do-chão», «Diga-me» e «1150-000» nunca se partem;
  - não há sobreposições nem cortes.

## Para quem é e a que gosto responde

É para a fisioterapia, e serve quem trabalha com reabilitação, desporto, recuperação depois de cirurgia ou postura. A metáfora é desta profissão: nas outras três não faz sentido.

No /comecar responde ao gosto **«Em boas mãos»** (rigor, medida, sobriedade) e, em segundo, a **«Com energia»**. Com o Cartaz arquivado, é a opção com energia que continua sóbria: tem movimento e um laranja, mas usado pouco. No «Em casa» fica no fim. Três palavras para a proposta: *Precisa, Clara, Ativa*.

**Proposta de ordem** (`ORDEM` em `lib/sites/identidade/propostas.js`), com as famílias que ficam:

| Gosto | Ordem |
|---|---|
| `maos` | na fisioterapia: movimento, essencial, editorial, atelier, caderno, mosaico. Nas outras profissões, o Movimento não entra |
| `energia` | na fisioterapia: mosaico, movimento, caderno, atelier, essencial, editorial |
| `casa` | na fisioterapia: atelier, caderno, essencial, editorial, mosaico, movimento |

Isto obriga a ordem a depender também da profissão. Hoje só depende do gosto.

## Os componentes próprios

Nenhuma das outras famílias (nem das maquetes) tem estes:

1. **O goniómetro do topo.** É gerado: as marcas de 5° em 5°, os números de 30° em 30° com «°», o 0° e o 180° por baixo do eixo e o eixo com a articulação ao meio. Tem a amplitude até ao ângulo da semente, o ponteiro com a ponta laranja e o nome e o título dentro da curva.
2. **As leituras.** As vagas e a próxima hora livre aparecem como os mostradores de um aparelho, em células com filetes, com a hora em números finos (30 px; 40 px no computador).
3. **O sinal.** É um goniómetro de 40 × 24 px, com o mesmo ângulo, e faz de monograma na barra de cima.
4. **O visor da fotografia.** Tem cantos de medição em verde-água e, por baixo, uma régua com marcas de 8 em 8 px, entre a fotografia e a legenda.
5. **A régua dos títulos.** Cada `h2` tem por cima uma régua fina (marcas de 8 em 8 px e de 40 em 40 px), em vez de um número ou de uma linha.
6. **A régua da semana** (as horas livres):
   - cada dia é um eixo das 8h às 20h, com uma marca por hora;
   - cada hora livre é um traço com a duração da sessão (45 min) no sítio certo do dia, com a hora por cima;
   - cada traço é uma ligação que pede aquela hora por WhatsApp;
   - a área de toque tem pelo menos 44 × 50 px (a 360 px).
7. **A cadeia** («Para quem»): os três públicos são pontos de uma cadeia vertical, como articulações ligadas.
8. **O mapa das articulações** («Como posso ajudar»). Cada área tem um desenho próprio de traço abstrato, numa placa com uma quadrícula de medição muito suave:
   - as costas e o pescoço: um eixo e a rotação por cima;
   - as lesões desportivas: uma trajetória com pontos;
   - a recuperação: a amplitude recuperada dentro da amplitude toda;
   - o ombro, o joelho e a anca: uma ligação de três articulações;
   - a postura: o alinhamento sobre um eixo.
9. **As fichas de exercício** (as sessões): o número da ficha, o nome, um mostrador da duração (cheio nos 60 min, a três quartos nos 45 min), a duração em números finos, o preço e o que inclui. Em baixo, **a linha de progressão** com as quatro fases do tratamento e as que aquela sessão cobre.
10. **O percurso medido** (o consultório): um tracejado do metro de Arroios à porta, e duas medidas: «3 min a pé, do metro de Arroios» e «0 degraus até à porta».
11. **As trajetórias.** São geradas a partir da semente: três traços finos que se acompanham, como uma fotografia de longa exposição de um gesto. Aparecem em três sítios, cada um com o gesto visto de outro ângulo:
    - numa faixa por cima de «Como trabalho»;
    - num painel ao lado de «Sobre mim»;
    - no topo do painel dos contactos.

    Nunca ficam por baixo de texto.
12. **A sequência do exercício** («Como trabalho»): as quatro fases (avaliar, o plano, as sessões, a autonomia), cada uma com um diagrama de traço. Cada diagrama tem a posição de partida (tracejada), a de chegada (a tinta), as articulações como pontos, o arco e a seta. As fases ligam-se por setas: de cima para baixo no telemóvel, lado a lado no computador.
13. **A régua do tempo** (a primeira sessão): uma régua vertical de 0 a 60 minutos ao lado do texto, com o marcador laranja. A duração e o preço ficam por baixo, e no computador à direita.
14. **O batente** («Quando não sou a pessoa certa»): o arco de uma articulação que para numa marca laranja, o limite.
15. **A dobradiça** (as perguntas): o ícone é um braço com a articulação e o arco por onde anda. Ao abrir a pergunta, roda 90°.
16. **O painel dos contactos.** É escuro (tinta), com a trajetória no topo, o aviso, o botão claro e os contactos em células, como as leituras do topo.

## O movimento

Tudo em CSS, sem scripts:

- só sem «reduzir movimento» (`@media (prefers-reduced-motion: no-preference)`);
- o que está ligado ao scroll fica também dentro de `@supports (animation-timeline: view())`;
- sem o suporte, ou com «reduzir movimento», tudo aparece parado e completo.

**À chegada**, com o tempo:

- **o ponteiro faz o movimento de uma ponta à outra:** vai de 0° a 180° e volta ao ângulo do site, em 2,6 s;
  - são dois troços, cada um com a sua curva suave, sem ressalto: abranda ao chegar aos 180° e outra vez ao parar;
  - a amplitude acompanha-o: é o próprio arco, revelado com `stroke-dashoffset` (`pathLength="1"`), com as mesmas curvas;
- o nome e as leituras aparecem (a opacidade e 6 px na vertical).

**Ao descer**, ligado ao scroll (`animation-timeline: view()`):

| Onde | O que mexe |
|---|---|
| As réguas dos títulos | desenham-se da esquerda para a direita (`clip-path`) |
| As trajetórias | os três traços desenham-se (`stroke-dashoffset`), cada um um pouco depois do outro, e a ponta laranja acende no fim |
| A régua da semana | o eixo de cada dia estende-se e as horas assentam no sítio |
| O mapa das articulações | os arcos e os eixos de cada desenho desenham-se e a ponta acende |
| As fichas | o mostrador da duração enche e a linha de progressão avança |
| A sequência | Em cada fase, o segmento roda da posição de partida à de chegada, o arco desenha-se e a seta acende. Na fase 3, as posições intermédias acendem uma a uma, e a seta para a fase seguinte desce. No computador, as quatro fases entram juntas no ecrã, por isso avançam uma a uma, da esquerda para a direita |
| A primeira sessão | o marcador laranja percorre a régua de 0 a 60 minutos |
| O percurso | o tracejado revela-se do metro à porta, e a porta acende |
| O batente | o arco anda até à marca |
| A barra de marcar (telemóvel) | Esconde-se enquanto o botão «Marcar sessão» do início está no ecrã (são o mesmo botão) e volta quando ele sai: a técnica do Caderno (`view-timeline-name` no botão, `timeline-scope` no `body`) |

**E ainda:** a dobradiça das perguntas roda 90° em 0,35 s, e a seta dos botões avança 4 px ao passar o rato.

**As regras:**

- Cada animação acaba antes de o elemento chegar ao meio do ecrã, por isso nada fica a meio.
- Confirmado no navegador, com o movimento ligado:
  - no topo, depois da chegada, o ponteiro está em repouso e a barra fixa escondida;
  - no fim da página, nenhum traço, régua ou ponta está a meio.
- Para nada passar da largura, só há:
  - rotações dentro dos SVG (`transform-box: view-box`);
  - `clip-path`;
  - escalas até 1;
  - deslocações na vertical.

## As letras

| Para quê | Letra | Pesos |
|---|---|---|
| Tudo: os títulos, o texto e os números | **Manrope** (OFL), uma só família, de desenho técnico mas cordial | 300 nas medidas (as horas, as durações, os dias, as leituras), 400 no texto, 500 a 650 nos títulos |

**Porquê a Manrope:**

- tem números tabulares. Confirmado no navegador, a 100 px: «1111» e «0000» medem os dois 248 px com `tabular-nums`, e 150 e 238 px sem eles;
- o zero não tem traço nem ponto, ao contrário da Atkinson Hyperlegible;
- o peso 300 dá os «números finos e precisos, como medidas»;
- é diferente das letras das outras famílias:
  - a Figtree é a única letra da Essencial (e o texto do Caderno);
  - a Instrument Sans (da Mosaico e da Editorial) começa nos 400 e não tem um peso fino.

**A alternativa sem letra nova:** a Figtree, que já existe com os pesos de 300 a 800 e também tem números tabulares (confirmado: 248 px nos dois casos). Perde-se algum carácter técnico.

**O que se guardaria no projeto**, em `app/modelos/sites/letras/`, como as outras:

- `manrope-v1.woff2` (latim) e `manrope-v1-ext.woff2` (latim estendido), variáveis, recortadas aos pesos de 300 a 700;
- `LICENCA-manrope.txt` (OFL).

O peso ainda está por medir.

## A paleta e os contrastes

Os contrastes foram calculados com a fórmula WCAG 2 (luminância relativa), por um script que lê as cores do `:root` da maquete. Todos os pares passam. Nenhuma cor está escrita fora do `:root`: o mesmo script procura no ficheiro e não encontra nenhuma.

| Variável | Cor | O que é |
|---|---|---|
| `--fundo` | `#FAFAF7` | quase branco, um pouco quente |
| `--superficie` | `#FFFFFF` | as fichas, as placas, os desenhos, os cartões |
| `--agua` | `#E5F1EF` | o aviso de férias |
| `--texto` | `#14303A` | tinta azul-petróleo escura; também os segmentos e as articulações |
| `--texto-suave` | `#4B5F66` | rótulos, texto secundário, números dos graus |
| `--acento` | `#0E6A6F` | verde-água escuro: o botão, as ligações, a amplitude, os traços das horas |
| `--acento-escuro` | `#0A5256` | ao passar o rato |
| `--sobre-acento` | `#FFFFFF` | o texto do botão |
| `--traco` | `#2A8A85` | arcos, setas, trajetória principal, cantos do visor |
| `--traco-claro` | `#8FC5BF` | a segunda trajetória, as guias tracejadas |
| `--marcas` | `#95A8AA` | marcas finas dos graus e das réguas, posições de partida |
| `--linha`, `--linha-forte`, `--quadricula` | `#DCE3E2`, `#B3C2C3`, `#EEF2F1` | filetes, eixos, a quadrícula das placas |
| `--energia` | `#D9601F` | o laranja: só pontos (a ponta do ponteiro, as vagas, as pontas, a porta, o batente) |
| `--tinta`, `--tinta-clara` | `#12313A`, `#1D4550` | o painel dos contactos e o aviso dentro dele |
| `--sobre-tinta`, `--suave-tinta` | `#F2F7F6`, `#B5CBC9` | o texto e os rótulos no painel |
| `--linha-tinta`, `--traco-tinta`, `--traco-tinta-claro` | `#34606A`, `#63B5AD`, `#3E7E80` | filetes e trajetórias no painel |
| `--foco`, `--foco-tinta` | `#0E6A6F`, `#F2F7F6` | o anel do foco, no claro e no escuro |
| `--sombra` | `rgba(20, 48, 58, 0.07)` | a sombra de 1 px das fichas |

| Par | Contraste | Mínimo | Onde |
|---|---|---|---|
| `--texto` / `--fundo` | 13,27:1 | 4,5 | texto |
| `--texto` / `--superficie` | 13,87:1 | 4,5 | texto nas fichas e nos cartões |
| `--texto` / `--agua` | 12,00:1 | 4,5 | o aviso de férias |
| `--texto-suave` / `--fundo` | 6,42:1 | 4,5 | rótulos, números dos graus |
| `--texto-suave` / `--superficie` | 6,71:1 | 4,5 | texto secundário nas fichas |
| `--texto-suave` / `--agua` | 5,81:1 | 4,5 | |
| `--acento` / `--fundo` | 6,07:1 | 4,5 | ligações; e, como gráfico (mín. 3), a amplitude e os traços das horas |
| `--acento` / `--superficie` | 6,34:1 | 4,5 | ligações nos cartões, nós da progressão |
| `--acento` / `--agua` | 5,49:1 | 4,5 | |
| `--sobre-acento` / `--acento` | 6,34:1 | 4,5 | o botão «Marcar sessão» |
| `--sobre-acento` / `--acento-escuro` | 8,92:1 | 4,5 | o botão ao passar o rato |
| `--acento-escuro` / `--fundo` | 8,53:1 | 4,5 | ligações ao passar o rato |
| `--traco` / `--fundo` | 3,96:1 | 3 | arcos, setas, trajetórias (gráfico) |
| `--traco` / `--superficie` | 4,14:1 | 3 | os desenhos nas placas e nas fases |
| `--energia` / `--fundo` | 3,56:1 | 3 | o ponto das vagas, a ponta do ponteiro |
| `--energia` / `--superficie` | 3,72:1 | 3 | as pontas nos desenhos, o batente |
| `--energia` / `--agua` | 3,22:1 | 3 | |
| `--foco` / `--fundo`, `--superficie`, `--agua` | 6,07, 6,34 e 5,49:1 | 3 | o anel do foco |
| `--sobre-tinta` / `--tinta` | 12,72:1 | 4,5 | texto no painel dos contactos |
| `--suave-tinta` / `--tinta` | 8,09:1 | 4,5 | rótulos no painel |
| `--sobre-tinta` / `--tinta-clara` | 9,61:1 | 4,5 | o aviso no painel |
| `--tinta` / `--sobre-tinta` | 12,72:1 | 4,5 | o botão claro dos contactos |
| `--traco-tinta` / `--tinta` | 5,73:1 | 3 | a trajetória principal no painel |
| `--traco-tinta` / `--tinta-clara` | 4,33:1 | 3 | o ícone do aviso no painel |
| `--energia` / `--tinta` | 3,70:1 | 3 | a ponta da trajetória no painel |
| `--foco-tinta` / `--tinta` | 12,72:1 | 3 | o foco no painel |
| `--marcas`, `--linha-forte`, `--linha` / `--fundo` | 2,37, 1,76 e 1,25:1 | decorativo | marcas finas, eixos, filetes |
| `--quadricula` / `--superficie` | 1,13:1 | decorativo | a quadrícula das placas (sem texto por cima) |
| `--traco-tinta-claro`, `--linha-tinta` / `--tinta` | 2,95 e 1,98:1 | decorativo | a segunda trajetória e os filetes do painel |

As marcas finas dos graus são decorativas. Os números dos graus, que são texto (mesmo escondidos dos leitores de ecrã), estão em `--texto-suave`, com 6,42:1.

## Como se geram o arco e as trajetórias para outro nome

Os dois partem da semente do site (`identidade.semente`, aqui `rita-exemplo`). Usam o mesmo acaso do motor (`identidade/aleatorio.js`: o resumo cyrb53 e o gerador mulberry32), por isso o mesmo nome dá sempre o mesmo desenho. No motor, calcular-se-iam no servidor, como os padrões de hoje, e o SVG iria no HTML, sem scripts.

**O goniómetro** (`gerador(semente + '|goniometro')`):

- **O que muda de site para site é só o ângulo onde o ponteiro para**, entre 112° e 148° (139° para a Rita). Assim, o arco nunca fica quase vazio nem quase cheio.
- **A geometria é fixa,** numa caixa de 420 × 234:
  - o centro fica em (210, 214);
  - as marcas, a cada 5°, vão do raio 184 para dentro: 6 de comprimento, 10 nos múltiplos de 15° e 15 nos de 30°;
  - os números ficam no raio 199;
  - o trilho fica no raio 164.
- **A amplitude** é o próprio trilho, com `pathLength="1"` e `stroke-dashoffset` igual a 1 − ângulo/180 (a variável `--resto`).
- **O ponteiro** desenha-se já no ângulo final. O CSS roda-o a partir de 0° (`--angulo`).
- **O sinal da barra de cima** usa o mesmo ângulo.

**As trajetórias** (`gerador(semente + '|gesto')`):

- **O modelo:** um segmento que roda à volta de um eixo, e o eixo desloca-se um pouco durante o gesto, como o ombro quando se mexe o braço. Três marcadores, a distâncias diferentes do eixo, desenham as três curvas que se acompanham.
- **O que a semente escolhe:**
  - o ângulo de início (190° a 235°) e o varrimento (120° a 165°, num sentido ou no outro);
  - os três raios: 1; de 0,80 a 0,87; de 0,63 a 0,72;
  - um pequeno atraso para os marcadores de dentro (de 0,06 a 0,10 e de 0,12 a 0,18), para as pontas se desencontrarem;
  - uma ondulação (de 6 a 11 % do raio), com a frequência e a fase;
  - a deriva do eixo: até ±0,45 na horizontal e de 0,15 a 0,35 na vertical.
- **O desenho:** 17 pontos por traço, ligados por curvas de Bézier cúbicas (Catmull-Rom), por isso ficam suaves com poucos pontos.
- **Cada sítio mostra o gesto de outro ângulo:**
  - primeiro deita-se o gesto (a linha do início ao fim do traço principal fica na horizontal);
  - depois roda-se: 0° na faixa da sequência, −32° em «Sobre mim» e 180° nos contactos;
  - escala-se para a caixa, a sangrar 2 a 6 % nas faixas ou 8 % por dentro nos painéis, e centra-se.

  O ponto laranja só aparece se a ponta ficar dentro da caixa.
- **Os tamanhos:** há uma versão para o telemóvel (358 px de largura) e outra para o computador (até 1216 px), para os traços ficarem sempre com 1,1 a 1,7 px.
- **Com outras sementes,** o gesto muda de feitio. Com `teresa-exemplo` sai um «U» largo; com `ines-exemplo`, um arco alto. Tudo isto foi visto numa pré-visualização.

## No cartão de proposta do «Experimenta» (150 × 80 px)

O cartão de hoje (`AmostraProposta.js`) mostra o nome na letra da família, o botão no acento e três blocos de cor. No Movimento, para se reconhecer naquele tamanho:

- **o fundo:** quase branco;
- **à esquerda, o goniómetro pequeno** (cerca de 56 × 34 px), como o sinal da barra de cima: o semicírculo com sete marcas, a amplitude no acento até ao ângulo da semente do nome e a ponta laranja;
- **à direita, o nome** em Manrope 650 (cerca de 13 px) e, por baixo, o botão pequeno no acento com «Marcar»;
- **em baixo, a toda a largura,** dois traços finos da trajetória do nome, a sair pela borda direita. Em vez dos três blocos de cor, as cores ficam no próprio desenho (o acento e o laranja).

O ângulo e o gesto mudam com o nome escrito, como hoje muda o monograma. Ao lado das outras propostas, é o único cartão com uma escala e linhas finas.

## As verificações

- **A largura.** A `document.documentElement.scrollWidth` é igual à largura a 360, 390 e 1280 px, parado e com o movimento ligado, a descer a página de 300 em 300 px. Nenhum elemento passa das bordas.
- **As secções:** `inicio`, `horarios`, `para-quem`, `ajuda`, `consultas`, `caminho`, `como-trabalho`, `primeira-consulta`, `sobre`, `quando-nao`, `textos`, `perguntas` e `contactos`, cada uma com o título `t-<id>` (`h1` no início, `h2` nas outras). Não há `online` (a Rita não dá sessões online) nem a caixa de crise.
- **Sem scripts.** As cores estão todas no `:root`.
- **O rodapé legal inteiro, em letra normal:**
  - a titular e a cédula (n.º 0000, emitida pela Ordem dos Fisioterapeutas);
  - a ERS, a licença de funcionamento, o NIF e a morada;
  - as regras da profissão: o Estatuto da Ordem (Lei n.º 122/2019, na versão atual) e o Código Deontológico, como o `profissoes.json` escreve;
  - o aviso de privacidade e o Livro de Reclamações Eletrónico.
- **As perguntas:** a própria, as cinco da profissão e a de desmarcar, pela ordem do `perguntasDoSite`. A primeira vem aberta.
- **A escrita:** «sessão» e «Marcar sessão» em todo o lado, os textos do JSON e nenhuma promessa de resultados, testemunho ou «o melhor».
- **A letra:** a Manrope carregada (`document.fonts.check`).

## O que falta decidir

1. **O `h1`.** Aqui é o nome, porque o goniómetro o põe no centro, e a frase passa a parágrafo. Nas famílias de hoje e no Caderno é a frase. O `<title>` continua a dizer «Fisioterapeuta» e a cidade.
2. **Os textos das quatro fases.** Aqui:
   - as fases 1 e 2 são as duas frases do primeiro parágrafo de «Como trabalho»;
   - a fase 3 é o segundo parágrafo;
   - a fase 4 junta o serviço «Plano de exercícios para casa» e a nota dele.

   No motor há duas hipóteses:
   - (a) quatro textos de sempre da fisioterapia, que se mudam na app como a primeira consulta;
   - (b) partir «Como trabalho» por frases, o que é frágil.

   Proposta: a (a). Sem as fases, a família mostra «Como trabalho» como texto, com uma só trajetória.
3. **A linha de progressão das fichas:** que fases cobre cada serviço. Aqui foi escolhido à mão. Proposta: pelo tipo de serviço (a primeira sessão nas fases 1 e 2, a sessão na 3, o plano para casa na 4), que o cliente pode mudar. Sem isso, a linha não aparece.
4. **As medidas do percurso.**
   - «3 min» vem do campo novo dos transportes perto (`LEIA-ME.md`, ponto 4).
   - «0 degraus» precisaria de outro campo (o acesso: sem degraus, com elevador ou com degraus), ou sai.
   - Sem esses campos, o percurso mostra só a morada e o texto de «Como chegar».
5. **O laranja.** Fica fixo, como os post-its do Caderno, ou sai da paleta? Proposta: fixo, só em pontos (gráficos, com pelo menos 3:1), e o verde-água passa a ser o acento de cada site, com a verificação de contraste.
6. **As vagas noutros estados.** Aqui é «Poucas vagas», com o ponto laranja. Falta decidir:
   - a cor de «Aceito novos pacientes» (verde?);
   - «Sem vagas» (cinzento, com «Lista de espera»?).
7. **Muitas horas livres.** No telemóvel, duas horas a menos de cerca de 2 h uma da outra no mesmo dia ficariam com os rótulos encostados. Proposta: o motor põe os rótulos alternados por cima e por baixo do eixo, e mostra no máximo três por dia, com «+2» a abrir a lista toda.
8. **Sem fotografia do espaço.** O visor sai e a apresentação sobe: o goniómetro já faz o primeiro ecrã sozinho.
9. **As sessões online.** A Rita não as dá, por isso a composição dessa secção não foi desenhada (por exemplo, o ecrã com a mesma régua do tempo).
10. **Os nomes compridos.** Até duas linhas cabem dentro da curva. Com mais de cerca de 28 caracteres, o nome devia passar para baixo do eixo. Falta testar com nomes verdadeiros.
11. **A letra.** A Manrope é uma letra nova para guardar no projeto. A alternativa é a Figtree 300, que já lá está.
12. **A faixa da trajetória no computador.** Fica centrada e não ocupa a largura toda: está bem assim, ou deve sangrar?
13. **As clínicas.** Cada profissional poderia ter o seu ângulo e o seu gesto, tirados do nome. Não foi desenhado.
