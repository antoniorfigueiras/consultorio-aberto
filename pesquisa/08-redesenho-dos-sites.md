# Redesenho dos sites dos clientes: o que está feito e o que vem a seguir

Plano aprovado a 2 de novembro de 2026. Objetivo: em 48 horas, cada psicólogo recebe um site desenhado para ele, que não
se confunde com nenhum outro. O desenho junta três camadas:
- **uma família de desenho**, com HTML próprio por secção e não só CSS;
- **uma identidade gerada para a pessoa:** a paleta da fotografia, o monograma das iniciais e um padrão feito a partir do nome;
- **o conteúdo dela.**

Datas que mandam:
- **mudado a 9/11/2026 e antecipado a 10/11/2026** (`17-avaliacao-e-plano.md`): a página fica no ar, sem anúncio, de 17 a 23 de novembro de 2026 e o Instagram vai de 4 de janeiro a 28 de fevereiro de 2027, só para psicólogos;
- o lançamento decide-se no fim de fevereiro: em março, para psicólogos, ou a 20 de abril de 2027;
- até lá, o redesenho está congelado: só a Sala e as propostas da profissão entram no motor.

## Já está feito (2 de novembro)

- **A identidade** (`app/src/lib/sites/identidade/`), testada pelo teste `identidade`:
  - `cor.js`: as contas de cor (OKLCH, sRGB e contraste da WCAG), escritas por nós, sem dependências.
  - `paleta.js`: a paleta de cada site. 3888 combinações testadas, e todas cumprem o contraste em cada par com texto.
  - `fotografia.js`: as cores de uma fotografia, iguais no browser e no servidor.
  - `monograma.js`: o monograma das iniciais, nos estilos Editorial, Atelier e Mosaico. Nunca Ψ nem selos.
  - `padroes.js`: os padrões (ondas, formas orgânicas, sublinhados, azulejos, filetes).
  - `aleatorio.js`: o acaso que se repete, para o mesmo site sair sempre igual.
  - `index.js`: valida a identidade guardada e calcula o resto.
- **O motor** (`app/src/lib/sites/`):
  - `contexto.js`: tudo o que o site diz, com as regras de sempre (vagas, botões, horários, aviso, línguas).
  - `pagina.js`: a página comum (metadados, letras, paleta, rodapé legal em ficha, pedido de marcação, script).
  - `privacidade.js`: o aviso de privacidade, com o plural certo nas clínicas.
  - `index.js`: a entrada.
  - **Regra de transição:** um site só usa o motor novo se tiver `dados.identidade` com uma família que exista. Os outros continuam no desenho antigo até à migração.
- **A família Editorial** (`familias/editorial.js` e `app/modelos/sites/familias/editorial.css`):
  - a capa de revista;
  - as secções numeradas;
  - as áreas em índice;
  - os serviços em lista de preços;
  - a reportagem do consultório;
  - o "sobre" com capitular e a formação ao lado;
  - os contactos num bloco escuro, com o monograma gigante em contorno.
- **As letras** (OFL, alojadas por nós, com a versão no nome): Newsreader, Fraunces (suave), Figtree, Bricolage e Instrument Sans, em `app/modelos/sites/letras/`. Os glifos dos monogramas estão em `app/modelos/sites/glifos/`, gerados com `node scripts/glifos.cjs <ttf> <nome>`.
- **O exemplo** `/exemplos/ines` (`app/modelos/exemplos/ines.json`), servido sem passar pela base de dados.
- **A publicação** só copia o CSS e as letras da família. A rota `/recursos/sites/` só serve CSS e letras.
- **Decidido com o dono a 2 de novembro:**
  - sem "Guardar nos contactos";
  - as urgências (112 e SNS 24) numa linha junto dos botões de contacto, sem interruptor, em todos os sites com psicologia (desde 3/11, as outras profissões não a têm);
  - a identificação legal em ficha;
  - as barras de scroll finas, também na janela "Marcar consulta".
- **Testes:** `identidade` (15) e `familias` (29). Os testes antigos continuam a passar.

## Feito a 3 de novembro (a T9 de `11-quatro-profissoes.md`)

- **A família Atelier** (`familias/atelier.js` e `atelier.css`), "sala acolhedora, papel recortado":
  - Fraunces suave e Figtree;
  - a abertura num arco sobre uma forma orgânica gerada, com o fim da frase sublinhado à mão;
  - as áreas em seixos, cada um com a sua forma;
  - os serviços em etiquetas com sombra;
  - o consultório num percurso de arcos;
  - a primeira consulta num balão;
  - ondas entre a abertura e as secções, e por cima dos contactos.
- **A família Mosaico** (`familias/mosaico.js` e `mosaico.css`), "azulejo contemporâneo":
  - Bricolage (700) e Instrument Sans;
  - a abertura num bloco de cor, ao lado de azulejos de Truchet gerados, com a fotografia (ou o monograma) num azulejo redondo;
  - os horários, as áreas e os preços em azulejos das três cores da paleta; as colunas das áreas fecham a grelha;
  - a equipa em azulejos redondos;
  - uma faixa de azulejos por cima dos contactos.
- **Os exemplos, um por profissão:**
  - a Inês, psicóloga em Braga, em Editorial (`/exemplos/ines`);
  - a Rita, fisioterapeuta em Lisboa, só no consultório, em Atelier (`/exemplos/rita`);
  - a Clínica de Nutrição Exemplo, no Porto, com três nutricionistas e a fotografia da sala, em Mosaico (`/exemplos/nutricao`, fotografias em `app/modelos/exemplo-nutricao/`, com os créditos).
  
  **Desde 9/11/2026, os exemplos têm mais fotografias e informação:** cada pessoa tem o retrato (a Marta, psicóloga de crianças, só o espaço), a clínica tem as caras da equipa, cada consultório tem 2 a 4 fotografias do espaço (nenhuma repetida noutro exemplo, e uma cara só num exemplo), a clínica e a Teresa têm um logótipo inventado, e todos têm as línguas e mais perguntas próprias. Na Essencial, com o retrato e fotografias do espaço, a primeira passa a ser a capa do cartão, com o retrato na beira dela. Os casos sem fotografias (o arco com o monograma, a sala num azulejo, a capa com o monograma) verificam-se com sites do próprio teste `familias`. Os créditos estão no `CREDITOS.md` de cada pasta.
  
  A Clínica Mente Serena, com 3 psicólogos, deu lugar à clínica de nutrição: assim há um exemplo de cada profissão.
- **A biblioteca v0** (`app/modelos/textos/<profissão>.json`), para as quatro profissões:
  - as frases de abertura, para quem trabalha sozinho e para clínicas, 2 em cada tom (próximo, sereno, sóbrio);
  - um texto de cada uma das 12 áreas em cada tom.
  
  `app/src/lib/textos/biblioteca.js` escolhe a versão menos usada na cidade e preenche o "onde". **Nos sites desde 5/11** (`app/src/lib/textos/textosDoSite.js`): ao receber o pedido (e na pré-visualização do `/comecar`), o tom vem do gosto ("Em casa" e "Com energia" → próximo, "Em boas mãos" → sereno; a terapia da fala sempre sóbria), a frase de abertura é a do tom menos usada na cidade, e cada área da biblioteca leva o seu texto; tudo fica nos dados do site. As quatro famílias mostram o texto por baixo do nome da área (o índice da Editorial, seixos-cartão na Atelier, os azulejos da Mosaico, os cartões da Essencial); sem textos, ficam só os nomes. No painel e na app, "Outra versão" na frase e em cada área (primeiro as do tom do site), e cada texto escreve-se à mão, pelo verificador. Os quatro exemplos já os têm. Teste `biblioteca` (25).
- **O verificador** (`app/src/lib/textos/verificador.js`):
  - **bloqueia** as promessas e as comparações ("garantir", "cura", "eficaz", "o melhor", "o único", "inovador", "pioneiro", "sem efeitos secundários", "100%", "milagroso", na nutrição "perder 10 kg"), "especialista" sem o título e, na psicologia, "psicoterapia" sem o título;
  - **avisa** com "grátis", "desconto", "promoção", testemunhos, elogios à competência, "especializado" e, na fisioterapia, "fisio" abreviado;
  - não apanha as palavras parecidas ("procura", "segura", "curso", "garantimos a confidencialidade", "uma única consulta").
  
  Ainda não está nos editores da app (ponto 6).
- **Testes:**
  - `textos` (51): a biblioteca completa e aprovada pelo verificador, e os exemplos também;
  - `familias` (66, com a Essencial): as quatro famílias, "sessão" na fisioterapia e na terapia da fala, e "não são peles" (as famílias partilham entre 17% e 25% das classes; o limite é 35%);
  - `test:larguras`: os quatro exemplos;
  - `test:contraste`: as quatro famílias com tons difíceis (amarelo, ciano, quase cinzento, vermelho) e os quatro exemplos.

**A aprovação pelo cliente (ponto 9 do plano), feita a 6/11:** "Enviar para aprovação" no painel, a página `/meu/aprovar` (o site só para o cliente, "Aprovar o site" com o preço, como pagar e a confirmação, e "Pedir alterações"), a versão conferida (uma que mudou não se aprova), o que a lei pede antes de aprovar, as etapas no painel e o aviso na app (`app/src/lib/pagamentos/aprovacao.js`, teste `aprovacao`). Fica para depois a apresentação animada ("{Nome}, o teu site está pronto", ~25 s). Os dados de pagamento (IBAN e MB Way) entram em `config.json` quando houver a conta do projeto.

## A seguir: fase 1, até sexta, 26 de fevereiro de 2027

**Pontos de controlo** (tu vês o resultado):
- **12 de fevereiro:** a Editorial completa.
- **19 de fevereiro:** as 3 famílias.

1. ~~A família Atelier~~: feita a 3/11 (acima).
2. ~~A família Mosaico~~: feita a 3/11.
3. ~~Os outros dois exemplos~~: feitos a 3/11 (a Rita e a clínica de nutrição).
4. **As 3 propostas e a unicidade:**
   - **feito a 3/11:** `identidade/propostas.js`, que dá as 3 no browser (sem rota):
     - famílias diferentes, pela ordem do "sentir";
     - com cores quentes, frias ou da natureza, as três ficam nesses tons; com as das fotografias ou "Surpreende-me", as três estratégias (análoga, complementar, neutra);
     - acentos bem diferentes (o teste `identidade` verifica 90 gostos);
     - "Outra cor", "Outro padrão" e "Ver outras três";
   - **feito a 5/11:** `identidade/unicidade.js`: a assinatura é a família, a abertura, a estratégia e a intensidade (as letras e o modo escuro ainda não variam); na mesma cidade, a mesma assinatura precisa de tons a 24° ou mais (noutras cidades, a 4°). As propostas desviam-se do que já existe (o tom aos poucos, depois a intensidade, por fim a estratégia; nunca a família nem a abertura), o pedido volta a confirmar, e o painel e a app avisam com "Variar a cor". Sem a abertura na assinatura, 300 sites numa cidade não cabiam (cada família só tem lugar para umas 90 cores bem afastadas); com ela, cabem 400. O teste `unicidade`, com 300 clientes.
5. **O `/comecar`, feito a 3/11:**
   - os passos novos, a seguir às vagas:
     - "O teu gosto" (três perguntas de tocar);
     - "Fotografias", com o guia: tu ou a equipa, o espaço e o logótipo, "Tirar agora" no telemóvel e a confirmação de que não aparece nenhum paciente, documento ou ecrã;
     - "As tuas propostas", com o nome na letra de cada família;
   - a cor tirada das fotografias no browser (uma amostra de 64×64), sem as fotografias saírem antes de "Enviar";
   - a pré-visualização mostra sempre a proposta escolhida (sem escolha, a primeira): troca de família recarregando o quadro, e de cor sem recarregar;
   - saem os passos "aspeto" e "sobre" (o "sobre" escreve-se na app);
   - as respostas antigas retomam;
   - o pedido leva a identidade, que o servidor valida (`normalizarIdentidade`); uma família que não existe é recusada;
   - a verificação ao vivo, como no consentimento:
     - o erro debaixo de cada campo ao sair dele e, ao continuar, o foco no primeiro campo com erro;
     - o visto nos campos certos;
     - o NIF verificado (9 algarismos e o de controlo);
     - só algarismos no NIF, na duração e no preço, e na cédula os caracteres da profissão.
   - **feito a 5/11:** o tempo do caminho essencial medido (`npm run test:tempo`, pelo modelo de interação KLM num browser, como uma pessoa ao telemóvel): 2 min 55 s à primeira, quase no limite; com o texto da rede de colegas, do registo na ERS e do último passo mais curtos (sem perder nada), 2 min 43 s. O que mais pesa é ler: as vagas e a rede, os contactos e a cédula. Falta medir com pessoas a sério (o piloto) e o marketing que guia o `/comecar` pelo número do passo (ponto 13, feito a 3/11).
6. **O conteúdo novo**, no painel e na app:
   - **feito a 4/11:** os serviços (`lib/pedido/servicos.js` e `EditarServicos.js`, feitos como a equipa): até 6, com nome, duração, preço, onde e o que inclui, no painel e na app, em vez dos campos soltos da duração e do preço; o primeiro é a consulta principal e espelha-se em `duracao` e `preco` (o diretório e os cartões não mudam); sem serviços escritos, o site mostra a consulta da profissão; os nomes e o que inclui passam pelo verificador; o teste `editar`;
   - **feito a 4/11:** a abordagem (o campo "Como trabalhas", que já existia) e a formação (`formacao`, até 6 linhas, ao lado do "Sobre" nas quatro famílias), com a ajuda a avisar que «especialista» e «psicoterapia» só com o título da Ordem;
   - **feito a 4/11:** o caminho até à consulta: "Como chegar ao consultório" (`comoChegar`, até 3 parágrafos) aparece na secção do consultório, por cima das fotografias do espaço ou sozinho, e "Como são as consultas online" (`comoOnline`) fica no lugar dos 3 passos e da frase iguais em todos os sites; o `testeLigacao` do plano não foi preciso (cabe no texto online);
   - **feito a 4/11:** "Quando não sou a pessoa certa" (`naoAcompanho`, até 6 linhas);
   - **feito a 4/11:** as perguntas próprias (`lib/pedido/perguntas.js` e `EditarPerguntas.js`): até 8, antes das da profissão; uma da profissão que a pessoa reescreveu não se repete;
   - tudo passa pelo verificador, está nos quatro exemplos e no teste `editar`;
   - falta a pergunta da especialidade da Ordem no passo do título (à espera dos nomes das especialidades).
7. **As fotografias:**
   - **feito a 4/11:** WebP a 480, 860, 1280 e 1920 px, só até à largura de cada fotografia (sem ampliar), feitos uma vez em `dados/derivadas/` (fora das cópias de segurança, e não dentro das fotografias, como estava no plano);
   - **feito a 4/11:** o ponto de foco (recorte por atenção do `sharp`, numa cópia pequena em PNG: com um JPG, o sharp dava as coordenadas de uma versão intermédia), guardado ao lado de cada fotografia (`<nome>.json`) e usado nos cortes de todas as famílias, na imagem das vagas e no cartão de contacto. Num retrato, acerta na cara; numa sala, o mais importante é incerto (numa sala vazia ia para um canto do teto), por isso nas do espaço fica a meio caminho do centro. As fotografias antigas ganham-no ao publicar, as dos exemplos com `scripts/exemplos.cjs`;
   - **feito a 4/11:** os tamanhos por tipo: o retrato até 1600 × 2000 (era 1200 × 1500), as do espaço até 2400, as da equipa até 1200 × 1500;
   - **feito a 4/11:** o texto alternativo das fotografias do espaço diz de quem é o espaço ("O consultório de Marta Silva, fotografia 2 de 3");
   - **feito a 4/11:** no browser, as fotografias reduzidas a 2400 px e desenhadas de novo antes de enviar, sem a localização (`lib/imagens/reduzirFotografia.js`), no `/comecar`, na app e no painel; o logótipo vai como está;
   - **feito a 4/11:** no painel, o ponto marca-se à mão em cada fotografia (tocar no mais importante, ou as setas), com o corte num círculo e num retângulo alto ao lado e "Voltar ao automático" (`componentes/editar/AcertarFoco.js`); aprovado por ti antes do lançamento;
   - **feito a 4/11, nas clínicas:** sem retrato (o desenho dele era para uma pessoa só: uma fotografia de grupo cortada numa moldura vertical, e a equipa nunca no topo). A abertura "O retrato" passa a "A equipa", com as caras dos profissionais em cada família (três retratos com o nome, três arcos, até quatro azulejos redondos, até quatro cartões); a fotografia de grupo vai com as do espaço, e a que já existia passa para lá ao abrir a base de dados. Num consultório, tudo como antes, com o aviso quando o retrato não aparece no topo. O teste `clinicas`;
   - **feito a 5/11, como opção:** as fotografias do espaço em duas cores, em "O aspeto do site" (painel e app): "Ao natural" ou "Em duas cores". É uma variante da identidade (`variantes.fotografias`, guardada só quando é "duas-cores"); o site leva um filtro SVG com as cores dele (das sombras no texto escuro às luzes no acento claro, passando pelo acento), aplicado só às fotografias da secção do consultório. A da abertura, o retrato e as caras ficam ao natural. Sem `sharp` nem ficheiros a mais. Teste no `aspeto`.
8. ~~A biblioteca v0 e o verificador de textos~~: feitos a 3/11. **O verificador já trabalha nos editores (4/11):** os textos livres (frase, apresentação, como trabalhas, primeira consulta, sobre, formação, como chegar, as consultas online, "quando não", a nota, os serviços e as perguntas) não guardam palavras proibidas; a regra de «especialista» e «psicoterapia» fica desligada até haver a pergunta do título da Ordem. A biblioteca entrou nos sites a 5/11 (acima). As perguntas de base de cada profissão já estão em `profissoes.json`.
9. **Os testes do aspeto** (o contraste e as larguras das famílias e o "não são peles" já estão feitos; `personalizar`, `legal`, `novidades`, `producao` e `contraste` passaram para o desenho novo a 3/11):
   - **feito a 4/11:** os limites de peso (o teste `pesos`, na ronda normal) e a velocidade (`npm run test:velocidade`, num browser com 4G lento), num consultório e numa clínica completos, nas quatro famílias. Ficaram todos com folga: HTML 7,7 a 10,9 KB (até 15), CSS 7,2 a 8,2 KB (até 12), JS 2 KB (até 5), letras 19,7 a 72,9 KB (até 90), imagem do topo até 98,5 KB (até 150), LCP 1,5 a 2,2 s (até 2,5) e CLS 0 (até 0,05). Falta o Lighthouse, à mão, num telemóvel a sério.
10. **O painel e a app, feito a 3/11:** "O aspeto do site" (`componentes/editar/AspetoDoSite.js`, `lib/sites/aspetoDoSite.js`), igual no painel e na app (`/meu/site`):
    - a família (as quatro, cada uma numa amostra com o nome);
    - as cores (tons vizinhos, com contraste ou quase neutro; suaves ou vivas; "Outra cor"), "Outro padrão" e a abertura (retrato, sala ou monograma, com as fotografias que o site tem);
    - a pré-visualização ao lado, sem guardar; "Guardar este aspeto" publica o site, e na app avisa-te;
    - o aspeto escolhido e por guardar também se guarda com o "Guardar" e o "Publicar" dos outros campos (no painel e na app), que antes o deixavam para trás;
    - as 3 versões anteriores, para voltar atrás;
    - o teste `aspeto`.
11. **A página principal:**
    - **feito a 4/11:** a secção "Os desenhos" (depois de "Como funciona"), com os quatro exemplos num telemóvel cada, as palavras de cada família e a ligação ao exemplo inteiro (as imagens saem de `app/scripts/exemplos.cjs`); a secção "Experimenta" já escolhe a família e a cor; o preço já não fala de estilos;
    - **feito a 4/11:** na "Experimenta", um cartão por desenho (a miniatura do exemplo) e o "Surpreende-me"; o site do topo como a Editorial da Inês (as cores dela, o retrato); o selo de cima como os sobretítulos;
    - **feito a 5/11:** a secção "Experimenta" a mostrar o nome do visitante a virar monograma em três propostas (as do `/comecar`, com a semente tirada do nome; `/api/experimenta`), com "Outras três"; no telemóvel, as propostas logo por baixo do nome (vê-se o monograma a mudar com o teclado aberto) e o site depois; as miniaturas dos exemplos e o "Surpreende-me" saíram. A story 28 passou a mostrar as três propostas da Joana, as mesmas que a página lhe dá ("Três propostas, só tuas."), e o `gerar.cjs` ganhou `--video <nome>`. No `/comecar`, a proposta escolhida na página principal já não se perde ao responder ao gosto: fica à frente das três, no lugar da da mesma família, com "A que escolheste na página principal".
12. **A migração:**
    - **feito a 3/11:** a tradução do aspeto antigo numa identidade (`identidade/migracao.js`, `identidadeDoAspetoAntigo`). A família vem do estilo e da letra (claro e suave para o Atelier, fotografia e escuro para a Editorial, minimal para a Essencial); o tom e o croma vêm da cor, ou da cor da profissão. Com teste, no `identidade`;
    - **feito a 3/11:** `migrarIdentidades()` ao abrir a base de dados (com a tradução acima; um site que ainda não passou por ela desenha-se com a mesma tradução, `clienteComIdentidade` em `lib/sites/modelo.js`), o `/exemplo` na Editorial e o desenho antigo apagado (`ESTILOS`, `CORES`, `LETRAS`, `modelos/site/*.html`, `estilos.css`, os campos `estilo`, `cor` e `letra`). A secção "Experimenta" (ponto 11) já escolhe a família e a cor. Ficam `modelos/site/site.js` e `profissoes.json`;
    - pelo caminho: a placa do logótipo branco voltou (os cabeçalhos são claros), a faixa "Este é um site de exemplo" voltou ao `/exemplo` e as fotografias decorativas voltaram a ter `alt=""`.
13. **O marketing:**
    - **feito a 3/11:** `marketing/fonte/capturas.cjs` guia o `/comecar` pelo nome do passo, e fotografa também o gosto e as propostas (os estados 12 e 13);
    - **feito a 4/11:** todas as peças refeitas com o desenho novo (a Inês na identidade do exemplo, a clínica em Mosaico); a story 26 passou a "Quatro desenhos, a tua cor" (`26-quatro-desenhos.mp4`, as quatro famílias no mesmo site), a 28 muda o desenho e a cor, como a secção "Experimenta"; "quatro estilos, oito cores" e "o estilo" saíram de `pecas.cjs`, `posts.md` e `stories.md`. As capturas pedem "reduzir movimento", para as aberturas animadas saírem já no sítio;
    - pelo caminho: nos sites publicados, as fotografias dentro de `<picture>` (com o WebP) não ganhavam o tamanho do círculo ou do quadro (a equipa da Mosaico ficava vazia): o `<picture>` passou a `display: contents` (`base.css`).

**Se o tempo apertar, passa para depois do lançamento, em maio, por esta ordem:**
1. a troca de proposta na app (fica só no painel);
2. os desenhos de enquadramento da câmara;
3. os segundos pares de letras;
4. o movimento ligado ao scroll;
5. ~~a secção "Experimenta" nova~~ (feita a 5/11);
6. o modo escuro.

As 3 famílias e os exemplos não se cortam.

## Fase 2, até sexta, 2 de abril de 2027 (começa assim que a fase 1 acabar)

- A revelação e a aprovação antes de pagar:
  - os estados proposta, alterações e aprovado;
  - o link privado e a apresentação animada;
  - "Aprovar" e "Pedir alterações";
  - "Registar pagamento e publicar".
- As famílias novas saem desta fase: ficam para mais tarde (ver "Até 10 famílias", abaixo).
- A biblioteca v1 (cerca de 210 blocos, revistos por psicólogos) e o passo "A tua forma de trabalhar".
- O desenho à medida pago (o preço e as regras de 9/11/2026, em "Esqueletos diferentes e o desenho à medida", abaixo):
  - o formulário na app e a fila no painel;
  - "Copiar o pedido" e a personalização validada (só parâmetros do sistema);
  - uma volta de acertos;
  - o fecho aos 14 dias.
- ~~A imagem de partilha e os papéis do consultório (cartões, cartaz) na identidade~~: **feito a 4/11** (`lib/sites/pecas.js`, `lib/imagens/imagemDasVagas.js`): a imagem das vagas da app com a composição de cada família, e os cartões e o cartaz com as cores, as letras e o monograma do site (o cartaz encolhe o QR para caber sempre numa folha A4). **E a imagem de partilha dos links, feita a 5/11** (`lib/sites/partilha.js`): 1200 × 630, com o desenho de cada família, o nome, a frase e a imagem do topo (ou o monograma), desenhada com o `sharp` e as letras em TTF.
- Nas clínicas, uma página por psicólogo e filtros.
- Os artigos com aspeto de revista.
- Os textos legais atualizados (desenho à medida, ferramenta de IA), prontos a 25 de março para a revisão final.

## Até 10 famílias (decidido a 3 de novembro de 2026)

A meta são cerca de 10 famílias (12, no máximo, se houver necessidade clara): com mais escolha, há menos pedidos de desenho à medida e menos trabalho depois.
- **A família "normal", a Essencial, feita a 3 de novembro** (`familias/essencial.js` e `essencial.css`): o aspeto que as pessoas esperam de um site de saúde.
  - fundo branco e uma só letra (Figtree);
  - o texto ao lado da fotografia de cantos redondos;
  - uma faixa de confiança com vistos;
  - as áreas em cartões com um visto;
  - os preços numa tabela;
  - os contactos num cartão branco sobre o tom claro do acento;
  - o monograma nas iniciais, num quadrado da cor do acento;
  - sem padrões gerados.
  
  O exemplo é a Teresa, terapeuta da fala em Coimbra (`/exemplos/teresa`). Assim há quatro famílias e um exemplo de cada profissão.
- **As outras, bem diferentes umas das outras** e das que já existem, uma de cada vez e quando os dados mostrarem o que falta (por exemplo, uma pensada para crianças). Uma primeira ronda de maquetes (Carta, Noite e Luz) foi rejeitada a 9/11/2026 por ter o mesmo esqueleto das outras; a segunda (Cartaz, Linha e Caderno, em `maquetes-familias/`) muda a composição. Dessa, **o Caderno fica**. O Cartaz e a Linha ficam arquivados, por estarem fora do contexto da saúde, e algumas peças deles servem de composições alternativas das secções.
- **Famílias exclusivas de cada profissão** (decidido a 9/11/2026):
  - **A regra:** três famílias por profissão, cada uma só dessa profissão. As famílias para todos (a Editorial, a Atelier, o Mosaico, a Essencial e o Caderno, pensado para quem trabalha com crianças) servem qualquer profissão e as clínicas com várias profissões.
  - **A lista:**

    | Profissão | As três, só dela |
    |---|---|
    | Psicologia | Sala, Jardim (pranchas de herbário, o crescer), Horizonte (a linha do mar e o céu que muda de cor: calma, respirar) |
    | Nutrição | Mesa, Horta (canteiros, sementes, a terra), Mercado (bancas, caixas de fruta, letreiros de ardósia) |
    | Fisioterapia | Movimento, Passo (pegadas e o caminhar: voltar a andar), Água (ondas e bolhas: hidroterapia e respiração) |
    | Terapia da fala | Som (a onda da voz), Letras (o alfabeto e os tipos móveis), Conversa (balões e diálogo) |

  - **As fases:**
    - **até ao lançamento (20/4/2027):** a primeira de cada profissão (Sala, Movimento, Mesa e Som) e o Caderno, no motor;
    - **depois do lançamento:** a segunda e a terceira de cada profissão, a começar pela psicologia (o maior mercado) e depois conforme os pedidos. Com as 12 exclusivas e as 5 para todos, ficam 17 famílias, acima das «12 no máximo» de 3/11; por isso só se fazem as que os clientes justificarem.
  - **Nas propostas do `/comecar` e do «Experimenta»:** as famílias da profissão aparecem primeiro, cada uma com «Feita para a psicologia» (ou a profissão de quem pede), e «Ver outras» mostra as famílias para todos. Numa clínica com várias profissões, as propostas vêm das famílias para todos.
  - **No marketing:** «Desenhos feitos para a tua profissão, não modelos genéricos», com uma publicação por profissão a mostrar a família dela.
  - **As maquetes aprovadas:** a Sala, o Movimento e a Mesa (em `maquetes-familias/`).
- **As próximas famílias** (a regra de 9/11/2026): a metáfora sai do mundo de cada profissão ou do próprio consultório, e fica sóbria, sem corpos nem «antes e depois». As primeiras ideias, que deram a lista acima:
  - **Sala** (psicologia): entrar numa sala calma; a luz da janela gerada a cair pela página e a porta aberta, como a marca;
  - **Jardim** (psicologia, nutrição): pranchas de herbário geradas a partir do nome; as áreas como pranchas;
  - **Movimento** (fisioterapia): linhas de movimento e arcos de amplitude gerados; o tratamento como a sequência de um exercício;
  - **Mesa** (nutrição): o prato dividido no topo, os serviços como fichas de receita e um calendário dos produtos da época;
  - **Som** (terapia da fala): a onda sonora gerada a partir das sílabas do nome, balões de fala e as letras como formas.
- **Quando:** mais tarde, sem data.
- **Os cartões das propostas mostram o site** (pedido a 9/11/2026): no «Experimenta» da página principal e no `/comecar`, em vez das iniciais e das três bolinhas de cor, uma miniatura do primeiro ecrã de cada família, para a diferença se ver antes de abrir a proposta. Hoje as bolinhas são o acento, um claro e um escuro, e só o acento muda de proposta para proposta (`identidade/paleta.js`, `bloco2` e `bloco3`): os três cartões parecem o mesmo. **Feito a 10/11/2026:** cada cartão tem o primeiro ecrã do site nessa família, o próprio site encolhido num quadro (no «Experimenta», com o nome escrito e as fotografias do exemplo; no `/comecar`, com as respostas e as fotografias de quem pede, em `componentes/pedido/MiniaturaDoSite.js`); enquanto não chega, o monograma ou a amostra. As bolinhas saíram.
- **Como se junta uma família** (o motor já está pronto para isso):
  - um ficheiro em `app/src/lib/sites/familias/` e um CSS em `app/modelos/sites/familias/`;
  - o registo em `familias/index.js`;
  - o perfil da paleta em `identidade/paleta.js` e os glifos do monograma em `identidade/index.js` (para uma letra nova, `node scripts/glifos.cjs <ttf> <nome>`; o estilo do monograma em `identidade/monograma.js`);
  - um exemplo em `app/modelos/exemplos/`;
  - juntá-la às listas dos testes `familias` (os ids das secções, a parte legal, "não são peles"), `test:larguras` e `test:contraste`.
- **No `/comecar`:** continuam a aparecer 3 propostas, escolhidas entre todas as famílias pelas respostas do gosto, sempre variadas.

## Esqueletos diferentes e o desenho à medida (decidido a 9 de novembro de 2026)

**O problema:** as quatro famílias têm todas o mesmo primeiro ecrã (as iniciais e o nome, a etiqueta, o título, o parágrafo, as vagas e os dois botões) e a mesma ordem de secções. Só mudam as cores e as letras, e por isso parecem peles do mesmo modelo.

**A ordem do trabalho:**

1. **Famílias com esqueletos diferentes:**
   - as famílias novas, com composição e componentes próprios (maquetes Cartaz, Linha e Caderno em `maquetes-familias/`);
   - o primeiro ecrã de cada uma das quatro atuais, refeito para ser só dela;
   - as miniaturas nos cartões das propostas (feitas a 10/11/2026).
2. **Alternativas em cada secção, escolhidas pelo gerador:**
   - 2 ou 3 composições por secção principal: preços, áreas, equipa, perguntas, contactos, como hoje a abertura;
   - o gerador escolhe-as para cada site, como já escolhe a cor e a abertura (`identidade.variantes`);
   - assim, todos os sites ficam com esqueletos diferentes sem o cliente fazer nada.
3. **A ferramenta do cliente, discreta:**
   - em «O aspeto», «Personalizar as secções»: Subir, Descer e «Mostrar no site» (o mesmo gesto das perguntas frequentes), e «Outro desenho» com as alternativas em miniatura;
   - a pré-visualização muda logo, e há «Voltar ao original»;
   - **as regras:** a abertura fica sempre em primeiro, e os contactos e o rodapé legal no fim; a identificação legal e a caixa de crise não se escondem;
   - **medir quantos a usam:** se ninguém usar, não se investe mais nela.

   **Porquê discreta:** a maioria dos clientes paga para ter o site feito e não vai mexer. A ferramenta serve a minoria que se importa muito com o aspeto (e que, sem ela, pediria as mudanças por mensagem). Também se vende bem: «é teu, mudas quando quiseres».

**O desenho à medida, com o preço e as regras novas** (substitui a proposta de 49 € e 79 €). A ordem, o mostrar/esconder e as composições que já existem passam a ser grátis na app. Por isso, só se paga o que o sistema não tem, que dá sempre mais trabalho:

| | |
|---|---|
| **Preço** | 99 € (clínicas 149 €), pago antes de começar |
| **O que inclui** | Até 3 pedidos de coisas que a app não faz: uma composição nova de uma secção, as cores exatas da marca (por exemplo, as do logótipo), as letras da marca, um padrão feito à mão |
| **Prazo** | 7 dias úteis depois do pagamento, numa pré-visualização. O site no ar não muda até o cliente aprovar |
| **Acertos** | Uma volta de pequenos ajustes, só sobre o que foi pedido, nos 14 dias seguintes |
| **Fecha** | Quando o cliente aprova, depois da volta de acertos, ou ao fim de 14 dias sem resposta (o desenho fica guardado na app, pronto a publicar, e não se publica sozinho). Pode sempre voltar ao desenho anterior, sem custo |
| **Grátis na app (não conta)** | A ordem, mostrar e esconder, as composições que já existem, as cores geradas, as fotografias e os textos |
| **Não faz** | Funcionalidades novas, ligações a outros serviços, páginas fora do sistema, logótipos, fotografias, nem nada contra as regras da Ordem e da ERS (recusa-se com a explicação, e não conta como pedido) |

Uma composição nova pedida por um cliente pode passar a ser uma alternativa para todos (o desenho e o código são nossos, decidido a 3/11/2026): cada pedido pago faz crescer o sistema. Os termos passam a descrever o serviço assim quando ele for feito, na fase 2.

## Desenhos mais sóbrios e três famílias novas (17 de dezembro de 2026)

**O problema:** uma avaliação de fora apontou sinais de «site feito por IA» nos desenhos: cartões inclinados, sublinhados à mão, formas soltas, selos, números nas secções, grelhas de caixas coloridas e a fotografia redonda por cima de uma capa.

**As regras, para todas as famílias:**
- nada inclinado, sem sombras em cartões de conteúdo, sem formas de fundo que não dizem nada;
- um botão forte no primeiro ecrã, e o segundo contacto como ligação;
- as vagas e a próxima hora em texto, nunca num autocolante;
- listas e linhas finas em vez de filas de cartões iguais;
- sem legendas nem frases inventadas à volta das fotografias.

**O que mudou nas que já havia:**

| Família | Saiu | Ficou |
|---|---|---|
| Atelier | a mancha, o sublinhado, as ondas, os seixos, as etiquetas | o arco, maior e limpo, e listas de preços e de áreas |
| Editorial | o selo, os números, o itálico no fim da frase, o monograma grande | a capa de revista, com as vagas como legenda da fotografia |
| Mosaico | a abertura em caixas de cores, os quadrados antes dos títulos | um só bloco de cor (o de marcar) e os dados com linhas finas. Os azulejos só sem fotografia e na faixa dos contactos |
| Essencial | a capa com o retrato por cima, os vistos em círculos | uma ficha com rótulos: cédula, onde, primeira consulta, línguas |
| Caderno | a seta, as anotações, os clips, a cortiça, as inclinações | o caderno, os separadores, o post-it das vagas e o anúncio com as tiras. **Só se propõe a quem trabalha com crianças** |

**As três novas, só da psicologia** (as maquetes estão em `maquetes-familias/psicologia-sobrias/`). Foi uma exceção, pedida pelo António, à regra de não fazer mais nada até ao lançamento:

| Família | O que a distingue | Letra | Exemplo | Quando se propõe |
|---|---|---|---|---|
| Lado | no computador, o retrato, o menu e a próxima hora ficam sempre à esquerda. No telemóvel, a próxima hora fica na barra de baixo | Familjen Grotesk | Duarte | só com retrato |
| Tarde | a fotografia da sala abre a página, sobre um fundo da cor da parede | Brygada 1918 | Sofia | só com uma fotografia da sala |
| Índice | os tipos de consulta logo a seguir à frase, com o preço, e cada um pede a sua consulta | Libre Franklin | Beatriz | sempre |

**As propostas do `/comecar`:** na psicologia, duas em cada três são das famílias dela (Lado, Tarde, Índice e Sala) e uma é das famílias para todos. Em casa, começa pela Tarde; em boas mãos, pela Lado; com energia, pela Índice. «Outro padrão» só existe no Mosaico e no Caderno.

**As peças de cada site** (o cartaz, os cartões, a imagem das vagas e a de partilha) seguem a composição da família.

**Por fazer:** gerar outra vez as peças de marketing que mostram os sites de exemplo (a Sofia, o Duarte e a Beatriz mudaram de desenho). As cores do topo de cada um estão em `marketing/fonte/pecas.cjs` e têm de se confirmar nessa altura.

## Decisões que são tuas

- **Primeira semana:**
  - ~~as fotografias dos exemplos~~: **feito a 9/11/2026** (os retratos, as caras da equipa da clínica, 2 a 4 fotografias do espaço em cada consultório e dois logótipos inventados; ver "Os exemplos, um por profissão", acima);
  - confirmar os nomes exatos das especialidades da Ordem.
- ~~**Até ao fim de fevereiro:** o preço e as regras do desenho à medida~~: **decidido a 9/11/2026** (ver "Esqueletos diferentes e o desenho à medida", acima).
- **Até março:**
  - se o fim de semana conta nas 48 horas;
  - as formas de pagamento (IBAN, MB Way).

## Como ver e testar

- **No servidor de desenvolvimento:** http://localhost:3001/exemplos/ines (Editorial), `/exemplos/rita` (Atelier), `/exemplos/nutricao` (Mosaico), `/exemplos/teresa` (Essencial), `/exemplos/duarte` (Lado), `/exemplos/sofia` (Tarde) e `/exemplos/beatriz` (Índice), mais `/privacidade` e `/textos/<texto>.html` de cada um.
- **Testes do desenho novo:** `npm test -- identidade textos familias`. Antes de mexer no aspeto, `npm run test:larguras` e `npm run test:contraste`.
- **Regras que todas as famílias cumprem**, e os testes vão verificando:
  - os mesmos ids de secção (`inicio horarios para-quem ajuda equipa consultas caminho como-trabalho primeira-consulta online sobre quando-nao textos perguntas contactos`), cada um com o título `t-<id>`;
  - cores só pelas variáveis da paleta;
  - a parte legal e as urgências vêm de `pagina.js` e nenhuma família as muda;
  - nunca texto por cima de fotografia sem um fundo sólido;
  - nada carregado de fora;
  - movimento só em CSS e desligado com "reduzir movimento".
