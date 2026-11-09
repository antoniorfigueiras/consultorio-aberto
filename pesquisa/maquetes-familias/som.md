# Som: a voz e a linguagem

Maquete de uma família nova, exclusiva da terapia da fala, com o exemplo da Teresa (terapeuta da fala em Coimbra, Celas, e online, com crianças e com adultos). Os textos, os serviços, as áreas e as perguntas são os de `app/modelos/exemplos/teresa.json`, com as perguntas da profissão pela ordem do `perguntasDoSite`, como no Caderno. Abre-se com dois cliques e não tem scripts. A Nunito vem do Google Fonts, por isso é preciso internet para a ver como deve ser.

| Ficheiro | O que é |
|---|---|
| `som.html` | o site inteiro. As fotografias e a Figtree vêm do projeto por caminhos relativos, por isso tem de ficar nesta pasta |
| `som.html#sem-retrato` e `#sem-vagas` | os outros casos do primeiro ecrã (ver «A abertura e os seus casos») |
| `capturas/som-390-ecra.png` e `som-390-inteira.png` | o telemóvel (390 × 844) |
| `capturas/som-1280-ecra.png` e `som-1280-inteira.png` | o computador (1280 × 800) |
| `capturas/som-lado-a-lado-390-ecra.png` | o primeiro ecrã ao lado das quatro famílias de hoje e das quatro maquetes aprovadas (Caderno, Sala, Movimento e Mesa) |
| `capturas/som-outros-nomes.png` | a onda de oito nomes, com a mesma regra (ver «Como se gera a onda») |

**As capturas:**
- os dois primeiros ecrãs têm o movimento ligado e foram tirados depois de a chegada acabar: a onda já falou e, no telemóvel, a barra de marcar está escondida, porque o botão da abertura está à vista;
- as páginas inteiras estão paradas (com «reduzir movimento») e completas.

**As fotografias** (do Pexels, com os créditos nos `CREDITOS.md`):
- o retrato da Teresa: `marketing/fonte/fotografias/equipa-carla.jpg` (Kampus Production);
- as letras de brincar, em «Como trabalho»: `app/modelos/exemplo-terapia-da-fala/terapia-da-fala-exemplo-1.jpg`, a fotografia da galeria do JSON (MART PRODUCTION).

**As ondas não estão escritas à mão.** Foram geradas por um script a partir das sílabas (o gerador está descrito em «Como se gera a onda»; o código da maquete ficou na pasta temporária da sessão e passa para o motor como `lib/sites/familias/som/onda.js`).

## A direção

O site é a voz da terapeuta, vista como no ecrã de um gravador ou de um programa de análise da fala. **O nome da Teresa é uma onda:** cada sílaba é um grupo de barras, e por baixo estão as sílabas escritas, como na camada de anotação de uma gravação (te · re · sa · e · xem · plo). A sílaba tónica de cada palavra está a coral. A metáfora sai da profissão: a voz, a fala, as sílabas, o ritmo e a escuta. É gráfica, acústica e limpa. Não há papel, mão, colagens (o Caderno), letras do alfabeto como formas (fica para a família Letras) nem a página feita de diálogos (fica para a Conversa).

**O que muda em relação às outras não é a cor, é a composição.** O Som abre assim, no telemóvel:
1. uma linha fina com «Coimbra (Celas) e online» e «Ligar»;
2. **a voz:** o retrato da Teresa numa moldura redonda, violeta, e, a sair dela, a linha da voz (com um ponto coral no sítio onde sai) e a onda do nome. Por baixo da onda, a camada das sílabas: uma linha por palavra, as fronteiras e cada sílaba escrita, com a tónica a coral;
3. o nome e o título, «Teresa Exemplo» e «Terapeuta da fala»;
4. a linha das vagas: um ponto verde e «Aceito novos pacientes · ver horas»;
5. a frase de abertura (o `h1`), o botão «Marcar sessão» e «Ligar · 900 000 003»;
6. o aviso de férias e, depois, a apresentação.

O topo e a abertura estão numa faixa lilás muito clara (`--fundo-suave`), e a página continua em branco, com faixas lilases nas sessões e nas perguntas e o painel violeta dos contactos.

No computador, a voz fica à esquerda (560 px, com o nome por baixo) e o texto à direita, como se ela falasse para a frase. O topo tem a onda do nome em pequeno, como uma marca, ao lado do nome, e o menu. O título dos horários espreita no fundo do primeiro ecrã.

**A geometria do primeiro ecrã.** O desenho mede 358 × 150 unidades e cresce com a largura; o retrato é HTML, posto nas mesmas coordenadas (em %). A 390 px, uma unidade é um píxel; a 1280 px, 1,56. Confirmado por um script, em unidades do desenho:
- o retrato tem raio 54, em (60, 64); a moldura tem raio 58,5 e traço 2,5 (a borda de fora fica a 119,75); entre a fotografia e a moldura ficam 3,25 de faixa clara;
- a linha da voz sai da moldura em (118,5, 64), com o ponto coral de raio 3,5, e vai até à borda;
- a onda vai de 130 a 352: a 10,25 da moldura e a 6 da borda;
- as 27 barras têm 3,96 de largura e cantos redondos (meia largura), com 2,97 entre barras, 8,9 entre sílabas e 20,8 entre as duas palavras;
- todas as barras estão centradas na linha da voz (desvio 0: as alturas são números pares); a mais alta tem 90 (a fotografia tem 108 de diâmetro), por isso a onda nunca passa da altura do retrato;
- a camada das sílabas está a 124, uma linha por palavra, com as fronteiras de 120 a 128; começa em 126, à direita da moldura (que acaba em 119,75), por isso não se tocam;
- as sílabas escritas ficam entre 130 e 145 (dentro dos 150), a 2 unidades das fronteiras e com pelo menos 19 entre uma e a seguinte; cada uma está centrada no seu grupo de barras.

## A abertura e os seus casos

| Caso | Na moldura | As vagas |
|---|---|---|
| Com retrato (o normal) | o retrato, recortado no rosto | «Aceito novos pacientes · ver horas», com um ponto verde, que leva às horas livres |
| `#sem-retrato` | as iniciais («TE») na letra dos títulos, em violeta, sobre o lilás | igual |
| `#sem-vagas` | o retrato | «Lista de espera · contactos», com o ponto vazio, que leva aos contactos |

**O retrato:** a fotografia é ampliada para se ver da cabeça aos ombros, com o rosto ao centro (a janela de 560 × 560 px a partir de 275, 40 do original de 1200 × 801). No motor, como na Sala e na Mesa, o foco e a proporção vêm do `.json` da fotografia, como variáveis. O mesmo recorte serve o retrato pequeno das respostas das perguntas e o do ecrã da videochamada.

## A revisão (duas voltas)

**As perguntas:**
- *«Alguém confunde o primeiro ecrã com outra família, sobretudo com o Caderno?»* Não. Ver `som-lado-a-lado-390-ecra.png`: é o único com uma onda, e não tem papel, letra à mão, fita-cola nem post-its. O Caderno é o caderno de uma terapeuta organizada; o Som é a voz dela. Como na Mesa, o retrato redondo está em cima, à esquerda, mas aqui é a origem da voz e não um objeto da mesa, e não há cartão com o nome. A Essencial tem a mesma frase e o mesmo exemplo, mas abre com o texto e uma fotografia do espaço.
- *«Parece o site de uma terapeuta da fala de confiança, para crianças e para adultos, um site infantil ou uma app de música?»* De uma terapeuta de confiança:
  - a cara da Teresa e «Terapeuta da fala» estão no primeiro ecrã; a cédula está no «Sobre mim» e no rodapé;
  - a onda não tem botão de tocar, tempo de reprodução, gradientes nem fundo escuro (as três coisas que a puxariam para uma app de música). Tem as sílabas escritas por baixo, que é o que a puxa para a análise da fala;
  - as duas cores são vivas, mas usadas em pouco: o violeta no botão, nas ligações e nos desenhos; o coral só na sílaba tónica e em pormenores. O resto é branco e lilás muito claro;
  - a letra dos títulos é redonda (para combinar com as pontas das barras), mas firme e sem brincadeiras; o texto é a Figtree;
  - não há mascotes, bonecos, letras coloridas a flutuar, balões por todo o lado nem «Olá!». Os textos são os do JSON, sóbrios, sem elogios, promessas nem testemunhos.

  O ponto em que pode escorregar para o infantil é a fotografia das letras de brincar, em «Como trabalho» (é a da galeria da Teresa). Ver «O que falta decidir».
- *«A geometria está limpa?»* Sim: ver as medidas em «A direção». Revisto também a 3× (`zoom` da cena) e os símbolos das áreas a 2×.
- *«Há quebras feias, sobreposições ou cortes?»* Revisto a 360, 390 e 1280 px. A frase de abertura parte-se em «Terapia da fala para / crianças e adultos, / em Coimbra e online.» nas três larguras («em» está colado a «Coimbra»). «Quando não sou a pessoa certa» parte-se em «Quando não sou / a pessoa certa». Nenhuma palavra com hífen se parte.

**Corrigido na primeira volta** (depois das primeiras capturas):
- as ondas das áreas esticavam até à largura do cartão («Voz» ficava com barras enormes); passaram a ter o tamanho natural, o mesmo passo em todas, e só encolhem se não couberem;
- os títulos das secções em faixa (Horários, Sessões, Perguntas) não tinham o tamanho dos outros;
- entre as perguntas e o painel dos contactos sobrava uma faixa branca;
- no computador, a duração das sessões tinha barras ralas e lia-se como uma régua; passou de uma barra a cada 2 minutos para uma a cada minuto e meio, mais altas;
- a frase de «A primeira sessão», em Nunito 700, era pesada para um parágrafo; passou à Figtree 500;
- na conversa do caminho, o retrato aparecia quatro vezes; passou a uma marca de voz (um círculo violeta com três barras);
- no rodapé, a onda pequena empurrava o nome para duas linhas; passou para cima do nome;
- «terapia da fala» aparecia três vezes seguidas no telemóvel (o topo, o título e a frase); o topo passou a «Coimbra (Celas) e online»;
- a onda do cartão dos textos tinha coral a mais; passou a lilás e violeta;
- nas famílias, os dois tons sobrepostos pareciam um nó; passaram a duas linhas, uma por cima da outra, como duas vozes;
- em branco puro, o primeiro ecrã aproximava-se da Essencial; o topo e a abertura passaram para a faixa lilás;
- no computador, o título dos horários não espreitava no primeiro ecrã.

**Corrigido na segunda volta** (ampliado e com o movimento a meio):
- os pontos coral dos símbolos das áreas apareciam em contorno, porque as cópias do `<use>` não seguiam a regra `.area__simbolo .ponto`; a regra passou a ser escrita no `<symbol>`;
- o ponto do símbolo da fala ficava fora do balão, sem sentido; passou a ser a barra do meio, a coral. O círculo do livro passou a duas linhas coral, na página da direita. O símbolo da gaguez cresceu;
- a camada das sílabas tinha uma linha contínua por cima do silêncio entre as palavras; passou a uma linha por palavra;
- as sílabas escritas ficavam a 1 unidade das fronteiras; desceram mais 1;
- no computador, «traga-os» partia-se no hífen; «traga-os», «usá-la», «Decreto-Lei» e «rés-do-chão» ficaram inteiros;
- com nomes compridos, as sílabas escritas tocavam-se («quer» e «que» em Albuquerque); o tamanho delas passou a ser medido, e encolhe até 9 se for preciso;
- as clínicas perdiam a palavra «Clínica» antes de tempo; a regra das clínicas passou a ser outra (ver «Como se gera a onda»);
- no computador, as bandeiras das horas eram pequenas; passaram a 16 px, com 36 px de altura.

## Para quem é e a que gosto responde

É para a **terapia da fala**, de quem trabalha sozinho ou num consultório pequeno, com crianças, com adultos ou com os dois. Serve a quem quer parecer moderno, claro e de confiança. A onda da voz, as sílabas e os tons das idades são da profissão; nas outras profissões, o Som não faz sentido (o registo da família diria `profissoes: ['terapia-da-fala']`).

No /comecar responde ao gosto **«Em boas mãos»** (é limpo, com a cara e a cédula à vista), e em segundo plano ao «Com energia» (tem duas cores vivas e a onda a falar). No «Em casa» fica logo a seguir ao Caderno, que é a família mais caseira para a terapia da fala. Três palavras para a proposta: *Clara, Atenta, Moderna*.

**Proposta de ordem** na terapia da fala (`ORDEM` em `lib/sites/identidade/propostas.js`, com uma ordem por profissão, como proposto na Mesa):

| Gosto | Ordem na terapia da fala |
|---|---|
| `casa` | caderno, som, atelier, essencial, editorial, mosaico |
| `maos` | som, essencial, editorial, caderno, atelier, mosaico |
| `energia` | som, mosaico, caderno, atelier, essencial, editorial |

## Os componentes próprios

Nenhuma das outras famílias (nem das maquetes) tem estes onze:

1. **A onda do nome**, gerada a partir das sílabas, com a sílaba tónica de cada palavra a coral (a abertura).
2. **A camada das sílabas**, por baixo da onda: uma linha por palavra, as fronteiras e as sílabas escritas, como na anotação de uma gravação.
3. **A moldura de onde sai a voz:** o retrato num anel violeta, com o ponto coral e a linha da voz a sair para a onda. Sem retrato, as iniciais.
4. **As horas livres como marcas numa gravação** (Horários livres): a régua das 9h às 19h e uma pista por dia; cada hora livre é uma marca com a região de 45 minutos na linha, o poste e a bandeira com a hora. Na primeira metade do dia, a bandeira abre para a direita; na segunda, para a esquerda, para nunca sair do painel. As horas online têm a região às riscas, a bandeira branca e «online». Cada bandeira abre o WhatsApp com a mensagem do motor («Olá, vi no seu site o horário livre de terça, 10 de novembro, às 10:00 (no consultório). Gostava de o marcar.»; nas online, «(sessão online)»).
5. **Cada idade com o seu tom** (Para quem): um tom puro, mais agudo (mais ondas) nas crianças, mais grave nos adultos, e nas famílias duas vozes, uma por cima da outra.
6. **As áreas com o seu símbolo e a sua onda** (Como posso ajudar): seis símbolos desenhados para a família, em traço violeta com um pormenor coral (o atraso de linguagem: dois pontos a crescer até um balão; a fala: um balão com três barras; a gaguez: uma onda a fluir até uma seta; a leitura e a escrita: um livro aberto; a voz: a fonte e as ondas que se afastam; as perturbações da linguagem: dois balões, um com linhas). Por baixo do nome da área, a onda desse nome, com a mesma regra do nome da Teresa.
7. **A duração à escala** (Sessões): a régua de 0 a 60 minutos em cima, e em cada sessão uma onda tão comprida como a sessão (uma barra a cada minuto e meio, com a forma da onda do nome do serviço), com o fim marcado a coral. A avaliação de 60 minutos vai até ao fim; a reunião de 30, a meio. O preço fica grande, à direita do nome.
8. **O caminho até à sessão como uma conversa:** as perguntas de quem chega, à direita, com um traço coral («Onde fica o consultório?», «E para chegar?», «Como se entra?», «E se não puder vir?»), e as respostas da Teresa, à esquerda, numa linha do tempo, cada uma com a marca de voz.
9. **As perguntas em balões de fala** (Perguntas frequentes): a pergunta num balão branco com o canto de baixo, à esquerda, em bico; aberta, a resposta aparece num balão lilás, à direita, com o canto em bico do outro lado e o retrato pequeno da Teresa. O sinal de abrir é um + num círculo, que passa a −.
10. **O ecrã da videochamada com a mesma voz** (Sessões online): o portátil em traço, com o retrato e a onda do nome no ecrã.
11. **A assinatura:** a onda do nome em lilás e branco no painel violeta dos contactos, em pequeno no topo (computador) e no rodapé, e a onda do título no cartão de cada texto.

E ainda:
- **o painel violeta dos contactos**, com o botão branco e um cartão branco com o telefone, o WhatsApp, o email, a morada e o horário;
- **a linha das vagas** sóbria, com o ponto (cheio com vagas, vazio na lista de espera).

**O que ficou de fora, de propósito:**
- **as letras do alfabeto como formas de fundo:** são a cara da família Letras (o alfabeto e os tipos móveis), e no Som obrigariam a pôr texto por cima de um padrão;
- **os balões pela página fora:** são a cara da família Conversa. No Som ficam só nas perguntas, e a conversa do caminho é uma transcrição (traços e marcas de voz), sem balões.

## Como se gera a onda

O gerador (na maquete, `onda.cjs`; no motor, `lib/sites/familias/som/onda.js`, que também tem de correr no browser para o «Experimenta») faz quatro coisas. É determinístico: o mesmo nome dá sempre a mesma onda.

**1. As sílabas** (a divisão silábica da escrita, a que se ensina na escola):
- as vogais seguidas ficam juntas nos ditongos (ai, ei, oi, ui, au, eu, iu, ou, ão, ãe, ãi, õe) e separam-se nos hiatos: com acento (Lu-ís, sa-ú-de), nas sequências crescentes (So-fi-a, Jo-a-na, Má-ri-o) e no i/u antes de m/n com consoante, de nh ou de r, l, z, m, n no fim (Co-im-bra, ra-i-nha, sa-ir, Ra-ul);
- ch, lh, nh e qu/gu antes de vogal contam como uma consoante (Gui-lher-me, Hen-ri-que, Ga-guez, Lin-gua-gem);
- uma consoante entre vogais vai para a sílaba seguinte (Te-re-sa, **E-xem-plo**); duas separam-se (Cos-ta, Gon-çal-ves), a não ser que a segunda seja l ou r (Pe-dro, Es-cri-ta); com três, as duas últimas ficam juntas se forem um destes pares (In-grid).

  **Atenção:** o pedido dava «Ex-em-plo», mas a divisão certa é «E-xem-plo» (o x entre vogais passa para a sílaba seguinte). Numa família feita para terapeutas da fala, uma sílaba mal dividida salta à vista.

**2. A sílaba tónica:** a do acento agudo ou circunflexo; senão, a do til; senão, a penúltima nas palavras acabadas em a, e, o, as, es, os, am, em e ens, e a última nas outras (Ra-**quel**, Le-o-**nor**, Be-a-**triz**, Mar-**tins**). As partículas (de, da, do, das, dos, e) não têm tónica: dizem-se coladas à palavra seguinte.

**3. As barras de cada sílaba**, com a altura tirada dos sons (de 0 a 1):
- cada consoante do início é uma barra baixa: as oclusivas 0,26 (p, t, c, q; b, d, g a 0,34), as fricativas 0,22 (f, s, ç, x, ch; v, z, j a 0,32), as nasais 0,46 (m, n, nh) e as líquidas 0,5 (l, lh, r); o h não se ouve;
- a vogal tem três barras (quatro na tónica, que é mais longa), a subir e a descer (0,82 · 1 · 0,88), com a altura da vogal (a 1; e, o 0,9; i, u 0,74), um pouco mais baixa se for nasal; o ditongo tem mais uma barra, a da semivogal;
- cada consoante do fim é mais uma barra baixa;
- o peso da sílaba: a tónica 1, antes da tónica 0,76, depois dela 0,62 (as finais átonas do português europeu são fracas), as partículas 0,52;
- cada barra varia entre 92 e 108 %, com um número tirado do próprio nome (um *hash* do nome que alimenta um gerador de números): é isto que dá a cada nome a sua onda, e o mesmo nome dá sempre a mesma.

**4. A geometria:** barras de 4 de largura, a cada 7, com mais 5 entre sílabas e mais 18 entre palavras, centradas na linha e com alturas pares (até 100). Se não couber no espaço (222 na cena), o passo encolhe. Se tivesse de encolher para menos de 70 %:
- **numa pessoa**, ficam o primeiro e o último nome (como no Cartaz); se ainda não couber, as vogais passam a duas barras;
- **numa clínica**, o nome é a marca: primeiro as vogais passam a duas barras (aceita-se até 55 %), e só depois sai a palavra genérica do início (Clínica, Centro, Consultório, Espaço, Gabinete, Instituto) e a partícula a seguir.

As sílabas escritas têm 12,5 de tamanho, ou menos (até 9), se alguma não couber entre as suas fronteiras.

**Exemplos** (as maiúsculas são a tónica; `som-outros-nomes.png` mostra as oito primeiras):

| Nome | A onda | O que mostra |
|---|---|---|
| Teresa Exemplo | te · RE · sa e · XEM · plo (27 barras) | o exemplo |
| Ana Sofia da Costa | A · na so · FI · a da COS · ta (34) | «da» mais baixo, sem tónica |
| João Lourenço | jo · ÃO lou · REN · ço (24) | o til marca a tónica; o ç é uma fricativa |
| Inês Sá | i · NÊS SÁ (14) | curto: o resto da linha é silêncio |
| Maria do Carmo Vasconcelos | ma · RI · a vas · con · CE · los (32) | comprido: o primeiro e o último nome |
| Maximiliana Albuquerque | ma · xi · mi · li · A · na al · bu · QUER · que (30) | ainda comprido: as vogais com duas barras |
| Clínica da Fala de Coimbra | CLÍ · ni · ca da FA · la de co · IM · bra | clínica: o nome todo, as vogais com duas barras |
| Centro de Terapia da Fala Exemplo | te · ra · PI · a da FA · la e · XEM · plo | clínica comprida: sem «Centro de» |
| Luís Gonçalves | lu · ÍS gon · ÇAL · ves (25) | o acento faz o hiato |
| Rui Sá | RUI SÁ (11) | o ditongo numa sílaba |

**Os limites:**
- a divisão é a da escrita, não a da fala (no português europeu, «Teresa» diz-se quase em duas sílabas). É de propósito: as famílias reconhecem-na da escola;
- os nomes estrangeiros (com y, w ou k) seguem as mesmas regras, de forma aproximada;
- o apóstrofo cai («D'Almeida» fica «Dal-mei-da»); no motor, o hífen tem de separar palavras («Ana-Rita» são duas, cada uma com a sua tónica), o que a maquete ainda não faz;
- o nome que se usa é o do site (`nome`); numa clínica, o da clínica.

## O movimento

Tudo em CSS, sem scripts. Só sem «reduzir movimento» (`@media (prefers-reduced-motion: no-preference)`), e o que está ligado ao scroll fica dentro de `@supports (animation-timeline: view())`. Sem o suporte, ou com «reduzir movimento», tudo aparece parado e completo.

**À chegada**, com o tempo, em cerca de 2 segundos, **a onda fala uma vez:**
- a linha da voz sai da moldura (0,7 s);
- as barras sobem por ordem, da primeira à última (uma a cada 40 ms), passam um pouco da altura (120 %) e assentam;
- cada sílaba escrita aparece quando a primeira barra dela sobe, e a camada das sílabas aparece com elas.

**Ao descer**, ligado ao scroll:

| Onde | O que mexe |
|---|---|
| As horas livres | as marcas assentam na linha de cada dia (descem 10 px e aparecem); a segunda de cada dia vem um pouco depois |
| Para quem | os tons desenham-se, da esquerda para a direita |
| As áreas e os textos | a onda de cada nome desenha-se da esquerda para a direita |
| As sessões | a duração de cada uma desenha-se até ao seu fim, como uma gravação a correr |
| O caminho | as falas chegam de cada lado: as perguntas da direita, as respostas da esquerda |
| As perguntas | os balões aparecem um a um (sobem 12 px, de 97 % a 100 %) |
| Os contactos | a assinatura desenha-se |
| A barra de marcar (telemóvel) | sai de baixo enquanto o botão da abertura está no ecrã e volta quando ele sai |

**As regras:**
- cada animação acaba quando a peça chega mais ou menos a meio do ecrã; as que estão perto do fim (os balões, a assinatura) acabam quando a peça acaba de entrar. Confirmado por script, peça a peça (71 peças, a 390 e a 1280 px): com o centro a meio do ecrã, ou no fim da página, todas estão opacas, sem deslocação e desenhadas até ao fim;
- só há deslocações pequenas (até 16 px) e uma escala de 3 %;
- nada passa da largura: confirmado a percorrer a página de meio em meio ecrã, com o movimento ligado e parado, a 360, 390 e 1280 px;
- **com «reduzir movimento»**, a barra de marcar também se esconde enquanto o botão da abertura está à vista, mas sem deslizar (só `visibility`). Sem o suporte de `animation-timeline`, fica sempre, como no motor sem o script.

## As letras

| Para quê | Letra | Pesos |
|---|---|---|
| Títulos, a frase de abertura, o nome, as perguntas (os balões e a conversa), os preços, as idades | **Nunito** (OFL, de Vernon Adams), sem serifa e com as pontas redondas | 700, 800 |
| Texto corrido, as horas, as sílabas escritas, os dados e o rodapé legal | **Figtree** (OFL), que já existe no projeto | 400 a 800 (variável) |

**Porque a Nunito:** as pontas redondas das letras são as pontas redondas das barras da onda, e lê-se muito bem, também nos números (os preços, a cédula, o zero sem traço). Nenhuma família a usa: a Fredoka, também redonda, é do Caderno, e é mais brincalhona. Não se usa a Atkinson Hyperlegible.

**Na maquete:**
- a Nunito vem do Google Fonts;
- a Figtree vem dos ficheiros do projeto, por caminho relativo (`../../app/modelos/sites/letras/figtree-v1.woff2` e o `-ext`).

**Para o projeto ficariam em `app/modelos/sites/letras/`, com a licença:**
- `nunito-v1.woff2` e `nunito-v1-ext.woff2`: a Nunito é variável (pesos de 200 a 1000) e pode ser recortada aos pesos de 700 a 800, sem itálico;
- `LICENCA-nunito.txt`;
- para a imagem de partilha (`partilha.js`), a Nunito em TTF em `letras-imagem/`, e os glifos do monograma (`node scripts/glifos.cjs <ttf> nunito`).

## A paleta e os contrastes

O contraste foi calculado com a fórmula WCAG (luminância relativa), por um script em Node que lê as cores do `:root` da maquete. Todos os pares estão acima do mínimo.

| Variável | Cor | O que é | Contraste |
|---|---|---|---|
| `--fundo` | `#FFFFFF` | a página | |
| `--fundo-suave` | `#F4F3FA` | o lilás muito claro: o topo e a abertura, as faixas, o rodapé | |
| `--superficie` | `#FFFFFF` | os painéis e os cartões | |
| `--tinta` | `#1F1D3A` | o texto e os títulos | 16,2:1 no fundo; 14,7:1 no lilás; 13,3:1 nas respostas dos balões; 13,5:1 no aviso |
| `--tinta-suave` | `#575570` | o texto secundário, as sílabas escritas, as réguas | 7,2:1 no fundo; 6,5:1 no lilás |
| `--violeta` | `#5442C8` | a primeira cor: o botão, as barras, a moldura, os desenhos, o painel dos contactos | o texto branco: 7,0:1; contra o fundo: 7,0:1; no lilás: 6,4:1; no violeta claro: 5,7:1 |
| `--violeta-escuro` | `#3F2FA6` | as ligações, as horas nas bandeiras, o botão com o rato | 9,7:1 no fundo; 8,8:1 no lilás; 7,9:1 no violeta claro; o texto branco: 9,7:1 |
| `--violeta-claro` | `#E9E6FA` | as respostas dos balões, as bandeiras, o + das perguntas | como texto, a nota dos contactos no violeta: 5,7:1 |
| `--violeta-linha` | `#C9C2F2` | a linha da voz, as barras da assinatura | decorativo (1,5:1 no lilás; 4,2:1 no violeta) |
| `--coral` | `#E2593C` | a segunda cor: a sílaba tónica, o ponto onde a voz sai, o fim da duração, os traços das perguntas, os pormenores dos símbolos | 3,7:1 no fundo; 3,3:1 no lilás (gráficos, mín. 3) |
| `--coral-texto` | `#B13C22` | a sílaba tónica escrita, o ícone do aviso e do encaminhar | 5,4:1 no lilás; 4,95:1 no aviso (ícone, mín. 3) |
| `--coral-claro` | `#FCE6DF` | o fundo do aviso | |
| `--vagas` | `#1D7A4A` | o ponto das vagas | 4,8:1 no lilás (mín. 3) |
| `--linha`, `--linha-forte` | `#E3E1EE` `#B7B3CC` | filetes, contornos, réguas e fronteiras das sílabas | decorativos (1,3:1 e 1,8:1) |
| `--sobre-acento` | `#FFFFFF` | o texto no violeta, o botão dos contactos, a tónica na assinatura | 7,0:1 no violeta |
| `--sombra` | com transparência | as sombras dos painéis | decorativa |
| `--foco` | `#3F2FA6` | o anel do foco | 9,7:1 no fundo; 8,8:1 no lilás; 7,9:1 nas bandeiras |
| `--foco-no-violeta` | `#FFFFFF` | o anel do foco no painel dos contactos | 7,0:1 |

**O que fica por cima do quê:**
- não há texto em cima de fotografias nem de padrões. As riscas das horas online ficam só na região de 45 minutos, sem texto;
- o contorno dos balões das perguntas é decorativo: a pergunta identifica-se pelo texto e pelo + num círculo (`--violeta-escuro` sobre `--violeta-claro`, 7,9:1);
- no painel violeta, o texto é branco (7,0:1) ou lilás (5,7:1), e os dados estão num cartão branco.

Nenhuma cor está escrita fora do `:root` (confirmado pelo script, que procura `#`, `rgb(` e `hsl(` no resto do ficheiro), e todas as 21 variáveis do `:root` são usadas.

## No cartão de proposta do «Experimenta» (150 × 80 px)

O cartão de hoje (`AmostraProposta.js`) mostra o nome na letra da família, o botão no acento e três blocos de cor. No Som, para se reconhecer naquele tamanho:
- **o fundo:** o lilás muito claro;
- **a voz, em cima:** um círculo de 30 px com o anel violeta e as iniciais de quem escreve, o ponto coral e **a onda do nome que a pessoa está a escrever**, a mudar letra a letra (o gerador corre no browser, sem pedir nada ao servidor). É o que mais a distingue: na Experimenta, o nome vira monograma nas outras famílias e onda no Som;
- **as três cores:** são as da própria onda (o violeta das barras, o coral da tónica e o lilás do fundo), em vez de três blocos;
- **o nome:** em Nunito 800, por baixo da onda;
- **o botão:** uma pastilha violeta, com «Marcar».

Ao lado das outras propostas, é o único cartão com uma onda. Na miniatura do primeiro ecrã (o ponto 2 da ordem do `08`), basta a cena da abertura, que já tem 358 × 150.

## As verificações

- **A largura:** `document.documentElement.scrollWidth` igual à largura a 360, 390 e 1280 px, parado e com o movimento ligado, a percorrer a página toda de meio em meio ecrã. Nenhum elemento passa das bordas (as fotografias recortadas nos círculos e no quadro de «Como trabalho» ficam de fora da conta, porque estão dentro de `overflow: hidden`).
- **O primeiro ecrã:** a 390 px, a frase de abertura acaba a 447 px, o botão a 521 px e o aviso a 693 px. A 360 px, o botão acaba a 508 px.
- **As secções:** `inicio`, `horarios`, `para-quem`, `ajuda`, `consultas`, `caminho`, `como-trabalho`, `primeira-consulta`, `online`, `sobre`, `quando-nao`, `textos`, `perguntas` e `contactos`, cada uma com o título `t-<id>` (`h1` no início, `h2` nas outras). Não há `equipa`, porque a Teresa trabalha sozinha.
- **Sem scripts:** `document.scripts.length` é 0.
- **O conteúdo obrigatório:**
  - o selo das vagas (a linha por baixo do nome);
  - o aviso de férias, logo a seguir aos botões;
  - as próximas horas livres, cada uma com a mensagem de WhatsApp do motor;
  - os serviços com a duração e o preço;
  - as perguntas frequentes: a própria, as cinco da terapia da fala e a de desmarcar, pela ordem do `perguntasDoSite`;
  - os contactos, com o botão «Marcar sessão», e a barra fixa no telemóvel, escondida enquanto o botão da abertura está à vista.
- **Sem a caixa de crise**, que é só da psicologia.
- **O rodapé legal inteiro, em letra normal:**
  - a titular e a cédula (n.º C-000000000, emitida pela ACSS);
  - a ERS, a licença de funcionamento (L-000/2025), o NIF e a morada;
  - as regras da profissão (Decreto-Lei n.º 320/99, como o `regrasDoSite` escreve);
  - o aviso de privacidade e o Livro de Reclamações Eletrónico.
- **As palavras com hífen:** nenhum título tem; no texto, «rés-do-chão», «traga-os», «usá-la», «Decreto-Lei» e os códigos postais ficam inteiros.
- **Os textos:** são os do JSON, sem elogios à competência, promessas nem testemunhos. «Marcar sessão», «A primeira sessão», «Sessões» e «Marque a sua primeira sessão», como o motor já escreve na terapia da fala.

**Os textos que não vêm do JSON.** São textos de sempre da família ou montados a partir do JSON, e estão por confirmar:
- as quatro perguntas da conversa do caminho («Onde fica o consultório?», «E para chegar?», «Como se entra?», «E se não puder vir?»);
- as respostas montadas: «Na Rua do Exemplo, 40, em Coimbra (Celas).» (da morada e de `consultasOnde`) e «Também há sessões online, por videochamada.», com a ligação para as sessões online; as outras duas são os parágrafos de `comoChegar`;
- «Próximas horas livres», a legenda das horas online e, no cartão dos contactos, «No rés-do-chão, com entrada pelo pátio» (de `comoChegar`);
- «Avaliação · 60 minutos · 45 €», em «A primeira sessão» (do primeiro serviço);
- o topo, «Coimbra (Celas) e online».

## O que falta decidir

1. **As cores.** Proposta: o violeta passa a ser o acento de cada site (com o escuro, o claro e a linha tirados dele, em `paleta.js`), e o coral da tónica fica fixo, porque é a cara da família. Se o acento for quente (laranja, vermelho, rosa), a tónica passa para um azul-petróleo fixo, para as duas cores nunca se confundirem. O lilás do fundo sai do acento, muito claro.
2. **«E-xem-plo».** A maquete divide como na escola, e não «Ex-em-plo», como vinha no pedido. Confirmar, e confirmar com uma terapeuta da fala se a camada das sílabas deve mostrar a divisão da escrita (como aqui) ou a da fala.
3. **A camada das sílabas.** Fica sempre, ou o cliente pode escondê-la em «O aspeto»? Proposta: fica sempre; é ela que diz «análise da fala» em vez de «música».
4. **A conversa do caminho.** As quatro perguntas passam a ser textos de sempre, e o motor reparte o `comoChegar` pelas respostas (com um só parágrafo, a conversa fica com três falas). Quando a família Conversa for feita, a conversa e os balões das perguntas ficam no Som ou passam a ser só dela?
5. **Os tons do «Para quem».** Servem as idades (bebés, crianças, adolescentes, adultos, idosos, famílias e casais com duas vozes). Para o que não for uma idade (por exemplo, «Escolas»), proposta: a onda da palavra, como nas áreas.
6. **As horas livres:**
   - a régua vai da primeira à última hora do horário da semana; com horas fora dele, alarga;
   - com duas horas a menos de hora e meia no mesmo dia, as bandeiras tocam-se a 390 px. Proposta: como no Movimento, no máximo três por dia, e a segunda de duas horas próximas abre para o outro lado.
7. **A duração à escala:** a régua vai até à sessão mais comprida (de 0 a 90 minutos, se houver uma de 90). Um serviço sem duração fica sem onda.
8. **A fotografia das letras de brincar.** É a da galeria da Teresa, e é o que mais puxa o Som para o infantil. Proposta: nesta família, sugerir na app uma fotografia do espaço; sem nenhuma, «Como trabalho» fica só com o texto.
9. **Numa clínica:** na moldura, o logótipo da clínica (sobre branco) ou as iniciais, e a onda do nome da clínica, com a regra das clínicas. Cada profissional, na equipa, com a sua onda pequena.
10. **O nome na onda e no cartão de proposta:** o nome do site; para a onda do «Experimenta», o nome que a pessoa escreve. O gerador no browser pesa pouco (cerca de 12 KB com os comentários, 5 KB sem eles, sem dependências).
11. **As peças que podem ir para as outras famílias** (o passo 3 da ordem do `08`): a duração à escala serve a qualquer profissão; as marcas das horas numa linha do dia também (é uma alternativa ao painel da Linha); a onda do nome, os tons das idades e os símbolos das áreas ficam só no Som.
