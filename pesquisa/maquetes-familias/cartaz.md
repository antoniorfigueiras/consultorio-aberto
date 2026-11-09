# Cartaz: o cartaz tipográfico suíço

É a maquete de uma família nova para a segunda ronda do redesenho. O exemplo é a Rita, fisioterapeuta em Lisboa (Arroios): só consultório, poucas vagas, com licença de funcionamento, sem consultas online.

| Ficheiro | O que é |
|---|---|
| `cartaz.html` | O site inteiro. Abre-se com dois cliques e não tem scripts. As letras e as fotografias vêm do projeto por caminhos relativos, por isso tem de ficar nesta pasta |
| `capturas/cartaz-390-ecra.png` | O primeiro ecrã no telemóvel (390 × 844) |
| `capturas/cartaz-390-inteira.png` | A página inteira no telemóvel |
| `capturas/cartaz-1280-ecra.png` | O primeiro ecrã no computador (1280 × 800) |
| `capturas/cartaz-1280-inteira.png` | A página inteira no computador |
| `capturas/cartaz-390-movimento.png` | Cinco fotogramas do movimento no telemóvel, a meio das animações |
| `capturas/cartaz-lado-a-lado-390.png` | O primeiro ecrã ao lado das quatro famílias de hoje |

As capturas da página inteira são da página parada (com «reduzir movimento»): mostram-na completa, com a barra de marcar do telemóvel no fim. As do primeiro ecrã têm o movimento ligado. No topo da página está tudo no estado normal, e no telemóvel a barra fixa ainda não entrou, porque a barra de marcar do topo está à vista.

## A direção

Um cartaz suíço:

- uma grelha de 12 colunas, assimétrica;
- filetes pretos grossos (6 px) e médios (3 px);
- papel quase branco, tinta quase preta e **uma** cor forte (vermelhão) em campos inteiros;
- os títulos num grotesco condensado e pesado, em maiúsculas, e o texto num grotesco limpo;
- os números são o elemento gráfico: os das secções, as horas livres, os preços, os passos e o telefone;
- as fotografias a preto e branco, de arestas vivas, a sangrar para um dos lados e com legenda numerada. A única cor da página é o acento.

**O primeiro ecrã não usa o esqueleto das outras.** As quatro famílias de hoje e as três maquetes da primeira ronda abrem todas assim: as iniciais e o nome numa linha, uma etiqueta, o título com uma palavra em destaque, um parágrafo, o ponto das vagas, a ligação «Ver os horários livres», dois botões e a fotografia. O Cartaz não tem nenhum destes passos:

| No telemóvel (390 px) | No computador (1280 px) |
|---|---|
| A faixa do aviso de férias (preta) | A faixa do aviso |
| A faixa de metadados: FISIOTERAPEUTA — ARROIOS, LISBOA — CÉDULA N.º 0000 | Os metadados à esquerda e um menu numerado à direita (01 Horas livres, 04 Sessões…) |
| O nome em letra enorme: RITA numa linha, EXEMPLO na outra, cada palavra a toda a largura | O nome numa linha só, a toda a largura, como o cabeçalho de um cartaz |
| O campo de cor cheio, que diz as vagas em grande: «POUCAS VAGAS.» a toda a largura e «Próxima hora livre: 15:00, terça» | A fotografia alta na metade esquerda (a sangrar) e o campo de cor na direita, os dois de ponta a ponta |
| A barra preta «MARCAR SESSÃO →» a toda a largura | A barra preta no fundo do campo de cor |
| A fotografia a sangrar para a direita, com a legenda «01» ao lado | A legenda numa faixa preta por baixo da fotografia |
| Depois: a frase de abertura em segundo plano (texto, não título), a apresentação recuada, a ficha e o índice | O mesmo, em colunas |

O `h1` é o nome. A frase de abertura passa a parágrafo.

Na comparação lado a lado (`cartaz-lado-a-lado-390.png`), as quatro de hoje leem-se como o mesmo modelo com outra cor. O Cartaz não: muda a composição, a escala e os componentes. A segunda volta da revisão confirmou isto também no segundo ecrã: a fotografia com legenda numerada, a ficha e o índice.

## Para quem e que gosto responde

**Para quem** tem energia e quer ser lembrado: fisioterapia, nutrição desportiva, treino e reabilitação, terapia da fala para adolescentes. Não é para quem quer um site íntimo e calmo: a Carta e a Atelier fazem isso melhor.

**No /comecar**, responde a **«Com energia»**. Proponho pô-la em primeiro ou em segundo lugar, a par da Mosaico, porque as duas são vivas mas por caminhos opostos: a Mosaico tem cor, blocos redondos e padrão; o Cartaz tem tipografia, filetes e uma cor só. Não entra no «Em casa». No «Em boas mãos» pode entrar no fim da lista, com o acento escuro (cobalto ou verde-garrafa), porque a grelha e a ficha transmitem rigor.

**Três palavras para o cartão:** *Marcante, Gráfica, Direta.*

## Os componentes próprios

Nenhuma das outras famílias, de hoje ou das maquetes, tem estes componentes:

1. **O nome à largura.** Cada palavra do nome tem o tamanho exato da largura do ecrã, sem scripts. A caixa do nome é um contentor (`container-type: inline-size`) e cada palavra tem `font-size: calc(100cqi / var(--l))`, em que `--l` é a largura da palavra em em, medida com a letra. No telemóvel fica uma palavra por linha; no computador, o nome numa linha.
2. **O campo das vagas,** um quadro do estado: um campo de cor cheio, com as vagas a toda a largura («POUCAS VAGAS.», também ajustado à largura), a próxima hora livre em números enormes (104 px no telemóvel, 150 px no computador), o dia ao lado, «Ver as horas livres» e «Ligar» numa linha com filetes e, por baixo, a barra de marcar.
3. **A barra de marcar:** preta, de ponta a ponta, em grotesco condensado, com uma seta, sem cantos redondos. A do telemóvel tem duas células (Marcar sessão em preto, Ligar no acento) e só entra quando a barra do topo sai do ecrã (ver «O movimento»).
4. **O cabeçalho numerado:** um filete grosso, o número da secção enorme no acento (108 px no telemóvel, 220 px no computador) e o título condensado. Nas secções compridas (as áreas e as perguntas), o cabeçalho fica fixo à esquerda (`position: sticky`) enquanto o conteúdo passa ao lado.
5. **O índice,** o «programa» do cartaz: as doze secções numeradas, em duas colunas no telemóvel e em quatro no computador. Substitui o menu no telemóvel.
6. **A ficha:** os dados em células com filetes (sessões, onde, horário e cédula). Repete-se no rodapé legal e nos contactos.
7. **O quadro de partidas** (as horas livres): o dia em condensado, a hora enorme alinhada à direita e «Pedir esta hora». No computador, três colunas com filetes verticais.
8. **A lista de pesos alternados** (as áreas): o nome de cada área em letra enorme, alternando entre o mais pesado (900) e o leve (300), com a numeração 3.1, 3.2…
9. **A faixa a correr:** as áreas num campo de cor, a toda a largura. Corre com movimento e tem «Parar». Parada, mostra as cinco áreas inteiras em várias linhas.
10. **A tabela de preços de cartaz:** o preço a 118 px no telemóvel e a 196 px no computador, com o € pequeno e elevado (o € nunca se separa do número). «Incluído» em condensado.
11. **A escada,** o caminho até à sessão: os passos 01, 02 e 03 em blocos desencontrados, como degraus (a morada e depois cada parágrafo de «como chegar»). O último degrau, a chegada, fica no acento.
12. **O telefone à largura:** nos contactos, «900 000 001» de ponta a ponta (298 px de letra no computador), como ligação para ligar.
13. **As fotografias de cartaz:** a preto e branco, de arestas vivas, a sangrar, com o número da legenda no acento ao lado.

## O movimento

**As regras:**

- Tudo em CSS, dentro de `@media (prefers-reduced-motion: no-preference)` e, nas animações ligadas ao scroll, também dentro de `@supports (animation-timeline: view())`.
- Sem suporte (Firefox, hoje) ou com «reduzir movimento», tudo aparece parado e completo.
- Cada animação vai do estado de entrada até ao estado normal, e quem a decide é a posição no ecrã, não o tempo. Por isso nada fica escondido: ao saltar pelo índice para uma secção, o que está no ecrã já aparece completo.
- Nada passa da largura:
  - as escalas são todas menores do que 1;
  - os cortes são `clip-path`;
  - as palavras do nome deslizam dentro de uma caixa com `overflow: clip`.

  Confirmado no navegador a 360, 390 e 1280 px, parado e com movimento, em toda a página: `scrollWidth` igual à largura.

| O que mexe | Como | Quando |
|---|---|---|
| O nome | RITA desliza para a esquerda e EXEMPLO para a direita (18 %), cortados pela caixa | Ao sair do ecrã, no topo (`exit`) |
| A barra fixa do telemóvel | Sobe de baixo e fica visível | Quando a barra de marcar do topo sai do ecrã: as duas nunca aparecem juntas. Usa `view-timeline-name` na barra do topo e `timeline-scope` no `body`. Sem suporte, fica sempre visível, como hoje |
| Os filetes grossos das secções | Desenham-se da esquerda para a direita | Da entrada até 30 % da passagem |
| Os números enormes (das secções, das horas, dos preços, dos passos e das perguntas) | Entram com escala (de 0,4 a 1) e opacidade, a partir do canto de baixo | Da entrada até 35 % |
| As áreas (3.1 a 3.5) e o telefone | Cortam-se da esquerda para a direita, como uma tira de papel | Da entrada até 40 % |
| A faixa das áreas | Revela-se como um corte, da esquerda, e corre sozinha (38 s por volta); tem «Parar» (uma caixa de verificação, sem scripts) | Corte da entrada até 35 %; a corrida sempre que há movimento |
| O bloco preto da primeira sessão | Revela-se como um corte, da direita | Da entrada até 25 % |
| Os contactos (o campo de cor) | Revelam-se como um corte, da esquerda | Da entrada até 22 % |
| Os degraus 01 e 02 | Sobem 56 px para o lugar | Da entrada até 35 % |
| O degrau 03 (no acento) | Revela-se de baixo para cima | Da entrada até 40 % |
| A fotografia da rua | Desliza dentro da moldura (`object-position`), sem sair dela | Durante toda a passagem |
| As áreas e as perguntas, no computador | O cabeçalho (o número e o título) fica fixo à esquerda enquanto a lista passa | Sempre, também parado: é composição, não animação |
| As setas | Avançam 5 px ao passar o rato | Com movimento |

## As letras

| Uso | Letra | Origem |
|---|---|---|
| O nome, os títulos, os números, as barras, a faixa | **Archivo** variável (eixos de largura e de peso), a 62 % de largura, com os pesos 300, 800 e 900 | Google Fonts, OFL |
| Os rótulos (metadados, legendas, «Próxima hora livre») | Archivo a 75 % de largura, peso 700, em maiúsculas espaçadas | O mesmo ficheiro |
| O texto | **Instrument Sans** (400 a 700) | Já existe: `app/modelos/sites/letras/instrument-sans-v1.woff2` |

**Porquê o Archivo, e não o Anton nem o Big Shoulders:**

- é um grotesco de linhagem suíça;
- o eixo de largura dá o condensado dos títulos e o semicondensado dos rótulos num ficheiro só;
- o eixo de peso permite os pesos alternados das áreas.

O Anton tem um peso só e lembra o Impact. O Big Shoulders é mais americano (Chicago) do que suíço.

**O que se guardaria no projeto:**

- um ficheiro do Archivo variável recortado aos eixos que a família usa (largura de 62 a 75 %, peso de 300 a 900), em latim e latim estendido, como as outras: `archivo-condensado-v1.woff2` e `archivo-condensado-v1-ext.woff2`, com `LICENCA-archivo.txt`;
- o Google Fonts serve hoje o Archivo completo (largura de 62 a 125 %, peso de 100 a 900) em 90 KB (latim) e 86 KB (latim estendido). Recortado, deve ficar bem mais leve, mas ainda está por medir;
- a Instrument Sans já lá está.

## A paleta e os contrastes

| Variável | Cor | O que é |
|---|---|---|
| `--fundo` | `#F3F1EC` | o papel |
| `--superficie` | `#FBFAF7` | as caixas claras («Quando não sou a pessoa certa») |
| `--texto` | `#121212` | a tinta |
| `--texto-suave` | `#4B4944` | o texto secundário |
| `--acento` | `#F0441C` | o vermelhão |
| `--sobre-acento` | `#121212` | o texto no campo de cor: tinta, não branco |
| `--linha` | `#121212` | os filetes (nos blocos pretos e no campo de cor, a variável troca para a cor do texto desse bloco) |
| `--tinta` | `#121212` | os blocos e as barras pretas |
| `--sobre-tinta` | `#F3F1EC` | o texto nos blocos pretos |
| `--suave-tinta` | `#B4B0A7` | o texto secundário nos blocos pretos (a legenda da fotografia no computador) |

As dez variáveis de cor estão todas em `:root`, e não há nenhuma cor escrita fora delas. Fiz o cálculo com a fórmula WCAG 2.x (luminância relativa), num script em Node:

| Par | Contraste | Mínimo | Para quê |
|---|---|---|---|
| `--texto` sobre `--fundo` | 16,60:1 | 4,5:1 | texto corrido no papel |
| `--texto` sobre `--superficie` | 17,95:1 | 4,5:1 | texto nas caixas claras |
| `--texto-suave` sobre `--fundo` | 7,97:1 | 4,5:1 | texto secundário no papel |
| `--texto-suave` sobre `--superficie` | 8,61:1 | 4,5:1 | texto secundário nas caixas claras |
| `--sobre-acento` sobre `--acento` | 4,95:1 | 4,5:1 | texto (de todos os tamanhos) no campo de cor |
| `--acento` sobre `--fundo` | 3,35:1 | 3:1 | números enormes no acento, no papel (24 px ou mais) |
| `--acento` sobre `--superficie` | 3,63:1 | 3:1 | números enormes no acento, nas caixas claras |
| `--sobre-tinta` sobre `--tinta` | 16,60:1 | 4,5:1 | texto nos blocos pretos e nas barras de marcar |
| `--suave-tinta` sobre `--tinta` | 8,66:1 | 4,5:1 | texto secundário nos blocos pretos |
| `--acento` sobre `--tinta` | 4,95:1 | 3:1 | números grandes no acento, nos blocos pretos |
| `--linha` sobre `--fundo` | 16,60:1 | 3:1 | filetes e foco (tinta) no papel |
| `--linha` sobre `--acento` | 4,95:1 | 3:1 | foco (tinta) no campo de cor |
| `--sobre-tinta` sobre `--tinta` | 16,60:1 | 3:1 | foco (cor do texto) nos blocos pretos e na barra fixa |
| `--acento` sobre `--tinta` | 4,95:1 | 3:1 | foco do «Parar» (acento) na faixa |

**A regra que este acento obriga:** no papel, o vermelhão só aparece em tamanhos grandes (3,35:1 chega para 24 px ou mais): os números das secções, as barras «/» do «Para quem», os números das perguntas e das legendas. O texto pequeno nunca vai no acento sobre o papel. No campo de cor, todo o texto é tinta (4,95:1). O foco é um contorno de 3 px na cor do texto de cada sítio, por isso tem sempre o contraste do texto.

**O vermelhão foi escolhido entre oito candidatos** como o único equilíbrio que passa as duas contas. Mais claro (`#FF4D1F`), a tinta sobre ele dá 5,65:1, mas ele no papel cai para 2,94:1. Mais escuro (`#E63A16`), a tinta sobre ele cai para 4,44:1.

**A variante em cobalto** (`#1F3BD1`), que o pedido também sugeria, inverte a regra: o papel sobre o cobalto dá 7,1:1, mas a tinta só 2,3:1. Com um acento escuro, `--sobre-acento` passa a ser o papel.

## No cartão do «Experimenta» (150 × 80 px)

No lugar das iniciais num círculo ou num quadrado, o cartão é um cartaz em miniatura:

- um filete preto grosso em cima, de ponta a ponta;
- o primeiro nome em Archivo condensado preto, a toda a largura do cartão, como no site (se tiver até seis letras: RITA, INÊS, ANA). Com um nome mais comprido, as iniciais (RE), também à largura;
- o terço de baixo é um campo cheio do acento, sem texto ou com «15:00» em tinta, para lembrar o campo das vagas;
- cantos vivos, sem sombra.

Reconhece-se pelo tipo condensado enorme e pela faixa de cor, sem ler nada. Nenhuma das outras propostas tem letra a toda a largura nem um bloco de cor recto por baixo.

## O que falta decidir

**Decidido a 9/11/2026:** as respostas estão no `LEIA-ME.md` desta pasta, em «Decidido a 9/11/2026».

1. **As fotografias a preto e branco.** É o que mantém «uma cor só»: a marquesa azul-petróleo da fotografia de exemplo competia com o vermelhão. Pode ser uma opção da família, mas há quem não goste de ver o próprio consultório sem cor. A alternativa é um duotono (tinta e acento), mais «cartaz» e mais agressivo.
2. **O nome à largura no motor.** O motor tem de medir cada palavra com as métricas da letra ao publicar. O projeto já lê as letras em caminhos (`scripts/glifos.cjs`, para os monogramas). Ficam por definir:
   - **Os nomes compridos:** «Ana Margarida Sousa Ferreira» dá quatro linhas no telemóvel, e as palavras curtas ficam gigantes;
   - **As partículas:** juntar «de», «da» e «e» à palavra seguinte;
   - **Os acentos em maiúsculas** (Â, É), com a entrelinha de 0,82;
   - **Os nomes das clínicas;**
   - **No computador:** o nome numa linha só até um certo comprimento, e em duas a partir daí.
3. **As palavras com hífen.** «Mexer-se», «rés-do-chão» e «combinam-se» partiam-se no hífen, e na maquete estão envolvidas em `nowrap`. O motor tem de o fazer sozinho nos textos das pessoas. Vale para todas as famílias, porque o português tem muitas formas destas.
4. **O acento gerado.** Aqui o vermelhão é fixo. Se vier da paleta gerada (`paleta.js`), são precisas duas regras:
   - o texto sobre o acento é a tinta ou o papel, conforme o que der 4,5:1;
   - se o acento não der 3:1 no papel (os amarelos, os verdes-claros), os números das secções passam a tinta.
5. **O texto do botão.** O motor diz «Marcar consulta» também na fisioterapia. Aqui pus «Marcar sessão», como pede a profissão. Talvez mudar no motor para todas as famílias.
6. **O índice.** Ajuda a navegar no telemóvel (não há menu), mas alonga a página uns 450 px. Fica, ou passa a um botão «Índice» na faixa de metadados?
7. **A barra fixa que só entra depois.** Testei-a no Edge (o navegador do projeto). Com `animation-timeline` e `timeline-scope`, deve funcionar também no Chrome. No Safari, falta confirmar num iPhone. No Firefox (hoje sem suporte), a barra fica sempre visível, como hoje, e todo o movimento ligado ao scroll fica parado. Aceitar esta diferença?
8. **A fotografia do caminho.** Usei a `rua-de-lisboa.jpg` do marketing, mas a rua é de Belém e não de Arroios, por isso a legenda diz só «Uma rua de Lisboa». A `exemplo` só tem fotografias da Inês. Nos sites a sério, entrariam as fotografias do espaço de cada pessoa.
9. **Onde entra no /comecar** (acima): ordem proposta para o «Com energia»: cartaz, mosaico, atelier, essencial, editorial.

## Como foi feito e verificado

Os scripts ficaram fora do projeto, em `C:\Users\ANTNIO~1\AppData\Local\Temp\claude\6b9d170cfcb797d5\628ad475-6d31-42b8-9b7c-7013c76cf162\scratchpad\cartaz\`:

- `medir.cjs`: as larguras das palavras em em;
- `contraste.cjs`: a fórmula WCAG e as tabelas acima;
- `capturar.cjs`:
  - as larguras a 360, 390 e 1280 px, paradas e com movimento, ao longo de toda a página;
  - as capturas e os fotogramas, com o navegador do projeto na porta 9491;
- `comparar.cjs` e `prancha.cjs`: a comparação e a prancha do movimento.

**As secções e o conteúdo:**

- **Os ids das secções:** `inicio`, `horarios`, `para-quem`, `ajuda`, `consultas`, `caminho`, `como-trabalho`, `primeira-consulta`, `sobre`, `quando-nao`, `textos`, `perguntas` e `contactos`, cada um com o seu `h2` `t-<id>`. Sem `online` (a Rita não dá sessões online) e sem `equipa`.
- **O rodapé legal:** o conteúdo de sempre, inteiro:
  - o titular;
  - a cédula;
  - a ERS;
  - a licença de funcionamento;
  - o NIF;
  - a morada;
  - as regras da profissão;
  - o aviso de privacidade;
  - o Livro de Reclamações.
- **Sem caixa de crise:** não é psicologia.
