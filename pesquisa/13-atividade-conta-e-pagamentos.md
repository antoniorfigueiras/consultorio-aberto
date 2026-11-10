# A atividade, a conta e os pagamentos

Pesquisa de 6 de novembro de 2026, com as perguntas antes do lançamento: o número do projeto, a conta à ordem, o MB Way,
abrir atividade e o que isso muda no ordenado. Não há aqui parecer de contabilista: antes de abrir a atividade,
confirma o código da atividade, a Segurança Social e o IRS Jovem com um contabilista ou com a AT. As fontes estão no fim.

## O que fazer, e quando

**Antes de a página ir para o ar (de 17 a 23 de novembro de 2026, `17-avaliacao-e-plano.md`):**

- [ ] Um número de telemóvel só do projeto (ver 2). Instalar o WhatsApp Business com ele e trocar o `whatsapp` em `app/modelos/principal/config.json`, para o teu número pessoal nunca circular.

**Antes do piloto pago (até 8 de janeiro de 2027): o primeiro pedido pago é do piloto, no início de janeiro**

- [ ] Confirmar que o contrato de trabalho não tem cláusula de exclusividade (ver 5).
- [ ] Uma consulta a um contabilista: o código da atividade, a Segurança Social e o IRS Jovem.
- [ ] Abrir a conta à ordem do projeto (ver 1).
- [ ] Pôr em `app/modelos/principal/config.json` o `iban` e o `titularIban`. Enquanto estiverem vazios, a página de aprovação diz que os dados de pagamento vão por email.
- [ ] Abrir a atividade nas Finanças, antes do primeiro pedido pago (ver 4).
- [ ] Já (sem atividade): criar a conta de testes da Eupago em sandbox.eupago.pt e experimentar a página de aprovação com ela (ver 3).
- [ ] Logo a seguir a abrir a atividade, criar a conta a sério na Eupago e ligá-la (ver 3).
- [ ] Na Segurança Social Direta, confirmar o enquadramento e a isenção (ver 5).
- [ ] Registar o Consultório Aberto no Livro de Reclamações Eletrónico (está na lista do `app/README.md`).

**Depois, sempre:**

- [ ] Uma fatura-recibo no Portal das Finanças por cada pagamento (por transferência ou por MB Way).
- [ ] Guardar uns 15% de cada pagamento para o IRS: ninguém retém imposto sobre estes rendimentos (ver 6).
- [ ] Pedir fatura com o teu NIF de todas as despesas do projeto (o servidor, os domínios, o telemóvel, a conta) e, no e-fatura, marcá-las como da atividade: reduzem o IRS (ver 5).
- [ ] O IRS de cada ano com o anexo B. Os pagamentos por conta começam em 2029 (ver 6).
- [ ] Vigiar os 15.000 € por ano (o IVA) e os limites do MB Way (ver 3 e 5).

## 1. A conta à ordem

- **Em teu nome.** O Consultório Aberto é o nome da tua atividade de trabalhador independente, não uma empresa: o titular da conta és tu. Não há conta nem cartão "em nome do Consultório Aberto" sem criar uma empresa.
- **Só para o projeto.** No regime simplificado não é obrigatória (só para quem tem contabilidade organizada), mas separa as contas para o IRS, para as metas e para o dia em que passares a empresa.
- **Num banco português:** o IBAN PT para as transferências e um cartão para o MB Way.
- **O Santander** dá jeito (a mesma app, transferências imediatas entre as tuas contas), mas cobra manutenção: a página deles mostra 7,90 € por mês com o ordenado domiciliado e 8,94 € sem ele. Uma segunda conta, sem o ordenado, deve pagar o valor cheio, perto de 100 € por ano. A de serviços mínimos (0,35 € por mês) não deve servir, porque já tens conta à ordem. Só compensa se isentarem a segunda conta: pergunta no balcão.
- **A recomendada: ActivoBank, conta Simples.** 0 € de manutenção sem condições, cartão grátis, MB Way e IBAN PT (fonte de setembro de 2026; confirma no site). Outra: moey!, do Crédito Agrícola, também sem manutenção e com MB Way.

## 2. O número do projeto

- **Para quê:** o WhatsApp Business, que passa a ser o contacto da página, das mensagens da app e do piloto. Deixas de receber as mensagens do projeto no número pessoal. Com um serviço de pagamentos (ver 3), o MB Way não precisa deste número.
- **Não precisa de dados.** O WhatsApp Business e o MB Way usam a internet do telemóvel (o Wi-Fi ou os dados do número pessoal). O número novo só tem de receber os SMS de confirmação, e receber SMS é grátis. O telemóvel tem de aceitar dois cartões, ou um cartão e um eSIM.
- **O tarifário:** o mais barato encontrado é o DIGI pré-pago, a 4 € por mês (50 GB, chamadas ilimitadas, sem fidelização). O Lyca Mobile também tem um a 4 € por mês. Não há tarifários sem dados.
- **Mais barato, mas com risco:** o cartão DIGI sem pacote só precisa de um carregamento a cada 6 meses para não ser desativado. Se te esqueceres, perdes o número que está nos sites e nos cartões. Melhor os 4 € por mês.

## 3. Os pagamentos: transferência, MB Way e referência Multibanco

Decidido a 6/11/2026: os clientes pagam por transferência, por MB Way ou por referência Multibanco (entidade e referência).

- **A transferência:** para o IBAN da conta do projeto. Não custa nada.
- **O MB Way e a referência Multibanco: por um serviço de pagamentos** (ifthenpay ou Eupago, com os mesmos preços):
  - a referência Multibanco: a app mostra a entidade, a referência e o valor, e o cliente paga no multibanco ou no homebanking;
  - o MB Way: o cliente escreve o número dele e aprova o pagamento na app MB Way dele;
  - o dinheiro chega à conta do projeto, e o serviço avisa a app quando o pagamento entra: o pagamento marca-se sozinho, sem conferires o extrato;
  - não precisas de MB Way no teu telemóvel, nem de um segundo MB Way;
  - nos pagamentos a um comerciante, o MB Way funciona como uma compra, e o limite de 5.000 € e de 50 a 100 pagamentos por mês para receber é o das transferências entre pessoas (confirma com o serviço).
- **Os custos** (mais IVA, que não recuperas por estares isento):
  - MB Way: 0,07 € + 0,7%, uns 1,37 € numa entrada de 149 €;
  - referência Multibanco: 0,20 € + 1,5%, uns 3 € numa entrada de 149 €;
  - sem mensalidade nem custo de adesão (confirmado no site da ifthenpay; a Eupago diz que não tem mensalidade);
  - a Easypay cobra 0,25 € + 1,5% em tudo, mais caro no MB Way.
- **Escolhida a Eupago (6/11/2026):** os mesmos preços da ifthenpay, e um ambiente de testes oficial (sandbox.eupago.pt), para experimentar tudo antes de ter a atividade aberta.
- **Já está na app** (`app/src/lib/pagamentos/eupago.js` e `cobrancas.js`): depois de aprovar o site, a página de aprovação mostra "Referência Multibanco", "MB Way" e "Transferência". A referência é a mesma enquanto não for paga; o MB Way envia o pedido e a página espera que o cliente o aprove (5 minutos). O aviso de pagamento da Eupago (`/api/pagamentos/eupago`) só conta com a nossa chave, o nosso identificador e o valor certo, e uma vez só; o pagamento regista-se como no painel, e recebes uma notificação para publicar. Sem a chave, a página mostra só a transferência. Teste `cobrancas`, com uma Eupago a fingir.
- **Para ligar:**
  1. Já: criar a conta de testes em sandbox.eupago.pt, copiar a chave do canal (Canais → Listagem de Canais) e pô-la no `.env.local` do teu computador: `EUPAGO_CHAVE=…` e `EUPAGO_URL=https://sandbox.eupago.pt`. Para o aviso de pagamento chegar ao teu computador, é preciso o túnel do README (o endereço público); sem ele, a referência e o pedido MB Way funcionam, mas o "pago" não aparece sozinho.
  2. Antes do piloto pago, logo depois de abrir a atividade (início de janeiro): a conta a sério em eupago.pt (com o NIF, a atividade e o IBAN da conta do projeto), a chave nova no `.env.local` do servidor, `EUPAGO_URL=https://clientes.eupago.pt`, e no canal "Receber notificação para um URL" com `https://consultorioaberto.pt/api/pagamentos/eupago`.
  3. Um pagamento de teste de ponta a ponta: uma referência de 1 € e um MB Way, pagos por ti.
- **Por confirmar com a conta de testes:** a documentação da Eupago é inconsistente nalguns pontos (onde vai a chave na referência Multibanco, o formato do aviso). A app manda a chave no corpo e no cabeçalho e aceita o aviso no endereço ou no corpo; se o teste de ponta a ponta mostrar outra coisa, muda-se só `lib/pagamentos/eupago.js`.
- **Se fosse sem o serviço,** com o MB Way do projeto no teu telemóvel:
  - as perguntas frequentes oficiais dizem que cada conta MB Way tem um só número, e não encontrei como ter duas contas (a pessoal e a do projeto) no mesmo telemóvel;
  - o que os utilizadores fazem é outra coisa: no mesmo número, juntar o cartão da conta do projeto e escolhê-lo para receber, mas aí o que te enviam a título pessoal também cai lá;
  - e o limite para receber (5.000 € e 50 a 100 pagamentos por mês, conforme o banco) pode chegar no lançamento: 34 entradas de 149 € já passam os 5.000 €.

## 4. Abrir a atividade

É grátis, faz-se em cerca de 15 minutos e não precisa de contabilista.

1. **No Portal das Finanças,** pesquisa "Início de Atividade" e escolhe "Entregar declaração". Entras com a senha do Portal ou com a Chave Móvel Digital. Também se pode fazer num balcão, com marcação.
2. **O código da atividade.** É a escolha que mais pesa:
   - regista-te com um código CAE, por exemplo 62100 (programação informática), e não com um código da tabela do artigo 151.º do Código do IRS (a das profissões liberais);
   - fora dessa tabela, pagas IRS sobre 35% do que recebes (coeficiente 0,35); dentro dela, sobre 75%;
   - confirma o código com a AT ou com o contabilista antes de submeter.
3. **O IVA:** o regime de isenção do artigo 53.º. Para ele conta a previsão de faturação de janeiro a dezembro de 2027, abaixo de 15.000 €.
4. **O IRS:** o regime simplificado (fica sozinho).
5. **A Segurança Social** é avisada pelas Finanças. Depois confirmas o enquadramento na Segurança Social Direta.
6. **A cada pagamento,** uma fatura-recibo no Portal ("Faturas e Recibos Verdes"). Marca a isenção do artigo 53.º e a dispensa de retenção na fonte, que podes ter por faturares menos de 15.000 € por ano. Sem ela, as clínicas que são empresas tinham de reter IRS do que te pagam.

**Quando:** no início de janeiro de 2027, antes do primeiro pedido pago, que é do piloto (desde 9/11/2026, o piloto é pago a preço de fundador: `17-avaliacao-e-plano.md`). Abrir mais cedo só começa a contar os prazos e as obrigações. Não declarar dá coima de 300 a 7.500 € (artigo 117.º do RGIT).

## 5. Os impostos e a Segurança Social

- **O IRS do projeto.** O que recebes soma-se ao ordenado e paga à taxa do teu escalão. Um exemplo com os 15.000 € da meta (2027):
  - pagas IRS sobre 5.250 € (35%);
  - a lei pede ainda 15% do que recebes em despesas da atividade: o que faltar soma-se, até mais 2.250 €;
  - contam o servidor, os domínios, o telemóvel e a conta do projeto, com fatura em teu nome;
  - com uma taxa marginal de 30%, dá entre uns 1.575 € e 2.250 € por ano;
  - a redução do 1.º e do 2.º ano de atividade (50% e 25%, artigo 31.º, n.º 10) não se aplica a ti: segundo a AT, fica suspensa enquanto tiveres salário.
- **O IRS Jovem:** se tiveres 35 anos ou menos, pode isentar parte deste rendimento (e do ordenado). Confirmar se se aplica e em que ano estás.
- **O IVA:** isento até 15.000 € por ano. Entre 15.000 € e 18.750 €, a isenção mantém-se até 31 de dezembro. Acima de 18.750 €, passas logo a cobrar IVA (23%) e tens 15 dias úteis para o comunicar. Como os preços já incluem o IVA, perderias cerca de 19% de cada pagamento, ou terias de subir os preços.
- **A Segurança Social, provavelmente nada:**
  - os primeiros 12 meses costumam ser isentos (confirmar: não encontrei as condições oficiais);
  - depois, a isenção por acumular com o emprego, se o rendimento relevante da atividade (70% do que recebes) ficar abaixo de 2.148,52 € por mês em 2026, se o emprego te pagar pelo menos 537,13 € por mês, e se o emprego e o projeto não tiverem nada a ver um com o outro. Com 15.000 € por ano ficas muito abaixo;
  - pede-se na Segurança Social Direta (ou com o modelo RC3001-DGSS), e enquanto estiveres isento não entregas a declaração trimestral;
  - a contrapartida: esta atividade não conta para a reforma (o emprego conta).
- **O contrato de trabalho:** confirmar que não tem cláusula de exclusividade. É o único problema que pode vir do lado do emprego.
- **A responsabilidade:** em nome individual, se um cliente te processar, respondes com o teu património. Os termos do serviço limitam isso, e o risco aqui é baixo.

## 6. E o ordenado?

- **O ordenado de cada mês não muda.** A retenção de IRS que a empresa faz depende só do ordenado, e a empresa não sabe da atividade: as Finanças não a avisam. Os descontos para a Segurança Social do emprego também ficam iguais.
- **O que muda é o acerto anual do IRS.** O rendimento do projeto soma-se ao do ordenado, e o imposto do ordenado não sobe por isso: é só o que acrescentas que paga à taxa do teu escalão. Mas como ninguém reteve imposto sobre o projeto, o reembolso diminui ou passa a pagar. Por exemplo, se hoje recebes 300 € de reembolso e o projeto der 1.500 € de imposto, passas a pagar uns 1.200 €. Daí guardar uns 15% de cada pagamento.

  Os 15% de cada pagamento, com os preços de `app/modelos/principal/config.json` (6/11/2026):

  | Pagamento | Valor | Guardar (15%) |
  |---|---|---|
  | Entrada | 199 € | 29,85 € |
  | Anuidade | 119 € | 17,85 € |
  | Entrada de lançamento | 149 € | 22,35 € |
  | Anuidade de lançamento (ou a normal com um convite) | 99 € | 14,85 € |
  | Entrada de fundador | 99 € | 14,85 € |
  | Anuidade de fundador | 79 € | 11,85 € |
  | Entrada de clínica | 499 € | 74,85 € |
  | Anuidade de clínica | 249 € | 37,35 € |
  | Domínio, ou um profissional a mais numa clínica (por ano) | 30 € | 4,50 € |

  Os 15% têm folga: com o coeficiente 0,35 e uma taxa marginal de 30%, o imposto do projeto fica entre uns 10,5% (com as despesas justificadas) e 15% (sem nenhuma). Com uma taxa marginal mais baixa, sobra; no fim do ano, o que sobrar é teu.
- **Os pagamentos por conta.** Quem tem rendimentos de trabalho independente adianta parte do imposto em três vezes, até ao dia 20 de julho, de setembro e de dezembro, calculados com base no IRS de dois anos antes. Para 2027, começam em 2029. Não é imposto a mais (desconta-se no acerto seguinte), mas pesa na tesouraria. Acabam se deixares de ter estes rendimentos. Confirmar a percentagem (falou-se em baixar de 76,5% para 65%).
- **Pode mexer um pouco:**
  - no limite de algumas deduções (saúde, educação, casa), que baixa à medida que o rendimento sobe (confirmar);
  - se entregares o IRS em conjunto com alguém, o imposto do projeto entra no do agregado;
  - nos apoios que dependem do rendimento (abono, bolsas, tarifas sociais), se tiveres algum.

## 6a. Quanto fica, por faturação

Com uma taxa marginal de IRS de 30% (com uma mais alta, fica menos), o coeficiente 0,35 e as comissões do serviço de
pagamentos. O IRS vai de "com as despesas justificadas" a "sem nenhuma" (a regra dos 15%).

| Faturação no ano | IVA | IRS | Comissões | Fica |
|---|---|---|---|---|
| 15.000 € (a meta de 2027, sem IVA) | 0 € | 1.575 a 2.250 € | ~200 € | ~12.550 a 13.225 € |
| 20.000 €, no ano em que passa os 18.750 € | ~230 € (só sobre o que passa) | 2.075 a 2.965 € | ~250 € | ~16.500 a 17.400 € |
| 20.000 €, com IVA o ano todo e os mesmos preços | ~3.740 € | 1.700 a 2.440 € | ~250 € | ~13.600 a 14.300 € |

O que pesa é o IVA: os preços já o incluem, por isso tira 23/123 (cerca de 19%) de cada pagamento a partir do ano a
seguir a passar os 15.000 € (ou logo que passe os 18.750 €). Quando a faturação chegar perto dos 15.000 €, decidir:
subir os preços para manter o que fica (a entrada de 199 € passava a uns 245 €; os clientes também estão isentos de IVA
e não o recuperam) ou aceitar a margem mais baixa. A Segurança Social continua isenta com 20.000 € (o rendimento
relevante, 70%, fica abaixo de 4 vezes o IAS).

## 7. Vale a pena?

- **É a forma legal de receber.** Não é opcional quando se cobra um serviço que se repete.
- **Custo zero:** não precisas de contabilista nem de programa de faturação.
- **Um argumento de venda:** os teus clientes também são independentes, e a tua fatura conta como despesa da atividade deles.
- **Uma empresa não compensa** com 15.000 € por ano: o contabilista e a contabilidade custavam boa parte do lucro. Volta-se a pensar nisso quando a faturação passar dos 15.000 € (ver `07-crescimento-e-numeros.md`).

## Fontes

- [Santander: contas à ordem](https://www.santander.pt/contas)
- [Santander: preçário das contas de depósito (junho de 2026)](https://www.santander.pt/pdfs/precario-banco/folheto-comissoes-despesas/clientes-particulares/1-contas-deposito/1_folhetocomissoesdespesas_cp_contasdep.pdf)
- [Literacia Financeira: contas sem comissões de manutenção](https://www.literaciafinanceira.pt/artigos/contas-bancarias-sem-comissoes)
- [Contas sem comissões em 2026](https://www.maavblog.com/2026/06/contas-bancarias-sem-comissoes-em.html)
- [DIGI: tarifários de telemóvel](https://www.digi.pt/tarifarios-telemovel/)
- [Selectra: os tarifários mais baratos de 2026](https://selectra.pt/tv-net-voz/servicos/tarifarios-telemovel)
- [adslfibra.pt: tarifários baratos](https://adslfibra.pt/tarifarios/baratos)
- [MB Way: um número por conta](https://www.mbway.pt/perguntas/instalar-mb-way/e-possivel-associar-varios-numeros-de-telemovel-e-email-ao-mesmo-servico-mb-way-numero-de-telemovel-pin-mb-way/)
- [MB Way: limites](https://www.mbway.pt/perguntas/enviar-dinheiro-mb-way/limites-mb-way/)
- [ECO: o MB Way sobe os limites](https://eco.sapo.pt/2025/02/04/mb-way-sobe-limites-das-transferencias-pode-receber-ate-5-000-euros-por-mes/)
- [ActivoBank: limites do MB Way](https://www.activobank.pt/en/ajuda/Pages/what-are-the-mb-way-transfer-limits-through-the-activobank-app.aspx)
- [PwC, guia fiscal 2026: IRS](https://www.pwc.pt/pt/pwcinforfisco/guia-fiscal/2026/irs.html)
- [Coeficientes do regime simplificado](https://crncontabilidade.pt/blog/regime-simplificado-irs-e-irc-coeficientes-limites-e-quem-pode-usar-2/)
- [Decisão do CAAD sobre o coeficiente 0,35](https://caad.org.pt/tributario/decisoes/view.php?l=MjAyMjAzMzAxNTIzMjgwLlAxODZfMjAyMS1UIC0gMjAyMi0wMi0wNyAtIEpVUklTUFJVREVOQ0lBLnBkZg%3D%3D)
- [Montepio: despesas no regime simplificado](https://www.montepio.org/blog/mais-recentes/regime-simplificado-como-funciona-a-justificacao-de-despesas/)
- [gov.pt: isenção de contribuições](https://www2.gov.pt/servicos/requerer-a-isencao-do-pagamento-de-contribuicoes-para-a-seguranca-social)
- [Vendus: acumular trabalho dependente e independente](https://www.vendus.pt/blog/trabalho-dependente-independente/)
- [Segurança Social dos independentes em 2026](https://abilioo.pedroganco.com/blog/seguranca-social-trabalhador-independente-2026/)
- [Como abrir atividade, passo a passo](https://calculariva.pt/guia/abrir-atividade/)
- [Santander: abrir atividade nas Finanças](https://www.santander.pt/salto/abrir-atividade-nas-financas)
- [Doutor Finanças: o artigo 53.º](https://www.doutorfinancas.pt/impostos/artigo-53-o-saiba-o-que-mudou-no-regime-de-isencao-do-iva/)
- [Academia das Finanças: isenção de IVA até 15.000 €](https://academiafinancas.com/isencao-iva-artigo-53/)
- [Doutor Finanças: pagamentos por conta](https://www.doutorfinancas.pt/?p=140473)
- [AT: informação vinculativa sobre os pagamentos por conta](https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/informacoes_vinculativas/rendimento/cirs/Documents/PIV_23481.pdf)
- [ifthenpay: os custos do serviço](https://helpdesk.ifthenpay.com/pt-PT/support/solutions/articles/79000086484-quais-os-custos-do-servico-)
- [Eupago: preços](https://www.eupago.com/pricing)
- [Shelf: Easypay, taxas](https://shelf.pt/blog/easypay-review)
- [Shelf: ifthenpay, taxas e alternativas](https://shelf.pt/blog/ifthenpay-review)
- [Banco Best: perguntas frequentes do MB Way](https://www.bancobest.pt/ptg/bestsite/best_docs/FAQ_MBWAY.pdf)
- [AT: informação vinculativa sobre a redução do início de atividade com salário (PIV 29288)](https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/informacoes_vinculativas/rendimento/cirs/Documents/PIV_29288.pdf)
