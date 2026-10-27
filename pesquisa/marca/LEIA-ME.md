# Consultório Aberto · Guia da marca

## Onde fica cada coisa

- `consultorio-aberto/pesquisa/marca/` é esta pasta, com a marca.
- `consultorio-aberto/app/` é o código da aplicação. Está vazia e pronta para criar a PWA, por exemplo com `npm create vite@latest .` dentro de `app/`.
- Depois de criado o projeto, copia o conteúdo de `marca/icones/` para `app/public/` (ver "Na PWA", mais abaixo).

## A ideia

Em português, «ó» é um o aberto. O símbolo é o ó de Consultório, com o acento na cor Luz. Em cada profissão, o acento muda de cor. O resto fica igual.

## O que está em cada pasta

| Pasta | Conteúdo |
|---|---|
| `logotipo/png` | Símbolo, logótipo (símbolo e nome) e só o nome. Fundo transparente. Versões claras (para fundos claros) e escuras (para fundos escuros). Símbolo nas cores das 4 profissões |
| `logotipo/svg` | Os mesmos em vetor. As letras já estão desenhadas como formas, por isso não precisam das fontes instaladas |
| `icones` | Ícone da app (1024), ícones da PWA (192 e 512), ícone para iPhone (180), favicons (16, 32, 48 e `favicon.ico`) e o `site.webmanifest` |
| `cores` | `paleta.png` e `cores.css` com as variáveis de cor e de letra |
| `letras` | Fraunces e Inter nos pesos usados |
| `aplicacoes` | Publicação para o Instagram, cartão de visita (frente e verso), a marca em uso e a apresentação do símbolo |
| `gerador` | Os scripts que desenharam os logótipos e os ícones. Para voltar a gerar tudo (por exemplo, depois de mudar uma cor em `lib.ps1`), corre `gerador\export.ps1` no PowerShell |

## Logótipo

- **Fundo claro:** usa as versões `-claro`. **Fundo escuro (Tinta):** usa as versões `-escuro`.
- **Espaço livre:** deixa à volta do logótipo pelo menos a altura do acento do ó.
- **Tamanho mínimo:** o logótipo com o nome não deve ter menos de 120 px de largura. Abaixo disso, usa só o símbolo.
- **Não fazer:** esticar, rodar, mudar a cor do o, trocar a letra, pôr sombras ou contornos.
- O acento só muda de cor nas versões das profissões.

## Cores

| Nome | Hex | RGB | Uso |
|---|---|---|---|
| Tinta | #1F2A44 | 31 42 68 | Texto, títulos e fundos escuros |
| Areia | #F7F2EA | 247 242 234 | Fundo principal |
| Luz | #F2A65A | 242 166 90 | Botões e o acento do ó. Nunca como texto em fundo claro |
| Grafite | #5E6270 | 94 98 112 | Texto secundário |
| Branco | #FFFFFF | 255 255 255 | Cartões |

| Profissão | Hex | RGB |
|---|---|---|
| Psicologia | #6E5BA8 | 110 91 168 |
| Nutrição | #557229 | 85 114 41 |
| Fisioterapia | #2C6E9E | 44 110 158 |
| Terapia da fala | #B2456E | 178 69 110 |

As cores das profissões só aparecem no acento e em pequenos destaques. Todas têm contraste suficiente para texto em fundo Areia e branco.

## Letras

- **Fraunces** (pesos 500 e 600) para títulos e para o nome.
- **Inter** (pesos 400 e 600) para texto, botões e formulários.
- As duas são grátis e permitem uso comercial (licença SIL Open Font License).
- Na web, carrega-as do Google Fonts (a ligação está no início do `cores.css`). Os ficheiros em `letras/` servem para programas de desenho.

## Tom de voz

- **Com os profissionais, trata por tu.** Frases curtas e sem jargão: "aparecer no Google", e não "SEO".
- **Nos sites dos clientes, para os pacientes, usa "você"**, num tom calmo: "Marque a sua primeira consulta."
- **Nunca prometas resultados**, como "agenda cheia em 30 dias".
- **Assinatura:** "O teu consultório, aberto na internet."
- **Oferta:** "Site profissional, pronto em 48 horas."

## Na PWA

1. Copia o conteúdo de `marca/icones/` para `app/public/`.
2. Põe isto no `<head>` do `index.html`:

```html
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/favicon-32.png" type="image/png" sizes="32x32">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<meta name="theme-color" content="#1F2A44">
```

3. Copia as variáveis de `marca/cores/cores.css` para o CSS principal da app.
4. Para o logótipo no cabeçalho, copia `marca/logotipo/svg/logotipo-claro.svg` para a app.

## Cartão de visita

Os PNG em `aplicacoes/` servem para ver o resultado. Para imprimir, pede à gráfica um ficheiro com 3 mm de margem de corte (sangria), ou envia-lhes os SVG e as cores desta página.

## Próximos passos

1. Registar o consultorioaberto.pt e, se possível, o .com.
2. Reservar @consultorioaberto no Instagram e no LinkedIn.
3. Quando houver clientes, registar a marca no INPI.
