# O Ó: a mascote e o chat de apoio

**Estado:** uma ideia para depois do lançamento (20 de abril de 2027), guardada a 3 de novembro de 2026. O chat é uma funcionalidade nova, por isso fica para depois. A mascote, como peça da marca, pode entrar antes, se fizer sentido.

![O quadro da mascote](quadro.png)

## A mascote

O nosso símbolo com cara. O anel é o corpo, com dois olhos e um sorriso dentro, e o acento é o braço. Continua a ler-se «ó», e o nome sugerido é esse mesmo: **o Ó** ("Pergunta ao Ó").

- **Tão simples como o símbolo:** um anel, dois pontos, uma boca e um traço. Funciona pequena (o avatar do chat, um botão) e grande (uma peça do Instagram).
- **As expressões** mudam só os olhos, a boca e a posição do braço:
  - Olá!: o braço onde está o acento;
  - Deixa-me ver…: os olhos para cima e o braço deitado;
  - Está feito!: os olhos fechados de contente e o braço esticado;
  - A sério?: os olhos grandes e a boca em «o»;
  - Fica entre nós: a piscar o olho;
  - Ups, não percebi: a boca às ondas e o braço em baixo;
  - Voltamos às 9h: a dormir, para fora de horas.
- **As cores:** o anel e a cara em pinho, e o braço alperce. Nas peças de uma profissão, o braço fica na cor dela. Em fundo escuro, o anel e a cara passam a papel.
- **As regras do símbolo valem aqui:**
  - não esticar, não rodar o anel e não o fechar;
  - o braço nunca desaparece (nunca alperce sobre alperce).

## O chat de apoio

1. **Primeiro, um chat guiado, sem IA:**
   - o Ó apresenta-se e mostra botões ("Quanto custa?", "Como mudo as vagas?", "O meu site não mudou");
   - as respostas vêm das perguntas frequentes que já existem;
   - há sempre "Falar com uma pessoa" (o WhatsApp ou o email);
   - fechado, fica num botão no canto da app; fora de horas, o Ó dorme e diz quando voltamos.

   Não tem custos nem subcontratantes novos e nunca responde mal.
2. **Só mais tarde, se fizer falta, um chat com IA (Claude):**
   - tem um custo por conversa;
   - a Anthropic entra no aviso de privacidade como subcontratante;
   - o chat diz que é automático;
   - nunca dá conselhos de saúde nem recebe dados de pacientes.

   Até hoje, o produto não tem IA no dia a dia (`pesquisa/08`, "Os textos: a biblioteca").

## Os ficheiros

- `quadro.png`: as expressões, as cores das profissões, o fundo escuro e o chat no telemóvel.
- `gerar.cjs`: desenha o quadro, com a mascote em SVG (a função `mascote()`), com `node pesquisa/marca/mascote/gerar.cjs`. Usa as letras da marca (`app/modelos/partilhado/letras`) e o navegador do marketing (`marketing/fonte/navegador.cjs`).
