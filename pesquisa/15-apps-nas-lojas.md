# As apps na App Store e na Play Store

Escrito a 6 de novembro de 2026. A pergunta: lançar duas apps nas lojas, ambas com notificações (push tokens).
- **Para os profissionais:** mudar o site, as vagas e a agenda.
- **Para ti:** gerir tudo e receber os avisos.

As fontes estão no fim.

## O que já existe

As duas já são apps instaláveis (PWA), com notificações.
- **`/meu`, a dos profissionais:**
  - a agenda, as vagas, o aviso e os textos;
  - o aspeto do site e as estatísticas;
  - a aprovação e o pagamento.

  Recebe o resumo da semana, o «Ficou marcado?» com botões e os lembretes.
- **`/painel`, a tua:**
  - os pedidos, as aprovações e os pagamentos;
  - as metas, a lista e as clínicas.

  Recebe os avisos de pedidos novos, das respostas dos clientes e dos pagamentos.

**O que falta a uma PWA:**
- **Estar nas lojas,** onde as pessoas procuram e confiam.
- **No iPhone, instalar é difícil:** é preciso ir a «Partilhar» e depois a «Adicionar ao ecrã principal», e só depois disso as notificações funcionam.

## A recomendação: as mesmas apps, numa «casca» nativa (Capacitor)

**O que é:** o Capacitor faz uma app nativa para iPhone e para Android que abre a `/meu` do nosso servidor. Fica um só código: o que se muda na app web muda na app das lojas, sem nova revisão das lojas para cada mudança. Por cima, junta-se o que só uma app nativa faz:

- **As notificações nativas (os push tokens):**
  - o Firebase Cloud Messaging (grátis) entrega no Android e no iPhone;
  - o servidor passa a enviar para os dois: as subscrições web de hoje e os tokens das apps (`lib/base/notificacoes.js`).
- **O link de entrada abre a app,** e não o browser (Universal Links e App Links, com dois ficheiros no domínio).
- **O ecrã sem rede,** a partilha nativa (a imagem das vagas direta para o Instagram) e, mais tarde, um widget com as próximas horas.

**Porque não as alternativas:**
- **Só a PWA:** já existe e funciona, mas no iPhone não se descarrega de uma loja.
- **Apps nativas de raiz (React Native, Flutter):** era refazer os ecrãs todos, e manter dois códigos.

## As regras das lojas que pesam

| | App Store (Apple) | Play Store (Google) |
|---|---|---|
| Custo | 99 USD por ano | 25 USD uma vez |
| Conta individual | O vendedor que aparece é o teu nome legal, e não «Consultório Aberto» | O nome que aparece pode ser «Consultório Aberto», mas a conta criada agora tem de fazer um teste fechado com 12 pessoas durante 14 dias, por cada app, antes de a publicar |
| Conta de organização | Mostra o nome da empresa; precisa de uma pessoa coletiva e do número D-U-N-S (pode levar semanas) | Sem o teste dos 12; também precisa do D-U-N-S |
| Revisão | Cada versão é revista. Uma app que é só um site pode ser recusada (regra 4.2, «funcionalidade mínima»). As notificações, o link que abre a app e o ecrã sem rede ajudam, e a nossa app é uma ferramenta a sério | Mais leve |
| Pedem | Uma conta de demonstração para a revisão, as etiquetas de privacidade e uma forma de pedir para apagar a conta | O formulário de segurança dos dados |

**Os dados:** não há dados de pacientes, por isso as etiquetas de privacidade são simples.

## A tua app: não vai para as lojas públicas

É só para ti. Uma app pública que só uma pessoa consegue usar é recusada, e não precisa de estar à vista de ninguém.

- **Agora:** a PWA do `/painel`, que já tens, com as notificações.
- **Se quiseres uma app nativa:** a mesma casca do Capacitor, instalada só em ti.
  - No iPhone, pelo TestFlight: cada versão dura 90 dias, e reinstala-se.
  - No Android, pelo teste interno da Play Store, ou instalando o ficheiro diretamente.

## Quando

**O mais cedo, para estar nas lojas no lançamento (20 de abril de 2027):**
1. **Dezembro: tu decides o tipo de conta.**
   - **Individual,** com o teu nome na App Store.
   - **Organização,** que pede uma sociedade (a pesquisa 07 já a punha mais tarde, com a agenda completa).
2. **Janeiro: tu crias as contas,** com a conta Google e o email do projeto. Eu faço:
   - as cascas;
   - o envio para o Firebase;
   - o link que abre a app.
3. **Março: o teste fechado no Android,** com os 5 do piloto e os fundadores (são precisos 12, durante 14 dias). No iPhone, o TestFlight para os mesmos.
4. **Abril: o envio para revisão,** uma a duas semanas antes do lançamento.

**Se apertar:** lança-se com as PWA, como estão, e as apps das lojas entram em maio. Nada no produto depende delas.

## Sem estar à vista de todos: a «lista» de quem pode instalar

**A lista de quem pode usar a app já existe:** só entra quem tem o link de acesso que o painel cria para cada cliente. Por isso, estar numa loja pública não deixa ninguém entrar. O que se escolhe aqui é só quem consegue encontrar e instalar a app.

| Caminho | iPhone | Android | Para quê |
|---|---|---|---|
| Teste interno | TestFlight, só pessoas da tua conta de programador. Sem revisão da Apple. Cada versão dura 90 dias | Teste interno, até 100 emails. Sem revisão | **A tua app.** Só tu |
| Teste com uma lista de convidados | TestFlight externo: até 10.000 pessoas, por email ou por link. A primeira versão tem uma revisão rápida. É preciso a app TestFlight, a app aparece como «beta» e cada versão dura 90 dias | Teste fechado, com uma lista de emails: cada pessoa dá o email da conta Google e aceita o convite. Conta para o teste dos 12 | **O piloto** (março e abril) |
| Na loja, mas escondida | «Não listada»: está na App Store, mas não aparece em pesquisas nem categorias; só se instala pelo link que envias. Revisão normal, e pede-se à Apple | Fica no teste fechado (com a lista de emails) ou passa a público | **Os clientes,** depois do piloto |
| Na loja, à vista | Pública, com revisão normal | Pública (depois do teste dos 12) | Mais tarde, se quiseres que a loja também traga clientes |

**A recomendação:**
- **A tua app:** teste interno nas duas (TestFlight e Play Console). Eu envio uma versão nova antes de cada 90 dias, no iPhone.
- **A app dos profissionais, no piloto:** TestFlight externo e teste fechado na Google, só com os convidados. Conta para os 12 testadores.
- **A app dos profissionais, no lançamento:** «não listada» na App Store e o teste fechado na Google. Os clientes recebem o link da loja junto com o link de acesso.

**Em todos os caminhos, precisas das duas contas:**
- de programador da Apple, 99 USD por ano;
- da Play Console, 25 USD uma vez.

O nome de vendedor (o teu, numa conta individual) aparece também no TestFlight e na página «não listada».

## Por decidir (tu)

1. **A conta:** individual agora (com o teu nome como vendedor na App Store) ou de organização mais tarde (com a sociedade).
2. **Quando:** a tempo do lançamento, ou em maio.
3. **A tua app:** teste interno nas duas lojas (recomendo, já que queres uma app), ou só a PWA do painel.
4. **A dos profissionais:** com uma lista de convidados no piloto e, no lançamento, «não listada» na App Store (recomendo), ou pública desde o início.

## Fontes

- [Google Play: o teste fechado das contas pessoais novas (ajuda da Play Console)](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en-GB)
- [Testers Community: os 12 testadores em 2026 (fonte secundária)](https://www.testerscommunity.com/blog/google-play-closed-testing-requirements-2026)
- [Apple: o D-U-N-S e as contas de organização](https://developer.apple.com/support/D-U-N-S/)
- [Analytics Insight: conta individual ou de organização na Apple (fonte secundária)](https://www.analyticsinsight.net/tech-news/apple-developer-account-requirements-for-individual-vs-business-developers)
- [MobiLoud: a regra 4.2 e as apps que abrem um site (fonte secundária)](https://www.mobiloud.com/blog/app-store-review-guidelines-webview-wrapper)
- [Capgo: passar a revisão da App Store em 2026 (fonte secundária)](https://capgo.app/blog/how-to-pass-app-store-review-2026/)
