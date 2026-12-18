# Marketing do Consultório Aberto

O plano para o pré-lançamento no Instagram (juntar psicólogos na lista de lançamento, sem reuniões: até ao lançamento, só psicólogos, desde 10/11/2026) e as publicações já feitas, prontas a publicar.

| Pasta ou ficheiro | O que tem |
|---|---|
| [posts/](posts/) | As 23 publicações (8 semanas, a novidade das clínicas, o piloto, as horas livres, uma para cada uma das outras três profissões, e os formatos de criador: os factos, o dia a dia do consultório, o POV, as notas do telemóvel e a opinião impopular): os slides de cada carrossel (1080 × 1350) e o vídeo da publicação 3, com a capa |
| [stories/](stories/) | As 53 stories (1080 × 1920), para 3 ou 4 dias por semana: as imagens e os vídeos (as stories 4, 5, 26 e 28, sem som) |
| [posts.md](posts.md) | A legenda e as hashtags de cada publicação, e o que diz cada slide |
| [stories.md](stories.md) | O calendário das stories, semana a semana, e o autocolante a pôr em cada uma |
| [plano.md](plano.md) | O plano de 8 semanas: objetivo, público, mensagem, perfil, calendário, parcerias, como medir e quando lançar |
| [textos-do-arranque.md](textos-do-arranque.md) | Para a semana de 18 de janeiro, em tom de pessoa: o email depois de uma conversa, duas mensagens para o Instagram (parceria e a quem respondeu «Ainda não»), as legendas dos posts 1, 2 e 6 e os textos para os grupos do Facebook (as ferramentas grátis e o guia, em duas versões, e as respostas aos comentários) |
| [primeiros-100.md](primeiros-100.md) | Os primeiros 100 seguidores: o que fazer até 17 de janeiro, os 15 minutos de cada dia e as mensagens prontas, todas pelas contas do projeto (parcerias em colaboração, grupos do Facebook como página, núcleos de estudantes) |
| [identidade.md](identidade.md) | A identidade gráfica: cores, letras, logótipo, tamanhos e tom de voz, para peças novas |
| [imagens/](imagens/) | A fotografia de perfil (`perfil-instagram.png`, para o Instagram e o Facebook), a capa da página de Facebook (`capa-facebook.png`) e os logótipos em PNG |
| [fonte/](fonte/) | O programa que gera as imagens e os vídeos, e as fotografias (com os créditos em [fonte/fotografias/CREDITOS.md](fonte/fotografias/CREDITOS.md)) |

As capturas de ecrã são da app a sério, com uma psicóloga inventada (Inês Exemplo, como o site de exemplo) e números de exemplo. Nada é de uma pessoa real. As fotografias são do Pexels, de uso livre também em publicidade. As únicas caras são as dos psicólogos de exemplo, com modelos do Pexels.

## Por onde começar

1. Lê o [plano](plano.md) (10 minutos).
2. Antes de divulgar, a página tem de estar no ar com a lista de lançamento: é a fase 1 da secção "Antes de ir para produção", no `app/README.md`.
3. Prepara o perfil até 17 de janeiro, sem publicar. A 18 de janeiro, publica as publicações 1, 2, 6 e 24, no mesmo dia. Depois, segue o calendário do plano.

## Como publicar

1. Passa as pastas `posts` e `stories` para o telemóvel (por exemplo, pelo Google Drive ou por cabo).
2. **Carrossel:** no Instagram, escolhe as imagens da pasta da publicação pela ordem (1, 2, 3…) e cola a legenda de [posts.md](posts.md).
3. **Vídeo (publicação 3):** publica o `video.mp4` como reel, com a `capa.png` como capa. O vídeo não tem som: junta uma música calma da biblioteca do Instagram.
4. **Stories:** carrega a imagem (ou o vídeo) e põe o autocolante que [stories.md](stories.md) indica, no espaço livre em baixo.

## Mudar uma imagem

As imagens e os vídeos saem do programa em [fonte/](fonte/). Os textos dos slides estão em `fonte/pecas.cjs` (os mesmos de [posts.md](posts.md) e [stories.md](stories.md): se mudares um, muda o outro).

Para mudar um texto ou fazer uma publicação nova, pede ao Claude. Ou muda o `pecas.cjs` e corre, na pasta do projeto:

```
cd app
npm test -- pwa
cd ..
node marketing/fonte/gerar.cjs
```

- **`npm test -- pwa`:** compila a app para as capturas. O gerador arranca-a com dados temporários, nunca com os teus.
- **`gerar.cjs`:** tira as capturas, desenha as imagens e grava os vídeos (uns 5 minutos). Precisa do Edge ou do Chrome. Com `--so 2-quanto-cobrar`, refaz só as imagens dessa publicação. Com `--video nome` (ou `reel`, `vagas`, `exemplo`, `familias`), grava só esse vídeo.
