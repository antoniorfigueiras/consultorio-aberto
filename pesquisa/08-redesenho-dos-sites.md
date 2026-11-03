# Redesenho dos sites dos clientes: o que está feito e o que vem a seguir

Plano aprovado a 2 de novembro de 2026. Objetivo: em 48 horas, cada psicólogo recebe um site desenhado para ele, que não
se confunde com nenhum outro. O desenho junta três camadas:
- **uma família de desenho**, com HTML próprio por secção e não só CSS;
- **uma identidade gerada para a pessoa:** a paleta da fotografia, o monograma das iniciais e um padrão feito a partir do nome;
- **o conteúdo dela.**

Datas que mandam:
- o Instagram começa a **27 de fevereiro de 2027** e mostra os sites de exemplo (o calendário passou para a frente a 3 de novembro);
- o lançamento é na **terça, 20 de abril de 2027**.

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

## A seguir: fase 1, até sexta, 26 de fevereiro de 2027

**Pontos de controlo** (tu vês o resultado):
- **12 de fevereiro:** a Editorial completa.
- **19 de fevereiro:** as 3 famílias.

1. **A família Atelier.** "Sala acolhedora, papel recortado":
   - letras Fraunces suave e Figtree;
   - o retrato num arco sobre uma forma orgânica, e um sublinhado como que feito à mão;
   - as áreas como seixos e os serviços como etiquetas com sombra;
   - o caminho até à consulta como um percurso (porta → sala → tu);
   - divisórias em onda.
2. **A família Mosaico.** "Azulejo contemporâneo":
   - letras Bricolage e Instrument Sans;
   - 2 ou 3 cores fortes, em blocos de cor;
   - azulejos de Truchet gerados;
   - o retrato num azulejo redondo; as áreas e os preços também em azulejos.
3. **Os outros dois exemplos:**
   - a Rita, em Atelier, só online e sem fotografias (monograma e padrão);
   - a Clínica Mente Serena, no Porto, em Mosaico, com 3 psicólogos.

   Precisam das fotografias do Pexels: ver as decisões abaixo.
4. **As 3 propostas e a unicidade:**
   - `identidade/propostas.js` e `identidade/unicidade.js`, e a rota `/api/propostas`, que devolve as 3 de uma vez;
   - cada proposta com uma estratégia de cor diferente;
   - nunca a mesma assinatura na mesma cidade;
   - um teste com 300 clientes.
5. **O `/comecar`:**
   - os passos novos "O teu gosto", "Fotografias" (com o guia) e "As tuas propostas";
   - a paleta tirada no browser, sem as fotografias saírem antes de "Enviar";
   - as respostas antigas retomam;
   - a pré-visualização passa a mostrar a proposta escolhida;
   - sai o passo "aspeto".
6. **O conteúdo novo**, no painel e na app:
   - serviços (`lib/servicos.js` e `EditarServicos.js`, feitos como a equipa);
   - abordagem e formação;
   - o caminho até à consulta;
   - "quando não sou a pessoa certa";
   - perguntas próprias;
   - a pergunta da especialidade da Ordem no passo do título.
7. **As fotografias:**
   - WebP a 1280 e 1920 px, sem ampliar, guardados em cache em `dados/fotografias/derivadas/`;
   - o ponto de foco (recorte por atenção do `sharp`);
   - o tratamento em duas cores;
   - o texto alternativo gerado;
   - no browser, reduzir a 2400 px antes de enviar.
8. **A biblioteca v0 e o verificador de textos:**
   - as frases de abertura, as 12 áreas em 3 tons e as perguntas de base, em `app/modelos/textos/`;
   - as palavras proibidas ("garantir", "cura", "eficaz", "o melhor", "único", "inovador", "pioneiro");
   - "especialista" só com o título declarado;
   - o teste `textos`.
9. **Os testes do aspeto:**
   - `test:contraste` e `test:larguras` para cada família, com 12 sementes;
   - o teste "não são peles" (a estrutura de duas famílias partilha menos de 35%);
   - os limites de peso;
   - atualizar `personalizar`, `legal` e os outros que verificam o desenho antigo.
10. **O painel e a app:**
    - no painel, a identidade no editor e o botão "Variar";
    - na app, "Mudar de proposta".
11. **A página principal:** a secção "Experimenta" mostra o nome do visitante a virar monograma e propostas.
12. **A migração:**
    - `migrarIdentidades()` ao abrir a base de dados;
    - o `/exemplo` passa para o desenho novo;
    - apagar o antigo: `ESTILOS`, `CORES`, `LETRAS`, `modelos/site/*.html`, `estilos.css` e o passo "aspeto".
13. **O marketing:**
    - `marketing/fonte/capturas.cjs` passa a guiar o `/comecar` pelo nome do passo;
    - refazer os posts 1, 3 e 6 e a story 28;
    - tirar "quatro estilos, oito cores" de `pecas.cjs`, `posts.md` e `stories.md`.

**Se o tempo apertar, passa para depois do lançamento, em maio, por esta ordem:**
1. a troca de proposta na app (fica só no painel);
2. os desenhos de enquadramento da câmara;
3. os segundos pares de letras;
4. o movimento ligado ao scroll;
5. a secção "Experimenta" nova;
6. o modo escuro.

As 3 famílias e os exemplos não se cortam.

## Fase 2, até sexta, 2 de abril de 2027 (começa assim que a fase 1 acabar)

- A revelação e a aprovação antes de pagar:
  - os estados proposta, alterações e aprovado;
  - o link privado e a apresentação animada;
  - "Aprovar" e "Pedir alterações";
  - "Registar pagamento e publicar".
- As famílias Carta, Noite e Luz.
- A biblioteca v1 (cerca de 210 blocos, revistos por psicólogos) e o passo "A tua forma de trabalhar".
- O desenho à medida pago:
  - o formulário na app e a fila no painel;
  - "Copiar o pedido" e a personalização validada (só parâmetros do sistema);
  - uma volta de acertos;
  - o fecho aos 14 dias.
- A imagem de partilha e os papéis do consultório (cartões, cartaz) na identidade.
- Nas clínicas, uma página por psicólogo e filtros.
- Os artigos com aspeto de revista.
- Os textos legais atualizados (desenho à medida, ferramenta de IA), prontos a 25 de março para a revisão final.

## Decisões que são tuas

- **Primeira semana:**
  - escolher no Pexels as fotografias dos exemplos: a porta e a sala, os retratos da Rita e a equipa e o espaço da clínica;
  - confirmar os nomes exatos das especialidades da Ordem.
- **Até ao fim de fevereiro:** o preço e as regras do desenho à medida (proposta: 49 €, clínicas 79 €, até 5 alterações, 5 dias úteis, uma volta de acertos).
- **Até março:**
  - se o fim de semana conta nas 48 horas;
  - as formas de pagamento (IBAN, MB Way).

## Como ver e testar

- **No servidor de desenvolvimento:** http://localhost:3001/exemplos/ines, mais `/exemplos/ines/privacidade` e `/exemplos/ines/textos/ansiedade-quando-pedir-ajuda.html`.
- **Testes do desenho novo:** `npm test -- identidade familias`. Antes de mexer no aspeto, `npm run test:larguras` e `npm run test:contraste`.
- **Regras que todas as famílias cumprem**, e os testes vão verificando:
  - os mesmos ids de secção (`inicio horarios para-quem ajuda equipa consultas caminho como-trabalho primeira-consulta online sobre quando-nao textos perguntas contactos`), cada um com o título `t-<id>`;
  - cores só pelas variáveis da paleta;
  - a parte legal e as urgências vêm de `pagina.js` e nenhuma família as muda;
  - nunca texto por cima de fotografia sem um fundo sólido;
  - nada carregado de fora;
  - movimento só em CSS e desligado com "reduzir movimento".
