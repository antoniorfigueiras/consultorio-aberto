# Caderno: o caderno e o quadro de cortiça

Maquete de uma família nova, com o exemplo da Teresa (terapia da fala, Coimbra e online, `app/modelos/exemplos/teresa.json`). Abre-se com dois cliques e não tem scripts.

| Ficheiro | O que é |
|---|---|
| `caderno.html` | o site inteiro |
| `capturas/caderno-390-ecra.png` e `caderno-390-inteira.png` | o telemóvel (390 × 844) |
| `capturas/caderno-1280-ecra.png` e `caderno-1280-inteira.png` | o computador (1280 × 800) |
| `capturas/caderno-lado-a-lado-390-ecra.png` | o primeiro ecrã ao lado das quatro famílias de hoje |

As capturas mostram o estado final, parado (tiradas com «reduzir movimento»).

## A direção

O site é um caderno quadriculado em cima da mesa. Quem o abre vê as notas de uma profissional organizada: a fotografia da sala colada com fita-cola, um post-it com as vagas, anotações à mão e separadores coloridos. No fim, os contactos estão num quadro de cortiça, num anúncio com tiras para arrancar.

**O que muda em relação às outras não é a cor, é a composição.** As quatro famílias de hoje (e a primeira ronda de maquetes, Carta, Noite e Luz, rejeitada e apagada) abrem todas com o mesmo esqueleto: as iniciais e o nome, a etiqueta, o título, o parágrafo, o ponto das vagas, a ligação, dois botões e a fotografia. O Caderno abre assim:

1. uma fila de separadores de índice, por cima da página;
2. o cabeçalho da página, como num caderno: «Nome» e, à mão, «Teresa Exemplo · terapeuta da fala»;
3. uma colagem: a fotografia colada e rodada, a seta à mão com «a sala, em Celas», o post-it das vagas com as próximas horas (por cima do canto da fotografia) e o post-it do aviso;
4. só depois o título, a etiqueta de marcar e o texto com o marcador.

No computador, o topo é o caderno aberto: duas páginas com a espiral ao meio, os separadores a sair da borda direita (e a acompanhar o scroll), o nome, o título e a etiqueta na página da esquerda e a colagem na da direita. Por baixo, uma folha com as secções e uma margem larga para as anotações; depois o quadro de cortiça e o rodapé.

**A revisão (duas voltas):**

- *«Quem vir os dois primeiros ecrãs no telemóvel acha que é o mesmo modelo com outra cor?»* Não: o primeiro ecrã é uma colagem, e o segundo tem o horário da escola. Ver `caderno-lado-a-lado-390-ecra.png`.
- *«Parece um site de saúde de confiança ou um site infantil?»* Para mantê-lo do lado da confiança:
  - a tinta é azul-escura e os títulos são firmes;
  - a letra à mão só aparece em anotações curtas (nunca no texto corrido, nos preços nem no rodapé legal);
  - os papéis rodam pouco (de 0,3° a 2,5°);
  - os textos são os do JSON, sóbrios;
  - os dados legais estão em papel liso, numa letra legível.

  O ponto em que pode escorregar são as cores dos separadores e dos post-its: ver «O que falta decidir».
- Na primeira volta havia problemas que ficaram corrigidos:
  - a fotografia ignorava a proporção;
  - o post-it das vagas tapava o texto do aviso no computador;
  - a anotação da segunda fotografia ficava em cima da linha vermelha;
  - os ícones das horas não se percebiam a 18 px (passaram a «online» escrito);
  - o código postal partia-se a meio;
  - onde faltava uma tira via-se papel branco em vez de cortiça;
  - as linhas da ficha pautada não batiam com o texto.

## Para quem é e a que gosto responde

É para quem trabalha com crianças e famílias: terapia da fala, psicologia infantil, nutrição pediátrica, e também a fisioterapia pediátrica. Serve a quem quer parecer próximo e organizado ao mesmo tempo.

No /comecar responde ao gosto **«Em casa»**, logo a seguir à Atelier, e em segundo plano a «Com energia» (tem cor e movimento). No «Em boas mãos», só no fim. Três palavras para a proposta: *Cuidada, Familiar, Organizada*.

**Proposta de ordem** (`ORDEM` em `lib/sites/identidade/propostas.js`), com as sete do LEIA-ME e o Caderno:

| Gosto | Ordem |
|---|---|
| `casa` | atelier, caderno, carta, essencial, luz, editorial, mosaico, noite |
| `maos` | essencial, luz, editorial, carta, noite, atelier, caderno, mosaico |
| `energia` | mosaico, caderno, noite, atelier, essencial, luz, editorial, carta |

## Os componentes próprios

Nenhuma das outras famílias (nem das maquetes) tem estes onze:

1. **Os separadores de índice.** No telemóvel, uma fila de quatro, por cima da página. No computador, sete, presos à borda direita do caderno, que acompanham o scroll.
2. **O cabeçalho da página.** «Nome» impresso e o nome escrito à mão nas linhas, como no topo de uma folha de caderno.
3. **A fotografia colada.** Tem moldura branca, duas tiras de fita-cola de papel e está ligeiramente rodada. A seta desenhada à mão aponta para ela, com a anotação («a sala, em Celas»; na segunda fotografia, «jogos e atividades»).
4. **O post-it das vagas.** É amarelo e está rodado. Tem «Aceito novos pacientes» à mão, as próximas três horas livres (cada uma é uma ligação) e «ver todas».
5. **O post-it do aviso.** É cor-de-rosa, com o aviso de férias.
6. **A etiqueta de marcar.** O botão é uma etiqueta de cartão, com a ponta, o furo e o fio. Também é a barra fixa no telemóvel.
7. **O horário da escola.** As horas livres estão numa grelha com uma coluna por dia e o cabeçalho de cada dia numa cor de separador. As horas estão pintadas a marcador, e as online dizem «online».
8. **As caixas e os vistos à mão.** «Para quem» é uma ficha com as caixas assinaladas. Em «Como posso ajudar», o visto de cada área fica na margem da página, como num caderno corrigido.
9. **As fichas de cartolina com clip** (os serviços): cartolina de cor, o clip desenhado, a linha vermelha debaixo do nome, a duração com um relógio e o preço grande.
10. **O percurso tracejado.** Vai da morada à porta, à cadeira da sala de espera e, «ou», ao ecrã da videochamada. Está na vertical no telemóvel e na horizontal no computador.
11. **O anúncio com tiras para arrancar**, no quadro de cortiça (com moldura de madeira):
    - o papel tem um pionés;
    - cada tira tem «Teresa · 900 000 003» na vertical, e faltam duas tiras (vê-se a cortiça);
    - ao lado, um cartão pautado com o horário e um post-it com as vagas.

    Os links funcionam: a primeira tira liga para o número e as outras também, mas ficam escondidas dos leitores de ecrã e do Tab, para não haver oito links iguais.

E ainda:

- **o marcador fluorescente** por trás das palavras-chave do texto;
- **as perguntas em notas dobradas**, com o canto dobrado que se desfaz quando a nota abre;
- **a folha arrancada** dos textos, com a borda rasgada e os furos.

## O movimento

Tudo em CSS, sem scripts. Só sem «reduzir movimento» (`@media (prefers-reduced-motion: no-preference)`), e o que está ligado ao scroll fica dentro de `@supports (animation-timeline: view())`. Sem o suporte, ou com «reduzir movimento», tudo aparece parado e completo.

**À chegada** (o primeiro ecrã), com o tempo, em cerca de 2 segundos:

- a fotografia cai no sítio (vem de cima, mais rodada, e assenta);
- os dois post-its assentam com uma ligeira rotação (o do aviso logo a seguir);
- a seta desenha-se, primeiro a linha e depois a ponta;
- o marcador pinta as quatro palavras do texto, uma a uma.

**Ao descer**, ligado ao scroll (`animation-timeline: view()`):

| Onde | O que mexe |
|---|---|
| O horário | cada hora livre pinta-se a marcador quando entra no ecrã |
| Para quem e as áreas | os vistos desenham-se (`stroke-dashoffset`) |
| Sessões | as três fichas assentam com uma ligeira rotação, uma depois da outra |
| O caminho | o desenho de cada paragem aparece e o tracejado até à seguinte desenha-se ao descer. No computador, os três troços desenham-se um a um |
| Como trabalho | o marcador pinta as palavras, a fotografia colada cai no sítio e a seta desenha-se |
| A primeira sessão | o marcador pinta a frase dos relatórios |
| Sessões online | o desenho do ecrã aparece |
| Sobre mim | a ficha pautada da formação assenta |
| Textos e perguntas | a folha arrancada e as notas sobem um pouco e aparecem |
| O quadro | o anúncio, o cartão e o post-it ficam presos no quadro (descem um pouco e assentam) |
| A barra de marcar (telemóvel) | Esconde-se enquanto a etiqueta de marcar do início está inteira no ecrã (são o mesmo botão) e volta quando ela sai. Em ecrãs baixos, onde a etiqueta não cabe no primeiro ecrã, a barra está lá desde o início |

**As regras:**

- Cada animação acaba quando o elemento chega mais ou menos a meio do ecrã. Perto do fim da página, acaba quando o elemento acaba de entrar.
- Por isso nada fica a meio. Confirmado: no fim da página, o anúncio, o cartão, o post-it e as notas estão todos completos.
- Só há rotações pequenas e deslocações na vertical, e nada passa da largura (confirmado a percorrer a página, com o movimento ligado).
- Ao passar o rato: a etiqueta endireita-se e as tiras inclinam-se, como quem as vai arrancar.

## As letras

| Para quê | Letra | Pesos |
|---|---|---|
| Títulos, separadores, nomes das fichas e preços | **Fredoka** (OFL), redonda e firme | 500, 600 |
| Texto corrido, dados, horas e rodapé legal | **Atkinson Hyperlegible** (OFL), do Braille Institute, desenhada para se ler bem (faz sentido num site sobre leitura e escrita) | 400, 700, 400 itálico |
| Só as anotações curtas | **Caveat** (OFL) | 600, 700 |

Na maquete vêm do Google Fonts. Para o projeto ficariam em `app/modelos/sites/letras/`, com a licença, como as outras:

- `fredoka-v1.woff2`: variável, 300–700, e o `-ext`;
- `caveat-v1.woff2`: variável, 400–700, e o `-ext`;
- a Atkinson Hyperlegible em três ficheiros (400, 700 e 400 itálico), ou um só se se usar a Atkinson Hyperlegible Next (variável).

## A paleta e os contrastes

O contraste foi calculado com a fórmula WCAG (luminância relativa), por um script que lê as cores do `:root` da maquete. Todos os pares estão acima do mínimo.

| Variável | Cor | O que é | Contraste |
|---|---|---|---|
| `--fundo` | `#FFFDF6` | o papel | |
| `--superficie` | `#FFFFFF` | as notas, o anúncio, as fichas pautadas, o horário | |
| `--mesa` | `#EBE6DC` | a mesa à volta do caderno | |
| `--texto` | `#1D2742` | tinta azul-escura | 14,5:1 no papel; 12,5:1 numa linha do quadriculado; entre 10,2 e 13,2:1 nos post-its, no marcador, nas cartolinas e nos separadores |
| `--texto-suave` | `#4A5470` | | 7,4:1 no papel; 6,4:1 no quadriculado; 5,9:1 na pauta |
| `--acento` | `#2152A3` | caneta azul: a etiqueta e as ligações | 7,4:1 no papel; 6,4:1 no quadriculado |
| `--sobre-acento` | `#FFFFFF` | texto da etiqueta | 7,5:1 |
| `--anotacao` | `#1F4C98` | a letra à mão, os vistos, as setas e os desenhos | 8,1:1 no papel; 7,0:1 no quadriculado; 6,6:1 no post-it amarelo; 6,1:1 no cor-de-rosa |
| `--marcador` | `#EEFB76` | marcador fluorescente | o texto por cima: 13,2:1 |
| `--post-it` | `#FFE680` | | texto 11,9:1; ponto das vagas 4,6:1 |
| `--post-it-rosa` | `#FFD3DE` | o aviso | texto 11,0:1 |
| `--vagas` | `#1F7444` | o ponto das vagas | 4,6:1 no post-it (ícone, mín. 3) |
| `--linha` | `#C6D0DF` | contornos e filetes | decorativo |
| `--quadricula` | `#E6EDF6` | as linhas do quadriculado | 1,16:1 com o papel |
| `--margem` | `#E1675C` | a margem vermelha | 3,3:1 (decorativo) |
| `--separador-1` a `-5` | `#FFE07A` `#FFC8D5` `#BDE5D6` `#CBD7F6` `#F8D2AF` | separadores e dias do horário | texto entre 10,2 e 11,4:1 |
| `--cartolina-1` a `-3` | `#D4E8F3` `#FCDCCB` `#DDEFCB` | as fichas dos serviços | texto entre 11,4 e 12,2:1 |
| `--clip` | `#6B7689` | o clip | entre 3,5 e 3,8:1 nas cartolinas |
| `--pauta`, `--dobra`, `--corte` | `#DCE5F1` `#E6DFCF` `#8E9AAD` | as linhas das fichas, o canto dobrado, o tracejado das tiras | decorativos |
| `--cortica`, `--cortica-ponto`, `--cortica-clara`, `--moldura`, `--moldura-escura` | `#C99D6D` `#AF8357` `#DBB78D` `#8B6744` `#6E5034` | o quadro | sem texto por cima |
| `--alfinete`, `--alfinete-brilho`, `--argola`, `--furo`, `--fita`, `--sombra` | | o pionés, a espiral, a fita-cola, as sombras | decorativos |
| `--foco` | `#2152A3` | o anel do foco | 7,4:1 no papel; 6,0:1 na mesa e no post-it. Na tira, o anel fica por dentro, em cima do branco (7,5:1), e não na cortiça (3,0:1) |

**O quadriculado e o texto.** O quadriculado conta como padrão, mas é tão suave que não atrapalha a leitura:

- as linhas têm 1 px e 1,16:1 de contraste com o papel;
- o pior caso para o texto é ficar em cima de uma linha, e mesmo aí todas as cores de texto passam de 4,5:1 (a mais baixa, `--texto-suave`, fica em 6,4:1);
- os blocos com mais texto ficam em papel liso: as fichas, as notas das perguntas, a folha dos textos, o anúncio e o rodapé legal;
- a cortiça nunca leva texto direto: o título dos contactos está no papel do anúncio.

Nenhuma cor está escrita fora do `:root` (confirmado por procura no ficheiro).

## No cartão de proposta do «Experimenta» (150 × 80 px)

O cartão de hoje (`AmostraProposta.js`) mostra o nome na letra da família, o botão no acento e três blocos de cor. No Caderno, para se reconhecer naquele tamanho:

- **o fundo:** o papel com o quadriculado (quadrados de 8 px) e a linha vermelha da margem a 14 px da esquerda;
- **o nome:** «Teresa Exemplo» em Caveat 700 (a letra que só esta família tem), na cor da anotação, em cima de uma linha;
- **o botão:** a etiqueta pequena (a ponta e o furo) no acento, com «Marcar»;
- **as três cores:** três quadradinhos rodados, como post-its (o amarelo, o cor-de-rosa e uma cor de separador), em vez de três blocos direitos;
- **um pormenor:** um separador de cor a sair da borda direita.

Ao lado das outras propostas, é o único cartão com linhas e uma letra à mão.

## As verificações

- **A largura:**
  - `document.documentElement.scrollWidth` igual à largura a 360, 390 e 1280 px, parado e com o movimento ligado, a percorrer a página toda de meio em meio ecrã;
  - nenhum elemento passa das bordas (medido com as transformações, também os rodados).
- **As secções:** `inicio`, `horarios`, `para-quem`, `ajuda`, `consultas`, `caminho`, `como-trabalho`, `primeira-consulta`, `online`, `sobre`, `quando-nao`, `textos`, `perguntas` e `contactos`, cada uma com o título `t-<id>` (`h1` no início, `h2` nas outras).
- **O conteúdo:** sem `equipa` (a Teresa trabalha sozinha) e sem a caixa de crise.
- **Sem scripts.**
- **O rodapé legal inteiro, em letra normal:**
  - a titular, a cédula (emitida pela ACSS), a ERS, a licença, o NIF e a morada;
  - as regras da profissão (Decreto-Lei n.º 320/99, como o `regrasDoSite` escreve);
  - o aviso de privacidade e o Livro de Reclamações.
- **As perguntas:** a própria, as cinco da profissão e a de desmarcar, pela ordem do `perguntasDoSite`.

## O que falta decidir

**Decidido a 9/11/2026:** as respostas estão no `LEIA-ME.md` desta pasta, em «Decidido a 9/11/2026».

1. **A cor dos separadores e dos post-its.**
   - Hoje são fixos e pastel, e são o que mais aproxima o Caderno de um site infantil.
   - Opções:
     - (a) tirá-los da paleta gerada: o acento e dois tons claros análogos;
     - (b) manter o amarelo do post-it e o marcador fixos (são «objetos»), e só os separadores tirados da paleta.
   - O motor (`paleta.js`) teria de gerar mais tokens: post-it, marcador, separadores, cartolinas e cortiça.
2. **De onde vêm as anotações à mão.**
   - «a sala, em Celas» precisa do bairro, que hoje só está dentro de `consultasOnde`.
   - «jogos e atividades» é uma legenda da fotografia.
   - Proposta: um campo «bairro» e uma legenda curta por fotografia (até 25 caracteres), com textos de sempre quando faltam («o consultório», «a sala»).
3. **Sem fotografia do espaço.** A colagem fica só com os post-its, e a seta aponta para o post-it das vagas («as próximas horas»). Ou a primeira fotografia passa a ser obrigatória nesta família?
4. **«Marcar sessão» ou «Marcar consulta».**
   - Usei «sessão», como pede a escrita da terapia da fala.
   - O motor escreve «Marcar consulta» em todas as profissões (`contexto.js`).
   - O mesmo vale para o título «O caminho até à sessão» (o motor diz «O consultório»).
5. **O zero cortado da Atkinson Hyperlegible.**
   - A Atkinson corta o zero ao meio, para não se confundir com o O. Com os dados de exemplo (cheios de zeros), isso nota-se no telefone, no NIF e na cédula.
   - Com dados verdadeiros nota-se menos.
   - A alternativa é outra letra muito legível sem o zero cortado, como a Lexend ou a Nunito Sans.
6. **A barra de marcar escondida no topo.** A barra que se esconde enquanto a etiqueta do início está no ecrã pode passar para as outras famílias: tira o botão repetido do primeiro ecrã.
7. **As tiras numa clínica.** Que número vai nas tiras: o da clínica ou o WhatsApp? E sem telefone, ficam com o email (mais comprido: na vertical só cabe até uns 22 caracteres)?
8. **A psicologia infantil.** Precisa da caixa de crise. Neste desenho ficaria em papel liso, sem rotação, sem post-it e sem letra à mão, logo antes dos contactos, para não perder a seriedade.
9. **A Fredoka.** É redonda e amigável, e foi a escolha para o Caderno não se parecer com nenhuma das outras. Se o dono a achar demasiado infantil para a psicologia, a Nunito 800 é a alternativa mais sóbria, com a mesma ideia.
