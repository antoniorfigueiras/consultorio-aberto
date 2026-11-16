# Consultório Aberto · Guia da marca

Identidade 2, de 27 de outubro de 2026. Substitui a primeira versão (o «ó» com a Fraunces, em azul-marinho e areia).

## A ideia

Em português, «ó» é um o aberto. O símbolo é um anel aberto em cima, à direita, com o acento a sair da abertura: lê-se «ó» e diz «aberto». O anel é verde-pinho e o acento é alperce. Nas profissões, o acento muda de cor.

Desde 16 de novembro de 2026, o acento é um acento agudo a sério: uma cunha fina junto ao anel e redonda na ponta de fora, a apontar ao centro do anel. Antes era um traço com as duas pontas iguais. O anel e o nome ficaram iguais. O que se experimentou e porquê (o anel com o traço a variar parecia rodado; o acento do «ó» do nome em alperce quase não se via no telemóvel) está em `pesquisa/19-design-da-pagina.md`.

O resto da identidade quer passar calma e confiança, como uma sala de consultas bem cuidada:

- verde-pinho, a cor das marcas de saúde mental em que as pessoas confiam;
- um fundo cor de papel;
- uma letra editorial, com o itálico para dar ênfase.

## Onde fica cada coisa

| Pasta | Conteúdo |
|---|---|
| `logotipo/svg` | Logótipo (símbolo e nome), só o nome e só o símbolo, em versões clara (para fundos claros) e escura (para fundos escuros). As letras já estão convertidas em formas: não precisam das fontes instaladas. Também o símbolo e o logótipo de cada profissão (`simbolo-<profissão>`, `logotipo-<profissão>-claro` e `-escuro`) |
| `logotipo/png` | Os mesmos em PNG, com fundo transparente |
| `icones` | Ícone da app (1024), ícones da PWA (192 e 512), ícone para iPhone (180), favicons (16, 32, 48 e `favicon.ico`) e o `site.webmanifest` |
| `cores` | `paleta.png` e `cores.css`, com as cores e as letras |
| `letras` | Instrument Serif (normal e itálico) e Instrument Sans, para programas de desenho. A Fraunces e a Inter são da primeira versão e já não se usam |
| `gerador` | `marca-v2.cjs` gera o símbolo, os logótipos, os ícones e a paleta. Os `.ps1` são da primeira versão |
| `aplicacoes` | Exemplos da primeira versão (cartão, publicação para o Instagram). **Por refazer** com a identidade 2 |
| `mascote` | O Ó, a mascote feita do símbolo, e o chat de apoio com ela: o quadro, o gerador e as regras. Uma ideia para depois do lançamento |

A app usa estes ficheiros a partir de `app/modelos/partilhado/marca/` e `app/public/`.

## Logótipo

- **Fundo claro:** usa as versões `-claro`. **Fundo escuro (pinho):** usa as versões `-escuro`.
- **Espaço livre:** deixa à volta do logótipo pelo menos a altura do anel.
- **Tamanho mínimo:** o logótipo com o nome não deve ter menos de 160 px de largura (23 px de altura). Abaixo disso, usa só o símbolo.
- **No cabeçalho das páginas:** 30 a 32 px de altura.
- **Não fazer:** esticar, rodar, mudar as cores, fechar o anel, pôr sombras ou contornos.

## Cores

| Nome | Hex | Uso |
|---|---|---|
| Pinho | #14352D | Texto, títulos, botões principais e fundos escuros |
| Papel | #FAF7F2 | Fundo principal |
| Linho | #F1ECE3 | Fundos alternados e cartões |
| Salva | #DCE6D5 | Superfícies suaves e vistos |
| Alperce | #F2A65A | O acento do símbolo, sublinhados, destaques e botões em fundo pinho |
| Grafite | #4D5A54 | Texto secundário |

**Contrastes** (o mínimo para texto é 4,5:1):

| Combinação | Contraste |
|---|---|
| Pinho em papel | 12,5:1 |
| Grafite em papel | 6,8:1 |
| Alperce em pinho, e pinho em alperce | 6,6:1 |
| **Alperce em papel** | **1,9:1. Nunca para texto** |

Em fundo claro, o alperce só aparece em formas: o acento, sublinhados, pontos e botões com texto pinho.

**Os sites dos clientes** não usam o verde-pinho: são a marca de cada profissional. Têm as mesmas letras, o fundo papel e as mesmas formas (botões em pílula, fotografia em arco), com o texto em azul-tinta (#1F2A44) e a cor da profissão nos destaques. O mesmo vale para os documentos, os cartões, o cartaz e a imagem das vagas.

As cores das profissões só aparecem no acento do símbolo, nas peças de cada profissão e nos sites dos clientes. Vêm de `app/modelos/site/profissoes.json`, que o gerador lê: mudam-se só lá. Têm todas pelo menos 4,5:1 com texto branco (servem de fundo a botões) e são usadas sobretudo em fundos claros: em fundo escuro, o alperce da marca destaca-se mais (6,6:1 sobre o pinho, contra 2,4 a 2,7:1 das profissões).

| Profissão | Hex |
|---|---|
| Psicologia | #6E5BA8 |
| Nutrição | #4C7D09 (verde-folha, desde 3/11/2026; antes, o verde-oliva #557229 perdia-se ao lado do anel) |
| Fisioterapia | #2C6E9E |
| Terapia da fala | #B2456E |

## Letras

- **Instrument Serif:** para títulos e para o nome. Só tem um peso, por isso nunca se põe em negrito. O itálico serve para a palavra que importa: «O teu consultório, *aberto* na internet.»
- **Instrument Sans:** para texto, botões e formulários. Peso 400 no texto e 600 nos botões e rótulos.
- As duas são grátis e permitem uso comercial (licença SIL Open Font License, em `app/modelos/partilhado/letras/LICENCA-instrument.txt`).
- Na web, carregam-se de `/recursos/partilhado/letras/`, e não do Google Fonts.

## Formas

- **Botões em pílula:** cantos totalmente redondos. O principal é pinho com texto papel. Em fundo pinho, alperce com texto pinho.
- **Cartões:** cantos de 24 a 32 px, cartões brancos sobre papel, e um ou outro em linho, salva ou pinho para dar ritmo.
- **O arco:** a forma de uma porta, com o topo redondo, por trás de imagens. Diz «consultório aberto» sem palavras.

## Tom de voz

- **Com os profissionais, trata por tu.** Frases curtas e sem jargão: "aparecer no Google", e não "SEO".
- **Nos sites dos clientes, para os pacientes, usa "você"**, num tom calmo: "Marque a sua primeira consulta."
- **Nunca prometas resultados**, como "agenda cheia em 30 dias".
- **Assinatura:** "O teu consultório, aberto na internet."
- **Oferta:** "Site profissional, pronto em 48 horas."

## Voltar a gerar os ficheiros

```
cd pesquisa/marca/gerador
npm install opentype.js@1.3.4
node marca-v2.cjs ../../../app ../letras <pasta de saída>
```

O script precisa do `sharp` da app e das letras TTF desta pasta. Escreve tudo na pasta de saída: copia de lá para `logotipo/svg`, `logotipo/png`, `icones` e `cores` só o que mudou. A geometria do símbolo está no início do ficheiro (`const G`).

## Registo da marca

O nome «Consultório Aberto» é descritivo, por isso é difícil de registar sozinho. Regista no INPI uma marca mista (nome e símbolo): a proteção vem sobretudo do símbolo. Confirma com quem fizer o registo.
