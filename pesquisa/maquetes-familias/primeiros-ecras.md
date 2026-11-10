# O primeiro ecrã das quatro famílias, refeito (9 de novembro de 2026)

**O problema:** as quatro famílias (Editorial, Atelier, Mosaico e Essencial) abriam todas da mesma maneira:
1. as iniciais e o nome;
2. uma etiqueta;
3. o título grande;
4. um parágrafo;
5. o ponto das vagas;
6. «Ver os horários livres»;
7. dois botões;
8. a fotografia.

Só mudavam as cores e as letras, e pareciam peles do mesmo modelo.

**O que mudou:** cada uma passou a ter uma composição só dela, diferente das outras três e do Caderno, e sóbria, dentro do contexto da saúde. O resto das secções não mudou.

As capturas estão em `capturas/primeiros-ecras/`:
- `<família>-antes-390.png`: o exemplo antes;
- `<família>-depois-390.png`, `-360.png` e `-1280.png`: o exemplo depois;
- `<família>-depois-390-abertura-inteira.png`: a abertura toda, a 390 px;
- `<família>-depois-<caso>-390.png`: os casos a mais (ver «Os casos que verifiquei»), e o sem fotografia e o da clínica também a 1280 px;
- `todas-depois-390.png`: as quatro e o Caderno lado a lado, sem a faixa «Este é um site de exemplo».

As capturas foram tiradas com «reduzir movimento» (tudo já no sítio). Nos exemplos, com a faixa do exemplo por cima, como antes.

## O que mudou em cada família

### Essencial: o cartão de perfil profissional

`familias/essencial.js` e `essencial.css`. É o aspeto que se espera de um diretório de saúde, mas bem feito.

- **A frase de abertura** (o `h1`) vem por cima do cartão. No computador, fica ao lado dele, com a apresentação por baixo.
- **O cartão** tem:
  - a fotografia redonda (com a sala, a fotografia é a capa do cartão e o monograma fica na beira dela, como num perfil; com o retrato e fotografias do espaço, desde 9/11/2026, a primeira do espaço é a capa e o retrato fica na beira dela, e essa sai da secção do consultório; sem fotografia, o monograma; numa clínica, as caras da equipa em fila);
  - o nome e o título;
  - uma lista curta com vistos:
    - a cédula e a ordem (a ACSS, na terapia da fala); numa clínica, «Equipa de 3 nutricionistas» e a ordem;
    - onde dá consultas (o texto dela);
    - a primeira consulta (ou o serviço principal), com a duração e o preço;
    - as línguas, se houver mais do que o português;
  - as vagas, «Ver os horários livres» e os dois botões.
- **A apresentação** vem a seguir ao cartão, no telemóvel.
- **No computador,** as próximas 4 horas livres ficam num quadro ao lado do cartão, com «Todas as horas». No telemóvel, não aparecem, porque a secção dos horários vem logo a seguir.
- **O fundo** da abertura é a superfície, e o cartão é branco, com sombra leve.
- **O que saiu:** a faixa de confiança com os selos, porque a lista do cartão faz esse papel.
- **Cuidado com a publicidade em saúde:** os vistos são só de uma lista de factos. Não há nenhum selo de «verificado» ao pé do nome, nem estrelas, nem «recomendado».

### Editorial: a capa de revista

`familias/editorial.js` e `editorial.css`.

- **O nome é o título da revista:**
  - a letra encolhe ou cresce até encher a linha, no telemóvel e no computador. O `editorial.js` tem a largura de cada letra da Newsreader, medida no browser (`LARGURAS`), e o CSS divide a largura do contentor pela medida do nome (`cqi`), com 3% de folga;
  - um nome comprido parte-se em duas linhas no telemóvel (até três), com as quebras escolhidas para a linha mais comprida ser a mais curta possível. No computador, fica numa linha se a letra tiver pelo menos 64 px;
  - no computador, a letra tem no máximo 176 px. Um nome curto enche a linha com as letras mais afastadas.
- **A linha da edição:** por baixo, entre dois filetes, a profissão à esquerda e o sítio à direita («Braga e online»).
- **A fotografia é a da capa, alta:**
  - o retrato, a sala ou, numa clínica, até três retratos com o nome;
  - sem fotografia, a capa é tipográfica: o monograma grande em contorno, num quadro.
- **As vagas** vão num selo redondo de fundo sólido (o acento; sem vagas, a superfície forte), um pouco rodado, no canto da fotografia.
  - Numa clínica, o selo fica numa faixa à direita das caras no telemóvel, e por baixo delas no computador, para não tapar nenhuma cara.
- **A frase** é a chamada principal, com o fim em itálico, como antes.
- **As chamadas secundárias:** as 3 primeiras áreas, cada uma uma ligação para «Como posso ajudar», com o número da secção («Ansiedade · 03 · Como posso ajudar»).
  - No telemóvel, ficam numa coluna ao lado da fotografia (numa clínica, por baixo da frase). No computador, ficam numa fila por baixo da frase.
- **Depois vêm** a apresentação, «Ver os horários livres», os botões e a ficha (os selos), como antes.
- **O que saiu:** a legenda do retrato («Inês Exemplo, psicóloga clínica, em Braga.»), que repetia o nome da capa.
- **O movimento:** o nome e a frase sobem, a fotografia descobre-se e o selo cai no canto, como um autocolante.

### Atelier: o arco

`familias/atelier.js` e `atelier.css`.

- **No telemóvel, o primeiro elemento é o arco grande:**
  - com o retrato ou a sala;
  - sem fotografia, com o monograma sobre a forma orgânica gerada;
  - numa clínica, três arcos.
- **Um seixo de fundo sólido sobrepõe a base do arco:** tem as vagas e a próxima hora livre («Próxima hora livre: Terça, 10 nov., 10:00 →»). A forma vem da semente de cada site.
- **Depois vêm:**
  - o nome, na Fraunces, com a profissão e o sítio por baixo;
  - a frase com o sublinhado à mão;
  - o botão de marcar em forma de seixo (os cantos também vêm da semente);
  - a apresentação e os selos.
- **No computador,** o arco fica à direita e o texto à esquerda.
- **O que saiu:** a etiqueta em pílula com a profissão; o nome passou para o lugar dela.
- **O movimento:** o arco sobe e, a seguir, o seixo assenta na base dele.

### Mosaico: a grelha de azulejos

`familias/mosaico.js` e `mosaico.css`.

**O primeiro ecrã é uma grelha de azulejos**, cada um num bloco de cor da paleta, com o texto que ela garante por cima. São 2 colunas no telemóvel e 4 no computador.

| Azulejo | Cor | Telemóvel | Computador |
|---|---|---|---|
| O nome e o título | acento (`bloco1`) | largo | 2 colunas |
| A frase (`h1`) e a apresentação | segundo bloco (`bloco2`) | largo | 2 colunas |
| A fotografia | — | quadrada | 2 × 3, à direita |
| As vagas | fundo, com uma linha | ao lado da fotografia | na fila de baixo |
| A próxima hora livre, em grande | acento | larga | na fila de baixo |
| A primeira consulta, com o preço em grande e a duração | segundo bloco | metade | na fila de baixo |
| Onde (a cidade e se é no consultório, online ou as duas) | fundo, com uma linha | metade | na fila de baixo |
| O azulejo escuro de marcar (`bloco3`) | escuro | largo, no fim | por baixo da frase, à vista no primeiro ecrã |

- **O azulejo escuro de marcar** tem o título dos contactos, os dois botões e um quadrado de azulejos gerados ao lado. O quadrado sai abaixo de 420 px.
- **A fotografia:**
  - numa clínica, as caras da equipa em azulejos redondos sobre os azulejos gerados;
  - sem fotografia, o monograma num azulejo redondo sobre eles.
- **Sem vagas no site** (`oculto`), o azulejo ao lado da fotografia mostra a cédula (ou a equipa), para nunca ficar um buraco.
- **Sem horas,** a linha da hora sai da grelha.
- **Sem vagas,** o azulejo de marcar diz «Neste momento não tenho vagas…» em vez de repetir «Lista de espera».
- **O que saiu:** os selos debaixo da abertura, porque os azulejos já dizem isso (a cédula continua no rodapé).
- **O movimento:** os azulejos assentam um a um, como numa parede.

## O que mudei no que é comum

- **`familias/comuns.js`:**
  - `servicoDaPrimeira`: a primeira consulta, para a Essencial e o Mosaico. É o serviço com «primeira» no nome ou, sem ele, o principal;
  - `proximasHoras`, `atalhoDaHora` e `diaCurto`: as horas livres do primeiro ecrã (Essencial, Atelier e Mosaico).
- **As horas do primeiro ecrã são atalhos:**
  - levam `data-atalho` e `data-atalho-quem`, e não `data-quando` nem `data-contacto`. Assim, as horas e os toques continuam a contar-se uma vez só, na secção. Os testes `agenda` e `novidades` contam os `data-quando`, e o «Com quem?» mostra as primeiras 8 de todas as `[data-quando]`;
  - sem o script (por exemplo, na pré-visualização do `/comecar`), levam a `#horarios`.
- **`modelos/site/site.js`** (12 linhas):
  - tira os atalhos que já passaram, como faz às horas da secção;
  - um toque num atalho clica na mesma hora da secção. Abre o pedido em 3 toques só com o que falta, ou o WhatsApp, e as estatísticas contam a hora lá.
  - Com todas as horas passadas, o quadro (Essencial), a linha do seixo (Atelier) ou o azulejo (Mosaico) saem: `data-com-horarios` e `:has(li)`.
- **`pagina.js` e `base.css`:** não mudei nada.

**O que não mudou:**
- o `<h1 id="t-inicio">` é sempre a frase de abertura, e o único `h1`. O nome em destaque (o título da revista, o nome no Mosaico e no cartão) é um `<p>`;
- o primeiro `[data-contacto]` dentro de `#inicio` é sempre o botão principal (a barra do telemóvel esconde-se enquanto ele está à vista);
- `<a class="ver-horarios" href="#horarios" data-com-horarios>Ver os horários livres</a>` continua em todas, como o teste `novidades` procura;
- as classes do `section#inicio` acabam no nome da abertura (`capa capa--sala`, `perfil perfil--sala`), como os testes `clinicas` e `personalizar` procuram. As variantes de cada composição usam `:has()` e não classes a mais;
- as cores vêm só das variáveis da paleta. Nenhum texto fica por cima de uma fotografia ou de um padrão sem fundo sólido: o selo, o seixo, o monograma e os azulejos têm fundo próprio, e o nome da Essencial começa sempre abaixo da capa;
- o movimento é só em CSS, dentro de `prefers-reduced-motion: no-preference`.

**O peso do CSS** (o `base.css` com o da família, comprimido; o limite é 12 KB):

| Família | Antes | Depois |
|---|---|---|
| Editorial | 8,4 KB | 9,4 KB |
| Atelier | 8,5 KB | 9,0 KB |
| Mosaico | 8,8 KB | 9,6 KB |
| Essencial | 7,8 KB | 8,6 KB |

## Os casos que verifiquei

Cada caso nas quatro famílias, a 390 × 844, a 360 × 800 e a 1280 × 800, com a abertura inteira também. Os casos foram feitos na app de testes, com o script `capturas.cjs` do scratchpad:
- **o exemplo** de cada família (Inês, Rita, clínica de nutrição, Teresa), com as horas livres;
- **`retrato`:** um consultório com o retrato, as horas livres, o aviso de férias à vista, consultório e online, e o inglês;
- **`sala`:** a mesma pessoa, com a abertura da sala;
- **`sem-foto-online`:** sem fotografias, só online e com poucas vagas, com um nome muito comprido («Maria Albertina Conceição Vasconcelos») e as horas online;
- **`clinica`:** a clínica com as caras de três pessoas e as horas de duas, com o «Com quem?»;
- **`sem-vagas-logotipo`:** sem vagas (a lista de espera e «Colegas com vagas»), sem fotografia, com logótipo e sem horas.

**Também verifiquei:**
- em cada captura, que nada passa da largura, que a frase é o único `h1` e que o primeiro contacto da abertura é o botão principal;
- num browser (`verificar-atalhos.cjs`, nos exemplos da Teresa, da Rita e da clínica de nutrição):
  - tocar numa hora do primeiro ecrã abre o pedido dessa hora («Pedir esta hora»);
  - os atalhos não têm `data-quando` nem `data-contacto`;
  - a barra do telemóvel só se esconde com o botão principal à vista.

**O modo escuro:** nenhuma das quatro famílias o tem, por isso não há capturas dele.

## Os testes

**Antes de mexer** (a base): `familias` 73 de 73, `test:larguras` 77 de 77, `test:contraste` 10 de 10.

**No fim, com a app de testes compilada de novo:**

| Teste | Resultado |
|---|---|
| `npm test -- familias agenda vagas novidades personalizar clinicas pesos` | todos passaram: `familias` 79, `agenda` 42, `vagas` 12, `novidades` 87, `personalizar` 67, `clinicas` 20, `pesos` 12 |
| `npm run test:larguras` | 77 de 77 |
| `npm run test:contraste` | 10 de 10 (as 48 pré-visualizações do `/comecar`, as 4 famílias com os tons difíceis e os 4 exemplos) |
| `verificar-atalhos.cjs` (no scratchpad) | 14 de 14 |

**O que falhou pelo caminho e corrigi:**
- `test:larguras`, na primeira ronda: no Mosaico, «Aceitamos» não cabia em meio azulejo a 280 e a 320 px (saía 35 e 15 px). O ponto passou para cima do texto, e a letra cresce com o ecrã;
- na Editorial, um nome comprido não partia no telemóvel: a regra `.capa__nome br` ganhava às quebras;
- na Essencial, o nome ficava 4 px por cima da capa;
- na clínica da Editorial, o selo tapava uma cara.

**«Não são peles»:** entre 15% e 20% das classes em comum (o limite é 35%). As que sobram são as das secções e dos botões.

**Os pesos** (o teste `pesos`, nos casos completos): HTML de 9,6 a 12,8 KB, CSS de 8,6 a 9,7 KB e a imagem do topo de 24,7 a 98,5 KB. Tudo dentro dos limites.

**Os testes que mudei,** porque verificavam classes da abertura antiga que mudaram de propósito:
- `familias`:
  - a Teresa: o cartão de perfil (a capa com a sala, a cédula da ACSS na lista com vistos, as próximas horas), em vez de `destaque__imagem` e da faixa `confianca`;
  - a clínica de nutrição: a grelha de azulejos (a sala num azulejo quadrado, a próxima hora em grande, a primeira consulta, e os azulejos gerados no azulejo de marcar e na faixa dos contactos), em vez do azulejo redondo com a sala;
  - e verificações novas:
    - a capa da Editorial (o nome, o selo e as chamadas com o número da secção);
    - o seixo e o botão em forma de seixo do Atelier;
    - em cada família, que a frase é o único `h1`, que o primeiro contacto da abertura é o botão principal e que as horas da abertura não levam `data-quando`.
- `clinicas`: na Essencial, as caras da equipa são `perfil__caras` (eram `destaque__equipa`).

**As imagens da página principal** («Os desenhos», em `app/modelos/principal/exemplos/`): refiz as quatro com o primeiro ecrã novo. É a mesma captura do `scripts/exemplos.cjs` (que diz para correr de novo quando uma família muda), mas sem refazer os focos das fotografias nem o retrato da Inês, que não mudaram.

## O que ficou por resolver

1. **As outras peças com o desenho de cada família ainda têm a abertura antiga:**
   - a imagem de partilha dos links (`lib/sites/partilha.js`);
   - a imagem das vagas da app (`lib/imagens/imagemDasVagas.js`);
   - os cartões e o cartaz (`lib/sites/pecas.js`);
   - as peças do marketing que mostram os sites (por exemplo, as stories 26 e 28).

   Falta decidir se seguem as composições novas (por exemplo, a capa de revista na imagem de partilha da Editorial). As peças do marketing refazem-se com o `gerar.cjs`.
2. **Os sites já publicados** só mudam quando se voltam a publicar: «Voltar a publicar todos os sites», no painel. Os que têm agenda já se publicam todos os dias.
3. **O nome aparece duas vezes no topo do telemóvel:** no cabeçalho e no título da revista (Editorial), no azulejo do nome (Mosaico) ou no cartão (Essencial). Pode esconder-se o nome do cabeçalho na página inicial, mas o cabeçalho é o mesmo nas páginas interiores. Fica para decidires.
4. **No telemóvel, a ação principal fica mais abaixo em duas famílias:**
   - **Mosaico:** o azulejo de marcar é o último da grelha (a cerca de 1.100 px). Até lá, a barra do telemóvel faz de botão. Pode subir para logo a seguir à frase, se preferires;
   - **Essencial:** com a faixa «Este é um site de exemplo», os botões do cartão ficam logo abaixo do primeiro ecrã, a 390 × 844. Sem a faixa, como num site a sério, ficam à vista.
5. **Editorial:**
   - as chamadas («03 · Como posso ajudar») partem-se em duas linhas na coluna estreita do telemóvel;
   - numa clínica, no telemóvel, as caras ficam mais pequenas (cerca de 85 px), para o selo caber numa faixa à direita.
6. **A medida das letras da capa** (`LARGURAS`, em `editorial.js`) foi medida no browser com a Newsreader v1, a 40 e a 120 px, com -0,02 em de espaçamento. Se a letra mudar, mede-se outra vez. Um nome com letras fora da tabela conta como largo: fica um pouco mais pequeno, mas nunca passa da linha.
7. **Os browsers antigos:** as variantes de cada composição usam `:has()` (Safari 15.4+, Chrome 105+, Firefox 121+). Separei as regras, para um browser sem `:has()` ficar com a composição de base, sem a perder toda.
8. **Não corri** o `npm run test:velocidade` (o LCP com 4G lento). Os tamanhos das imagens do topo mudaram: 56vw na Editorial, 46vw no Mosaico, a capa de 90vw na Essencial. O `pesos` passa, mas vale a pena confirmar o LCP antes de publicar.
9. **O passo 2 do `08`** (as alternativas em cada secção, escolhidas pelo gerador) não fazia parte disto: só mudou o primeiro ecrã.

## Resolvido depois, no mesmo dia

- **O nome duas vezes no topo (ponto 3):** na página inicial, o cabeçalho das quatro famílias fica só com o monograma (ou o logótipo). O nome continua lá para os leitores de ecrã (`topo__nome--na-capa`, em `base.css`). Nas páginas interiores, fica à vista.
- **O azulejo de marcar do Mosaico (ponto 4):** passou para logo a seguir à frase, no telemóvel e também no HTML, para a ordem do teclado acompanhar a do ecrã. No computador fica onde estava.
- **As chamadas da Editorial (ponto 5):** «03 · Como posso ajudar» aparece uma vez, por cima das chamadas, em vez de se repetir debaixo de cada uma.
- **A velocidade (ponto 8):** o `npm run test:velocidade` passa (12 de 12), com o LCP entre 1,2 e 2 s (até 2,5) e o CLS a 0.
- **Os testes:**
  - `familias` (80) e `clinicas` (20), com duas verificações novas: o sumário da capa e o nome do cabeçalho;
  - `test:larguras` (77) e `test:contraste` (10).
- **As imagens de «Os desenhos»** na página principal foram refeitas (`node scripts/exemplos.cjs`). A comparação das sete famílias está em `capturas/todas-390-ecra.png`.
- **Fica para depois** (ponto 1): a imagem de partilha, a das vagas, os cartões, o cartaz e as peças do marketing passam a seguir os primeiros ecrãs novos quando entrarem as famílias novas, para se fazer tudo de uma vez.
