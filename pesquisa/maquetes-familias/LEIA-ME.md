# Maquetes das próximas famílias

**O estado (9/11/2026):**
- **o Caderno** foi aprovado;
- **o Cartaz e a Linha** estão arquivados em `arquivadas/`, por estarem fora do contexto da saúde, mas algumas peças deles aproveitam-se nas composições das secções;
- **a Sala** (`sala.html`, psicologia, a Inês) e **o Movimento** (`movimento.html`, fisioterapia, a Rita) foram aprovados. A Sala foi corrigida a pedido do dono:
  - o retrato aparece pelo vão da porta aberta;
  - a placa com o nome fica pequena, na parede;
  - as vagas ficam numa linha simples;
  - a porta abre para quem chega, sem os triângulos de fundo.
- **o Caderno** está a passar para o motor, com um exemplo novo: a Marta, psicóloga de crianças em Aveiro;
- **a Mesa** (`mesa.html`, nutrição, a Joana) foi aprovada;
- **o Som** (`som.html`, terapia da fala, a Teresa) está feito em maquete: a onda do nome, com uma barra por som e a sílaba tónica em destaque, sai do retrato. A regra das três famílias exclusivas por profissão e as fases estão no `08`, em «Famílias exclusivas de cada profissão»;
- **o congelamento de 9/11/2026** (`17-avaliacao-e-plano.md`): até ao lançamento, só a Sala passa para o motor, porque a comunicação é só para psicólogos. O Movimento, a Mesa e o Som ficam em maquete até essas profissões terem marketing próprio;
- **`geradores/`:** os programas que geraram a onda do Som (`som/onda.cjs`: as sílabas, a tónica, a altura de cada barra, os nomes compridos) e o goniómetro e as trajetórias do Movimento (`movimento/gerar.cjs`). Servem para passar estas famílias para o motor. Os caminhos que têm lá dentro são os da pasta temporária onde foram feitos;
- **as quatro famílias de hoje** têm, desde 9/11/2026, cada uma o seu primeiro ecrã, já no motor: a capa de revista na Editorial, o arco na Atelier, a grelha de azulejos no Mosaico e o cartão de perfil na Essencial (`primeiros-ecras.md`, com as capturas em `capturas/primeiros-ecras/`). A comparação das sete está em `capturas/todas-390-ecra.png`;
- **os exemplos com mais fotografias, logótipos e informação** (9/11/2026): as capturas de cada `/exemplos/<nome>` a 390 e 1280 px, «Os desenhos» da página principal (a do pré-lançamento e a do lançamento) e as seis imagens antes e depois estão em `capturas/exemplos-ricos/`.

**As decisões da Sala e do Movimento** (as notas de cada uma estão em `sala.md` e `movimento.md`):
- **Sala:**
  - **a letra:** Spectral, para não se aproximar da Editorial, que usa a Newsreader;
  - **as cores:** a areia, o latão e a madeira ficam fixos, e o acento sai da paleta de cada site;
  - **sem vagas,** a porta continua entreaberta (fechada leria-se «não entre») e a placa diz «Lista de espera»;
  - **numa clínica,** a placa da clínica na porta e uma placa pequena por profissional;
  - **para ficar mais sóbria,** saem o bengaleiro e o expositor dos textos;
  - **a corrigir ao passar para o motor:** as lombadas da estante cortam os nomes no telemóvel («Depre»), e por baixo do folheto dos textos sobra uma caixa vazia.
- **Movimento:**
  - **o `h1`** continua a ser a frase de abertura, como em todas as famílias, e o nome dentro do goniómetro não é título;
  - **a letra:** Manrope, por ter números tabulares, o zero sem traço e o peso 300 para as medidas;
  - **as quatro fases** (avaliar, o plano, as sessões, a autonomia) passam a ser textos de sempre da fisioterapia, que se mudam na app, e a linha de progressão de cada serviço sai do tipo de serviço;
  - **«0 degraus até à porta»** vem de um campo novo e opcional, «Acesso» (sem degraus, elevador, degraus), útil em todas as famílias;
  - **o laranja** sai da paleta (um segundo acento), e as cores das vagas são as comuns;
  - **com muitas horas no mesmo dia,** a régua mostra no máximo três, com os rótulos alternados;
  - **no `/comecar`:** em primeiro no «Em boas mãos» na fisioterapia, e em segundo no «Com energia».

A segunda ronda foi de três maquetes de famílias novas para os sites dos clientes (`pesquisa/08-redesenho-dos-sites.md`, «Esqueletos diferentes e o desenho à medida»). Cada uma é um site inteiro de um dos exemplos e abre-se com dois cliques no browser. As letras novas vêm do Google Fonts, por isso é preciso internet para as ver como devem ser.

**Porque existem:** a 9/11/2026, a primeira ronda (Carta, Noite e Luz) foi rejeitada por ser «muito simples e parecida com as que já existem». O problema era o esqueleto. As quatro famílias de hoje e essas três maquetes abriam todas da mesma maneira: as iniciais e o nome, uma etiqueta, o título grande, um parágrafo, o ponto das vagas, a ligação para as horas e dois botões. Só mudavam as cores e as letras. Estas três mudam a composição: cada uma tem o seu primeiro ecrã e os seus componentes, que nenhuma outra família tem.

| Ficheiro | Família | Exemplo | Notas |
|---|---|---|---|
| `caderno.html` | Caderno (aprovada) | Teresa, terapia da fala, Coimbra e online | `caderno.md` |
| `arquivadas/cartaz.html` | Cartaz (arquivada) | Rita, fisioterapia, Lisboa | `arquivadas/cartaz.md` |
| `arquivadas/linha.html` | Linha (arquivada) | Clínica de Nutrição Exemplo, Porto (equipa de três) | `arquivadas/linha.md` |
| `capturas/` e `arquivadas/capturas/` | | Cada uma a 390 px e a 1280 px (o primeiro ecrã e a página inteira) e ao lado das quatro de hoje (`*-lado-a-lado-390*.png`). Também `capturas/todas-390-ecra.png`, com as sete juntas | |

## As três

**Cartaz**: o cartaz tipográfico suíço.
- **O primeiro ecrã:** o nome em letra enorme, cada palavra à largura do ecrã, e um campo vermelhão com «Poucas vagas.» e a próxima hora livre em grande. A seguir, a barra preta «Marcar sessão» de ponta a ponta e a fotografia a preto e branco, a sangrar para o lado.
- **Pela página fora:** números de secção enormes, preços de cartaz, as áreas em pesos alternados, os passos em escada e o telefone a toda a largura.
- **Para quem:** quem tem energia e quer ser lembrado. Responde a «Com energia».
- **As letras:** Archivo (estreita, nos títulos) e Instrument Sans.

**Linha**: o mapa de metro e o painel de partidas.
- **Cada profissional é uma linha,** com a sua cor e a sua insígnia. O primeiro ecrã é o diagrama das linhas a chegar à «Clínica · Bonfim», com o painel «Próximas horas livres» (as horas a virar, quem atende, clínica ou online).
- **A página é um percurso:** uma linha grossa liga as secções, que são estações.
- **Os componentes:**
  - o caminho até à consulta são quatro paragens;
  - os preços são uma tabela de tarifas;
  - os contactos são o painel de informação da estação.
- **Para quem:** clínicas e equipas. Responde a «Em boas mãos» e fica em primeiro quando é uma clínica.
- **As letras:** Barlow e Barlow Semi Condensed.

**Caderno**: o caderno e o quadro de cortiça.
- **O papel e o primeiro ecrã:** papel quadriculado com a margem vermelha e separadores de índice coloridos. No primeiro ecrã, a fotografia colada com fita-cola e uma seta com uma anotação à mão. As vagas estão num post-it com as próximas horas, e o aviso de férias noutro.
- **Pela página fora:**
  - os serviços em fichas de cartolina com um clip;
  - o caminho até à sessão num percurso tracejado com ícones;
  - os contactos num anúncio com tiras para arrancar, preso num quadro de cortiça.
- **Para quem:** quem trabalha com crianças e famílias. Responde a «Em casa».
- **As letras:** Fredoka (títulos), Atkinson Hyperlegible (texto) e Caveat (só nas anotações).

## O que as três têm em comum

**O conteúdo:**
- as secções com os ids do site, cada uma com o título `t-<id>`;
- o selo das vagas e o aviso de férias;
- as próximas horas livres;
- os serviços com a duração e o preço;
- as perguntas frequentes;
- os contactos, com o botão de marcar e a barra fixa de marcar no telemóvel;
- o rodapé legal inteiro: o titular, a cédula (ou os profissionais), a ERS, a licença, o NIF, a morada, as regras da profissão e o Livro de Reclamações.

A caixa de crise só aparece na psicologia, e nenhum destes exemplos é de psicologia.

**As regras de desenho:**
- as cores são todas variáveis CSS em `:root`;
- os contrastes foram calculados com a fórmula WCAG (texto ≥ 4,5:1; títulos grandes, gráficos e ícones ≥ 3:1), e as contas estão nas notas de cada uma;
- nunca há texto por cima de uma fotografia ou de um padrão;
- nada passa da largura a 360, 390 e 1280 px;
- não têm scripts.

**O movimento**, só em CSS:
- ao chegar e ao descer (`animation-timeline: view()`):
  - no Cartaz, o nome afasta-se e os números crescem;
  - na Linha, o percurso desenha-se e as estações acendem;
  - no Caderno, o marcador pinta-se e os post-its assentam;
- só corre nos browsers que o suportam e sem «reduzir movimento»; de resto, tudo aparece parado e completo;
- as notas de cada uma dizem o que mexe e onde.

**O que falta, porque vem do motor e não da família:**
- o pedido em três toques e o filtro do «Com quem?» (`site.js`);
- a paleta gerada a partir do gosto: aqui, cada família tem cores fixas;
- as páginas dos textos e do aviso de privacidade.

## A opinião do dono e o que fica (9/11/2026)

- **O Caderno fica:** «uma excelente ideia». A metáfora vem do mundo do consultório (as notas, as atividades com crianças, o quadro da sala de espera).
- **O Cartaz e a Linha ficam arquivados como famílias.** Gostou do conceito, mas estão fora do contexto da saúde: o Cartaz é agressivo para um consultório («POUCAS VAGAS.» em grande soa a pressão de vendas), e o metro não diz nada de saúde.
- **Algumas peças aproveitam-se** como composições alternativas das secções, no passo 2 da ordem do `08`:
  - o painel das próximas horas livres (da Linha);
  - cada profissional de uma clínica com a sua cor e a sua insígnia (da Linha);
  - o caminho até à consulta em paragens numeradas (da Linha);
  - os preços em números grandes (do Cartaz).
- **A regra para as próximas famílias:** a metáfora sai do mundo de cada profissão ou do próprio consultório, e fica sóbria, sem corpos nem «antes e depois». As ideias estão no `08`, em «As próximas famílias».

## Decidido a 9/11/2026

O dono gostou das três e deixou os pontos em aberto à minha escolha. Os do Cartaz e da Linha ficam aqui para quando se aproveitarem as peças. As listas «O que falta decidir» das notas de cada uma ficam respondidas aqui.

**Comum, e já feito no motor para as quatro famílias de hoje:**
1. **«Marcar sessão»** na fisioterapia e na terapia da fala: no botão, no título e nas perguntas do pedido em três toques e nas mensagens de WhatsApp, também na das horas livres (`sites/contexto.js`, `sites/modelo.js`, `agenda/disponibilidade.js`).
2. **As palavras com hífen** já não se partem na frase de abertura (`familias/comuns.js`, `semPartir`).
3. **A barra fixa de marcar no telemóvel** só entra quando o botão principal da abertura sai do ecrã (`modelos/site/site.js`). Sem o script, fica sempre, como antes.

**Comum, quando as famílias novas entrarem no motor:**
4. **Os campos novos** entram com a família que os usa, e sem eles a família funciona na mesma:
   - o bairro (opcional, em «Onde e quando»); sem ele, a anotação do Caderno usa a cidade;
   - os transportes perto, com o tipo, o nome e os minutos a pé (o «Chegar» da Linha); sem eles, fica o texto de «Como chegar»;
   - em cada profissional de uma clínica, se dá consultas online e para quem é; sem isso, a estação «Online» liga-se à da clínica, e não à linha de uma pessoa.
5. **As letras** (todas OFL, guardadas no projeto com a licença e recortadas):
   - Cartaz: Archivo (de 62 a 75 % de largura, pesos 300 a 900) e a Instrument Sans, que já existe;
   - Linha: Barlow Semi Condensed (600 e 700) nas placas e nos títulos, e a Figtree, que já existe, no texto;
   - Caderno: Fredoka nos títulos, Caveat só nas anotações e a Figtree no texto, em vez da Atkinson Hyperlegible, que corta o zero com um traço (nos números de telefone e de cédula salta à vista).

**Cartaz:**
- **As fotografias:** a preto e branco por omissão, porque é a cara do cartaz. O cliente passa-as a cores em «O aspeto».
- **Os nomes compridos:** no nome enorme vão só o primeiro e o último nome, cada palavra com o tamanho medido pela letra (as larguras guardadas como os glifos do monograma). O nome completo fica na faixa de cima e no rodapé.
- **A faixa a correr** deixa de repetir as áreas, que estão logo acima. Mostra o horário, o sítio, a duração e as línguas.
- **O índice** fica: é o menu.
- **As cores sobre o acento:** texto preto ou branco, o que tiver mais contraste. Os números grandes ficam a tinta quando o acento não dá 3:1 no papel.
- **No «Com energia»:** o Cartaz em primeiro, depois a Mosaico.

**Linha:**
- **A linha do percurso** fica na cor do acento.
- **Os dois horários ficam:** o painel curto no topo, para decidir depressa, e o completo na paragem «Marcar».
- **Os títulos das secções** são os de sempre, os mesmos que o cliente vê na app. A metáfora fica nas placas e nos números das paragens.
- **A placa presa no topo do telemóvel** fica.
- **Uma só peça escura:** o painel de partidas.
- **No «Em boas mãos»:** em primeiro quando é uma clínica, em segundo nos outros casos.
- **Um profissional sozinho:** uma linha só, do nome ao consultório (e ao online).

**Caderno:**
- **As cores:** as dos post-its e dos separadores ficam fixas, porque são a cara da família. A tinta (o azul) passa a ser o acento de cada site.
- **Sem fotografia do espaço:** a colagem leva o monograma num cartão colado, sobre o padrão gerado, e nunca imagens geradas por IA.
- **As tiras para arrancar levam o telefone:**
  - numa clínica, o da clínica;
  - sem telefone, o WhatsApp;
  - sem nenhum dos dois, não há tiras e o anúncio mostra o email.
- **A caixa de crise na psicologia:** a comum a todas as famílias, em papel liso, junto dos contactos.
- **A Fredoka** fica em todas as profissões.
- **No «Em casa»:** logo a seguir à Atelier.

**A seguir** (a ordem decidida a 9/11/2026, em `08`):
1. refazer o primeiro ecrã das quatro famílias de hoje;
2. pôr as miniaturas nos cartões das propostas;
3. dar 2 ou 3 composições a cada secção, escolhidas pelo gerador;
4. a ferramenta do cliente para mudar a ordem e o desenho das secções.
