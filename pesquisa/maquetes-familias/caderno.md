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

## No motor (9/11/2026)

O Caderno entrou no motor dos sites como a quinta família, com um exemplo novo: a Marta Exemplo, psicóloga de crianças e adolescentes em Aveiro, com consultório e online (`/exemplos/marta`). Aparece nos sites, nas propostas do `/comecar` e do «Experimenta» da página principal, em «O aspeto do site» (painel e app) e em «Os desenhos» da página principal (agora cinco).

### O que entrou

| Onde | O quê |
|---|---|
| `app/src/lib/sites/familias/caderno.js` | A família: o cabeçalho (o monograma e os separadores) e as secções, com os ids, os títulos `t-<id>` e os atributos de sempre |
| `app/modelos/sites/familias/caderno.css` | O CSS: só variáveis de cor, o caderno aberto no computador e o movimento |
| `familias/index.js`, `identidade/index.js` | O registo, os glifos (`fredoka`) e as aberturas (retrato, sala, tipográfica) |
| `identidade/paleta.js` | O perfil `caderno` e as cores fixas dos papéis (`PAPEIS_DO_CADERNO`) |
| `identidade/monograma.js` | O estilo `caderno`: as iniciais a caneta num post-it rodado (também no favicon) |
| `identidade/padroes.js` | `recortes`: os recortes de papel gerados, por trás do monograma quando não há fotografia |
| `identidade/propostas.js` | A ordem, as três palavras (*Cuidada, Familiar, Organizada*) e o peso com crianças (`comCriancas`, `ordemDasFamilias`); o `AssistentePedido.js` passa o «Para quem» e a profissão |
| `modelos/sites/letras/` | A Fredoka 600 e a Caveat 700, cada uma no recorte latino e no latino estendido, com a licença OFL (`LICENCA-fredoka.txt`, `LICENCA-caveat.txt`); a Figtree já existia |
| `modelos/sites/glifos/fredoka.json` | Os glifos do monograma (`node scripts/glifos.cjs`, da Fredoka SemiBold) |
| `modelos/sites/letras-imagem/fredoka.ttf` | A Fredoka para a imagem de partilha (o `sharp` não lê WOFF2) |
| `modelos/exemplos/marta.json`, `modelos/exemplo-marta/` | O exemplo, com três fotografias do espaço (sem pessoas) e os créditos |
| `pecas.js`, `partilha.js`, `documentos/imprimir.js`, `globals.css` | O que as peças fora do site precisam para não partirem (ver «O que fica por fazer») |

Os componentes da maquete, no motor:
- **os separadores de índice** são o menu do cabeçalho: no telemóvel, por cima da página, com o monograma ao lado; no computador, na borda direita do caderno, a acompanhar o scroll, com o monograma em cima e a etiqueta de marcar em baixo;
- **o cabeçalho da folha**, com «Nome» e o nome e o título escritos à mão nas linhas;
- **a colagem**: a fotografia com fita-cola (o retrato, a sala ou, numa clínica, até três caras com o primeiro nome por baixo), a seta com a anotação, o post-it das vagas com as próximas três horas (atalhos para as da secção, como nas outras famílias) e «Ver os horários livres», e o post-it cor-de-rosa do aviso, que aparece e some com as datas;
- **a etiqueta de marcar**, com a ponta, o furo e o fio: o botão principal (o primeiro contacto da abertura), o primeiro dos contactos, a barra do telemóvel e o botão do cabeçalho no computador;
- **o horário da escola**, uma coluna por dia, com as horas pintadas a marcador; numa clínica, o primeiro nome de quem dá cada hora, e o «Com quem?» de sempre;
- **os vistos à mão** no «Para quem» (as caixas) e nas áreas (na margem);
- **as fichas de cartolina com clip** nos serviços, e os dados práticos nas linhas da folha;
- **o percurso tracejado** no caminho até à consulta, com as fotografias do espaço coladas por baixo;
- **as perguntas em notas dobradas**, os textos em folhas arrancadas e a formação numa ficha pautada;
- **o quadro de cortiça**: o anúncio com as tiras para arrancar, o cartão pautado com o horário e o sítio, o post-it das vagas e o do aviso;
- **o rodapé legal** de sempre (o de `pagina.js`), em papel liso.

### O que ficou diferente da maquete, e porquê

1. **As letras.** A Figtree no texto, em vez da Atkinson Hyperlegible (decidido). A Fredoka só no peso 600 (a maquete usava o 500 e o 600) e a Caveat só no 700: o limite das letras é de 90 KB, e só a Caveat latina pesa 51 KB. Com a Fredoka (16,5 KB) e a Figtree (20,2 KB), ficam 85,6 KB.
2. **As cores.** A caneta (as ligações, a letra à mão, os vistos, as setas e os desenhos) é o acento de cada site (`--acento-texto`), e a tinta do texto é escura, no tom da pessoa. O papel, a mesa, os post-its, o marcador, os separadores, as cartolinas e o quadro ficam com as cores da maquete, fixas, mas saem da paleta como variáveis do `:root` (`PAPEIS_DO_CADERNO`). Assim o CSS da família não tem nenhuma cor escrita, e o contraste é garantido em todos os tons: o texto com 7:1 em cada papel com texto, e a caneta, o anel do foco e os pontos das vagas nos dois post-its (o teste `identidade`, nas 6.480 paletas).
3. **No telemóvel, três separadores** (Horas, Consultas ou Sessões, e Contactos) e o monograma, em vez de quatro separadores: o monograma é a marca do site e tem de estar no cabeçalho. «Para quem», «O consultório», «Sobre mim» e «Perguntas» só aparecem no computador. Abaixo de 360 px, os separadores encolhem e o post-it das vagas passa para baixo da fotografia, a toda a largura (ao lado dela, as horas não cabiam).
4. **As horas do post-it** dizem o dia do mês («Terça, 10»), porque as próximas horas podem ser da semana seguinte; «online» e, numa clínica, o primeiro nome vão por baixo. A ligação é a de sempre, «Ver os horários livres», em vez de «ver todas».
5. **A anotação da colagem** vem dos dados: «a sala, em Aveiro» (a cidade, com «no Porto» e «na Maia» certos, de `textos/cidades.js`), «Marta, em Aveiro» com o retrato, «a equipa, no Porto» numa clínica, e «Maria, online» quando só dá consultas online.
6. **Sem fotografia**, a colagem leva o monograma num post-it, colado sobre recortes de papel gerados a partir da semente (o padrão da família, que também dá o «Outro padrão» nas propostas).
7. **O percurso** faz-se com o que existe: a morada (com o código postal inteiro) e o primeiro parágrafo de «Como chegar», os outros parágrafos (a porta e a sala de espera) e, com consultas online, «ou» a videochamada. Os títulos da maquete («A entrada», «A sala de espera») eram inventados, e o motor não tem esses campos. Sem morada nem «Como chegar», não há percurso.
8. **A fotografia de «Como trabalho»** («jogos e atividades») não entrou: as fotografias do espaço ficam todas no caminho até à consulta (o filtro «Em duas cores» só se aplica aí), e ainda não há legendas nas fotografias.
9. **O marcador** pinta, na apresentação, as áreas que ela nomeia (até quatro, só palavras inteiras). Na maquete, as palavras eram escolhidas à mão.
10. **A caixa de crise** fica no papel do anúncio, logo a seguir aos botões, e o anúncio deixa de rodar.
11. **O aviso do topo da página** (o de `pagina.js`) sai na página inicial, porque está no post-it; nas páginas interiores continua.
12. **A barra de marcar do telemóvel** esconde-se com o `site.js`, como nas outras famílias, e não com a `view-timeline` da maquete. Sem o script, fica sempre.
13. **O movimento ficou mais simples**, para o CSS caber nos 12 KB comprimidos (fica em 11,9 KB, com o `base.css`): uma só animação para os papéis pousarem (com variáveis), o marcador a pintar as palavras ao mesmo tempo, as cartolinas a pousar juntas e o tracejado do percurso já desenhado. Continuam: a fotografia a cair, os post-its a assentar e a seta a desenhar-se à chegada; as horas a pintar-se, os vistos a desenhar-se e os papéis a pousar ao descer; a etiqueta a endireitar-se e as tiras a inclinar-se ao passar o rato. Pela mesma razão, os comentários do CSS são curtos: o que cada parte faz está em `caderno.js`.
14. **O «+» e o «−» das notas** são texto, e não dois traços desenhados.

### Os casos que verifiquei

A 390, 360 e 1280 px, com «reduzir movimento» (tudo no sítio), na app de testes:
- a Marta;
- um consultório com o retrato, as horas, o aviso à vista, consultório e online, e o inglês;
- o mesmo consultório com a sala;
- sem fotografias, só online, com poucas vagas e um nome muito comprido;
- a clínica com as caras de três pessoas e as horas de duas (o «Com quem?»);
- sem vagas, sem fotografia, com logótipo e sem horas;
- o aviso de privacidade e a página de um texto.

Em todos, nada passa da largura nem sai da folha, a frase é o único `h1` e o primeiro contacto da abertura é o botão principal. Vi também o Caderno no «Experimenta» da página principal (aparece em «Outras três», com o monograma no post-it e o site no telemóvel).

As capturas estão em `capturas/caderno-motor/`: `<caso>-<largura>-ecra.png` (o primeiro ecrã, sem a faixa «Este é um site de exemplo»), a Marta e a clínica também em página inteira (`-inteira.png`), a Marta a 280, 320 e 1024 px, o aviso de privacidade e a página de um texto (`marta-privacidade-*`, `marta-texto-*`) e o «Experimenta» com o Caderno escolhido (`experimenta-*`).

### Os testes

Com a app de testes compilada de novo e o código final:

| Teste | Resultado |
|---|---|
| `npm test -- familias identidade pesos personalizar clinicas novidades agenda vagas textos` | todos passaram: `familias` 103, `identidade` 34, `pesos` 15, `personalizar` 67, `clinicas` 21, `novidades` 87, `agenda` 42, `vagas` 12, `textos` 54 |
| `npm test -- biblioteca unicidade aspeto` | todos passaram: 26, 17 e 23 |
| `npm run test:larguras` | 80 de 80 (as 77 de antes e as três páginas da Marta) |
| `npm run test:contraste` | 10 de 10 (as 48 pré-visualizações do `/comecar`, as 5 famílias com os tons difíceis, os 5 exemplos e o pedido em 3 toques, já num Caderno) |
| `npm run test:velocidade` | 15 de 15: no Caderno, o LCP entre 1,6 e 1,8 s (até 2,5) e o CLS a 0 |

**Os pesos do Caderno** (o teste `pesos`): HTML 12,0 a 12,1 KB (até 15), CSS 11,9 KB (até 12), JS 3,6 KB (até 5), letras 85,6 KB (até 90).

**O que mudou nos testes:**
- `familias`: a Marta na lista dos exemplos, e verificações novas do Caderno (a parte legal da psicologia, a caixa de crise no anúncio, os separadores e o nome do cabeçalho, a colagem, a etiqueta e o marcador, o horário, os vistos, as cartolinas, o percurso, as notas e as folhas arrancadas, as tiras, «consulta» na psicologia, a publicação com as três letras e as licenças, a colagem sem fotografias, a pré-visualização sem o script e com «sessão» na terapia da fala); nenhuma família escreve cores no CSS; as letras do Caderno servem-se; os cinco desenhos na página principal;
- `identidade`: a ordem nas propostas, o peso com crianças, as cores fixas dos papéis e o monograma;
- `clinicas`, `contraste`, `sitesCompletos` (`pesos` e `velocidade`), `larguras` e `biblioteca`: o Caderno e a Marta nas listas;
- `personalizar`: «tirar o logótipo põe o nome de volta no cabeçalho» procurava `class="topo__nome"` exato e falhava desde a mudança do nome do cabeçalho (`topo__nome--na-capa`, de hoje). Passou a procurar o início da classe.

**O que falhou pelo caminho e corrigi:** no `test:larguras`, a etiqueta de marcar da coluna dos separadores passava 1 px a 1024 px (faltava uma margem à direita); a 280 e a 320 px, as horas do post-it e «Adolescentes» na ficha do «Para quem» não cabiam (o post-it passou para baixo da fotografia, e as caixas para uma coluna); a 1024 px, a colagem tinha a fotografia com largura fixa e o post-it ficava sem espaço (passou a proporcional); a 360 px, o marcador alargava a linha 2 px. E o CSS passava dos 12 KB (chegou a 14,9 KB): ver o ponto 13, acima.

### O que fica por fazer

1. **As peças fora do site** (a imagem de partilha dos links, a imagem das vagas da app, os cartões e o cartaz) usam, por agora, a composição da Essencial, com o monograma no post-it e a Fredoka. Ficam para quando estas peças passarem a seguir os primeiros ecrãs novos de todas as famílias (`primeiros-ecras.md`, «O que ficou por resolver»).
2. **O cartão da proposta** no `/comecar` e no «Experimenta» ainda é o de todas as famílias (o nome, o botão e três cores, que no Caderno são o acento, o post-it e a tinta). O cartão próprio descrito acima («No cartão de proposta do «Experimenta»») entra com as miniaturas dos cartões das propostas (`08`, «Os cartões das propostas mostram o site»).
3. **Os campos novos** que a maquete pedia: o bairro (a anotação usa a cidade) e uma legenda curta por fotografia.
4. **O peso:** o CSS está a 11,9 KB de 12 (11,89 KB: sobram uns 100 bytes comprimidos), e as letras a 85,6 KB de 90. Uma mudança no Caderno que junte CSS tem de tirar outro tanto.
5. **A Marta e a Teresa** partilham a fotografia das letras de brincar (na Teresa é a da abertura; na Marta, uma das do consultório).
6. **O modo escuro:** como as outras famílias, não tem.
