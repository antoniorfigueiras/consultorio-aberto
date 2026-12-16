# Crescimento e números · Consultório Aberto

Escrito a 30/10/2026 e revisto a 3/11/2026, com as quatro profissões (psicologia, nutrição, fisioterapia e terapia da fala). São estimativas, para decidir com os pés no chão: confirma os impostos com um contabilista antes de contares com eles.

## A meta: 15.000 € em 2027

Decidida a 30/10/2026 como 12.000 € no ano a seguir ao lançamento; **a 6/11/2026 passou a 15.000 € faturados em 2027**, do lançamento (20 de abril) a 31 de dezembro. É também o limite da isenção de IVA, contado por ano civil (`13-atividade-conta-e-pagamentos.md`): passar dos 15.000 € põe IVA nos preços a partir de 1 de janeiro de 2028 (e, acima de 18.750 €, logo). São ~73 clientes, com os mesmos 180 confirmados na lista ao lançar. As contas estão mais abaixo, em "Para faturar 15.000 € em 2027"; o Início do painel segue este plano (`app/src/lib/numeros/meta.js`) e avisa quando o ano se aproxima dos 15.000 €. As metas de cada etapa, para saber a tempo se vamos no caminho:

| Quando | Meta | Onde se vê |
|---|---|---|
| Fim de janeiro de 2027 | 5 fundadores pagos no piloto | Painel, nos pagamentos |
| Semana 4 do Instagram (25 a 31 de janeiro de 2027) | 55 psicólogos confirmados na lista | `/painel/lancamento` |
| Semana 6 (8 a 14 de fevereiro) | 80 psicólogos confirmados | `/painel/lancamento` |
| Fim da campanha (28 de fevereiro) | 110 psicólogos confirmados; a decisão de lançar (`17`) | `/painel/lancamento` |
| Semana do lançamento (março, ou 20 de abril) | ~13 vendas da lista, mais os 5 fundadores do piloto | Painel, nos pagamentos |
| Meados de junho de 2027 | ~5.100 € faturados | Painel, nos pagamentos |
| Meados de agosto de 2027 | ~8.100 € (julho e agosto são fracos: setembro compensa) | Painel, nos pagamentos |
| Meados de outubro de 2027 | ~11.200 € (e 4 clínicas) | Painel, nos pagamentos |
| 31 de dezembro de 2027 | 15.000 € (73 clientes, 6 clínicas) | Painel, nos pagamentos |

**A lista por profissão** (`/painel/lancamento` mostra os confirmados de cada uma; uma clínica conta na profissão principal):

| | Psicologia | Nutrição | Fisioterapia | Terapia da fala | Total |
|---|---|---|---|---|---|
| Semana 4 | 55 | 20 | 10 | 5 | 90 |
| Semana 6 | 83 | 30 | 15 | 7 | 135 |
| Antes de lançar | 110 | 40 | 20 | 10 | 180 |

A divisão vem do tamanho de cada mercado, de quanto cada profissão encaixa no produto e do peso que tem no marketing (ver "O mercado das quatro profissões", abaixo). O que conta é o total: se uma profissão ficar muito abaixo (por exemplo, menos de metade na semana 4), reforçam-se os grupos e as parcerias dela antes de mudar a mensagem toda.

**Com o lançamento em abril, o verão chega cedo:** julho e sobretudo agosto são meses fracos para os consultórios, e chegam logo depois dos dois primeiros meses. Se a etapa de agosto ficar abaixo, conta com isso antes de mudar a mensagem; setembro costuma compensar.

Depois do lançamento, o ritmo é de 3 a 4 clientes novos por mês: cerca de 1 por semana. Se uma etapa falhar por pouco, compensa-se na seguinte; se falhar por muito (por exemplo, menos de 60 confirmados na semana 4), muda-se a mensagem, o canal ou a oferta, como diz o `marketing/plano.md`.

A "semana do lançamento" conta as vendas, mas cada site só se paga depois de aprovado (48 horas depois do pedido): os 22 pedidos da semana entram na faturação ao longo das duas semanas seguintes.

## O mercado das quatro profissões

Desde 3/11/2026, o lançamento é para quatro profissões (`11-quatro-profissoes.md`). As fontes estão em `10-outras-profissoes.md` e em `02-plano-consultorio-aberto.md`.

| | Profissionais | Quanto encaixam no produto |
|---|---|---|
| **Psicologia** | Mais de 26.000 membros da Ordem; 1.372 cédulas de membro efetivo atribuídas em 2025 (1.410 em 2024), e 1530 começaram o estágio em 2025 | Muito: muitos têm consultório próprio ou trabalham a recibos verdes, e é para eles que o produto nasceu |
| **Nutrição** | 5.488 com inscrição ativa (6.412 membros efetivos), no fim de 2025 | Muito: muito trabalho por conta própria e online, e a cédula à vista conta (a Ordem recebe queixas de quem usa o título sem ela) |
| **Fisioterapia** | 14.485 cédulas em setembro de 2025 (eram 10.208 em 2023; a Ordem prevê ~16.000 no fim de 2026) | Menos: muitos estão empregados em clínicas e ginásios. Encaixam sobretudo as clínicas e quem tem espaço próprio (com licença) |
| **Terapia da fala** | Sem número oficial (1.564 cédulas em 2011, hoje mais) | Pequeno: muito trabalho com crianças, em clínicas, escolas e no SNS. Encaixa quem tem gabinete |
| **Total** | **Cerca de 46.000, mais os terapeutas da fala: uns 80% mais do que só os psicólogos** | |

- **O que muda:** o mercado quase duplica, e as clínicas com várias profissões passam a contar. O esforço de marketing é o mesmo (um só perfil, o mesmo calendário), por isso a lista não cresce 80%: cresce o alcance de cada publicação e o número de grupos e parcerias.
- **A meta continua a ser 180 confirmados e 12.000 € no 1.º ano** (decidido a 3/11/2026): o mercado maior torna-a mais segura, não maior. A 6/11/2026, passou a 15.000 € em 2027 (ver acima).
- **A divisão da lista** (a tabela da meta): os psicólogos são mais de metade do mercado e o produto nasceu para eles (61%). Os nutricionistas são poucos, mas encaixam muito e têm peso no marketing (22%). Os fisioterapeutas são muitos, mas encaixam menos (11%). Os terapeutas da fala são poucos (6%).

## O primeiro ano, em três cenários

> **Atenção (16/12/2026):** estes cenários contavam com quatro profissões e nunca foram testados com ninguém. O lançamento passou a ser só para psicólogos e, até hoje, não houve nenhuma conversa. Não servem de previsão: o «realista» (36) só volta a contar depois de o piloto mostrar quantos pagam. Sem conversas nem parcerias, só com publicações, o mais provável é ficar perto do pessimista (9) ou abaixo.

O primeiro ano conta-se a partir do lançamento: de 20 de abril de 2027 a abril de 2028. A entrada já inclui o 1.º ano, por isso, neste ano, só entram entradas; as anuidades começam no 2.º. Os cenários contam as quatro profissões juntas: os preços são iguais para todas.

### O que se assume em cada cenário

| | Pessimista | Realista | Excelente |
|---|---|---|---|
| Confirmados na lista ao lançar | 50 | 120 | 250 |
| Da lista, quantos compram no lançamento | 5% (3) | 10% (12) | 15% (38) |
| Desses, fundadores (99 €) | 0 | 4 | 10 |
| Clientes novos por mês, nos 11 meses seguintes | 0,5 | 2 | 5 |
| Clínicas | 0 | 2 | 5 |
| **Clientes ao fim do ano** | **9** | **36** | **98** |

Preços usados: lançamento 149 €, normal 199 €, fundadores 99 €, clínicas 499 € (os da tabela de decisões, em `LEIA-ME.md`). O desconto por convite (20 €) sai da anuidade seguinte, não deste ano.

### Quanto entra

| | Pessimista | Realista | Excelente |
|---|---|---|---|
| Entradas no lançamento | 447 € | 1.588 € | 5.162 € |
| Entradas no resto do ano | 1.194 € | 4.378 € | 10.945 € |
| Clínicas | 0 € | 998 € | 2.495 € |
| **Faturação do 1.º ano** | **~1.600 €** | **~7.000 €** | **~18.600 €** |
| Média por mês | ~135 € | ~580 € | ~1.550 € |

### Quanto fica

| | Pessimista | Realista | Excelente |
|---|---|---|---|
| Custos fixos (domínio, servidor, cópias, caixa de correio) | ~200 € | ~200 € | ~200 € |
| Extras que valem a pena (marca no INPI, contabilista) | 0 € | ~150 € | ~800 € |
| Reserva para o IRS (um quarto da faturação, como diz o README) | ~400 € | ~1.750 € | ~4.650 € |
| **Fica para ti, mais ou menos** | **~1.000 €** | **~4.900 €** | **~13.000 €** |
| Horas no ano (rever cada site, Google Maps, apoio) | ~10 h | ~40 h | ~110 h |

Notas:

- **Pagamentos:** por MB Way ou transferência, como está hoje, não há comissões.
- **Segurança Social:** isenta nos primeiros 12 meses; depois, por acumulares com o emprego, se o rendimento ficar abaixo do limite. Confirmar.
- **IVA:** só o cenário excelente passa os 15.000 € por ano. Conforme quanto passar, a isenção acaba logo ou no ano seguinte, e a partir daí 23% do preço é IVA (os preços já são finais). É a altura de ter contabilista e um programa de faturação certificado.
- **O dinheiro a sério está no 2.º ano**, porque as anuidades somam-se às entradas novas. Se 80% renovarem:

| Anuidades no 2.º ano, antes de vender mais nenhum site | Pessimista | Realista | Excelente |
|---|---|---|---|
| Renovações (a média de 79, 99 e 119 € dá uns 110 € por site) | ~750 € | ~3.400 € | ~9.100 € |

### Como ler isto

- **Pessimista:** a lista não pega. Ao fim de 6 a 8 semanas de Instagram com menos de 50 confirmados, muda-se a mensagem, o canal ou a oferta antes de lançar (está no `marketing/plano.md`).
- **Realista:** um projeto paralelo que paga as contas e uns jantares, com umas 40 horas no ano. No 2.º ano, perto de 8.000 € (as renovações e mais 2 clientes por mês).
- **Excelente:** a lista enche e o boca a boca funciona. Já se justifica pensar a sério na agenda (abaixo) e numa empresa.

### Porque fica menos do que se fatura

No cenário realista, dos ~7.000 € saem ~200 € de custos fixos, ~150 € de extras e ~1.750 € guardados para o IRS. O IRS é a parte que mais pesa e a mais incerta:

- **Ninguém o desconta por ti.** A empresa onde trabalhas só retém sobre o salário. Os profissionais que te pagam, quase todos sem contabilidade organizada, não têm de reter; e, abaixo dos 15.000 € por ano, estás provavelmente dispensado de retenção mesmo com as clínicas que forem empresas.
- **Paga-se no ano seguinte**, na declaração de IRS: o de 2027 entra no IRS entregue em 2028, somado ao salário. A partir do 2.º ano podem pedir-te pagamentos por conta (adiantamentos a meio do ano).
- **Deve ser menos do que um quarto:** no regime simplificado, só 75% ou 35% da faturação contam como rendimento (conforme o código da atividade); a redução dessa parte no ano em que abres atividade e no seguinte (50% e 25%, artigo 31.º, n.º 10) não se aplica a quem tem salário nesses anos: segundo uma informação vinculativa da AT (PIV 29288), fica suspensa enquanto houver rendimentos da categoria A (corrigido a 6/11/2026); e, até aos 35 anos, o IRS Jovem pode isentar uma boa parte. Com 15.000 € faturados e o coeficiente 0,35, a conta anda pelos 1.600 a 2.250 € com uma taxa marginal de 30% (`13-atividade-conta-e-pagamentos.md`).
- **Por isso guarda-se um quarto numa conta à parte**, como teto prudente, e acerta-se o valor com uma simulação (contabilista ou simulador do Portal das Finanças, com o teu salário) antes de abrires atividade. Se a conta for mais baixa, sobra mais: no realista, perto de 6.000 €.

A Segurança Social é isenta no 1.º ano.

### Para faturar 15.000 € em 2027

Decidido a 6/11/2026. É mais exigente do que os 12.000 € em 12 meses: depois do lançamento, o ritmo quase duplica (de 3,5 para ~6,4 clientes por mês), em pouco mais de 8 meses. Uma combinação que lá chega:

| | |
|---|---|
| Confirmados na lista ao lançar | 180 |
| Compram no lançamento (as duas primeiras semanas) | 12% (22: 6 fundadores a 99 € e 16 a 149 €) = 2.978 € |
| Sites novos, de maio a dezembro | 45 a 199 € (~5,6 por mês) = 8.955 € |
| Clínicas | 6 a 499 € (uma a cada mês e meio) = 2.994 € |
| **Total** | **~73 clientes, ~15.000 €** (mais os domínios, a 30 € cada) |

Por profissão, com a mesma divisão da lista:

| | Psicologia | Nutrição | Fisioterapia | Terapia da fala | Várias | Total |
|---|---|---|---|---|---|---|
| Compram no lançamento | 13 | 5 | 3 | 1 | | 22 |
| Sites novos, de maio a dezembro | 27 | 10 | 5 | 3 | | 45 |
| Clínicas | 3 | 1 | | | 2 | 6 |
| **A 31 de dezembro** | **~43** | **~16** | **~8** | **~4** | **~2** | **~73** |

As clínicas são a alavanca: cada uma vale 2,5 sites na entrada. Com 8 clínicas em vez de 6, chegam ~40 sites de maio a dezembro (5 por mês).

- Ficam ~12.200 € para ti (15.000 € menos ~350 € de custos, ~200 € de comissões dos pagamentos e ~2.250 € guardados para o IRS), com umas 80 horas no ano.
- **No limite do IVA:** se o ano correr melhor e passar dos 15.000 €, a isenção mantém-se até 31 de dezembro e o IVA começa em janeiro de 2028 (até 18.750 €; acima disso, logo). Nessa altura, decidir o preço com IVA (ver `13-atividade-conta-e-pagamentos.md`, ponto 6a).
- **O que tem de correr bem:** a lista chegar aos 180 confirmados nas 8 semanas; o preço de lançamento (30 dias) a puxar quem ficou na lista; depois, 5 a 6 sites por mês e uma clínica a cada mês e meio, do boca a boca, das parcerias, dos guias no Google, dos convites (20 € de desconto) e das clínicas.
- **Os sinais a seguir:** ao fim de 4 semanas de Instagram, ~90 confirmados; no lançamento, mais de 20 vendas nas duas primeiras semanas; depois, 1 a 2 clientes novos por semana (~1.500 € por mês). O Início do painel mostra a marca do plano em cada dia.

### E 12.000 € por mês?

"Por mês" é sempre uma média: recebemos por ano, e o dinheiro entra aos montes (no lançamento e nos aniversários de cada site). 12.000 € por mês são 144.000 € por ano. Com anuidades de ~110 € e entradas de 199 €, chega-se lá assim:

| Como | Clientes com o site ativo | Clientes novos por ano | Por ano |
|---|---|---|---|
| Só sites | ~1.100 (1.100 × 110 € = 121.000 €) | ~120 (× 199 € = 24.000 €) | ~145.000 € |
| Sites e a agenda (+80 € por ano, em metade dos clientes) | ~800 (88.000 € + 32.000 €) | ~120 (24.000 €) | ~144.000 € |

- **É possível, mas não no 1.º nem no 2.º ano.** No cenário realista, chega-se a ~36 clientes no fim do 1.º ano; a 800 ou 1.100 só ao fim de 4 a 6 anos, e só se o boca a boca e o Google funcionarem, com as clínicas (também as de várias profissões) e a agenda a ajudar.
- **O mercado chega:** as quatro profissões somam cerca de 46.000 profissionais, mais os terapeutas da fala, e só na psicologia entram ~1.500 por ano. 1.000 clientes são uns 2% (nem todos têm consultório, por isso a fatia real dos que têm é maior).
- **A esse nível, já não é um projeto paralelo:** 1.000 clientes pedem 1.000 a 2.000 horas de trabalho por ano (pessoas a ajudar), uma empresa e contabilista. E o IVA: com preços finais, quase um quinto do que se fatura é IVA, por isso dos 144.000 € ficam ~117.000 € antes dos custos e dos impostos da empresa.
- **O que mais faz subir a média por cliente:** as clínicas (249 € por ano, mais 30 € por profissional a mais) e a agenda. É por isso que estão no plano.

## O plano por fases: pronto para crescer, sem gastar antes do tempo

Cada fase só começa quando a anterior der o sinal. Assim não se paga nem se constrói nada que o mercado ainda não pediu.

### Fase 0 · Até ao lançamento (novembro de 2026 a abril de 2027)

- A lista de lançamento no Instagram (`marketing/plano.md`) e a fase 1 da produção (`app/README.md`).
- Melhorar o que existe, sem dados de pacientes. Por exemplo, o pedido de marcação em 3 toques: o paciente escolhe primeira consulta ou não, para quem, presencial ou online e a altura do dia, e o WhatsApp abre com a mensagem completa.
- A agenda sem dados (decidida a 6/11/2026, `14-agenda-e-marcacoes.md`): o horário da semana, as horas livres no site sozinhas, o Google Calendar só com as horas ocupadas e um toque «Ficou marcado?».
- **Sinal para lançar** (mudado a 9/11/2026, `17-avaliacao-e-plano.md`): os critérios da semana 8 da campanha (110 psicólogos confirmados como meta, 50 no mínimo, e 3 em 5 do piloto a pagar o preço normal).

### Fase 1 · Lançar e validar (fim de abril a julho de 2027)

- Abrir atividade, enviar o email à lista, cumprir as 48 horas.
- Ler as respostas à pergunta da lista ("O que te tira mais tempo no consultório?", em `/painel/lancamento`).
- **Sinal para crescer:** 10 clientes pagantes nas primeiras 6 semanas.

### Fase 2 · Crescer com o que já existe (agosto a dezembro de 2027)

- Pagamentos por referência Multibanco e MB Way automáticos e um programa de faturação certificado, quando passar de uns 10 clientes por mês.
- Os diretórios das quatro profissões e os guias a trazer profissionais e pacientes pelo Google; parcerias; clínicas.
- Ver que profissões trazem clientes (o painel conta-os) e reforçar as que ficam abaixo; abrir outras se a opção "Outra" da lista o justificar.
- Registar a marca no INPI (pouco mais de 100 €), antes de o nome valer dinheiro.
- **Sinal para a agenda:** 40 a 60 clientes, e as marcações e as faltas no topo das respostas. Desde 6/11/2026, os sinais estão em `14-agenda-e-marcacoes.md` (secção 6): a procura (a lista, o piloto ou 10 pedidos), a tua proteção e a segurança técnica. Se aparecerem até ao verão, a marcação completa entra no outono de 2027, como extra pago.

### Fase 3 · A agenda: em vez da Doctoralia (a partir do início de 2028)

É o passo que faz do Consultório Aberto uma alternativa à Doctoralia, e o único que guarda dados de pacientes. Por isso começa pelo jurídico, e não pelo código:

1. **Jurídico:** uma consulta com um advogado de proteção de dados, um acordo de dados novo com os profissionais, a avaliação de impacto, o aviso aos pacientes e um serviço de SMS na União Europeia.
2. **Técnico:** os dados da agenda numa base à parte e cifrada, entrada com dois passos no painel, registo de quem vê o quê, cópias cifradas e apagamento automático das marcações antigas.
3. **Produto:** o paciente escolhe a hora, recebe a confirmação e os lembretes (email e SMS), e desmarca sozinho; a agenda liga-se ao Google Calendar do profissional.
4. **Preço (a testar):** a agenda como extra, por exemplo mais 60 a 90 € por ano. Mesmo assim, o total fica muito abaixo dos ~800 € por ano da Doctoralia.

### Fase 4 · Empresa (quando a faturação passar de ~3.000 € por mês em média, ou seja ~36.000 € por ano, ou com a agenda)

- Com dados de saúde guardados, deixa de fazer sentido responderes com o teu património pessoal: uma sociedade unipessoal e um seguro de responsabilidade e de ciber-riscos.
- Contabilista certificado, contas da empresa e, se houver volume, alguém para o apoio.

## O que já está pronto para crescer

- **A aplicação aguenta centenas de clientes num servidor de 5 a 8 € por mês:** os sites são estáticos, a base de dados é pequena e há cópias de segurança.
- **Medir já está feito:** de onde vêm os inscritos e os pedidos (`/painel/origens`), os pagamentos e as renovações (painel de cada cliente) e o que os profissionais querem (a pergunta da lista).
- **Sem dados de pacientes**, não há nada a reconstruir quando a agenda chegar: entra ao lado, com a sua base à parte.
- **As quatro profissões e as clínicas com várias profissões** já estão na aplicação desde 3/11/2026; outras abrem-se da mesma forma (`app/src/lib/pedido/profissao.js` e `app/modelos/site/profissoes.json`).
