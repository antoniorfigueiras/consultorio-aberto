# Identidade gráfica

É a mesma do site. Assim, quem chega do Instagram reconhece logo a página.

As publicações e as stories em [posts/](posts/) e [stories/](stories/) já a seguem. Esta é a referência para peças novas, quer as peças a Claude, quer as faças no Canva.

## Cores

| Nome | Código | Para quê |
|---|---|---|
| Pinho | `#14352D` | A cor principal: títulos, texto e fundos escuros |
| Papel | `#FAF7F2` | O fundo claro principal, e o texto sobre pinho |
| Linho | `#F1ECE3` | Fundo claro alternativo, para variar entre slides |
| Salva | `#DCE6D5` | Destaques suaves: caixas e etiquetas |
| Alperce | `#F2A65A` | O acento: o traço do símbolo, os sublinhados, um botão sobre pinho |
| Grafite | `#4D5A54` | Texto secundário sobre fundos claros |
| Pinho claro | `#1F4A3F` | Para dar profundidade a fundos escuros |
| Borda | `#E5DFD4` | As linhas e os contornos dos cartões |

As cores das vagas, só quando mostras vagas, como na app:

| Vagas | Ponto | Fundo da etiqueta | Texto da etiqueta |
|---|---|---|---|
| Aceito novos pacientes | `#3F8F45` | `#E3F0E3` | `#2F5D31` |
| Poucas vagas | `#D9822B` | `#FCE9D2` | `#7A4A12` |
| Sem vagas | `#8A8F9C` | `#ECEAE6` | `#4A4E59` |

**Proporção:** mais ou menos 60% de claro (papel e linho), 30% de pinho e 10% de alperce. O alperce é o tempero: se ocupar mais, perde a força.

**Contraste:** pinho sobre papel e papel sobre pinho, sempre. O alperce só serve para texto sobre pinho: sobre papel, não se lê.

## Letras

- **Títulos:** Instrument Serif. Põe uma palavra-chave em itálico, como no site: "O teu consultório, *aberto* na internet."
- **Texto:** Instrument Sans, normal e semibold.
- **No Canva:** procura-as pelo nome. Se não aparecerem, descarrega-as do Google Fonts ([Instrument Serif](https://fonts.google.com/specimen/Instrument+Serif) e [Instrument Sans](https://fonts.google.com/specimen/Instrument+Sans)) e carrega-as (precisa do Canva Pro). Sem o Pro, as mais parecidas são a DM Serif Display, para os títulos, e a DM Sans, para o texto.
- **Tamanhos,** num design de 1080 × 1350:
  - títulos: 80 a 110 px;
  - subtítulos: 44 a 56 px;
  - texto: 34 a 40 px;
  - notas pequenas: 26 px, no mínimo.
- **Pouco texto:** no máximo 25 palavras por slide.

## Logótipo

Em [imagens/](imagens/), prontos a carregar no Canva:

| Ficheiro | Para quê |
|---|---|
| `logotipo-para-fundo-claro.png` | Sobre papel, linho ou salva |
| `logotipo-para-fundo-escuro.png` | Sobre pinho |
| `simbolo-para-fundo-claro.png` | O símbolo sozinho, para cantos e marcas pequenas, em fundos claros |
| `simbolo-para-fundo-escuro.png` | O mesmo, para fundos escuros |
| `perfil-instagram.png` | A fotografia de perfil do Instagram e do Facebook (1080 × 1080; os dois cortam-na em círculo) |
| `capa-facebook.png` | A capa da página de Facebook (1640 × 856, com o essencial na faixa do meio) |

Os originais, em SVG, estão em `app/modelos/partilhado/marca/`. O Canva também os aceita.

**Regras:**

- não mudes as cores, não estiques e não ponhas sombras;
- deixa à volta um espaço livre com, pelo menos, a altura do símbolo;
- o logótipo inteiro nunca fica com menos de 200 px de largura. Mais pequeno do que isso, usa só o símbolo.

## Tamanhos

| Peça | Tamanho | Notas |
|---|---|---|
| Publicação e cada slide de um carrossel | 1080 × 1350 (4:5) | Margens de 80 px dos lados |
| Story | 1080 × 1920 (9:16) | Nada importante nos 250 px de cima e de baixo: ficam por baixo do nome e da caixa de resposta |
| Capa de um vídeo (reel) | 1080 × 1920 | O essencial ao centro: a grelha do perfil corta as pontas |
| Fotografia de perfil | 1080 × 1080 | O Instagram corta-a em círculo |

## Elementos

- **O símbolo** (o círculo aberto com o traço alperce): num canto, como marca, ou grande sobre pinho.
- **O sublinhado alperce,** traçado à mão, debaixo da palavra em itálico, como "aberto" na página principal.
- **Cartões** de cantos redondos (raio de 32 px), brancos (`#FFFFFF`) sobre papel, com contorno `#E5DFD4`.
- **Fichas** (cápsulas), como as do site: "Adultos", "Ansiedade", "Aceito novos pacientes".
- **Capturas do produto:** o site de exemplo (`consultorioaberto.pt/exemplo`) e a app no telemóvel. São as melhores imagens que tens.
- **O ponto das vagas,** verde, laranja ou cinza.

## Fotografias

- Usa capturas do produto e fotografias reais e calmas: consultórios com luz natural, mãos com o telemóvel.
- Interiores claros, cuidados e atuais. Nada de velho, gasto ou escuro: a fotografia diz como é o consultório.
- Caras de banco de imagens, só nos profissionais de exemplo (a Inês Exemplo e a equipa da clínica inventada) e nunca como clientes, testemunhos ou fundadores: a licença do Pexels não deixa sugerir que as pessoas das fotografias recomendam o serviço.
- As que já usamos estão em [fonte/fotografias/](fonte/fotografias/), com os créditos.
- Evita as fotografias de banco gastas: o sofá de terapia, as mãos na cabeça, os cérebros, as peças de puzzle.
- Nunca mostres pessoas a parecer pacientes em sofrimento.

## Os modelos das publicações

As peças feitas seguem estes 5 modelos. Uma peça nova encaixa num deles.

1. **Capa de carrossel:** fundo pinho, com o símbolo em grande, num tom de pinho mais claro. Título em Instrument Serif, cor papel, com a palavra-chave em itálico alperce. Em baixo, o logótipo para fundo escuro e uma seta alperce (desliza).
2. **Slide de conteúdo:** fundo papel (ou linho, para variar). O número do slide em cima, à esquerda, em grafite ("02 / 05"), e o símbolo pequeno à direita. Título em serif pinho, com a palavra-chave sublinhada a alperce, e texto em sans grafite. Por baixo, uma captura do produto num telemóvel ou numa janela, ou uma lista em cartões.
3. **Slide final:** fundo linho. O título e uma cápsula pinho com "Entra na lista: ligação na bio" em papel. Em baixo, o logótipo e `consultorioaberto.pt`.
4. **Story:** fundo linho, papel ou pinho, com o texto em cima, abaixo dos 250 px. O espaço em baixo fica livre para o autocolante.
5. **Capa de vídeo:** fundo pinho, com o título grande e o produto num telemóvel.

## Tom de voz

- **Tu,** como no site. Português de Portugal.
- **Frases curtas e diretas.**
- **Calmo e prático,** sem euforia: nada de "revolucionário", "incrível" ou 🚀🔥.
- **No máximo um emoji** por legenda, e nenhum nos slides.
- **Factos em vez de adjetivos:** "3 dias úteis", "num toque", "a cédula à vista".
- **Sem jargão técnico:** nada de "cookies", "domínio DNS" ou "SEO". Diz-se o efeito: "o teu endereço", "aparecer no Google".
- **Ícones da marca, não emojis,** no desenho das peças (os emojis ficam só nos balões de mensagem e nas legendas). Estão em `fonte/pecas.cjs` (`ICONES_DA_MARCA`), com as regras do símbolo:
  - traço redondo e fino (6 numa grelha de 100), para os pormenores não se embrulharem;
  - formas abertas e poucas linhas, bem afastadas umas das outras: se duas linhas quase se tocam, tira-se uma;
  - um só pormenor de cor, como o acento do «ó»: alperce, ou a cor da profissão nas peças dela;
  - num arco branco (a porta da marca) quando aparecem sozinhos.
- **O traço do símbolo nunca desaparece:** nunca o pôr sobre alperce nem sobre a cor da sua própria profissão. Em fundo alperce, o símbolo vai num quadrado ou círculo pinho, na versão escura (anel claro, traço alperce); em fundo de profissão, o traço fica alperce.
- **Nada que mude com o produto:** não se promete o que pode deixar de ser verdade (por exemplo, que o site não guarda dados, quando um dia houver marcações online).
