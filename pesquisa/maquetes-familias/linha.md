# Linha: o mapa de metro e os painéis de partidas

Maquete: `linha.html`. É o site inteiro da Clínica de Nutrição Exemplo (Porto, Bonfim, equipa de três, online).

Abre-se com dois cliques e não tem scripts. As letras vêm do Google Fonts, e as fotografias do projeto por caminhos relativos, por isso o ficheiro tem de ficar nesta pasta.

**Capturas** (em `capturas/`):

| Ficheiro | O que mostra |
|---|---|
| `linha-390-ecra.png` | O primeiro ecrã no telemóvel (390×844), com movimento e as horas já viradas |
| `linha-390-inteira.png` | A página inteira no telemóvel, com «reduzir movimento» (o estado parado e completo) |
| `linha-1280-ecra.png` | O primeiro ecrã no computador (1280×800), com movimento |
| `linha-1280-inteira.png` | A página inteira no computador, com «reduzir movimento» |
| `linha-390-movimento-1..3.png` | Três momentos a descer no telemóvel: a espinha a desenhar-se, as estações a acender e a placa presa em cima |
| `linha-lado-a-lado-390-ecra.png` | A Linha ao lado das quatro famílias de hoje |

## A direção

A linguagem dos diagramas de transportes, levada à composição e não só às cores.

- **Cada profissional é uma linha,** com a sua cor e a sua insígnia: J para a Joana, P para o Pedro, S para a Sofia, letras como as linhas do Metro do Porto.
- **A clínica é a estação onde as linhas se cruzam.**
- **A página é um percurso:** uma linha grossa corre pela esquerda (a espinha), e cada secção é uma estação, com o nome numa placa.
- **O caminho até à consulta** são quatro paragens numeradas: Marcar, Chegar, A primeira consulta, O acompanhamento.

**O primeiro ecrã no telemóvel não tem nada do esqueleto das outras famílias.** Não há a linha das iniciais e do nome, a etiqueta pequena, o título com a palavra em destaque, o ponto das vagas com a ligação, os dois botões nem a fotografia. Em vez disso:

1. a faixa de aviso de serviço (as férias);
2. o diagrama da rede: J, P e S descem, viram a 45° e juntam-se na cápsula «Clínica · Bonfim», e a P segue para «Online»;
3. a placa do terminal, com o nome da clínica (o `h1`) e a frase;
4. o painel de partidas «Próximas horas livres», com o estado «Aceitamos novos pacientes», as horas em palhetas, o dia, a insígnia de quem e «Clínica» ou «Online»;
5. o botão de marcar.

A barra fixa também é um mini-painel, com a próxima hora livre.

No computador, o diagrama fica na horizontal, com a placa do terminal por baixo e o painel de partidas ao lado.

**A revisão:** vi as capturas ao lado das quatro `.webp` (`linha-lado-a-lado-390-ecra.png`). Não há forma de a confundir com o mesmo modelo noutra cor: a composição, a ordem e os componentes são outros. O diagrama lê-se a 360 px (os nomes ficam com ~16,5 px depois de escalar).

## Para quem é

- **Para quem:** clínicas e equipas (duas pessoas ou mais), e quem quer um site que oriente: quem faz o quê, quando há vaga e como se chega.
- **Com uma pessoa só,** também funciona (ver «Como se gera o diagrama»), mas perde o melhor: as várias linhas.
- **O gosto no /comecar:** responde a **«Em boas mãos»** (clareza, organização). Proponho pô-la em primeiro quando é uma clínica (`tipo: clinica` ou equipa com 2 pessoas ou mais) e em segundo nos outros casos. Em segundo plano, responde a **«Com energia»**, com cores vivas.
- **Três palavras para a proposta:** *Clara, Orientada, Precisa*.
- **A diferença para a Mosaico,** que também tem blocos de cor e grotesco: a Mosaico é uma grelha de azulejos com padrões. A Linha não tem padrões nem blocos. Tem linhas, estações, painéis escuros de informação e números tabulares.

## Os componentes próprios

Nenhum destes existe nas quatro famílias de hoje nem na primeira ronda de maquetes (Carta, Noite e Luz, rejeitada e apagada).

1. **O diagrama da rede** (abertura): SVG gerado com uma linha por profissional, o feixe de linhas paralelas, a cápsula de correspondência da clínica e o ramal para o Online. Há uma versão vertical (telemóvel) e outra horizontal (computador).
2. **A placa do terminal:** o nome da clínica numa placa branca com rebordo, com a faixa das cores das linhas no topo.
3. **O painel de partidas:** escuro, com colunas Hora, Dia, Com e Onde. As horas vão em palhetas, um dígito em cada, com o corte a meio. O selo das vagas é o estado do serviço.
4. **As insígnias de linha:** um círculo com a letra de quem, usado em todo o lado (painel, horário, áreas, tarifário, sinalética, contactos e rodapé).
5. **«Com quem?» é escolher a linha:** botões com a insígnia e o nome, e, por baixo, o horário por dia, com pastilhas de hora com o rebordo da cor da linha e «Online» quando o é.
6. **A espinha do percurso:** a linha vertical liga todas as secções. Cada secção é uma estação: o marcador de correspondência em cima da linha e o nome numa placa escura. A espinha começa e acaba com uma barra de terminal.
7. **A sinalética de orientação** (Para quem): uma placa escura com setas. Crianças leva a S, Adultos a J e P, Grávidas a S, Desportistas a P. Cada linha leva à linha da pessoa.
8. **Cada pessoa é uma linha** (A equipa): a fotografia com o aro da cor dela é a estação de origem. A linha desce pelo texto e pelas áreas (as estações) e acaba num terminal com «Horas livres da Joana». No computador, são três linhas paralelas.
9. **As áreas como estações da espinha:** tiques na própria linha do percurso. Ao lado de cada área, as correspondências (as insígnias de quem a acompanha) e o texto.
10. **O tarifário:** uma tabela com moldura e cabeçalho em placa, os preços grandes em números tabulares, a «zona» (Na clínica / Na clínica e online) e as insígnias de quem faz cada consulta.
11. **As paragens numeradas:** o sinal «O caminho até à consulta» e os marcadores de 1 a 4 na espinha.
12. **A ficha de acesso** (Chegar):
    - a morada;
    - um mini-diagrama a pé (Metro · · · 5 min a pé · · · Clínica, com o tracejado dos transbordos a pé dos mapas);
    - pictogramas em SVG para o Metro, os Autocarros, o Estacionamento e «Na clínica» (o elevador);
    - a fotografia da sala com legenda por baixo.
13. **Os bilhetes:** a primeira consulta e o seguimento num bilhete com canhoto, picotado e meias-luas.
14. **O ramal Online:** a linha P sai da espinha a 45° e acompanha a secção das consultas online.
15. **A ligação a outra rede** (Quando não somos a resposta certa): uma caixa tracejada com uma seta a sair, «Encaminhamos».
16. **O painel de informação da estação** (Contactos): a barra escura com a cápsula, «Clínica · Bonfim», as insígnias e «e online»; depois Morada, Telefone, WhatsApp, Email, Horário, Metro e Respostas, e os botões.
17. **O rodapé como legenda do mapa:** os profissionais aparecem com a insígnia, como numa legenda. O conteúdo legal é o de sempre, inteiro.
18. **A barra fixa como mini-painel:** «Próxima hora livre: Ter. 10 nov. · 10:00» com a insígnia J, e «Marcar consulta».
19. **A faixa de aviso de serviço:** amarela, com o triângulo, para as férias.

**O conteúdo obrigatório está lá todo:**
- as secções `inicio horarios para-quem ajuda equipa consultas caminho primeira-consulta como-trabalho online sobre quando-nao textos perguntas contactos`, cada uma com o `h2 id="t-<id>"` (o `inicio` com o `h1`);
- o selo das vagas, o aviso de férias, as horas livres com quem, os serviços com a duração e o preço, as perguntas, os contactos com o botão de marcar, a barra fixa e o rodapé legal;
- não há caixa de crise.

**As paragens do caminho são as secções que já existem:**

| Paragem | Secção |
|---|---|
| 1 · Marcar | `horarios` (o «Com quem?» e o horário completo) |
| 2 · Chegar | `caminho` (o espaço: o «como chegar» e a fotografia) |
| 3 · A primeira consulta | `primeira-consulta` |
| 4 · O acompanhamento | `como-trabalho` |

## As letras

- **Barlow** no texto (400, 500, 600 e 700) e **Barlow Semi Condensed** nas placas, no painel, nos números e nos títulos (500, 600 e 700). As duas são OFL, de Jeremy Tribby.
  - A Barlow vem da sinalética e das matrículas da infraestrutura pública da Califórnia, perto do DIN. Tem números tabulares, confirmados no navegador.
  - Nenhuma família de hoje a usa: a Instrument Sans está na Mosaico e na Editorial, e a Figtree na Atelier e na Essencial.
  - A página toda usa `font-variant-numeric: tabular-nums`, para as horas e os preços ficarem em coluna.
- **Para guardar no projeto** (em `app/modelos/sites/letras/`, com a licença, como as outras):
  - `barlow-400`, `barlow-600`, `barlow-semi-condensed-600` e `barlow-semi-condensed-700`, cada uma com o subconjunto latino e o «-ext»;
  - o 500 e o 700 da Barlow podem cair: o 500 vira 400 e o 700 vira 600.
- **A alternativa sem ficheiros novos** seria a Instrument Sans que já existe. Testei e o ficheiro local não tem o eixo de largura (não há versão estreita), e é a letra do texto da Mosaico. Perdia-se a identidade de sinalética.

## A paleta e os contrastes

Todas as cores são variáveis em `:root`, e não há nenhuma cor escrita fora delas (confirmado por script). O contraste é calculado com a fórmula WCAG 2.x pelo script `contraste.cjs`, que lê o `:root` do `linha.html`.

| Variável | Cor | O que é |
|---|---|---|
| `--fundo` | `#F6F5F0` | o papel do mapa |
| `--superficie` | `#FFFFFF` | cartões, placa do terminal, tarifário |
| `--texto` | `#14171C` | quase preto |
| `--texto-suave` | `#4A515B` | |
| `--acento` | `#0E6B52` | a espinha, os botões, as ligações (verde, do matiz 160 da clínica) |
| `--sobre-acento` | `#FFFFFF` | |
| `--linha` | `#D8D8D0` | só filetes decorativos |
| `--linha-1` | `#1D59B5` | J, Joana (azul) |
| `--linha-2` | `#BF3F0C` | P, Pedro (laranja-tijolo) |
| `--linha-3` | `#7A3696` | S, Sofia (roxo) |
| `--sobre-linha` | `#FFFFFF` | a letra das insígnias |
| `--placa` | `#14171C` | as placas das estações e o cabeçalho do tarifário |
| `--sobre-placa` | `#FFFFFF` | |
| `--painel` | `#13181E` | painel de partidas, sinalética, barra fixa |
| `--painel-2` | `#252C35` | as palhetas e os filetes do painel |
| `--sobre-painel` | `#F2F1EC` | |
| `--painel-suave` | `#A9B2BD` | os rótulos do painel |
| `--painel-hora` | `#FFC94D` | as horas (âmbar) |
| `--vagas` | `#5AD68F` | o ponto do estado das vagas |
| `--aviso` | `#FFD23F` | a faixa de aviso |
| `--sobre-aviso` | `#14171C` | |
| `--foco` | `#14171C` | o contorno do foco nas zonas claras |
| `--foco-escuro` | `#FFC94D` | o contorno do foco nos painéis escuros |

As cores das linhas só se usam como gráfico (linhas, círculos, rebordos), nunca em texto pequeno. A letra das insígnias é branca, por isso cada cor de linha tem de dar ≥ 4,5:1 com o branco, e então dá também ≥ 3:1 com o fundo.

**Texto (≥ 4,5:1):**

| Par | Contraste |
|---|---|
| `--texto` no fundo / nos cartões | 16,46 / 17,96 |
| `--texto-suave` no fundo / nos cartões | 7,34 / 8,02 |
| `--acento` (ligações) no fundo / nos cartões | 5,93 / 6,47 |
| Texto do botão (`--sobre-acento` no `--acento`) | 6,47 |
| Letra das insígnias J / P / S | 6,67 / 5,34 / 7,51 |
| Texto do painel / rótulos do painel | 15,78 / 8,32 |
| Horas no painel / nas palhetas | 11,65 / 9,20 |
| Texto nas palhetas e no painel ao passar o rato | 12,46 |
| Texto do aviso | 12,44 |
| Nome nas placas | 17,96 |
| Nome na placa ainda por acender (movimento) | 8,02 |
| Botão escolhido do «Com quem?» | 17,96 |
| Próxima hora na barra fixa | 11,65 |

**Gráficos, ícones e foco (≥ 3:1):**

| Par | Contraste |
|---|---|
| A espinha | 5,93 |
| Linhas J / P / S no fundo | 6,11 / 4,89 / 6,88 |
| Linhas J / P / S nos cartões | 6,67 / 5,34 / 7,51 |
| Ponto das vagas no painel | 9,73 |
| Aro das insígnias no painel | 15,78 |
| A placa no fundo | 16,46 |
| Foco no fundo / nos cartões | 16,46 / 17,96 |
| Foco nos painéis escuros / na navegação | 11,65 / 11,73 |
| Marcador por acender | 7,34 |
| Contorno dos botões do «Com quem?» | 7,34 |

**Todos os pares passam.**

## O movimento

Tudo em CSS e sem scripts.

- O que é por tempo fica dentro de `@media (prefers-reduced-motion: no-preference)`.
- O que se liga ao scroll fica também dentro de `@supports (animation-timeline: view())`.
- **Sem suporte ou com «reduzir movimento»,** tudo fica parado e completo: a espinha inteira, as estações acesas, as horas no lugar e nenhum comboio.
- Os estados de partida nunca escondem texto. Uma placa por acender tem o fundo `--texto-suave`, com o branco a 8,02:1. Só se usa `scaleX`/`scaleY` nas linhas, `rotateX` nas horas e cor. Não há `translateX`, por isso nada passa da largura.

| O que mexe | Onde | Como |
|---|---|---|
| **A espinha desenha-se ao descer** | `.percurso::before` | `scaleY` de 0 a 1 a partir do topo, ligado à `view-timeline` do percurso (`entry 10%` → `exit 25%`). A ponta acompanha a leitura, entre ~90 % e ~75 % da altura do ecrã, e as estações acendem logo depois de ela passar |
| **As estações acendem quando entram** | o marcador e a placa de cada secção | o marcador cresce (de 0,6 a 1) e o aro passa de cinzento a quase preto; a placa passa de `--texto-suave` a `--placa`. Ligado à `view-timeline` da secção (`entry 25%` → `entry 50%`), quase ao mesmo tempo que a ponta da espinha lá chega |
| **Os tiques das áreas** | `.areas li::before` | crescem a partir da espinha (`scaleX`) quando a linha chega (`cover 22%` → `cover 32%`) |
| **As linhas da equipa** | a linha de cada pessoa e as suas estações | a linha desenha-se de cima para baixo e as estações acendem |
| **As horas a virar ao aparecer** | as pastilhas do horário (paragem 1) | `rotateX` de −90° a 0 ao entrarem no ecrã |
| **O comboio** (por tempo) | o diagrama do topo | um ponto branco percorre cada linha até à clínica, e o da P segue até ao Online. É uma cópia de cada linha com `pathLength="100"` e um traço de comprimento quase 0 com ponta redonda, a andar por `stroke-dashoffset`, em 7 a 8 s, desfasado por linha |
| **As horas a virar ao abrir** (por tempo) | as palhetas do painel de partidas | dígito a dígito e linha a linha, como um painel Solari |
| **O estado das vagas** (por tempo) | o ponto verde do painel | pulsa devagar |
| **A placa presa** (sticky; não é animação) | a cabeça de cada secção | no telemóvel com ≥ 600 px de altura, a placa e o marcador ficam presos em cima enquanto o conteúdo da secção passa por baixo, numa faixa com o fundo sólido. O marcador desliza pela espinha («está aqui»). No computador, a placa fica presa na coluna da esquerda |

**Verificado no Edge do projeto:**
- `CSS.supports('animation-timeline: view()')` é verdadeiro;
- a descer em passos de 300 px, nenhuma placa, pastilha, fotografia ou área a meio do ecrã fica apagada ou por acender;
- no fim, a espinha está a `scaleY(1)`;
- `scrollWidth` é igual à largura a 360 e a 390, com e sem movimento.

**Onde não funciona:** no Chrome e no Edge funciona. No Safari, só nas versões mais recentes; no Firefox, ainda atrás de uma opção. Nesses, fica parado e completo.

## Como se gera o diagrama para outro site

O diagrama sai dos dados da equipa, sem desenho à mão.

**A regra base:**
- n insígnias em colunas iguais;
- cada linha desce, vira a 45°, anda na horizontal se precisar, vira outra vez a 45° e entra no feixe;
- o feixe tem linhas paralelas com um passo de 16 (traço de 10, folga de 6) e fica centrado;
- a cápsula de correspondência atravessa o feixe e tem a largura de 16·(n−1)+26;
- as linhas de quem dá consultas online saem da cápsula em feixe e viram a 45° para a estação «Online».

**No telemóvel** (viewBox com 358 de largura; escala com o ecrã):
- coluna i: `x = 24 + i·252/(n−1)`;
- centro do feixe `c = 150`, e a linha i entra em `c + (i − (n−1)/2)·16`.

As linhas da esquerda viram para a direita e as da direita para a esquerda. Quando há várias do mesmo lado, as horizontais ficam a 16 px umas das outras (a de fora mais acima), como as linhas paralelas dos mapas, e nunca se cruzam.

**No computador** é a mesma rede rodada: as insígnias numa coluna à esquerda, o feixe na horizontal e a cápsula na vertical.

**Os casos:**

| Caso | Como fica |
|---|---|
| **Um profissional sozinho** | Não há feixe nem cápsula de correspondência. A insígnia (ou a fotografia) desce em linha reta até à estação terminal «Consultório · bairro» e, se der consultas online, segue a 45° para «Online». A espinha, as placas, o painel e o resto não mudam. A insígnia leva a inicial dele, ou o monograma |
| **Só online** | O terminal é a estação «Online» (a cápsula leva esse nome) e não há «Clínica». A paragem «Chegar» passa a «Ligar-se» (o «como funciona online»), o painel diz «Online» em todas as linhas e a coluna Onde desaparece |
| **Quatro profissionais** | Quatro colunas a 84 px. Os nomes próprios só cabem ao lado da insígnia até ~50 px: se o nome for maior, vai para baixo da insígnia, em duas linhas. Com cinco ou mais, as insígnias ficam sem nome e há uma legenda por baixo do diagrama (insígnia → nome), como nos mapas |

**As letras das insígnias:** a inicial do nome próprio. Se duas se repetirem, usam-se as duas iniciais (nome e apelido), com a letra a 0,46 do diâmetro.

**As cores das linhas:**
- em OKLCH, com L ≈ 0,50 e croma ≈ 0,15, a partir do `matiz` do site;
- os tons ficam espalhados a 360°/n e afastados do acento, que continua a dar a espinha e os botões;
- o gerador baixa o L até cada cor dar ≥ 4,5:1 com o branco (a letra da insígnia) e confirma que duas linhas não ficam parecidas (distância mínima, como no `paleta.js`);
- o amarelo e os verdes claros nunca passam: só com a letra preta e um aro, e por isso ficam de fora.

## No cartão de proposta do «Experimenta» (150 × 80 px)

- À esquerda, três traços de cor grossos (5 px) que descem e se juntam numa pequena cápsula branca com rebordo escuro.
- À direita, uma tira escura de painel com «10:00» em âmbar, em números tabulares, e uma insígnia.
- Em baixo, o nome **Linha** e as três palavras: *Clara, Orientada, Precisa*.

Lê-se a esta escala porque é feito de linhas grossas e de um bloco escuro com um número. Mesmo ao lado da Mosaico, não se confunde: a Mosaico é um bloco de cor e azulejos, a Linha é um traço e um painel.

<svg width="150" height="80" viewBox="0 0 150 80" xmlns="http://www.w3.org/2000/svg">
  <rect width="150" height="80" rx="8" fill="#F6F5F0"/>
  <path d="M14 8V20L24 30H30L38 38V52" fill="none" stroke="#1D59B5" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M46 8V52" fill="none" stroke="#BF3F0C" stroke-width="5" stroke-linecap="round"/>
  <path d="M78 8V20L68 30H62L54 38V52" fill="none" stroke="#7A3696" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M46 52V62L40 68H22" fill="none" stroke="#BF3F0C" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="31" y="45" width="30" height="13" rx="6.5" fill="#FFFFFF" stroke="#14171C" stroke-width="2.5"/>
  <rect x="92" y="14" width="50" height="40" rx="5" fill="#13181E"/>
  <text x="117" y="40" text-anchor="middle" font-family="Barlow Semi Condensed, sans-serif" font-weight="700" font-size="16" fill="#FFC94D">10:00</text>
  <circle cx="117" cy="62" r="6" fill="#1D59B5"/>
</svg>

## O que falta decidir

**Decidido a 9/11/2026:** as respostas estão no `LEIA-ME.md` desta pasta, em «Decidido a 9/11/2026».

1. **Campos novos por profissional.** Hoje o JSON não diz quem dá consultas online nem para quem é cada pessoa. Na maquete:
   - a linha P vai ao Online por exemplo (a frase «Com Pedro Exemplo, por videochamada» é inventada);
   - a sinalética do «Para quem» foi ligada à mão a partir do «sobre» de cada pessoa.

   Para gerar, são precisos «Dá consultas online?» e «Para quem» em cada pessoa. Também se pode tirar o «Para quem» das áreas, com uma tabela área → público.
2. **Um horário ou dois.** A abertura tem o painel curto (4 horas, as mais cedo) e a paragem 1 tem o horário completo com o «Com quem?». O motor (`site.js`) teria de preencher os dois, e filtrar só o de baixo. Outra opção: o «Com quem?» no próprio painel do topo, e a paragem 1 só com o «como marcar».
3. **Os títulos das paragens.** «Chegar» no lugar do título do espaço, e «O acompanhamento» no lugar de «Como trabalhamos». Confirmar que a voz de cada profissão aceita (na fisioterapia e na terapia da fala são «sessões»: «A primeira sessão»).
4. **A ficha de acesso.** Os transportes vêm hoje em texto livre (`comoChegar`). Para os pictogramas e o caminho a pé, é preciso um campo com o tipo, o nome e os minutos a pé.
   - Os autocarros da maquete são inventados e estão marcados «Exemplo».
   - O metro do Campo 24 de Agosto vem do JSON.
   - Não pus as letras nem as cores das linhas reais do Metro do Porto, para não usar a imagem deles.
5. **Quantas peças escuras.** Painel, sinalética, placas, cabeçalho dos contactos e barra fixa. É a identidade (sinalética), mas num site com poucas secções pode pesar. A alternativa é placas claras com rebordo escuro, com o escuro só no painel e na barra.
6. **A cor da espinha:** o acento (verde, como está), ou preto, deixando a cor só às linhas das pessoas.
7. **A placa presa no telemóvel** tira ~64 px ao ecrã enquanto se lê a secção (e há a barra fixa em baixo). Está só com ≥ 600 px de altura. Fica, ou só no computador?
8. **As letras novas:** Barlow e Barlow Semi Condensed (4 ficheiros), ou ficar com a Instrument Sans.
9. **As fotografias da equipa.** O exemplo da nutrição não tem fotografias (o site mostra iniciais): usei `equipa-ana`, `equipa-bruno` e `equipa-carla` do marketing para a Joana, o Pedro e a Sofia, os nomes do JSON. Sem fotografia, a estação de origem de cada linha é a insígnia em grande.
10. **O primeiro ecrã a 390×844** mostra o aviso, o diagrama, o terminal e três linhas do painel; a quarta e o botão ficam por baixo da barra fixa, que já tem «Marcar consulta». Se se quiser o botão do painel no primeiro ecrã, tira-se a linha dos rótulos (Hora, Dia, Com, Onde) no telemóvel ou mostram-se só três horas.
11. **O nome e o lugar no /comecar:** «Linha», as três palavras e a ordem em `ORDEM` (proposta: em primeiro no «Em boas mãos» quando é uma clínica).
