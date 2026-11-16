# Plano · Consultório Aberto

## A procura

- **~1.400 psicólogos por ano passam a poder abrir consultório.** Em 2025, a Ordem atribuiu 1.372 cédulas de membro efetivo (1.410 em 2024), e 1.530 começaram o Ano Profissional Júnior, o número mais alto dos últimos 5 anos (16/11/2026: até aqui, contava-se os que começavam o estágio, que ainda não podem exercer sozinhos). Muitos querem abrir consultório e precisam de clientes.
- **Há muita gente à procura de psicólogo.** A Ordem estima que 2,3 milhões de portugueses precisam de apoio psicológico, e o SNS não chega.
- **Consultas:** em média 55€ (2022). A DECO encontrou preços entre 10 e 100€.
- **A Ordem dos Psicólogos tem mais de 26 mil membros.**
- **O que existe:** designers genéricos, o Wix e modelos brasileiros, que mostram o registo do CRP e não a cédula da Ordem. Não encontrei nenhuma oferta feita para psicólogos portugueses.

## A oferta

1. **Site profissional:**
   - Apresentação, áreas de intervenção e preços.
   - Consultas presenciais e online.
   - Cédula da Ordem.
   - Botão de WhatsApp e de marcação.
2. **Perfil no Google Maps configurado.**
3. **Documentos prontos:** consentimento informado, aviso de privacidade (RGPD) e contrato terapêutico.
4. **Checklist para abrir consultório:** Finanças, Segurança Social, seguro e o registo na Entidade Reguladora da Saúde, quando se aplica.
5. **Opcional:** fichas em português de Portugal para usar nas consultas (`01-ideias-avaliadas.md`, ideia 10).

## Preço a testar

- 149–199€ de entrada.
- 99€ por ano de alojamento. Era 9€ por mês, mas o Multibanco não serve para mensalidades (ver `04-legal-fiscal-e-tecnico.md`).
- O cliente muda o site sozinho na app (textos, contactos, preço, horário, fotografia). O nome, o título e a cédula passam por nós. Quem preferir não mexer tem 2 alterações por ano feitas por nós.
- A entrada só se paga depois de o cliente aprovar o site.

## Números

| | Ano 1 | Ano 3 |
|---|---|---|
| Clientes | 30–60 | 150–250 |
| Média por mês | ~500–1.000€ | ~2.000–3.500€ |

A partir do 3.º ano, a maior parte vem das mensalidades. É um serviço: o dinheiro cresce com as horas, mas são poucas por cliente (1–2 horas para personalizar o modelo).

## Custos

- Para começar: ~0€.
- Sites estáticos: alojamento quase grátis.
- Domínio .pt: ~15–25€ por ano.

## Teste (3 semanas, 0€)

1. Fazer o modelo do site num fim de semana.
2. Oferecer o site a 3 psicólogos, em troca de opinião e de um testemunho.
3. Divulgar nos grupos de psicólogos e de recém-formados, no LinkedIn e no Instagram: "Site profissional para psicólogos em 48 horas".
4. **Sinal para avançar:** 5 clientes pagantes no primeiro mês.

## Ligação à PsicoMétrica

- Ao fim de um ano, conheces 50 ou mais psicólogos que já te pagam e confiam em ti.
- Ficas a saber que escalas usam e o que os chateia.
- Quando lançares a PsicoMétrica, já tens os primeiros clientes. Podes oferecê-la como extra no site deles.

## Crescer para outras profissões

| Profissão | Cédula a mostrar no site |
|---|---|
| Psicologia | Ordem dos Psicólogos Portugueses |
| Nutrição | Ordem dos Nutricionistas |
| Fisioterapia | Ordem dos Fisioterapeutas |
| Terapia da fala | Cédula profissional emitida pela ACSS |

O modelo é o mesmo. Mudam a cor do acento, os textos e os campos.

## Riscos

1. **É um serviço e não um produto.** O dinheiro cresce com as horas. Um modelo bem feito reduz o tempo por cliente.
2. **Concorrência indireta** de designers, do Wix e do perfil na Doctoralia. A diferença está em ser feito para profissionais de saúde portugueses, ficar pronto em 48 horas e trazer os documentos.
3. **Mensalidades pequenas.** O que faz o negócio crescer é juntar clientes, sem perder os que já tens.

## A aplicação (pasta `../app`)

Proposta inicial, ainda por decidir:

1. **Página principal (consultorioaberto.pt):** a oferta, o preço e o botão "Quero o meu site".
2. **Questionário para o cliente:** cerca de 10 perguntas sobre ele, as consultas, os preços, a fotografia e a cédula.
3. **Gerador de sites:** cria o site do cliente a partir do modelo da profissão e das respostas.
4. **Alojamento dos sites dos clientes**, com o rodapé "Site feito por Consultório Aberto".
5. **Mais tarde:** um painel para o cliente pedir alterações e, para os psicólogos, a PsicoMétrica.

A marca, as cores, as letras e os ícones estão em `marca/`. O guia explica como os usar na PWA.
