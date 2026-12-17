# Três maquetes sóbrias para psicologia (17/12/2026)

Escolhidas a 17/12/2026: estão no motor (`app/src/lib/sites/familias/lado.js`, `tarde.js` e `indice.js`), com o que faltava resolvido. Estas páginas ficam como registo do ponto de partida. Cada uma abre-se com dois cliques no browser (as letras vêm do Google Fonts, por isso é preciso internet).

**A ideia:** nenhuma usa um objeto como metáfora (porta, caderno, prato). A fotografia, a letra e a organização da página fazem o trabalho.

| Ficheiro | Exemplo | O que a distingue | Letra |
|---|---|---|---|
| `lado.html` | Duarte, Porto | No computador, o retrato e a próxima hora livre ficam sempre à esquerda enquanto se lê. No telemóvel, o retrato abre a página e a próxima hora fica na barra de baixo | Familjen Grotesk |
| `tarde.html` | Sofia, Lisboa | Não precisa de retrato. O fundo tem a cor da parede da fotografia, e a sala aparece a partir dele | Brygada 1918 |
| `indice.html` | Beatriz, Coimbra | O primeiro ecrã já mostra os tipos de consulta, com o preço e a duração, e marca-se logo a certa | Libre Franklin |

- **Os textos** vêm de `app/modelos/exemplos/*.json`. As horas livres, as notas dos preços da Beatriz e três perguntas frequentes estão escritas em `gerar.cjs`.
- **Para as gerar outra vez:** `node pesquisa/maquetes-familias/psicologia-sobrias/gerar.cjs`.
- **Verificado:** nada passa da largura a 360, 390 e 1280 px; nas combinações de cor medidas, o contraste do texto é de pelo menos 5,4:1.

**O que faltava quando foram escolhidas (resolvido no motor):**
- as cores são fixas; falta ligá-las à paleta de cada site;
- na Tarde, a cor do fundo tem de sair da fotografia do cliente, e só resulta com uma parede lisa;
- a Lado precisa de um bom retrato;
- faltam os casos sem fotografia, sem vagas e de clínica, o aviso de férias e os textos.
