# Mesa: a mesa posta e a comida da época

Maquete de uma família nova para a nutrição, com o exemplo da Joana (nutricionista no Porto, Bonfim, e online, a trabalhar sozinha). Os textos, os serviços, as áreas e as perguntas são os de `app/modelos/exemplos/nutricao.json`, passados para o singular; a cédula é a da Joana na equipa desse JSON (0000N). Abre-se com dois cliques e não tem scripts. A Aleo vem do Google Fonts, por isso é preciso internet para a ver como deve ser.

| Ficheiro | O que é |
|---|---|
| `mesa.html` | o site inteiro. As fotografias vêm do projeto por caminhos relativos, por isso tem de ficar nesta pasta |
| `mesa.html#sem-retrato` e `#sem-vagas` | os outros casos do primeiro ecrã (ver «A abertura e os seus casos») |
| `capturas/mesa-390-ecra.png` e `mesa-390-inteira.png` | o telemóvel (390 × 844) |
| `capturas/mesa-1280-ecra.png` e `mesa-1280-inteira.png` | o computador (1280 × 800) |
| `capturas/mesa-lado-a-lado-390-ecra.png` | o primeiro ecrã ao lado das quatro famílias de hoje e das três maquetes aprovadas (Caderno, Sala e Movimento) |

**As capturas:**
- os dois primeiros ecrãs têm o movimento ligado e foram tirados depois de a chegada acabar: o prato já está servido e, no telemóvel, a barra de marcar está escondida, porque o botão da abertura está à vista;
- as páginas inteiras estão paradas (com «reduzir movimento») e completas.

**As fotografias** (todas do Pexels, com os créditos nos `CREDITOS.md`):
- o retrato da Joana: `marketing/fonte/fotografias/equipa-ana.jpg`;
- a mesa vista de cima, em «Como trabalho»: `marketing/fonte/fotografias/fruta-e-legumes.jpg`;
- o consultório: `app/modelos/exemplo-nutricao/nutricao-exemplo-1.jpg`.

## A direção

O site é uma mesa posta, vista de cima, como quem se senta para comer. A metáfora sai do mundo da nutrição sem passar pelas dietas: a mesa, a loiça, a despensa, as receitas, o mercado e o calendário da fruta e dos legumes. Não há números de calorias, balanças, corpos, «antes e depois», promessas nem testemunhos. Há só a comida, a mesa e o consultório.

**O que muda em relação às outras não é a cor, é a composição.** A Mesa abre assim, no telemóvel:
1. a barra da toalha: duas riscas de tomate, de ponta a ponta, como a bainha de uma toalha de linho;
2. **a mesa posta**, num desenho de traço fino que ocupa a largura toda:
   - em cima, à esquerda, o retrato da Joana numa moldura redonda, no sítio onde estaria o copo ou o prato do pão;
   - em cima, à direita, **o cartão de lugar** com o nome e «Nutricionista», como os que marcam o lugar à mesa (a dobra em cima);
   - ao meio, **o prato**, visto de cima: a aba com uma risca de tomate e o covo; lá dentro, as três partes do prato equilibrado (metade de hortícolas, um quarto de cereais e um quarto de leguminosas), nas cores do mercado, cada uma com o seu desenho (folhas e ervilhas; grãos; feijões);
   - à esquerda, o garfo em cima do guardanapo dobrado; à direita, a faca;
3. a linha das vagas: um ponto e «Aceito novos pacientes · ver horas»;
4. a frase de abertura (o `h1`), o botão «Marcar consulta» e «Ligar»;
5. o aviso de férias.

No computador, o texto fica à esquerda (a frase, a apresentação, os botões, as vagas e o aviso) e a mesa posta à direita, com 520 px. O topo tem a morada («Rua do Exemplo, 30 · 2.º andar · Porto (Bonfim)») e o menu.

**A geometria do primeiro ecrã.** O desenho mede 358 × 350 unidades e cresce com a largura; o retrato e o cartão de lugar são HTML, postos nas mesmas coordenadas (em %), e as letras do cartão crescem com a cena (`cqw`). Assim, a 360, a 390 e a 1280 px, nada se mexe em relação ao resto. Confirmado por um script, em unidades do desenho:
- os círculos são todos concêntricos: o prato tem raio 124, a risca 116, o covo 100 e as partes 88;
- entre as partes há 8 de intervalo, com as divisórias retas, e até ao covo há 12 de folga;
- cada desenho fica dentro da sua parte: o pior fica a 6,9 do bordo e a 8,3 das divisórias (medido com a caixa de cada forma, já rodada, que é maior do que a forma);
- nenhum objeto toca noutro:
  - o cartão fica a 18 do prato e a 51 do retrato;
  - o retrato fica a 29 do prato e a 21 do guardanapo;
  - o guardanapo fica a 12 do prato;
  - a faca fica a 11 do prato e a 12,5 da borda;
- o garfo tem quatro dentes iguais (3 de largura, com fendas de 2), e as riscas do guardanapo ficam abaixo da ponta do cabo;
- o nome cabe no cartão a 360 px (146 px de nome num cartão de 170).

## A abertura e os seus casos

| Caso | Na moldura | As vagas |
|---|---|---|
| Com retrato (o normal) | o retrato, recortado no rosto | «Aceito novos pacientes · ver horas», com um ponto azeitona, que leva às horas livres |
| `#sem-retrato` | as iniciais («JE») na letra dos títulos, no papel da moldura | igual |
| `#sem-vagas` | o retrato | «Lista de espera · contactos», com o ponto a traço, que leva aos contactos |

**O retrato:** a fotografia é ampliada para se ver da testa aos ombros, com o rosto ao centro do círculo (a janela de 700 × 700 px a partir de 150, 250 do original de 1000 × 1500). No motor, como na Sala, o foco e a proporção vêm do `.json` da fotografia, como variáveis.

## A revisão (duas voltas)

**As perguntas:**
- *«Alguém confunde o primeiro ecrã com outra família?»* Não. Ver `mesa-lado-a-lado-390-ecra.png`: é o único primeiro ecrã com um desenho de uma mesa posta, e o prato ocupa metade do ecrã. Como na Sala, o nome e a cara estão em cima, mas trocados de lado, sem porta, e o nome está num cartão de lugar, não numa placa. A Atelier também tem formas redondas, mas são blocos de cor lisa, sem traço.
- *«Parece o site de uma nutricionista de confiança, de uma marca de comida ou de dietas?»* De uma nutricionista de confiança:
  - a cara da Joana e «Nutricionista» estão no primeiro ecrã; a cédula está no «Sobre mim» e no rodapé;
  - o prato é o prato equilibrado das campanhas de saúde, sem números, sem porções medidas e sem nada riscado;
  - as cores são as do mercado, mas baixas (azeitona, trigo, tomate e beterraba, em tons claros dentro do prato);
  - a letra dos títulos é firme (uma egípcia com os cantos suaves), e o texto corrido é a Figtree;
  - não há logótipos, preços nos frascos, «receitas» de marketing nem fotografias de pratos feitos.
  
  Os pontos em que pode escorregar são o xadrez da toalha (para uma tasca) e o papel pardo (para uma mercearia ou uma marca). Por isso o xadrez é muito leve (1,03:1 por faixa) e o papel pardo só aparece em duas peças: o saco dos contactos e a argola do calendário.
- *«A geometria está limpa?»* Sim: ver as medidas em «A direção». Confirmado também a 2,5× (o desenho é vetorial).
- *«Há quebras feias, sobreposições ou cortes?»* Revisto a 360, 390 e 1280 px: a frase de abertura parte-se em «Nutrição para comer / bem sem complicar, / no Porto e online.»; os rótulos dos frascos partem-se ao meio («Alimentação / saudável», «Gravidez e / amamentação»); nenhuma palavra com hífen se parte.

**Corrigido na primeira volta** (depois das primeiras capturas):
- o xadrez da toalha estava forte de mais (4,5 % por faixa) e lia-se como uma toalha de piquenique; passou a 2,6 %;
- no calendário, «couve-galega» partia-se no hífen, na lista e nos destaques; as palavras com hífen ficaram inteiras (`white-space: nowrap`);
- no computador, «A primeira consulta» ficava centrada e fora do alinhamento das outras secções;
- as fibras do papel pardo pareciam riscos; passaram de 7 % a 4,5 %;
- as perguntas pareciam um acordeão comum, com uma faixa de cor à esquerda; passaram a cartões dobrados (ver «Os componentes próprios»);
- nas fichas, «Duração» passou a «Tempo», como numa receita, e o nome da consulta ganhou o filete duplo da cor da ficha.

**Corrigido na segunda volta** (o primeiro ecrã ampliado e o movimento a meio):
- as riscas do guardanapo passavam por baixo da ponta do garfo; desceram;
- as rodelas (dois círculos, um dentro do outro) liam-se como alvos ou olhos; passaram a ervilhas, de três em três;
- um grupo de ervilhas ficava a 3 unidades do bordo da sua parte; mudou de sítio, e o script passou a confirmar todos os desenhos;
- o calendário é mais alto do que o ecrã do telemóvel e ainda estava a virar quando chegava a meio do ecrã; a viragem passou a contar em px desde que a folha entra;
- no computador sobrava quase um ecrã de toalha vazia por baixo da abertura; agora o título dos horários já espreita no primeiro ecrã;
- no computador, os seis destaques do calendário, em colunas de 60 px, partiam «Couve-galega»; as colunas passaram a vir da largura da folha (`@container`): três por linha numa folha estreita, seis a partir de 600 px. No computador, a folha ocupa dois terços da secção.

## Para quem é e a que gosto responde

É para a **nutrição**, de quem trabalha sozinho ou num consultório pequeno, e para quem quer parecer próximo, prático e de confiança, a falar de comida de todos os dias e não de dietas. O prato e o calendário da época são da profissão: nas outras profissões, a Mesa não faz sentido.

No /comecar responde ao gosto **«Em casa»** (é quente e caseira), e em segundo plano a «Em boas mãos» (é sóbria e tem a cara e a cédula à vista). No «Com energia» fica a meio, pelas cores do mercado. Três palavras para a proposta: *Acolhedora, Prática, Da época*.

**Proposta de ordem** na nutrição (`ORDEM` em `lib/sites/identidade/propostas.js`, que passaria a poder ter uma ordem por profissão):

| Gosto | Ordem na nutrição |
|---|---|
| `casa` | mesa, atelier, caderno, sala, essencial, editorial, mosaico |
| `maos` | essencial, mesa, sala, editorial, atelier, mosaico, caderno |
| `energia` | mosaico, mesa, caderno, atelier, essencial, editorial, sala |

Nas outras profissões, a Mesa não aparece (o registo da família diria `profissoes: ['nutricao']`).

## Os componentes próprios

Nenhuma das outras famílias (nem das maquetes) tem estes dez:

1. **A mesa posta** (a abertura): o prato visto de cima, com a aba, a risca de tomate e o covo, dividido como o prato equilibrado e com um desenho em cada parte; o garfo no guardanapo dobrado (com a bainha picotada e as duas riscas) e a faca com o gume virado para o prato. Tudo em SVG, em traço fino.
2. **O cartão de lugar e a moldura redonda:** o nome e «Nutricionista» num cartão com a dobra em cima, e o retrato numa moldura redonda de papel, no lugar do copo. Sem retrato, as iniciais.
3. **As horas livres como cartões de lugar, num caminho de mesa:** cada hora é um cartão de lugar pequeno (com a dobra), numa fila por dia; o caminho de mesa tem a barra da toalha nas duas pontas e o horário da semana no fundo.
4. **Os frascos da despensa** (Como posso ajudar): um frasco por área, com a tampa de rosca numa cor do mercado, o vidro com um brilho e o rótulo de papel, que é o título (`h3`) da área. O texto da área fica por baixo.
5. **As fichas de receita** (Consultas): o nome da consulta com um filete duplo da cor da ficha; o quadro «Tempo | Preço», como o de uma receita; e «Inclui», como os ingredientes, com uma pinta da cor da ficha e as linhas pontilhadas.
6. **O calendário da época** (em Textos): a argola de papel pardo com dois furos e o picotado; os meses à volta (out. · **nov.** · dez.); «Da época, em **novembro**»; seis produtos desenhados em traço fino (castanha, dióspiro, romã, tangerina, abóbora e couve-galega), as listas da fruta e dos hortícolas e a fonte. Por baixo, as folhas dos meses seguintes.
7. **Os cartões de receita dobrados** (Perguntas frequentes): fechado, o cartão tem o vinco em cima (o papel arredonda e escurece junto à dobra) e, por baixo, vê-se a borda da outra metade; aberto, a dobra fica marcada a tracejado e a resposta aparece na metade de dentro, com uma sombra leve junto ao vinco. Cada pergunta tem uma pinta da cor do mercado.
8. **O saco de papel pardo** (Contactos): o corte em dentes de serra em cima (uma máscara em CSS), a aba dobrada, as fibras, o carimbo da mercearia com o nome (em beterraba, com o filete duplo e ligeiramente rodado) e a etiqueta de papel colada com o telefone, o WhatsApp e o email. Por baixo, a morada e o horário.
9. **A toalha aos quadrados e a sua barra:** o xadrez muito leve em toda a página (faixas de 22 px que se cruzam) e as duas riscas de tomate, que se repetem no topo, nas pontas do caminho de mesa, no guardanapo e no começo do rodapé.
10. **Os desenhos vistos de cima:** o portátil aberto e a chávena com o pires (Consultas online) e a fotografia da mesa, também vista de cima (Como trabalho). O «Como trabalho» tem os passos numerados em círculos, como num modo de preparar.

E ainda:
- **o rodapé**, que começa com a barra da toalha e tem os dados legais num fundo liso;
- **os destaques do calendário**, desenhados para esta família (um ícone por produto, com o traço e uma cor clara do mercado).

## O movimento

Tudo em CSS, sem scripts. Só sem «reduzir movimento» (`@media (prefers-reduced-motion: no-preference)`), e o que está ligado ao scroll fica dentro de `@supports (animation-timeline: view())`. Sem o suporte, ou com «reduzir movimento», tudo aparece parado e completo.

**À chegada**, com o tempo, em cerca de 2,4 segundos: o prato serve-se. As três partes crescem do centro do prato para fora, uma a uma (os hortícolas, os cereais e as leguminosas), e depois aparecem os desenhos de cada parte.

**Ao descer**, ligado ao scroll:

| Onde | O que mexe |
|---|---|
| As horas livres | os cartões de lugar de cada dia assentam, um depois do outro (descem 8 px e aparecem) |
| Os frascos | sobem para a mesa, um a um |
| As fichas de receita | pousam, vistas de cima: vêm um pouco maiores e mais altas, como mais perto de quem olha, e a sombra encolhe até ficarem na mesa |
| O calendário | vira para o mês: a folha desce da argola (de −68° a 0°, com perspetiva) |
| As perguntas, o texto e o bilhete do «Quando não» | sobem um pouco e aparecem |
| O saco | pousa |
| A barra de marcar (telemóvel) | sai de baixo enquanto o botão da abertura está no ecrã e volta quando ele sai |

**As regras:**
- cada animação acaba quando a peça chega mais ou menos a meio do ecrã; o calendário, que é mais alto do que o ecrã do telemóvel, acaba quando o topo da folha chega a meio. Confirmado por script, peça a peça: com o centro a meio do ecrã, todas estão opacas e sem transformação; no fim da página também;
- só há deslocações pequenas (até 22 px) e uma escala de 2,5 %;
- nada passa da largura: confirmado a percorrer a página de meio em meio ecrã, com o movimento ligado e parado, a 360, 390 e 1280 px;
- **com «reduzir movimento»**, a barra de marcar também se esconde enquanto o botão da abertura está à vista, mas sem deslizar (só `visibility`). Sem o suporte de `animation-timeline`, fica sempre, como no motor sem o script.

## As letras

| Para quê | Letra | Pesos |
|---|---|---|
| Títulos, a frase de abertura, o nome no cartão, os rótulos dos frascos, os preços, o mês e o carimbo | **Aleo** (OFL, de Alessio Laiso), uma egípcia de cantos suaves: simpática, mas firme | 400, 500, 600 e 400 itálico |
| Texto corrido, horas, dados e rodapé legal | **Figtree** (OFL), que já existe no projeto | 400 a 700 (variável) |

**Na maquete:**
- a Aleo vem do Google Fonts;
- a Figtree vem dos ficheiros do projeto, por caminho relativo (`../../app/modelos/sites/letras/figtree-v1.woff2` e o `-ext`).

**Porque a Aleo:** nenhuma família usa uma egípcia. A Editorial tem a Newsreader, a Atelier a Fraunces, a Sala a Spectral, o Movimento a Manrope e o Caderno a Fredoka. A Aleo lembra as fichas e os livros de cozinha sem ser letra de marca, e os números (os preços, a cédula) leem-se bem.

**Para o projeto ficariam em `app/modelos/sites/letras/`, com a licença:**
- `aleo-v1.woff2` e `aleo-v1-ext.woff2`: a Aleo é variável (pesos de 100 a 900) e pode ser recortada aos pesos de 400 a 600;
- `aleo-italico-v1.woff2`: só serve «Da época, em», no calendário. Para poupar o ficheiro, essa linha pode passar a direita, em `--tinta-suave`.

## A paleta e os contrastes

O contraste foi calculado com a fórmula WCAG (luminância relativa), por um script em Node que lê as cores do `:root` da maquete. As cores com transparência (o xadrez da toalha, as fibras do papel pardo) foram misturadas por cima do fundo antes da conta, e o pior caso é ficar em cima de duas camadas (onde as faixas do xadrez se cruzam, ou duas fibras).

| Variável | Cor | O que é | Contraste |
|---|---|---|---|
| `--toalha` | `#F5F0E6` | a toalha de linho cru, com o xadrez | |
| `--xadrez` | `rgb(132 112 62 / 0.026)` | as faixas do xadrez | 1,03:1 por faixa e 1,06:1 onde se cruzam (`#EFE9DD`) |
| `--papel` | `#FFFDF8` | as fichas, os cartões, o calendário, as perguntas, a etiqueta do saco | |
| `--papel-dobra` | `#F1EADC` | as dobras e o lado de dentro das perguntas | |
| `--pardo`, `--pardo-aba` | `#DCC7A2` `#CDB68D` | o papel pardo: o saco, a aba dobrada, a argola do calendário | |
| `--pardo-fibra` | `rgb(104 76 36 / 0.045)` | as fibras do papel pardo | 1,12:1 com duas fibras (`#D2BC97`) |
| `--rodape` | `#EDE5D6` | o fundo liso do rodapé legal | |
| `--tinta` | `#29251F` | o texto e os títulos | 13,4:1 na toalha; 12,6:1 no xadrez cruzado; 15,0:1 no papel; 12,7:1 na dobra; 12,2:1 no rodapé; 8,3:1 no pardo com fibras |
| `--tinta-suave` | `#5C5348` | o texto secundário | 6,6:1 na toalha; 6,3:1 no xadrez cruzado; 7,4:1 no papel; 6,3:1 na dobra; 6,0:1 no rodapé. **Não se usa no papel pardo** (lá daria 4,1:1): no saco, o texto secundário está na etiqueta de papel |
| `--azeitona` | `#55612A` | o botão de marcar e o ponto das vagas | o texto branco: 6,7:1 (9,1:1 com o rato, em `--azeitona-escura` `#434D1F`); o botão contra a toalha: 5,6:1 |
| `--azeitona-texto` | `#4D5824` | as ligações e o «online» das horas | 6,8:1 na toalha; 6,4:1 no xadrez cruzado; 7,6:1 no papel; 6,1:1 no rodapé |
| `--beterraba` | `#7A2E4E` | o mês do calendário e o carimbo do saco | 8,9:1 no papel; 4,9:1 no pardo com fibras |
| `--tomate` | `#B04A33` | a barra da toalha, a risca do prato, o ícone do aviso | 5,3:1 no papel; 4,5:1 no xadrez cruzado (ícone, mín. 3) |
| `--traco` | `#4F463B` | os desenhos de traço fino, os ícones e o ponto da «Lista de espera» | 7,7:1 no xadrez cruzado; 9,1:1 no papel; 5,6:1 no pardo; 8,3:1 no vidro; entre 5,4 e 6,6:1 nas cores claras do prato |
| `--trigo` | `#C9A24C` | as tampas dos frascos, a faixa da segunda ficha e as pintas | contra a toalha, as tampas dão 5,6:1 (azeitona), 2,0:1 (trigo), 4,5:1 (tomate) e 7,5:1 (beterraba); todas têm o contorno a `--traco` (7,7:1), por isso a de trigo também se distingue |
| `--azeitona-clara`, `--trigo-claro`, `--tomate-claro`, `--beterraba-clara` | `#CDD4AA` `#ECD8A2` `#EDBBA8` `#E5C7D2` | as partes do prato e o enchimento dos produtos do calendário | sem texto por cima; o contorno a `--traco` dá entre 5,4 e 6,6:1 |
| `--loica`, `--vidro`, `--vidro-brilho` | `#FFFFFF` `#F2F3EA` | o prato, o vidro dos frascos e o brilho | sem texto por cima (os rótulos são de papel) |
| `--linha`, `--linha-forte` | `#DCD1BE` `#A6977F` | filetes e contornos dos papéis | decorativos (2,4:1 e 2,8:1); os cartões das horas têm o texto, que os identifica |
| `--sombra`, `--sombra-leve` | com transparência | as sombras | decorativas |
| `--foco` | `#434D1F` | o anel do foco | 7,5:1 no xadrez cruzado; 8,9:1 no papel; 4,9:1 no pardo; 7,2:1 no rodapé |
| `--cheio` | `#000` | só para a máscara do corte do saco | não se vê |

**O que fica por cima do quê:**
- os blocos com mais texto estão em papel liso: as horas, as fichas, o calendário, as perguntas, o texto, a etiqueta do saco e o aviso; os dados legais estão num fundo liso, sem xadrez;
- os títulos e o texto das secções ficam em cima do xadrez, que é tão leve que todas as cores de texto passam no pior caso;
- no saco, o texto em cima do pardo é só a morada e o horário, a `--tinta` (8,3:1), e o carimbo, a `--beterraba` (4,9:1).

Nenhuma cor está escrita fora do `:root` (confirmado pelo script, que procura `#`, `rgb(` e `hsl(` no resto do ficheiro), e todas as variáveis do `:root` são usadas.

## O calendário da época

**Na maquete mostra-se novembro:**
- **fruta:** castanha, dióspiro, laranja, limão, maçã, pera, quivi, romã, tangerina e uva; e os frutos secos: noz, amêndoa e avelã;
- **hortícolas:** abóbora, acelga, agrião, aipo, alho-francês, batata-doce, beterraba, brócolos, cenoura, couve-de-bruxelas, couve-flor, couve-galega, couve-lombarda, espinafres, funcho, grelos, nabiças, nabo e rabanete;
- **os seis destaques desenhados:** castanha, dióspiro, romã, tangerina, abóbora e couve-galega.

**A fonte:**
- **o calendário de fruta e legumes da DECO PROteste**, «Fruta da época: calendário de frutas e legumes em Portugal» (atualizado a 24 de setembro de 2026): https://www.deco.proteste.pt/alimentacao/produtos-alimentares/dicas/calendario-de-fruta-e-legumes-na-epoca-ideal
  - a grelha dos meses dessa página é uma imagem, por isso li a lista de novembro tal como o Notícias ao Minuto a transcreveu, citando a DECO (3 de novembro de 2020): https://www.noticiasaominuto.com/lifestyle/1618763/consuma-alimentos-da-epoca-as-frutas-e-legumes-do-mes-de-novembro
- **confirmado com a CUF**, que, citando o Nutrimento (o programa de alimentação saudável da DGS), dá para o outono a abóbora, o agrião, o nabo (com os grelos e as nabiças), a castanha, o dióspiro e a romã: https://www.cuf.pt/mais-saude/outono-fruta-e-legumes-da-epoca
- **o que deixei de fora da lista da DECO:**
  - a fruta tropical (o abacate, o ananás, a anona, a banana e a fisális);
  - para encurtar, uma parte dos hortícolas: o aipo de talo, a alface, a alface-de-cordeiro, as beldroegas, os bimis, a cebola, a chicória, a couve-chinesa, a couve portuguesa, a endívia, o pepino, o rábano, o repolho, a rúcula, a rutabaga e o salsifi;
- **o que não consegui ler:** o calendário da Associação Portuguesa de Nutrição («Calendário de Produção Nacional», 2021), que o material do Nestlé Saboreia a Vida cita (https://saboreiaavida.nestle.pt/system/files/ncs/CALENDARIO%20DA%20SAZONALIDADE.pdf). É um PDF de imagem, e seria a melhor fonte para os doze meses, por ser de nutricionistas e de produção nacional.

**No site,** por baixo das listas: «Segundo o calendário de fruta e legumes da época da DECO PROteste. Informação geral, que não substitui uma consulta.» O guia GO 05/2020 da Ordem pede que os conteúdos informativos fiquem separados da publicidade e com um aviso (`pesquisa/10-outras-profissoes.md`), e por isso o calendário está em «Textos», com essa linha.

**No motor:**
- os doze meses ficariam num ficheiro de sempre (por exemplo, `modelos/site/epoca.json`), com a fruta, os hortícolas e os seis destaques de cada mês;
- o modelo escreve as doze folhas no HTML, cada uma com `data-mes="1"` a `"12"`. Só a do mês da publicação fica sem `hidden`, por isso, sem o script, vê-se esse mês;
- o `site.js`, que já acerta no browser o que depende do dia (o aviso, as horas livres), passa a mostrar a folha do mês de hoje:
  ```js
  for (const folha of document.querySelectorAll('[data-mes]')) folha.hidden = Number(folha.dataset.mes) !== agora.getMonth() + 1;
  ```
- cada folha leva os seus vizinhos nos meses de cima (em novembro, «out.» e «dez.»), por isso não é preciso mais nada;
- doze folhas de texto pesam perto de 6 KB no HTML.

## No cartão de proposta do «Experimenta» (150 × 80 px)

O cartão de hoje (`AmostraProposta.js`) mostra o nome na letra da família, o botão no acento e três blocos de cor. Na Mesa, para se reconhecer naquele tamanho:
- **o fundo:** a toalha, com um xadrez mais marcado do que no site (quadrados de 10 px), para se ver a esse tamanho, e as duas riscas de tomate em cima;
- **o prato, à direita:** um círculo de 56 px visto de cima, com a risca de tomate e as três partes. **As três cores do cartão são as três partes do prato**, em vez de três blocos. É o que mais a distingue;
- **o nome:** «Joana Exemplo» em Aleo 600, num cartão de lugar pequeno com a dobra, à esquerda, em cima;
- **o botão:** um retângulo azeitona de cantos redondos, com «Marcar»;
- **um pormenor:** um garfo de traço fino entre o nome e o prato.

Ao lado das outras propostas, é o único cartão com um prato.

## As verificações

- **A largura:** `document.documentElement.scrollWidth` igual à largura a 360, 390 e 1280 px, parado e com o movimento ligado, a percorrer a página toda de meio em meio ecrã. O único elemento que passa da borda (a 360 e 390 px) é a fotografia do «Sobre mim», recortada dentro do círculo por `overflow: hidden`; não se vê nem conta para a largura.
- **O primeiro ecrã a 390 px:** a frase de abertura acaba a 542 px e o botão a 616 px; o aviso também cabe. A 360 px, o botão acaba a 587 px.
- **As secções:** `inicio`, `horarios`, `para-quem`, `ajuda`, `consultas`, `caminho`, `como-trabalho`, `primeira-consulta`, `online`, `sobre`, `quando-nao`, `textos`, `perguntas` e `contactos`, cada uma com o título `t-<id>` (`h1` no início, `h2` nas outras). Não há `equipa`, porque a Joana trabalha sozinha.
- **Sem scripts:** `document.scripts.length` é 0.
- **O conteúdo obrigatório:**
  - o selo das vagas (a linha por baixo da mesa);
  - o aviso de férias, logo a seguir aos botões;
  - as próximas horas livres: cada uma abre o WhatsApp com a mensagem do motor («Olá, vi no seu site o horário livre de …»);
  - os serviços com a duração e o preço;
  - as perguntas frequentes: a própria, as cinco da nutrição e a de desmarcar, pela ordem do `perguntasDoSite`;
  - os contactos, com o botão «Marcar consulta», e a barra fixa no telemóvel.
- **Sem a caixa de crise**, que é só da psicologia.
- **O rodapé legal inteiro, em letra normal:**
  - a titular e a cédula (n.º 0000N, emitida pela Ordem dos Nutricionistas);
  - a ERS, o NIF e a morada (sem licença de funcionamento, que a nutrição não tem: `licenca: false` em `lib/pedido/profissao.js`);
  - as regras da profissão: o Estatuto da Ordem (Lei n.º 51/2010), como o `regrasDoSite` escreve, e o Código Deontológico, com «(Regulamento n.º 587/2016)» acrescentado;
  - o aviso de privacidade e o Livro de Reclamações Eletrónico.
- **As palavras com hífen:** «Pequeno-almoço» não se parte no título do texto, e os produtos com hífen ficam inteiros no calendário.
- **A publicidade (Regulamento 587/2016 e GO 05/2020):** só dados objetivos (o nome, o título, a cédula, os contactos, os serviços e os preços). Nada de «perder peso», «emagrecer», «detox», «superalimentos», promessas, curas, «antes e depois», testemunhos, corpos ou balanças nos desenhos.

**Os textos que não vêm do JSON.** São textos de sempre da família ou adaptações ao singular, e estão por confirmar:
- a apresentação, o «Para quem» e o «Sobre mim», passados para o singular a partir da clínica e da Joana («Acompanho crianças, adultos e desportistas. …», «Sou nutricionista no Porto e acompanho pessoas que querem mudar a forma como comem, …»);
- «ver horas» e «contactos», na linha das vagas;
- nas fichas: «No consultório» (na primeira consulta), «Tempo», «Preço» e as linhas de «Inclui», tiradas da nota da primeira consulta, do «Como trabalho» e do texto da área da nutrição desportiva;
- os títulos do caminho («De metro», «De carro», «2.º andar, com elevador»), que repartem o «Como chegar», e a legenda da fotografia («Rua do Exemplo, 30, no Bonfim.»);
- na secção das consultas online, «A primeira avaliação é, de preferência, presencial. Pode sempre escolher uma consulta no consultório.», que vem da pergunta da nutrição e do GO 05/2020;
- o calendário inteiro («Da época, em novembro», as listas e a fonte);
- o carimbo do saco («Nutricionista · Bonfim»).

## O que falta decidir

1. **Só para a nutrição?** O prato e o calendário são da profissão. Proposta: a Mesa só aparece na nutrição. Numa clínica, só quando a nutrição é a profissão principal, com o nome da clínica no cartão de lugar e a fotografia do espaço na moldura (sem retrato).
2. **O calendário dos doze meses:**
   - a lista de cada mês tem de ser fechada e revista por uma nutricionista, de preferência a partir do calendário da APN (2021);
   - nas ilhas, as épocas são outras; para já, o calendário é o do continente;
   - os destaques precisam de desenhos para o ano todo (perto de 30 produtos), ou ficam só com o nome;
   - sem textos publicados, a secção `textos` fica só com o calendário. Nesse caso, o título passa a «Da época» (o id continua `textos`)?
3. **«Inclui» em cada serviço** é um campo novo (até quatro linhas curtas). Sem ele, a ficha mostra só a nota, o tempo e o preço.
4. **As cores do prato:** fixas (azeitona, trigo, tomate), como aqui, ou as três cores da paleta de cada site? Proposta: os tons claros do prato ficam fixos, porque são a cara da família e cada um diz uma coisa (os hortícolas, os cereais, as leguminosas); o botão e as ligações saem da paleta, como na Sala. Outra hipótese é a Roda dos Alimentos portuguesa, mais oficial, mas tem sete partes e a água ao centro, e lê-se pior pequena.
5. **«Gestão do peso» e a balança:** vêm do JSON (a área faz parte da lista da nutrição em `lib/pedido/profissao.js`, e o texto das consultas online pede «se tiver, uma balança»). A família nunca desenha balanças nem corpos. O verificador de textos devia também avisar, na nutrição, com «perder peso», «emagrecer», «detox» e «superalimentos», como já faz com «cura» e «resultados garantidos»?
6. **Os nomes compridos no cartão de lugar.** O cartão tem um tamanho fixo, para nada tocar no prato, e cabem perto de 15 letras. Proposta: no cartão vão só o primeiro e o último nome, como decidido para o Cartaz, com a letra a encolher pelas larguras medidas, e o nome completo no «Sobre mim» e no rodapé.
7. **O xadrez da toalha:** fica sempre, ou o cliente pode escolher uma toalha lisa em «O aspeto»?
8. **A frase de abertura com «no&nbsp;Porto».** Juntei «no» à palavra seguinte para não ficar sozinho no fim da linha. É a mesma proposta da Sala para o motor (as palavras de uma ou duas letras na frase de abertura).
9. **As peças que podem ir para as outras famílias** (o passo 3 da ordem do `08`): os cartões dobrados nas perguntas e os cartões de lugar nas horas livres servem a qualquer profissão; as fichas de receita e os frascos só fazem sentido na nutrição.
