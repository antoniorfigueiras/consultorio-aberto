# Abrir a quatro profissões: as tarefas

Decidido a 3 de novembro de 2026: o lançamento (terça, 20 de abril de 2027) passa a ser para psicólogos, nutricionistas,
fisioterapeutas e terapeutas da fala.
- No marketing, psicólogos e nutricionistas têm mais presença; as outras duas também têm publicações, grupos e parcerias todas as semanas.
- As regras de cada profissão, com as fontes, estão em `10-outras-profissoes.md`.
- O redesenho dos sites continua em `08-redesenho-dos-sites.md` (a T9 desta lista).

## Estado

| Tarefa | O quê | Estado |
|---|---|---|
| T1 | As regras de cada profissão (`10-outras-profissoes.md`) | Feita a 3/11 |
| T2 | Os dados de cada profissão: listas, cédula, especialidades (`app/src/lib/pedido/profissao.js`), estatuto, regras, conservação e perguntas (`profissoes.json`) | Feita a 3/11 |
| T3 | O `/comecar` (o passo "A tua profissão"), a equipa multidisciplinar, a licença e a ERS, os textos do painel e da app, a lista e o piloto para as quatro | Feita a 3/11 |
| T4 | Os sites, nos dois desenhos: crachás, ordem ou ACSS de cada pessoa da equipa, regras de cada profissão, serviço, licença no rodapé, caixa de crise só com psicologia, tipo para o Google; na fisioterapia, o lembrete do preçário à vista | Feita a 3/11 |
| T5 | A página principal (as quatro na abertura, os números, as perguntas, o rodapé), a lista e os emails, os diretórios por profissão (`/nutricionistas`, `/fisioterapeutas`, `/terapeutas-da-fala`) e o sitemap, os termos e a privacidade, os guias (o de quanto cobrar serve às quatro); "Sessões" na fisioterapia e na terapia da fala | Feita a 3/11 |
| T6 | Os documentos para os pacientes de cada profissão: o consentimento, o contrato, o aviso de privacidade e o registo de tratamentos com as regras de cada uma (as fontes em `10-outras-profissoes.md`), os de cada pessoa da equipa numa clínica, a ferramenta grátis para as quatro; os documentos cabem em 2 folhas, com as margens em todas | Feita a 3/11 (falta a revisão dos textos das outras três) |
| T7 | A calculadora para as quatro: a escolha da profissão (também na ligação, `?profissao=nutricao`), "consulta" ou "sessão", o IVA e a quota de cada Ordem nos custos; as contas são as mesmas | Feita a 3/11 |
| T8 | O marketing (`marketing/`): o público, a mensagem, o nome e a bio para as quatro; os posts 15 a 17 (nutricionistas, fisioterapeutas, terapeutas da fala) e as stories 31 a 36; os posts 1, 6, 12, 13 e 14, as stories 12, 14, 15 e 29 e a capa do Facebook refeitos; o calendário com todas as semanas a falar de fisioterapeutas e de terapeutas da fala; os grupos e as parcerias de cada profissão; o piloto com 2 psicólogos e 1 de cada outra; sem "cookies". Na segunda volta: as peças de cada profissão nas cores dela, os posts 18 (sabias que?) e 19 (só quem tem consultório), as stories com quiz e resposta, sondagens e emoji (37 a 43) e as stories das profissões refeitas, com fotografias num arco. Na terceira: formatos de criador (posts 19 a 22: só quem tem consultório percebe, POV, as notas do telemóvel, a opinião impopular; stories 44 a 47: o bingo, "Adiciona o teu", termina a frase, a agenda) | Feita a 3/11 |
| T9 | As famílias Atelier e Mosaico (`app/src/lib/sites/familias/`, `app/modelos/sites/familias/`); os exemplos, um por profissão: a Inês, psicóloga, em Editorial (`/exemplos/ines`), a Rita, fisioterapeuta, em Atelier (`/exemplos/rita`), a Clínica de Nutrição Exemplo, no Porto, em Mosaico (`/exemplos/nutricao`), e a Teresa, terapeuta da fala, na Essencial, a família "normal" (`/exemplos/teresa`); a biblioteca v0 (`app/modelos/textos/`: as frases de abertura e as 12 áreas de cada profissão em 3 tons, próximo, sereno e sóbrio) e o verificador das palavras proibidas de cada código (`app/src/lib/textos/verificador.js`); os testes `textos` e `familias` (as três famílias, "não são peles") e as três famílias nas larguras e no contraste | Feita a 3/11 (a biblioteca entra nas propostas do `/comecar` e o verificador nos editores da app, `08-redesenho-dos-sites.md`, pontos 5 e 6) |
| T10 | Os números (`07-crescimento-e-numeros.md`): o mercado de cada profissão (~46.000, mais os terapeutas da fala), a meta da lista por profissão (110, 40, 20 e 10, com as semanas 4 e 6) e os ~63 clientes do 1.º ano por profissão; os 12.000 € e os 180 confirmados ficam | Feita a 3/11 |
| T11 | O fecho: os testes todos, as larguras, o contraste, o README; o percurso do cliente a 390 px (uma fisioterapeuta e uma clínica de nutrição), com as correções que deu (consultas e sessões no `/comecar`, o aviso no site que parecia um erro, a agenda nos telemóveis estreitos, «Vês o site pronto antes de pagar»), e os ecrãs novos no `test:larguras` e no `test:contraste` | Feita a 6/11 |

**As datas:**
- **até 12 de fevereiro:** da T1 à T5. Ponto de controlo: vês uma fisioterapeuta e uma nutricionista em Editorial;
- **até 19 de fevereiro:** T9, com as três famílias;
- **até 26 de fevereiro:** T11. A página vai para o ar;
- **até 25 de março:** a revisão dos documentos das outras três profissões (a T6 está feita; mostram "Modelo por rever" até lá).

## As decisões seguidas (as recomendações, sem objeção)

- **A mensagem:** "Sites para profissionais de saúde", com as quatro escritas por baixo.
- **Os documentos dos pacientes das outras três:** feitos todos já (3/11), com o consentimento e o contrato; a revisão dos textos até 25 de março.
- **O piloto:** 2 psicólogos e 1 de cada profissão.
- **Os preços:** iguais para todas.
- **Os diretórios:** um por profissão.
- **A caixa de crise:** só nos sites de psicologia.
- **As metas:** os mesmos 180 confirmados na lista e os 12.000 € do 1.º ano (a 6/11/2026, a meta passou a 15.000 € em 2027: `07-crescimento-e-numeros.md`).
- **A nutrição:** em verde-folha (#4C7D09), em vez do verde-oliva. Os logótipos de cada profissão estão em `marca/logotipo/`.

## Ficou para mais tarde

- **O tom sóbrio da terapia da fala:** os textos que o site escreve sozinho já são só factuais. A biblioteca (T9) tem o tom sóbrio em todas as profissões; quando entrar nas propostas do `/comecar`, a terapia da fala começa nele.
- **A revisão da biblioteca:** os textos das áreas foram escritos por nós; antes do lançamento, um profissional de cada área revê os da sua (o rigor científico que os códigos pedem).
- **Uma clínica com várias profissões no diretório:** aparece só no da profissão principal.
- **As quotas na calculadora:** os valores de cada Ordem estão no texto da ajuda (`CalculadoraPreco.js`). Confirmar todos os anos, com os valores do IRS.

## A seguir à T9: o domínio tratado por nós (feito a 3/11/2026)

O cliente escolhe o domínio no fim do `/comecar` ou na app, e o nosso site vê se está livre. Tu registas na OVHcloud, em nome dele, a partir do cartão do painel. Custa 30 € por ano. As decisões, a pesquisa e onde está tudo: `12-dominio-tratado-por-nos.md`.

## O que falta perguntar (opcional)

À ERS (`geral@ers.pt`), se quem arrenda uma sala numa clínica licenciada, ou só faz domicílios, precisa da sua licença. Até lá, o `/comecar` pede a licença a quem tem espaço próprio e manda os outros confirmar com a ERS.
