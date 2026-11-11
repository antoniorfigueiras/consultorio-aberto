# Consultório Aberto · App

Servidor Next.js com base de dados. Tem a página principal, o questionário para os profissionais de saúde (psicologia, nutrição, fisioterapia e terapia da fala), o teu painel e a publicação dos sites.

Os sites dos clientes são publicados como **ficheiros estáticos**. Em produção, os que têm domínio próprio são servidos diretamente pelo Caddy: se a app parar, continuam no ar. Para pôr tudo no ar, segue o guia em [`producao/LEIA-ME.md`](producao/LEIA-ME.md).

## Arrancar no teu computador

Precisa do Node 22.5 ou mais recente (tens o 24).

```
npm install      (só da primeira vez)
npm run dev
```

Abre http://localhost:3000.

| Endereço | O que é |
|---|---|
| `/` | Página principal. Antes de abrir, com a lista de lançamento (ver abaixo) |
| `/clinicas` | A página para clínicas e equipas (`lib/publico/paginaDasClinicas.js` e `modelos/principal/clinicas.html`): o que muda numa clínica, como funciona, o preço da clínica, as perguntas e a clínica de exemplo. Antes de abrir, é outra página, só para clínicas de psicologia (`modelos/principal/clinicas-pre-lancamento.html`, com o CSS da página principal do pré-lançamento): o lugar da clínica na fila no primeiro ecrã, com a psicologia escondida e "É para uma clínica" já marcado (o painel conta as clínicas e o CSV tem a coluna `clinica`), a clínica de exemplo de psicologia (`/exemplos/clinica-psicologia`), o preço e as perguntas. Depois de abrir, volta `clinicas.html`, com as quatro profissões, e os botões levam ao pedido da clínica (`/comecar?para=clinica`). Teste `para-clinicas`. O contacto direto às clínicas está em `marketing/clinicas/LEIA-ME.md` |
| `/lancamento/...` | As páginas da lista de lançamento: obrigado, confirmar a inscrição e sair da lista |
| `/exemplo` | Site de exemplo (Inês Exemplo) |
| `/exemplos/<nome>` | Os exemplos do novo desenho: `ines` (psicologia, Editorial), `rita` (fisioterapia, Atelier), `nutricao` (clínica de nutrição com equipa e logótipo, Mosaico), `teresa` (terapia da fala com logótipo, Essencial), `marta` (psicologia de crianças e adolescentes, Caderno) `ines-sala` (a Inês outra vez, na Sala, só da psicologia) e os quatro psicólogos de «Os desenhos» do pré-lançamento (`sofia`, `duarte`, `carolina` e `beatriz`), com `/privacidade` e os textos de cada um |
| `/#experimenta` | Na página principal, "Experimenta aqui": o nome escrito vira site em três propostas (cada uma noutra família, como as do `/comecar`; o mesmo nome dá sempre as mesmas, e "Outras três" dá a ronda seguinte). Cada cartão tem a miniatura do primeiro ecrã do site nessa família (enquanto não chega, o monograma do nome), e a escolhida mostra-se a sério num telemóvel; o site de cada proposta pede-se uma vez só. Enquanto se escreve, a família escolhida fica, se voltar a aparecer (`lib/publico/experimenta.js`, `/api/experimenta` e `modelos/principal/experimenta.js`). "Continuar o meu site" leva ao `/comecar` com o nome e a proposta já escolhidos; lá, essa proposta fica à frente das três ("A que escolheste na página principal"), mesmo depois de responder ao gosto, até "Ver outras três" |
| `/comecar` | Assistente para o profissional ou a clínica, com o site a nascer ao lado (no telemóvel, numa janela por cima das perguntas, que nos passos de preencher encolhe para uma faixa com o endereço e o «Ver em grande»). O site muda sem recarregar e o que mudou brilha um instante; no modo "Computador", vê-se como num ecrã grande |
| `/quanto-cobrar` | Calculadora grátis: o preço mínimo da consulta, ou quanto fica por mês a um preço, com a Segurança Social, o IRS, o IRS Jovem, as faltas e os custos. Serve para atrair profissionais e leva ao `/comecar`. Antes de abrir, só para psicólogos: sem a escolha da profissão, e a inscrição na lista com a psicologia escondida |
| `/painel/` | O teu painel (PWA instalável, com notificações de pedidos novos). A palavra-passe está no ficheiro `.env.local`. Com os dois passos ligados (em Definições), depois da palavra-passe o painel pede a impressão digital, o rosto ou o PIN do aparelho (uma chave de acesso), o código de uma app autenticadora (Google ou Microsoft Authenticator), um código de recuperação ou, de reserva, um código para o email do projeto (`ADMIN_EMAIL`); `lib/acesso/doisPassos.js`, teste `dois-passos`. O menu leva a cada parte (ver "O painel", abaixo): o Início, os clientes (`/painel/clientes`), as metas (`/painel/metas`), a lista de lançamento (`/painel/lancamento`), de onde vêm os pedidos (`/painel/origens`) e as definições (`/painel/definicoes`) |
| `/meu/` | App do profissional (PWA instalável), em quatro abas fixas no topo (`componentes/app/MeuConsultorio.js`; a aba fica no endereço, `#vagas`, `#site`, `#divulgar`, `#mais`, e o id de uma parte abre a aba dela): «Vagas» (as vagas, a agenda, o aviso e a rede de colegas), «O site» (as visitas, os textos e o domínio), «Divulgar» (o Google Maps, o diretório, a página principal, a imagem para partilhar e o convite) e «Mais» (os papéis para imprimir, as notificações, a segurança e a ajuda). Por cima das abas, só o que pede uma ação: a aprovação, «Põe a app pronta» e o Google Maps na vez do cliente. O que tem: as estatísticas do site, as vagas (ou «Não mostrar»: o site fica sem o selo, a app deixa de perguntar se continuam certas e não entra em «colegas com vagas»; teste `vagas`), a agenda («Como te marcam consulta?»: pelo contacto, que é o normal; com horas livres no site, a partir do horário da semana de cada pessoa, com «Ocupada» e «Fechar este dia»; ou numa agenda online. Os dias do aviso e «Sem vagas» tiram as horas, e os sites com agenda voltam a publicar-se uma vez por dia. Numa clínica, o site leva até 8 horas de cada pessoa, com «Com quem?» por cima («O mais cedo possível» e cada pessoa da equipa). Tocar numa hora abre o pedido em 3 toques só com o que falta (se é a primeira consulta e para quem), e o WhatsApp abre com a hora e as respostas. Quando um paciente abre o WhatsApp a partir de uma hora no site, ela fica pedida e sai do site durante 24 horas (`lib/agenda/pedidas.js`, pelas estatísticas, até 4 por hora do mesmo sítio). O profissional recebe a notificação «Ficou marcado?», com «Sim, tirar do site» e «Ainda não». O «Sim» deixa a hora ocupada e prepara a mensagem de confirmação para o paciente, que se envia pelo WhatsApp. A mensagem leva a ligação para a página «A sua consulta» do site (`marcado.html`, `lib/sites/marcado.js`), que se monta no telemóvel do paciente e guarda a consulta no calendário dele, com um lembrete na véspera. `lib/agenda/agenda.js`, `componentes/app/AgendaMeu.js`, teste `agenda`; sem dados de pacientes, `pesquisa/14-agenda-e-marcacoes.md`), o aviso no site (férias), a rede, o diretório e as notificações. `/meu/site` mostra as partes do site, cada uma com o resumo do que o site mostra e a sua página, com só os seus campos e o seu «Guardar» (`/meu/site/<parte>`, `lib/pedido/partesDoSite.js`; a API guarda só os campos que vêm): o aspeto, as fotografias, a equipa (numa clínica), os contactos, onde e quando, as consultas e os preços («sessões» na fisioterapia e na terapia da fala), os textos e as perguntas frequentes. Aí muda o aspeto do site (a família, as cores, o padrão, a abertura e as fotografias do espaço ao natural ou em duas cores, com a pré-visualização e as 3 versões anteriores; o mesmo que no painel), os textos (a frase de abertura e o texto de cada área, com "Outra versão" da biblioteca; com a formação, como chegar ao consultório, como são as consultas online e "quando não sou a pessoa certa"; os textos livres passam pelo verificador de palavras proibidas, `lib/textos/verificador.js`), os contactos, as consultas e os preços (até 6 serviços, cada um com duração, preço, onde e o que inclui; o primeiro é a consulta principal, que dá a duração e o preço ao diretório, `lib/pedido/servicos.js`), as perguntas frequentes, pela ordem do site: as próprias (até 8) e as de sempre da profissão, que se podem tirar e mudar de lugar, como todas (`lib/pedido/perguntas.js`, `perguntasDoSite`; ficam guardadas a ordem e as tiradas, e uma pergunta nova da profissão aparece no fim). Os textos de sempre (a primeira consulta de cada profissão, em `profissoes.json`, e a nota dos contactos) aparecem em cinzento no editor e têm «Mostrar no site» para os tirar (`TEXTOS_OCULTAVEIS`, em `lib/pedido/campos.js`), o horário, as línguas, a marcação online e a fotografia; em `/meu/textos` escreve os textos (artigos) do site. O nome, o título e a cédula só mudam no painel. Cada mudança volta a publicar o site e envia-te uma notificação. Entra com o link criado no painel (serve uma vez e vale 7 dias), aberto ou colado na própria app, ou, no ecrã de entrada, entra com o Face ID ou a impressão digital (as passkeys, ativadas na app; `lib/acesso/passkeys.js` com a @simplewebauthn, teste `passkeys`) ou com um código de 6 algarismos por email (o email leva também um link; os dois servem uma vez e valem meia hora; 5 tentativas erradas e o código deixa de servir). Abrir um link leva à página «Entrar», e só o toque em «Entrar» o gasta, para o WhatsApp e os programas de email, que abrem os links para os verificar, não o gastarem. Quando o site vai para o ar pela primeira vez, a app dá as boas-vindas sozinha: um link de entrada novo (sem fechar a sessão que o cliente já tinha) e a mensagem com os passos para pôr a app pronta (entrar, a impressão digital ou o rosto, instalar e as notificações), por email e numa notificação; no painel fica para enviar por WhatsApp. Na app, o cartão «Põe a app pronta» mostra os mesmos passos, com um botão cada (`lib/acesso/boasVindas.js`, `componentes/app/AppPronta.js`, teste `boas-vindas`). Na secção «Segurança» estão os aparelhos e «Terminar sessão nos outros aparelhos», e um aparelho novo avisa o profissional por notificação e por email (`lib/acesso/acesso.js`, teste `acesso`, `pesquisa/16-acesso-e-seguranca.md`) |
| `/meu/aprovar` | A aprovação do site, antes de pagar e de publicar ("Vês o site pronto antes de pagar"; `lib/pagamentos/aprovacao.js`). No painel, em cada pedido, "Enviar para aprovação" guarda a versão do site e dá o link da app (por email, se estiver ligado, e para copiar ou enviar por WhatsApp), que abre esta página: o site num telemóvel e em ecrã inteiro (`/meu/aprovar/site`, só com a sessão desse cliente, sem cache e fora das pesquisas), "Aprovar o site" (com o preço, como pagar e a confirmação dos dados e das fotografias) e "Pedir alterações" (por secção, com um texto). Não se aprova uma versão que mudou depois de aberta, nem sem o registo na ERS, o NIF e a morada. Cada envio tem o seu link (o anterior deixa de entrar, e as sessões abertas na app continuam). No painel, as etapas: Por rever → Com o cliente → Alterações pedidas → Aprovado, por publicar → Publicado, com filtros e uma notificação a cada resposta. Depois de aprovar, o cliente paga a entrada ali mesmo: por referência Multibanco ou MB Way, pela Eupago (`lib/pagamentos/cobrancas.js` e `lib/pagamentos/eupago.js`, com `EUPAGO_CHAVE` no `.env.local`; a referência é a mesma enquanto não for paga, e o MB Way espera que o cliente aprove na app dele), ou por transferência (o IBAN do `config.json`). Quando a Eupago avisa que foi pago (`/api/pagamentos/eupago`, só com a nossa chave, o pedido e o valor certos), o pagamento regista-se sozinho, como no painel, e recebes uma notificação para publicar. Testes `aprovacao` e `cobrancas` |
| `/<endereço>/` | O site de um cliente sem domínio próprio, por exemplo `consultorioaberto.pt/joana-silva/`. Os endereços antigos, `/sites/<endereço>/`, levam para aqui. Os endereços das páginas da app estão reservados (`src/lib/sites/enderecos.js`) |
| `/rede/<endereço>` | Colegas com vagas, para onde o site de um profissional sem vagas envia os pacientes |
| `/psicologos` | Diretório público para pacientes, por cidade (`/psicologos/braga`, `/psicologos/online`), por área e pela língua das consultas. Mostra os sites publicados, a não ser que o profissional saia na app. Quem tem vagas aparece primeiro. Um diretório só se mostra ao público (no rodapé da página principal, no `sitemap.xml`, ao Google e na página da rede) a partir de `minimoNoDiretorio` profissionais publicados (1, em `config.json`: um vazio nunca se mostra). Com poucos, a página fica simples: os filtros de área e de língua só aparecem a partir de 6 na página, e o de onde só com mais do que um sítio |
| `/termos` e `/acordo-dados` | Termos do serviço e acordo de tratamento de dados (artigo 28.º do RGPD). Mostram o aviso "Rascunho" até mudares `termosRevistos` em `config.json` |
| `/sitemap.xml` e `/robots.txt` | Para o Google: a página principal, o diretório por cidade e os sites sem domínio próprio. O painel, a app e as rotas internas ficam de fora |
| `/api/saude` | Para um serviço de alertas (ver `producao/LEIA-ME.md`): 200 se a app, a base de dados e o disco estão bem, 503 se não |
| `/meu/imprimir/<peça>` | Consentimento informado, contrato terapêutico, aviso de privacidade para os pacientes, registo de tratamentos, cartões de visita e cartaz com QR, já preenchidos. Os cartões e o cartaz têm o desenho do site (a família, as cores, as letras e o monograma, `src/lib/sites/pecas.js`); os documentos, as cores da profissão. O cliente abre-os na app; tu, no painel, em cada cliente |

## Vagas e rede de colegas

- Cada site mostra "Aceito novos pacientes", "Poucas vagas" ou "Sem vagas de momento".
- Sem vagas, o botão principal passa a "Lista de espera" (WhatsApp). Se o profissional estiver na rede, aparece também "Colegas com vagas".
- A página da rede é calculada a cada visita. Mostra colegas publicados, na rede, com vagas, da mesma cidade ou com consultas online, ordenados pelas áreas e pelo público em comum. Cada colega aparece com a fotografia (ou o monograma do site dele), as áreas que partilha com quem está cheio ("Também trabalha com") e o próximo horário livre (`componentes/publico/CartaoColega.js`, o mesmo cartão dos diretórios). Em cima, o caminho de volta ao site de onde o paciente veio e a lista de espera; sem colegas com vagas, a lista de espera e o diretório. A lista automática diz ao paciente que não é uma recomendação pessoal de quem está cheio.
- **Colegas que indica.** Na app, quem está na rede escolhe até 3 colegas da rede, da mesma profissão, procurando pelo nome (`componentes/app/ColegasIndicados.js`, `/api/meu/rede`, guardados em `dados.colegasIndicados`). Na página da rede aparecem primeiro, em "Indicados por …", só os que têm vagas; os automáticos vêm a seguir, sem repetir. O colega indicado não é avisado: estar na rede é aceitar aparecer nos sites dos colegas. Quem procura um colega que ainda não está no serviço é levado ao link de convite.
- Quando o profissional muda as vagas na app, o site dele é publicado de novo, sozinho.
- No painel, em cada cliente, "Criar link de acesso" gera o link para a app. Um link novo desativa o anterior e termina as sessões abertas com ele.
- Com o envio de emails ligado (`EMAIL_SMTP_HOST` e `EMAIL_REMETENTE` no `.env.local`, ver `producao/LEIA-ME.md`, passo 9), o ecrã de entrada da app tem «Entrar com um código por email»: o profissional escreve o email que deu e recebe um código de 6 algarismos e um link, que servem uma vez e valem 30 minutos. Esse link não desativa o do painel nem termina sessões. A resposta é sempre a mesma, exista ou não o email, e há limites: 5 pedidos por quarto de hora em cada IP e 3 emails por hora para o mesmo endereço.
- Todos os emails da app têm o mesmo aspeto (`lib/base/emailHtml.js`): o símbolo e o nome em cima, o texto num cartão branco, um botão para o que se tem de fazer (com o endereço por baixo, para quem não vê o botão) e o rodapé. É HTML feito para os programas de email (tabelas e estilos no próprio HTML, sem imagens além do símbolo, que só vai com o `URL_PUBLICO`), e a versão em texto continua lá.

O aviso "ExperimentalWarning: SQLite" no terminal é normal: a base de dados usa o SQLite que vem com o Node.

## Estatísticas, horários livres, aviso, textos e contacto

- **Estatísticas.** Cada site conta as visitas, de onde vieram (Google, Instagram, o diretório…), os toques nos contactos e as leituras dos textos, e envia-os para `/api/estatisticas`. Ficam só os totais de cada dia, durante cerca de 13 meses: sem cookies e sem o IP de quem visita. O profissional vê os últimos 30 dias na app; tu, no painel, em cada cliente. Só contam os sites publicados, e uma pessoa que recarrega a página conta uma vez.
- **Horários livres.** Com «Com horas livres no site» (a agenda, na linha `/meu/` acima), o horário da semana dá as horas sozinho. O site mostra-as (sem vagas, não); numa clínica, com «Com quem?». Tocar numa hora abre o pedido em 3 toques e o WhatsApp com o pedido escrito. As que já passaram desaparecem sozinhas: o site é estático, por isso quem as esconde é um pequeno script no browser (`modelos/site/site.js`). O diretório mostra o próximo horário livre de cada profissional.
- **Pedido de marcação em 3 toques.** Quando o contacto principal é o WhatsApp, os botões de marcar abrem umas perguntas: se é a primeira consulta, para quem, onde e a que horas dá mais jeito. Só aparecem as que fazem sentido (por exemplo, "onde" só com consultório e online, e "com quem" só nas clínicas). O WhatsApp abre com a mensagem escrita a partir das respostas, e quem preferir escreve-a. As respostas ficam no telemóvel do paciente: não passam pelo servidor. As estatísticas contam o contacto quando o WhatsApp abre. Desliga-se no painel ou na app (`pedidoGuiado`), e o botão volta a abrir logo o WhatsApp (`pedidoDeMarcacaoHtml` em `src/lib/sites/modelo.js`). Na fisioterapia e na terapia da fala, o botão, as perguntas e as mensagens dizem «sessão» em vez de «consulta» (`sessao` em `lib/pedido/profissao.js`).
- **A barra de marcar no telemóvel** só entra quando o botão principal da abertura sai do ecrã, para os dois não aparecerem juntos (`modelos/site/site.js`); sem o script, fica sempre.
- **Aviso no site.** Um texto com datas (férias, ausências), no topo do site e junto aos contactos. Aparece e desaparece sozinho, pelo mesmo script.
- **Textos.** Artigos escritos na app, cada um com página própria em `textos/<endereço>.html`. A página inicial mostra os mais recentes. Com domínio próprio, o site ganha `sitemap.xml` e `robots.txt` para o Google. Recebes uma notificação a cada texto novo, para o leres.
- **Línguas e marcação online.** No painel ou na app: as línguas das consultas (com uma frase em cada língua no site e um filtro no diretório) e o link da agenda online do profissional. Com o link, o botão principal do site passa a "Marcar online".
- **Guardar contacto.** Cada site publicado tem um `contacto.vcf` (nome, título, telefone, email, morada e fotografia), que o telemóvel do paciente guarda nos contactos.

## Notificações para os profissionais e resumo da semana

Na app, o profissional pode ativar as notificações (precisam das mesmas chaves VAPID do painel). À segunda-feira, a partir das 9h, recebe o resumo da semana: as visitas e os contactos dos últimos 7 dias, e um lembrete se as vagas não forem confirmadas há mais de 30 dias ou se os horários livres já tiverem passado. Se o servidor estiver parado nessa altura, o resumo sai quando voltar, na mesma semana.

O relógio destas tarefas corre dentro da própria app (`src/instrumentation.js` e `src/lib/base/tarefas.js`), só com o `URL_PUBLICO` definido. A tabela `tarefas` da base de dados garante que cada resumo só sai uma vez.

As mesmas tarefas apagam, uma vez por dia, as estatísticas com mais de 13 meses e os pedidos que estão por rever há mais de um ano sem mudanças e sem pagamentos, com a fotografia, os aparelhos da app sem entradas há um ano e os códigos de entrada fora do prazo (o aviso de privacidade promete-o; teste `legal`). Quando apagam algum pedido, recebes uma notificação.

## O painel: Início, metas e clientes

- **Início** (`/painel/`). Em cima, o que pede uma ação tua (pedidos por rever, clientes a cobrar, perfis do Google Maps por fazer, a cópia de segurança atrasada), cada um a levar à lista de clientes já filtrada. Depois, conforme a fase (`src/lib/numeros/painel.js`):
  - **Antes de abrir**, a lista de lançamento, só com os psicólogos (desde 9/11/2026, a campanha e a meta são só deles; as outras profissões estão em `/painel/lancamento`): os confirmados face aos 110, a etapa seguinte (55 até 31 de janeiro, 80 até 14 de fevereiro, 110 até 28 de fevereiro) e o ritmo para lá chegar, os últimos 7 dias, as visitas e quantos confirmaram, o gráfico do caminho até aos 110 face ao plano (do arranque discreto, a 14 de dezembro, com a pausa do Natal), as semanas e de onde vêm.
  - **Depois de abrir**, o faturado e os clientes face ao que o plano contava a esta altura, os pedidos do mês, o que há por receber (em atraso, a renovar e sem a entrada), o gráfico da faturação do 1.º ano face ao plano, os pedidos por semana e o funil dos últimos 30 dias (visitas, `/comecar`, pedidos, pagamentos).
  
  O plano (a meta dos 12.000 €, as etapas da lista e o ritmo depois de abrir) está em `src/lib/numeros/meta.js`, com as contas em `pesquisa/07-crescimento-e-numeros.md`. Os gráficos (`componentes/painel/GraficoTendencia.js` e `GraficoColunas.js`) leem-se com o rato, ao tocar e com as setas do teclado, e cada um tem os números numa tabela.
- **Metas** (`/painel/metas`). As de cada mês: confirmados na lista, visitas, pedidos, clientes novos e faturação (`src/lib/numeros/metas.js`). Cada uma mede-se sozinha e diz se vai no ritmo, ao ritmo de agora onde chega no fim do mês e quanto falta por dia. Marcas as deste mês e dos dois seguintes; em branco, vale a sugerida pelo plano, e 0 tira a meta. Os meses anteriores ficam numa tabela, com as cumpridas e as falhadas.
- **Clientes** (`/painel/clientes`): a pesquisa, os filtros e a lista, como antes. A página de cada pedido (`/painel/<id>`) está em quatro abas (`componentes/painel/AbasDoPedido.js`): «Pedido» (a aprovação, o acesso do cliente, as notas e os pagamentos), «Dados» (os campos, em grupos que abrem e fecham, com «Sobre ti» aberto, e a equipa), «Aspeto» (o desenho e as fotografias) e «Mais» (o domínio, o Google Maps, o fundador, os convites, os papéis e cancelar). O «Guardar», o «Pré-visualizar» e o «Publicar» ficam à vista em todas, numa linha no telemóvel, e um erro ao guardar abre a aba e o grupo do campo. **Definições** (`/painel/definicoes`): «Entrar com dois passos» (a chave de acesso deste aparelho, a app autenticadora com o código QR, o código por email de reserva e os 10 códigos de recuperação, que só se mostram quando se geram), o painel no telemóvel e as notificações, publicar todos os sites outra vez e as cópias de segurança. Sem os dois passos, o Início lembra-te de os ligar (só no servidor, com o `URL_PUBLICO`). Se perderes o telemóvel e os códigos de recuperação, `CONSULTORIO_SEM_DOIS_PASSOS=sim` no `.env.local` desliga o segundo passo até o tirares.

## Pagamentos e cancelamentos (painel)

- **Pagamentos.** Em cada cliente, registas a entrada e as anuidades (dia, valor e uma nota, por exemplo "MB Way, fatura FT 2026/14"). A entrada inclui o primeiro ano e cada anuidade acrescenta outro, a contar do fim do anterior ou do dia em que foi paga, o que for mais tarde. A fatura continua a fazer-se num programa de faturação certificado: aqui fica só o registo.
- **O domínio tratado por nós.** O cliente escolhe um domínio (.pt ou .com) no fim do `/comecar` ou na app. A app vê logo se está livre (`/api/dominios/livre`: o WHOIS do DNS.pt e o RDAP da Verisign, em `lib/presenca/dominioLivre.js`) e sugere domínios feitos do nome. Recebes uma notificação. No painel, o cartão "Domínio tratado por nós" mostra os dados do titular para copiar e os passos na OVHcloud. "Já registei e apontei o DNS" passa o domínio para o site e publica-o. Custa `precoDominio` (30 €) por ano, somados à entrada e à anuidade (`lib/pagamentos/fundadores.js`). Quem o pede depois de pagar a entrada paga o primeiro ano com um pagamento "Domínio (o primeiro ano)", que não conta um ano de site. Os passos estão em [`producao/LEIA-ME.md`](producao/LEIA-ME.md), "Quando um cliente tem domínio próprio".
- **Renovações.** A lista do painel mostra até quando cada site está pago, e o topo diz quantas renovações há nos próximos 30 dias e quantos pagamentos estão em atraso. No telemóvel, recebes uma notificação quando faltam 30 dias e outra se o pagamento passar a estar em atraso (a partir das 9h, uma vez cada). Na página do cliente, "Lembrar por WhatsApp" abre a mensagem já escrita.
- **Pesquisa e notas.** A lista procura pelo nome, cidade, email, telefone, endereço, domínio e pelas tuas notas, sem ligar a acentos nem maiúsculas, e filtra por "Por rever", "Publicados", "A cobrar" e "Sem Google Maps". Cada cliente tem notas que só tu vês: não entram nos dados do site nem na app dele.
- **Cancelar.** Quando um cliente sai, "Descarregar o conteúdo (zip)" dá-te o que é dele para lhe enviares, como os termos dizem: os textos (em `textos.md` e um ficheiro por artigo), as fotografias, os dados em JSON e um LEIA-ME. O desenho e o código do site não vão (decidido a 3/11/2026). Depois, "Apagar o cliente" tira o site do ar e apaga os dados, as fotografias, as estatísticas e os pagamentos. As cópias de segurança ainda os guardam durante 14 dias.

## Google Maps e fundadores (painel)

- **Google Maps.** A Google só deixa confirmar um consultório a quem o gere, muitas vezes com um vídeo gravado lá. Por isso:
  1. Em cada cliente com morada, no painel, escolhes "À espera do cliente".
  2. A app dele mostra os passos que só ele pode dar: criar o perfil com a conta Google dele, confirmar que o consultório é dele e juntar o teu email como gestor (`emailGoogle` em `config.json`). O telemóvel dele é avisado, e "Lembrar por WhatsApp" abre a mensagem escrita.
  3. Quando ele carrega em "Já fiz os três passos", recebes uma notificação. Completas o perfil com os dados do painel, prontos a copiar (a descrição faz-se a partir do site).
  4. No fim, escolhes "No Google Maps" e colas a ligação do perfil. A app dele passa a mostrá-la.

  A ligação para o site leva `?de=maps`: as visitas que vêm do Maps aparecem à parte nas estatísticas. Quem só dá consultas online não tem esta secção, porque a Google não aceita esses perfis.
- **Fundadores.** Em cada cliente, "É fundador" guarda o preço combinado da entrada e da anuidade (os pagamentos e o lembrete da renovação passam a usá-lo), uma frase dele e a autorização para a mostrar. Com a autorização e o site publicado, a página principal ganha a secção "Quem já abriu o consultório connosco": o nome, a fotografia, a frase e a ligação para o site, por ordem de autorização. Sem ninguém autorizado, a secção não aparece. O cliente pode retirar a autorização na app (e tu és avisado); o preço combinado fica.

## Convites e origens

- **Links de convite.** Com o site publicado, cada cliente tem na app um link para convidar colegas (`/?convite=<código>`), para enviar por WhatsApp ou copiar. Quem chega por ele vê, na página principal e no `/comecar`, quem o convidou. Por cada colega que faz o pedido pelo link e paga a entrada, os dois têm um desconto na anuidade seguinte (`descontoConvite` em `config.json`), que não passa do valor da anuidade. O painel mostra quem convidou quem, e o valor sugerido para a anuidade já vem com o desconto. Uma anuidade paga toda com descontos regista-se a 0 €, para contar o ano.
- **De onde vêm os pedidos.** A página principal, a calculadora, o `/comecar`, o consentimento grátis e os guias contam as visitas e de onde vieram, sem cookies e só com os totais de cada dia. Cada pedido guarda a sua origem. Em `/painel/origens` vês, por origem, as visitas, os pedidos e quantos pagaram a entrada, nos últimos 30 dias, 90 dias ou 12 meses.
- **As tuas campanhas.** Acrescenta `?de=<nome>` às ligações que partilhas (por exemplo, `consultorioaberto.pt/?de=grupo-psicologos`): o painel monta-as por ti. Sem `?de=`, a origem é o site de onde a pessoa veio (Google, Instagram…). A assinatura "Site feito por Consultório Aberto" dos sites dos clientes leva `?de=assinatura`, por isso também vês quantos chegam por ela. Os sites publicados antes disto só a ganham com "Voltar a publicar todos os sites".

## Lista de lançamento (antes de abrir)

Com `"preLancamento": true` em `modelos/principal/config.json`, a app está em pré-lançamento:

- **Está fechado tudo o que pressupõe o serviço aberto.** Os pedidos de site dão "Ainda não abrimos", e o diretório (`/psicologos`) leva à página principal e sai do `sitemap.xml`. Os botões principais da página principal e da calculadora levam à lista, e as ligações para o diretório saem. Continuam abertos a página principal, a página das clínicas (com a lista), o site de exemplo, a calculadora, o consentimento grátis, os guias, os textos legais, o painel e a app dos clientes (para experimentares).
- **O `/comecar` dá para experimentar.** Responde-se a tudo e vê-se o site a nascer (a pré-visualização não guarda nada), mas o último passo inscreve na lista, com o email das respostas, em vez de enviar o pedido. As respostas ficam no browser da pessoa até ao dia do lançamento (com um botão para as apagar). A página principal tem o botão "Experimenta: vê o teu site a nascer".
- **A página principal** diz "Abrimos em breve" e tem a secção "Queres saber primeiro?": o email, a profissão (as quatro e "Outra", para medires a procura das outras profissões) e a caixa do consentimento. O formulário funciona mesmo sem JavaScript.
- **A inscrição confirma-se por email** (`/lancamento/confirmar`). Só os confirmados recebem o aviso. Cada inscrição guarda a origem, por isso `/painel/origens` mostra quantos inscritos vieram do Instagram, de cada campanha, etc.
- **Convites para a lista.** Depois de confirmar, cada pessoa vê o seu lugar na fila e uma ligação sua (`/?colega=<código>`), com botões para copiar, partilhar e enviar por WhatsApp ou email. Por cada colega que se inscreve por ela e confirma, passa 10 lugares à frente (`LUGARES_POR_COLEGA` em `lib/publico/lancamento.js`). Não contam as variantes do próprio email (a +etiqueta e os pontos do Gmail), quem já estava na lista, nem o mesmo colega duas vezes. Voltar ao link do email de confirmação mostra o lugar de novo. A origem destas inscrições é "Convites de colegas da lista".
- **Uma pergunta opcional, depois de confirmar:** "O que te tira mais tempo no consultório?", com até 3 escolhas e um campo livre (`DIFICULDADES` em `lib/publico/lancamento.js`). Serve para decidires o que fazer a seguir ao lançamento. A resposta fica à parte, sem o email nem o dia (tabela `respostas_lista`); na inscrição só fica marcado que já respondeu.
- **No painel**, em "Lista de lançamento" (`/painel/lancamento`): os confirmados, por profissão, o lugar de cada um na fila e quantos colegas trouxe, as respostas à pergunta (contadas), a lista em CSV e o email do lançamento, com um teste para ti antes.
- **O piloto** (`lib/publico/piloto.js`; pago desde 9/11/2026, `pesquisa/17-avaliacao-e-plano.md`): antes de abrir, 5 psicólogos fazem o site a preço de fundador (`precoFundador` e `anuidadeFundador`, 99 € de entrada e 79 € por ano), em troca da opinião deles. Na página de confirmação da lista, quem quer entrar marca a caixa "Queres entrar no piloto?"; no painel, em "Lista de lançamento" → "O piloto", envias o convite por email a quem a marcou, ou crias um convite e copias a mensagem pronta para o Instagram. Cada convite (`/comecar?piloto=<código>`) serve para um pedido, mesmo com o `/comecar` fechado, e o pedido fica com "Piloto: Sim" e logo como fundador. Depois segue o caminho normal: a aprovação (`/meu/aprovar`), a entrada por transferência, referência ou MB Way, e a publicação. Se não aprovar, não paga: cancelas o pedido. Com o site publicado, "Pedir a opinião" envia as seis perguntas (`emailDaOpiniao`).
- **No dia do lançamento**, mudas `preLancamento` para `false` (abre-se tudo: os pedidos e o diretório) e envias o email do painel. Vai só para os confirmados, uma vez a cada um, pela ordem da fila, com uma ligação para sair da lista (e o botão de sair dos programas de email). Se a lista passar o limite diário do serviço de email (`EMAIL_MAXIMO_POR_DIA`), o resto sai sozinho nos dias seguintes. Para abrires aos poucos e cumprires os 3 dias úteis de cada site, baixa esse limite (por exemplo, para 20 ou 30 por dia).
- **Prazos**, como diz o aviso de privacidade: as inscrições por confirmar saem ao fim de 7 dias, e as avisadas 90 dias depois do aviso.

Precisa do envio de emails (`producao/LEIA-ME.md`, passo 9): sem ele, ninguém consegue confirmar a inscrição.

## Ferramentas grátis e guias (para atrair profissionais)

- **A calculadora** (`/quanto-cobrar`): responde a duas perguntas, o preço mínimo da consulta para ficar com X por mês, ou quanto fica por mês a um preço. Conta a Segurança Social (com a isenção do 1.º ano e a de quem também tem salário), o IRS do regime simplificado (com o desconto dos dois primeiros anos, a regra dos 15 %, o mínimo de existência, o IRS Jovem e o IRS a mais de quem tem salário), as faltas que não se cobram e os custos. Mostra para onde vai cada consulta, as contas por mês ou no ano, quanto muda no ano seguinte e as regras que segue, com as fontes. As contas estão em `lib/publico/calculadora.js` e os valores em `modelos/fiscal.json` (a atualizar todos os anos). O botão "Partilhar estas contas" faz uma ligação com os números (`?modo=fica&preco=50...&de=calculadora-partilha`): quem a abre vê as mesmas contas, e as visitas contam na origem `calculadora-partilha`. Antes de abrir, a inscrição na lista está logo a seguir ao resultado, com o preço de lançamento de quem está na lista, e o cartão do resultado aponta para ela. O resultado nunca fica atrás do email, de propósito: o consentimento para o email do lançamento tem de ser livre (RGPD, artigo 7.º, n.º 4), e os grupos do Facebook aceitam a calculadora por ser grátis e sem registo.
- **O consentimento informado** (`/consentimento-informado`): escreve-se o nome, a cédula e os contactos e sai o consentimento informado, ou o contrato terapêutico, pronto a imprimir: os mesmos modelos que os clientes têm na app (`modelos/imprimir/`). O documento monta-se no momento e não fica guardado (`lib/publico/consentimento.js`). Os dois documentos têm as secções numeradas (contadas pelo CSS, por isso também as que o profissional junta), a declaração formal ("Eu, ___, declaro que") e o "Feito em duplicado, em ___, a ___". O consentimento ocupa 2 folhas, com a declaração e as assinaturas juntas na 2.ª, e o contrato cabe numa folha. O que cada parte cumpre do Código Deontológico está em `pesquisa/06-revisao-juridica.md`. O formulário verifica-se ao vivo (`componentes/publico/VerificarFormulario.js`), com as regras de `erroDoCampo` em `lib/pedido/assistente.js`, as mesmas do servidor e do `/comecar`: o erro aparece ao sair do campo, sai logo que fica certo (com um visto) e, com erros, o botão não abre o separador e leva ao primeiro. A cédula só aceita algarismos, até 6, como as da Ordem dos Psicólogos (a regra está em `cedulaValida`; outras ordens têm outros formatos). O telefone, aqui e no `/comecar`, tem o indicativo do país ao lado (`lib/pedido/telefone.js`, `componentes/comuns/CampoTelefone.js`): não deixa escrever mais algarismos do que um número desse país tem (9 em Portugal, a começar por 2, 3 ou 9), um número colado com indicativo escolhe o país sozinho, e guarda-se como antes ("912 345 678" ou "+44 7911 123456"). "Como te apresentas" tem as sugestões em fichas, em vez da lista do browser.
- **Os guias** (`/guias`): textos para quem pesquisa no Google, com o que se publica no Instagram. A lista, os títulos e as descrições estão em `modelos/guias/guias.json`, e o texto de cada guia em `modelos/guias/<endereço>.html`. Um guia novo é um ficheiro novo e uma linha na lista: entra sozinho no `sitemap.xml` e na página `/guias`.

Os três contam as visitas por origem, como a página principal (`/painel/origens`), e levam à lista de lançamento antes de abrir, e ao `/comecar` depois.

## Aspeto do site, logótipo e fotografias do consultório

- **O aspeto** é a identidade de cada site (`dados.identidade`, em `src/lib/sites/identidade/`):
  - a família, que é a direção de arte: Editorial, Atelier, Mosaico, Essencial ou Caderno, para todas as profissões, e a Sala, só na psicologia (`src/lib/sites/familias/` e `modelos/sites/familias/`);
  - a cor: o tom, a estratégia (tons vizinhos, com contraste ou quase neutro) e a intensidade (suave ou viva). A paleta gera-se com o contraste certo em cada uso;
  - o padrão, feito de uma semente;
  - a abertura: o retrato, a sala (a primeira fotografia do consultório) ou o monograma.

  **O primeiro ecrã é próprio de cada família** (desde 9/11/2026; as capturas e as notas em `pesquisa/maquetes-familias/primeiros-ecras.md`), e não só as cores e as letras:
  - **Editorial, a capa de revista:** o nome como o título da revista, a encher a linha (a largura de cada letra da Newsreader está em `editorial.js`, `nomeDaCapa`, com quebras diferentes no telemóvel e no ecrã largo), a linha da edição, a fotografia alta com as vagas num selo redondo no canto, a frase como a chamada principal e as primeiras áreas como chamadas, cada uma a levar a «Como posso ajudar» com o número da secção;
  - **Atelier, o arco:** no telemóvel, o arco vem primeiro, com um seixo de fundo sólido na base (as vagas e a próxima hora livre); depois o nome, a frase sublinhada à mão e o botão de marcar em forma de seixo. No computador, o arco à direita;
  - **Mosaico, a grelha de azulejos:** o nome, a frase, a fotografia (quadrada; numa clínica, as caras da equipa em azulejos redondos), as vagas, a próxima hora em grande, a primeira consulta (a duração e o preço), onde e o azulejo escuro de marcar, em 2 colunas no telemóvel e 4 no computador;
  - **Essencial, o cartão de perfil:** como num diretório de saúde, mas sem selos de «verificado» nem avaliações: a fotografia redonda (com a sala, uma capa; com o retrato e fotografias do espaço, a primeira é a capa e o retrato fica na beira dela; numa clínica, as caras em fila), o nome, uma lista com vistos (a cédula e a ordem ou a ACSS, onde, a primeira consulta, as línguas), as vagas e os botões; no computador, as próximas horas ao lado;
  - **Caderno, o caderno e o quadro de cortiça** (desde 9/11/2026, a família pensada para quem trabalha com crianças e famílias; a maquete e as notas em `pesquisa/maquetes-familias/caderno.md`): os separadores de índice são o menu (no computador, na borda direita do caderno, a acompanhar o scroll); a primeira página tem o nome escrito à mão no cabeçalho da folha e uma colagem: a fotografia colada com fita-cola (o retrato, a sala ou, numa clínica, as caras com o primeiro nome por baixo; sem fotografia, o monograma num post-it colado sobre recortes de papel gerados), uma seta com a anotação («a sala, em Aveiro»: a cidade, porque o bairro ainda não é um campo), o post-it das vagas com as próximas horas e o do aviso; depois a frase, a etiqueta de marcar (que é também a barra do telemóvel) e a apresentação, com o marcador por trás das áreas que ela nomeia. Pela página fora: as horas livres num horário da escola, os vistos à mão no «Para quem» e nas áreas, os serviços em fichas de cartolina com clip, o caminho até à consulta num percurso tracejado (a morada, o que se escreveu em «Como chegar» e a videochamada), as perguntas em notas dobradas, os textos em folhas arrancadas e os contactos num anúncio com tiras para arrancar, num quadro de cortiça (as tiras levam o telefone; numa clínica, o da clínica; sem telefone, o WhatsApp; sem nenhum, não há tiras). A caixa de crise, na psicologia, fica no papel do anúncio, junto dos botões, e o anúncio fica direito. Fredoka nos títulos, Caveat só nas anotações curtas e Figtree no texto. As cores dos papéis (os post-its, os separadores, as cartolinas, a cortiça) são fixas, porque são a cara da família, mas vêm da paleta como as outras (`PAPEIS_DO_CADERNO`, em `identidade/paleta.js`, com o contraste do texto e da caneta garantido em todos os tons); a caneta (as ligações, a letra à mão e os desenhos) é o acento de cada site. No `/comecar`, vem logo a seguir ao Atelier no «Em casa», em segundo no «Com energia» e no fim do «Em boas mãos», e sobe duas posições com crianças no «Para quem» ou na terapia da fala (`ordemDasFamilias` e `comCriancas`, em `identidade/propostas.js`).
  - **Sala, entrar numa sala calma** (desde 9/11/2026, a primeira família exclusiva de uma profissão: só na psicologia; a maquete e as notas em `pesquisa/maquetes-familias/sala.md`, com «No motor»): o primeiro ecrã é a entrada do consultório. Na parede, a placa de latão com o nome e o título gravados (numa clínica, a da clínica e uma pequena por profissional; com mais de quatro, as três primeiras e «e mais N na equipa») e a linha das vagas (sem vagas, «Lista de espera», e a porta continua aberta); ao lado, a porta aberta para quem chega e, no vão, o retrato recortado no rosto pelo foco da fotografia (numa clínica, as caras da equipa, umas por cima das outras; sem retrato, a sala; sem fotografias, só a luz). Pela página fora, o sol de uma janela cai na parede e muda de sítio, de inclinação e de cor de secção para secção (`--sol`), sobre uma textura de linho: a placa do horário, a estante (uma lombada por área, com o nome inteiro), os cartões de visita num balcão, o caminho de porta em porta (a rua, os parágrafos de «Como chegar», a cadeira e, com consultas online, «Ou de casa»), as duas cadeiras, a janela da primeira consulta, o ecrã do online, o retrato pendurado e os diplomas, as placas de direção, as perguntas em envelopes e a campainha do prédio nos contactos, com a caixa de crise junto dos botões; o rodapé é um rodapé de madeira, com os dados legais no chão. Spectral (300, 400 e itálico) nos títulos e Figtree no texto. A areia, o latão, a madeira e as lombadas são fixos (`PECAS_DA_SALA`, em `identidade/paleta.js`), e o acento é o de cada site. Numa profissão que não seja a psicologia (ou numa clínica com várias), o site passa para o Atelier, sem perder a escolha guardada (`comFamiliaQueServe`, em `identidade/index.js`).

  Em todas, a frase de abertura é o único `h1`, e o primeiro contacto da abertura é o botão principal (a barra do telemóvel esconde-se enquanto ele está à vista). As horas livres do primeiro ecrã são atalhos para as da secção dos horários (`atalhoDaHora`, em `familias/comuns.js`, com `data-atalho` e sem `data-quando`): o `site.js` tira as que passam e, ao tocar numa, pede a mesma hora da secção, onde as estatísticas a contam.

  No `/comecar`, escolhe-se uma de três propostas, nos passos "O teu gosto", "Fotografias" e "As tuas propostas". **As famílias da profissão vêm primeiro** (desde 9/11/2026; `EXCLUSIVAS` e `propostasPara`, em `identidade/propostas.js`): na psicologia, a primeira proposta é a Sala, marcada «Feita para a psicologia» no cartão, e as outras duas vêm das cinco famílias para todos, pelo gosto; "Ver outras três" continua por elas. Numa clínica com várias profissões, e nas outras profissões (enquanto não tiverem famílias suas no motor), as propostas são só das famílias para todos. O código já está pronto para até três famílias exclusivas por profissão (a lista do `pesquisa/08`). Cada proposta tem a miniatura do primeiro ecrã do site nessa família, com as respostas e as fotografias de quem pede (`componentes/pedido/MiniaturaDoSite.js`), para a diferença se ver antes de a escolher. Antes de abrir, o «Experimenta» da página principal é só para psicólogos, como a página, e a Sala vem primeiro; depois do lançamento, não sabe a profissão e mostra só as famílias para todos. Em «O aspeto do site», cada família e cada versão anterior também têm a miniatura do site. Depois, muda-se em "O aspeto do site", no painel e na app (`componentes/editar/AspetoDoSite.js`), com a Sala em primeiro só para quem é de psicologia, a pré-visualização ao lado e as 3 versões anteriores para voltar atrás. Guarda-se com o botão dele ou com o "Guardar" e o "Publicar" dos outros campos.
  **Nunca dois sites iguais na mesma cidade** (`src/lib/sites/identidade/unicidade.js`): a assinatura de um site é a família, a abertura, a estratégia de cor e a intensidade, e dois sites com a mesma assinatura na mesma cidade precisam de tons a pelo menos 24° (noutras cidades, a pelo menos 4°). As propostas do `/comecar` desviam-se das cores já usadas (consulta `/api/identidades-ocupadas`, que só dá o aspeto, sem nomes): primeiro o tom, aos poucos, depois a outra intensidade e só no fim outra estratégia; a família e a abertura nunca mudam. O pedido volta a confirmar no servidor. Em "O aspeto do site", o painel avisa quando o aspeto é parecido com o de outro site da cidade (com o nome dele) e a app também (sem o nome), com "Variar a cor". O teste `unicidade` põe 300 sites na mesma cidade sem nenhum igual.

  Os sites feitos antes do novo desenho (3/11/2026) passam para a família e a cor mais parecidas com o estilo e a cor que tinham. A passagem corre ao abrir a base de dados (`migrarIdentidades` em `src/lib/base/bd.js`): depois de atualizar a app, reinicia-a. Até lá, o site desenha-se com essa mesma tradução.
- **O logótipo** fica no lugar do nome, no cabeçalho, em PNG com o fundo transparente. Ao guardá-lo, mede-se o tom dele (`tomDoLogotipo` em `src/lib/sites/aspeto.js`; no `/comecar`, no browser). Os cabeçalhos das famílias são claros, por isso um logótipo branco fica numa placa da cor do texto, senão desaparecia. Um logótipo guardado antes desta medição não tem placa: basta enviá-lo outra vez.
- **Até 4 fotografias do consultório** têm uma secção própria no site. Juntam-se no último passo do `/comecar`, no painel e na app, onde também se tiram e se põe uma em primeiro (`src/lib/imagens/imagens.js`). Os ficheiros ficam com o retrato, em `dados/fotografias`, e o site publicado leva-os também em WebP.
- O site de exemplo (`/exemplo`) usa a Editorial, com o retrato e três fotografias do Pexels (`modelos/exemplo/`, com os créditos).

## Clínicas

- No `/comecar`, o primeiro passo pergunta "Para mim" ou "Para a minha clínica". A página principal leva as clínicas para `/comecar?para=clinica`.
- Uma clínica tem, em vez da cédula, a equipa: cada profissional com nome, título e cédula (no pedido) e, depois, no painel e na app, as áreas, uma frase e a fotografia (`src/lib/pedido/equipa.js`, `componentes/editar/EditarEquipa.js`). E ainda os dados da empresa: denominação social, NIF, registo na ERS e licença, se houver.
- **O site** fala no plural ("Como podemos ajudar", "Sobre nós") e tem a secção "A equipa", com a cédula de cada um. O fundo da página identifica a empresa, e o aviso de privacidade também.
- **As fotografias** (desde 4/11/2026): numa clínica não há retrato. A abertura com pessoas é "A equipa" (no lugar de "O retrato"): as caras dos profissionais com fotografia, no estilo de cada família (na Editorial, até três retratos com o nome; no Atelier, três arcos; no Mosaico, até quatro azulejos redondos; na Essencial, até quatro caras redondas em fila no cartão de perfil; no Caderno, até três fotografias coladas, com o primeiro nome escrito à mão; na Sala, até três caras umas por cima das outras, no vão da porta aberta), em `src/lib/sites/familias/` (`carasDaEquipa`, em `comuns.js`). Sem nenhuma, a abertura fica com a sala ou o monograma. Uma fotografia de grupo vai com as da clínica (no `/comecar`, o cartão "A equipa" só explica; no pedido, uma fotografia que venha como retrato passa para a frente das do espaço), o painel e a app não têm a secção do retrato numa clínica e as rotas dele recusam-na, e a abertura por omissão é a sala, depois a equipa. A fotografia que uma clínica já tinha como retrato passa para a frente das do espaço ao abrir a base de dados (`lib/base/bd.js`). O cartão de contacto, os cartões da rede e a imagem de partilha dos links de uma clínica não usam retrato. Num consultório, tudo como antes, e o painel e a app avisam quando o retrato não aparece no topo (a abertura é outra), com "Usar na abertura". O teste `clinicas` verifica as duas maneiras.
- **Os documentos para os pacientes** saem em nome do profissional escolhido (`?membro=`), com a clínica como responsável pelos dados.
- **No diretório,** o cartão diz quantos profissionais tem a clínica.
- **O preço** (`modelos/principal/config.json`): 499 € de entrada e 249 € por ano, com até 5 profissionais. Cada um a mais soma 30 € à anuidade (`precoBase`, em `src/lib/pagamentos/fundadores.js`). Os pagamentos e o lembrete da renovação já contam com isto.

## Imagens para partilhar e pré-visualização dos links

- Na app, com o site publicado, o profissional cria uma imagem com as vagas (publicação 4:5 ou story) e partilha-a no Instagram ou no WhatsApp. A imagem é desenhada no próprio telemóvel (`src/lib/imagens/imagemDasVagas.js`), com o desenho do site: cada família tem a sua composição (a Editorial como uma revista, o Atelier com o retrato num arco, o Mosaico com os blocos de cor e os azulejos, a Essencial com o monograma no quadrado; o Caderno e a Sala, por agora, usam a composição da Essencial, com o monograma no post-it ou na placa de latão), as cores, as letras e o monograma do site, as áreas, o endereço e a identificação que a publicidade em saúde pede. Mudar o aspeto do site muda também a imagem, os cartões e o cartaz.
- Quando alguém partilha o link do site (no WhatsApp, no Facebook, no LinkedIn), aparece uma imagem de 1200 × 630 feita ao publicar (`src/lib/sites/partilha.js`), com o desenho do site: as cores, o monograma e o padrão da família, o nome, o título e a frase de abertura, e a imagem do topo (o retrato, a sala ou, numa clínica, as caras da equipa, com o ponto de foco); sem fotografias, o monograma. É desenhada com o `sharp`, com as letras da família em TTF (`modelos/sites/letras-imagem`, só no servidor: o `sharp` não lê WOFF2). O nome do ficheiro muda com o que ela mostra (as redes guardam as imagens em cache), e pesa uns 20 a 70 KB (o WhatsApp não mostra as de mais de 300 KB). Se falhar, o site publica-se na mesma, sem ela. Só vai no site publicado com domínio próprio ou com o `URL_PUBLICO` definido, porque precisa do endereço completo. Os sites publicados antes ganham-na com "Voltar a publicar todos os sites".
- A página principal, os guias e a calculadora têm a sua (`public/partilha.png`, 1200 × 630: o logótipo, «Sites para profissionais de saúde, prontos em 3 dias úteis» e as quatro profissões), e a página das clínicas outra (`public/partilha-clinicas.png`). Não dizem «Abrimos em breve», para servirem antes e depois do lançamento. São peças do marketing (`marketing/fonte/pecas.cjs`, `partilha-principal` e `partilha-clinicas`).

## O painel no telemóvel

O painel instala-se como app e envia-te uma notificação sempre que chega um pedido. Ao tocar na notificação, abre esse cliente.

1. Abre `/painel/` no telemóvel e entra.
2. Instala:
   - **Android:** carrega em "Instalar no telemóvel", no fim da lista de clientes.
   - **iPhone:** no Safari, carrega em Partilhar e depois em Adicionar ao ecrã principal. Abre o painel a partir do ícone. No iPhone, as notificações só funcionam assim.
3. Carrega em "Ativar notificações" e depois em "Enviar um teste".

As notificações precisam das chaves VAPID no `.env.local` (ver `.env.exemplo`). Sem elas, o painel funciona na mesma, só não envia notificações. Cada aparelho ativa as suas.

**No iPhone, a app O meu consultório** não abre os links do WhatsApp: abrem sempre no Safari. Por isso, o ecrã de entrada da app aceita o link colado. A mensagem que envias do painel já explica isto ao cliente.

## Testar no telemóvel antes do alojamento

Para ver só o aspeto no telemóvel, chega abrir o endereço "Network" que o `npm run dev` mostra (`http://192.168.…`), com o telemóvel na mesma rede Wi-Fi.

A instalação e as notificações só funcionam com HTTPS. No `localhost` do computador funcionam, mas no telemóvel não. Para as testar no telemóvel, abre um túnel para a **versão de produção** da app. Com o `npm run dev`, as páginas abertas pelo túnel recarregam sem parar (ver `next.config.mjs`).

```
winget install Cloudflare.cloudflared     (só da primeira vez)
npm run build
npx next start -p 3002
cloudflared tunnel --url http://localhost:3002     (noutro terminal)
```

A porta 3002 evita as que já estão ocupadas: o `npm run dev` costuma estar na 3001.

Abre no telemóvel o endereço `https://….trycloudflare.com` que aparece no terminal. Enquanto o túnel estiver aberto, a app fica pública na internet: fecha-o quando acabares (Ctrl+C). O endereço muda de cada vez, por isso as apps instaladas e as notificações ativadas num túnel deixam de funcionar quando o fechas.

### Experimentar no GitHub Codespaces (sem o teu computador ligado)

O GitHub Pages não serve: só aloja páginas estáticas, e a app precisa de um servidor Node. O Codespaces é uma máquina na nuvem do GitHub onde a app corre, com um endereço HTTPS temporário. É só para experimentar: os dados são de teste, não há emails, e a máquina desliga-se sozinha depois de 30 minutos parada.

1. No GitHub, no repositório: **Code → Codespaces → Create codespace on main**. Da primeira vez demora uns minutos: instala o Node 24 e as dependências e cria um `app/.env.local` só de teste (`.devcontainer/devcontainer.json` e `scripts/env-de-teste.cjs`). A palavra-passe do painel aparece no fim; se a perderes, está em `app/.env.local`.
2. No terminal do Codespace:
   ```
   cd app
   npm run build
   npx next start -p 3000
   ```
3. Carrega em **Open in Browser** no aviso da porta 3000. Para abrir no telemóvel sem entrar no GitHub: separador **Ports** → botão direito na 3000 → **Port Visibility → Public**, e copia o endereço (`https://…-3000.app.github.dev`). Enquanto for público, qualquer pessoa com o endereço vê a app; o painel continua com a palavra-passe.
4. Para ver o `/comecar` aberto (sem a lista de lançamento), junta `CONSULTORIO_PRE_LANCAMENTO=nao` ao `app/.env.local` e volta a correr o `npx next start -p 3000`.
5. Quando acabares, para o Codespace (menu **Codespaces → Stop Current Codespace**) e, quando já não precisares dele, apaga-o em github.com/codespaces.

Numa conta pessoal, o GitHub dá 120 horas-núcleo por mês (umas 60 horas na máquina de 2 núcleos) e 15 GB, sem pagar. Sem um método de pagamento na conta, ao chegar ao limite o Codespaces para, em vez de cobrar.

## Como funciona

1. **O profissional (ou a clínica) preenche `/comecar`.** Os dados e a fotografia ficam guardados como "Por rever".
2. **Tu entras em `/painel`.** Revês, corriges os textos, trocas a fotografia se for preciso e escolhes o endereço. Se o profissional não deu no `/comecar` o registo na ERS, o NIF e (se só dá consultas online) a morada profissional, pede-os: a lei obriga a mostrá-los no site (ver `pesquisa/06-revisao-juridica.md`). Lembra-lhe também o registo no Livro de Reclamações Eletrónico (livroreclamacoes.pt), que é dele.
3. **Pré-visualizar** mostra o site com a última versão guardada.
4. **Publicar** gera o site em `publicar/clientes/<endereço>/`. Sem o registo na ERS, o NIF ou uma morada, publica na mesma, mas o painel avisa. Vês o resultado em `/<endereço>/`. Se o cliente tiver domínio próprio, o site também fica em `publicar/dominios/<domínio>/`, que o Caddy serve nesse domínio. Em produção, `/<endereço>/` (e o antigo `/sites/<endereço>/`) passa então a levar ao domínio, para os QR já impressos continuarem a funcionar.

Os sites publicados antes da mudança para `/<endereço>/` continuam a abrir pelo endereço antigo. Para atualizar os endereços dentro deles (o QR do cartão de contacto, a pré-visualização dos links), carrega em "Voltar a publicar todos os sites", no painel.

A fotografia de um cliente só fica pública depois de o site ser publicado. Antes de sair do telemóvel, é reduzida a 2400 px no lado maior e desenhada de novo em JPG, sem os metadados (`src/lib/imagens/reduzirFotografia.js`): sobe depressa, um pedido com várias não passa os 12 MB do servidor, e a localização GPS nunca sai do telemóvel. Quando chega, o servidor volta a endireitá-la, reduz o retrato a 1600 × 2000, as do espaço a 2400 e as da equipa a 1200 × 1500, e grava-a em JPG sem metadados. O original não fica guardado. Ao lado de cada fotografia fica a informação dela (`<nome>.json`: as medidas e o ponto de foco, a cara num retrato, encontrado pelo recorte por atenção do `sharp`; nas do espaço, a meio caminho do centro; numa fotografia quase lisa, ao centro): os cortes de cada família (o arco, o círculo, o quadrado), a imagem das vagas e o cartão de contacto centram-se nele. No painel, cada fotografia (o retrato e as do espaço) deixa marcar o ponto à mão (tocar na fotografia, ou as setas), com o corte num círculo e num retângulo alto ao lado e "Voltar ao automático" (`src/componentes/editar/AcertarFoco.js`, `/api/clientes/<id>/foco`); como as outras imagens no painel, aparece no site depois de publicar. No site publicado, as fotografias vão também em WebP a 480, 860, 1280 e 1920 px (só até à largura de cada uma, sem ampliar), feitas uma vez em `dados/derivadas` (fora das cópias de segurança: refazem-se a partir dos originais). As fotografias dos sites de exemplo têm a informação feita por `scripts/exemplos.cjs`.

## Testes

```
npm test
```

Compila a app para a pasta `.next-testes` e corre os testes, um de cada vez (demora um ou dois minutos). Cada teste arranca a app com dados numa pasta temporária, apagada no fim, e com segredos só seus: nunca toca na pasta `dados`, no `.env.local` nem na `.next`. Por isso, podes corrê-los com o `npm run dev` ligado.

- `npm test -- novidades pagamentos` corre só esses (os nomes são os ficheiros de `testes/`).
- `npm test -- --sem-compilar` usa a última compilação, se não mudaste o código.
- `npm run test:larguras` abre cada página em 10 larguras de ecrã, do telemóvel ao computador (com os 360 e 390 px dos telemóveis mais comuns), e diz se alguma fica mais larga do que o ecrã, ou se algum texto fica cortado: a opção escolhida de uma lista, uma data ou uma hora, ou um botão partido em duas linhas quando cabia numa. Abre também os ecrãs com estados: numa clínica com agenda, «Com quem?» e o pedido de uma hora abertos; a app à espera de aprovação e sem sessão; e o painel com dois passos (Definições e o segundo passo, em 4 larguras, por causa do limite de entradas). Precisa do Edge ou do Chrome e da compilação do `npm test`. Com `-- --capturas <pasta>` guarda também capturas de página inteira.
- `npm run test:contraste` mede, num browser, cada texto dos sites dos clientes contra o fundo que tem por trás (4,5:1, ou 3:1 no texto grande), e os símbolos e ícones das ligações e dos botões (3:1). Corre nas três propostas de vários gostos do `/comecar` (de psicologia, com a Sala em primeiro) e nas 6 famílias com tons difíceis (amarelo, ciano, quase cinzento, vermelho vivo), no telemóvel e no computador, em sites publicados com tudo ligado (o aviso, os horários livres, um texto, a equipa de uma clínica com as horas de cada pessoa e «Com quem?», sem vagas) e nos exemplos. Confirma também a placa do logótipo branco e o pedido de marcação em 3 toques, até à mensagem do WhatsApp. Precisa do mesmo que o anterior.
- `npm run test:velocidade` abre os sites completos (um consultório com o retrato e com a sala, e uma clínica com a equipa, com fotografias verdadeiras: `testes/sitesCompletos.cjs`) nas seis famílias (os dois são de psicologia, por isso também na Sala), num telemóvel de 390 px com 4G lento e o processador 4 vezes mais lento, sem cache, e mede o LCP (até 2,5 s) e o CLS (até 0,05). Os pesos dos mesmos sites (o HTML, o CSS e o JavaScript comprimidos, as letras e a imagem do topo) estão no teste `pesos`, da ronda normal.
- `npm run test:tempo` percorre o caminho essencial do `/comecar` (sem fotografias nem extras, com o serviço aberto) num browser, como uma pessoa ao telemóvel, e soma o tempo de cada passo pelo modelo de interação usado em ergonomia (ler a 240 palavras por minuto o que está à vista, pensar 1,2 s antes de cada escolha ou campo, tocar em 0,9 s, escrever a 0,3 s por letra) e o tempo real da página. Tem de ficar em 3 minutos ou menos: a 5/11/2026, 2 min 43 s. Mostra quanto leva cada passo; se alguém juntar um passo ou um campo obrigatório, o tempo sobe e o teste avisa (e um passo novo obriga a dizer, no teste, o que uma pessoa faz nele).

O GitHub corre os três a cada `git push` (`.github/workflows/testes.yml`): vês o resultado no separador Actions do repositório, e o GitHub avisa-te por email se falharem.

## Onde mudar o quê

| Quero mudar | Ficheiro |
|---|---|
| WhatsApp, email, preços (individual, de lançamento, das clínicas e do domínio tratado por nós), desconto dos convites e os teus dados (nome, NIF e morada, que a lei manda mostrar) | `modelos/principal/config.json` |
| As famílias dos sites (o HTML de cada secção e o CSS) | `src/lib/sites/familias/` e `modelos/sites/familias/` |
| As cores, o monograma, os padrões e as propostas do `/comecar` | `src/lib/sites/identidade/` |
| Profissões escondidas (nutrição, fisioterapia e terapia da fala) | `modelos/site/profissoes.json` (tirar `"oculta": true` para abrir uma) |
| O fornecedor do servidor, que aparece no acordo de dados e no aviso de privacidade, e o do envio de emails, no aviso de privacidade | `modelos/principal/config.json` (`fornecedorServidor` e `fornecedorEmail`) |
| Textos da página principal | `modelos/principal/index.html`. No telemóvel, «Os desenhos» e «O que inclui» deslizam para o lado, com setas e pontos (`data-carrossel`, `modelos/principal/carrossel.js`), e a comparação mostra as três primeiras linhas e «Ver a comparação toda» (`modelos/principal/comparar.js`); sem JavaScript, as filas deslizam na mesma e a comparação vê-se toda |
| A página principal antes de abrir (com `preLancamento` em `config.json`) | `modelos/principal/pre-lancamento.html` e `pre-lancamento.css` (desde 9/11/2026, `pesquisa/17`): curta, para psicólogos, com o bilhete da lista no primeiro ecrã, os três passos, o Experimenta, o que tens no primeiro dia, os desenhos, o preço com o piloto, quem está por trás (com o `responsavel` de `config.json`) e as perguntas. O `.html` sai de `node scripts/pre-lancamento.cjs`: as partes só desta página mudam-se no script, e as comuns (a cabeça, o Experimenta, os desenhos, a chamada e o rodapé) vêm do `index.html`, por isso corre-o outra vez quando essas partes mudarem. No dia do lançamento volta o `index.html` |
| As outras páginas antes de abrir (só para psicólogos) e o aspeto delas | Desde 10/11/2026, a calculadora, o consentimento grátis, os guias, as clínicas, o aviso de privacidade (o piloto) e o convite da lista só falam de psicólogos antes de abrir: `profissoesAbertas()` e `paraQuem`, `partilhaImagem` e `partilhaAlt` em `lib/sites/modelo.js`, e `outrasProfissoes` e `<!-- outras-profissoes -->` nos guias (`lib/publico/guias.js`). Todas começam em verde-pinho: o cabeçalho escuro (`topo--escuro`, menos nas páginas completas do início e das clínicas) e a abertura `.abertura-pinho` com o título, em `modelos/partilhado/cabecalho.css`; com `--pousada`, a calculadora, o formulário do consentimento e a lista dos guias pousam na fronteira (`.pousado`) |
| A imagem de quando se partilha o link da página principal ou da das clínicas | `node marketing/fonte/gerar.cjs --so partilha` (a partir da pasta do projeto), que a grava em `public/` |
| A partir de quantos profissionais o diretório de uma profissão se mostra ao público | `modelos/principal/config.json` (`minimoNoDiretorio`) |
| As imagens dos seis exemplos na página principal ("Os desenhos"), depois de mudar uma família ou um exemplo | `npm test -- pwa` e `node scripts/exemplos.cjs`, que as grava em `modelos/principal/exemplos/` |
| O que os sites dizem (os textos, os botões, a parte legal) e as páginas comuns a todas as famílias | `src/lib/sites/contexto.js`, `src/lib/sites/pagina.js`, `src/lib/sites/privacidade.js` e `modelos/sites/base.css` |
| O que os sites fazem no browser (esconder o que já passou, contar as visitas) | `modelos/site/site.js` |
| Frases das outras línguas nos sites | `src/lib/sites/modelo.js` (`LINGUAS`) |
| Cores, nomes, perguntas frequentes e categoria no Google Maps das profissões | `modelos/site/profissoes.json` |
| O email que os clientes juntam como gestor do perfil no Google Maps (o da tua conta Google) | `modelos/principal/config.json` (`emailGoogle`) |
| Perguntas do questionário | `src/lib/pedido/campos.js` |
| Documentos, cartões e cartaz para imprimir | `modelos/imprimir/` (um `.html` por peça e o `imprimir.css`) |
| Termos do serviço e acordo de tratamento de dados | `modelos/principal/termos.html` e `modelos/principal/acordo-dados.html` |
| Tirar o aviso "Rascunho" dos termos e do acordo | `modelos/principal/config.json` (`"termosRevistos": true`) |
| Tirar o aviso "Modelo por rever" dos documentos para os pacientes | `modelos/imprimir/config.json` (`documentosRevistos`: `true` para todos, ou a lista dos já revistos; hoje, o consentimento e o contrato) |
| As regras da calculadora: escalões de IRS, IAS, mínimo de existência, IRS Jovem e Segurança Social. **Atualizar todos os anos, com o Orçamento do Estado** | `modelos/fiscal.json` |
| Site de exemplo | `modelos/exemplo.json`, com as fotografias em `modelos/exemplo/` (volta a ser lido quando o servidor arranca e sempre que o ficheiro muda) |
| Os exemplos do novo desenho, um por família (`/exemplos/ines`, `/exemplos/rita`, `/exemplos/nutricao`, `/exemplos/teresa`, `/exemplos/marta`, `/exemplos/ines-sala`: a Inês outra vez, na Sala, com as mesmas fotografias; e `/exemplos/sofia` (Lisboa, Sala, só o consultório), `duarte` (Porto, Atelier), `carolina` (só online, Mosaico, sem fotografias) e `beatriz` (Coimbra, Essencial), para «Os desenhos» do pré-lançamento: só psicologia, e cada desenho com uma pessoa e fotografias diferentes (`pesquisa/19-design-da-pagina.md`); no Experimenta, cada proposta usa as fotografias do exemplo do seu desenho; e `/exemplos/clinica-psicologia`, a clínica de psicologia de Lisboa, na Sala, para a página das clínicas antes de abrir) | `modelos/exemplos/<nome>.json`; as fotografias (e o logótipo, `logotipo` e `logotipoTom`) na pasta indicada em `"imagens"` (`modelos/exemplo/`, `modelos/exemplo-fisioterapia/`, `modelos/exemplo-nutricao/`, `modelos/exemplo-terapia-da-fala/`, `modelos/exemplo-marta/`, `modelos/exemplo-clinica-psicologia/`), com os créditos no `CREDITOS.md` de cada uma. Desde 9/11/2026, cada pessoa tem o retrato (a Marta, psicóloga de crianças, só o espaço), a clínica as caras da equipa, cada consultório 2 a 4 fotografias do espaço sem repetir as de outro exemplo, e a clínica e a Teresa um logótipo inventado. Uma cara só aparece num exemplo. As fotografias ficam com 1500 px no lado maior (as da equipa até 1200 × 1500), sem metadados. As imagens de «Os desenhos», na página principal, e o ponto de foco das fotografias (os `.json` ao lado delas) saem de `node scripts/exemplos.cjs` (depois do `npm test`, que compila) |
| A biblioteca de textos: as frases de abertura e os textos das áreas de cada profissão, em três tons | `modelos/textos/<profissão>.json` (o teste `textos` confirma que estão completos e que passam no verificador). Ao receber o pedido, `src/lib/textos/textosDoSite.js` escolhe o tom pelo gosto ("Em casa" e "Com energia" dão o próximo, "Em boas mãos" o sereno; a terapia da fala fica sempre no sóbrio), a frase de abertura menos usada na cidade e o texto de cada área; ficam nos dados do site (`tom`, `frase`, `textosDasAreas`) e mudam-se no painel e na app, com "Outra versão". O teste `biblioteca` faz o caminho todo |
| As palavras que os códigos das profissões não deixam usar (bloqueios e avisos) | `src/lib/textos/verificador.js` |
| Ícone do separador do browser (favicon) | `node scripts/icones.cjs`: refaz `public/icone.svg` (claro e escuro, como o browser) e o `favicon.ico` a partir de `modelos/partilhado/marca/simbolo.svg` |

As mudanças nos modelos aparecem logo, sem reiniciar.

## Estrutura

| Pasta | O que é |
|---|---|
| `modelos/` | Modelos HTML e CSS, letras e logótipos |
| `src/app/` | Páginas e rotas do Next.js |
| `src/componentes/` | As partes das páginas, arrumadas por área (ver abaixo) |
| `src/lib/` | A lógica do servidor e a partilhada com o browser, arrumada por área (ver abaixo) |
| `public/` | Favicons e ícones da app |
| `testes/` | Os testes (`npm test`) |
| `producao/` | Configuração do servidor (Caddy, serviços, cópias de segurança), o guia para pôr no ar e o plano de ausência (`ausencia.md`: o que funciona sozinho e o que faz a pessoa de confiança se não puderes responder) |
| `dados/` | Base de dados (`consultorio.db`) e fotografias. No servidor, é copiada todos os dias para `copias/` |
| `publicar/` | Sites gerados: `clientes/` e, para os domínios próprios, `dominios/`. Pode ser apagada: volta a ser gerada com "Voltar a publicar todos os sites", no painel |

Para recomeçar do zero no teu computador, apaga a pasta `dados/`.

### `src/lib/`, por área

| Pasta | O que tem |
|---|---|
| `base/` | A base de dados (`bd.js`), os caminhos, o email, as notificações, os limites de pedidos, as PWA, as tarefas periódicas, as cópias e o ZIP |
| `acesso/` | Entrar nas apps: a sessão, os links de entrada e os aparelhos (`acesso.js`), as passkeys, as boas-vindas quando o site vai para o ar (`boasVindas.js`) e o painel com dois passos (`doisPassos.js`) |
| `pedido/` | O pedido (`/comecar`) e os dados de cada site: o assistente, os campos, as profissões, a equipa, os serviços, as perguntas e os telefones |
| `sites/` | O motor dos sites dos clientes (as famílias, a identidade, o contexto, as páginas) e o que gira à volta: os modelos (`modelo.js`), a publicação, o aspeto, os endereços e os exemplos |
| `textos/` | Os textos dos sites: a biblioteca, os artigos dos clientes e o verificador das palavras proibidas |
| `imagens/` | As fotografias, o logótipo, a galeria e a imagem das vagas |
| `agenda/` | A agenda (o horário da semana e as horas livres), as horas pedidas e o aviso no site |
| `pagamentos/` | A aprovação, as etapas, os pagamentos, as cobranças (Eupago) e os fundadores |
| `presenca/` | O domínio tratado por nós, o Google Maps e os sites com domínio próprio |
| `numeros/` | O Início do painel, as metas, as estatísticas dos sites e de onde vêm as visitas |
| `publico/` | As páginas públicas e a captação: o cabeçalho, a lista de lançamento, o piloto, os convites, a página das clínicas, os guias, as ferramentas grátis, o diretório e a rede de colegas |
| `documentos/` | Os documentos para os pacientes e o que se imprime |

### `src/componentes/`, por área

| Pasta | O que tem |
|---|---|
| `app/` | A app «O meu consultório» (`/meu`): a agenda, as vagas, a segurança, a aprovação, a edição do site e dos textos |
| `entrar/` | As entradas nas apps: o link, o código por email, o Face ID e a entrada e saída do painel |
| `painel/` | O painel: o editor de cada cliente, as metas, os gráficos, os pagamentos e o lançamento |
| `editar/` | Os editores do site, usados no painel e na app: a equipa, os serviços, as perguntas, os textos das áreas, as fotografias e o aspeto |
| `pedido/` | O pedido (`/comecar`): o assistente, as propostas e a escolha do domínio |
| `publico/` | As páginas públicas: o diretório, a calculadora e o consentimento grátis |
| `comuns/` | O que serve a várias áreas: o cabeçalho, as notificações, os gráficos e os campos de telefone |

## Antes de ir para produção

Tudo o que ficou por fazer, em três fases, com o calendário antecipado de 10/11/2026 (`pesquisa/17-avaliacao-e-plano.md`): a página no ar com a lista, sem anúncio, de 17 a 23 de novembro (fase 1); a atividade, a conta e os textos legais antes do piloto pago, até 8 de janeiro de 2027 (fase 1b); e o lançamento, decidido no fim de fevereiro (fase 2). Os pormenores do servidor estão em `producao/LEIA-ME.md`. Quando aparecer mais alguma coisa assim, junta-a aqui.

### Quanto custa

Valores aproximados: confirma o preço de cada coisa na altura de comprar.

| Quando | O quê | Custo |
|---|---|---|
| Fase 1 | Domínio `consultorioaberto.pt` | 15 a 25 € por ano |
| Fase 1 | Servidor na União Europeia, com as cópias de segurança do fornecedor | 4,69 € por mês (o VPS-1 da OVHcloud, a 10/11/2026) |
| Fase 1 | Serviço de envio de emails (Brevo ou Mailjet) | 0 €, no plano grátis |
| Fase 1 | Caixa `ola@consultorioaberto.pt` | 0 €: a OVH inclui uma caixa com cada domínio novo (Zimbra Starter, 15 GB). Cada caixa a mais custa 0,37 € por mês |
| Fase 1, opcional | Cópias fora do servidor ("Cópias de segurança", em `producao/LEIA-ME.md`) | uns 4 € por mês |
| Fase 2 | Abrir atividade nas Finanças | 0 € |
| Mais tarde, opcional | Registo da marca no INPI | pouco mais de 100 € por classe |

Até ao lançamento, são uns 40 a 60 €. Depois, o primeiro cliente (149 € a 199 €) paga mais de um ano de servidor. De cada pagamento, guarda um quarto para o IRS do ano seguinte (soma-se ao salário), até falares com um contabilista. A Segurança Social é isenta nos primeiros 12 meses, e o IVA até 15 000 € por ano (artigo 53.º). O domínio de cada cliente é pago pelo próprio cliente, ao registador (está nos termos).

### Fase 1: pôr a página no ar com a lista de lançamento

De 10 a 23 de novembro de 2026 (antecipado a 10/11/2026): a página vai para o ar sem anúncio, para as conversas com psicólogos já terem o link; o arranque discreto é de 1 a 19 de dezembro, e a campanha de 4 de janeiro a 28 de fevereiro (`marketing/plano.md`). Ainda não recebes dinheiro, por isso a atividade fica para a fase 1b.

- [ ] **Já (semana de 10 a 16 de novembro):** registar `consultorioaberto.pt` na OVHcloud, com a conta do projeto (a 3/11/2026 ainda estava livre, e o `.com` também; a marca, o email e o Instagram dependem dele). Na mesma conta ficam os domínios dos clientes, e liga a renovação automática.
- [ ] Um número de telemóvel só do projeto (um cartão ou eSIM de um tarifário barato; com dois cartões, fica no mesmo telemóvel): o WhatsApp Business, que passa a ser o contacto da página, das mensagens da app e do piloto, e depois o MB Way da conta do projeto (fase 2). Troca o `whatsapp` em `modelos/principal/config.json` antes de a página ir para o ar: assim o teu número pessoal nunca circula, e deixas de receber lá as mensagens do projeto.
- [ ] Criar a caixa de correio `ola@consultorioaberto.pt` (ou outra, e mudar `email` em `config.json`). É o contacto dos termos e dos avisos de privacidade, recebe os emails de teste do lançamento, e o Caddy usa-o para os certificados.
- [ ] Os teus dados em `modelos/principal/config.json`:
  - o teu nome, o NIF e a morada (`[O teu nome]`, `[O teu NIF]`, `[A tua morada]`). O aviso de privacidade identifica-te a quem se inscreve na lista, e a lei do comércio eletrónico (Decreto-Lei 7/2004, artigo 10.º, confirmado no texto da lei) manda que estes dados estejam acessíveis de forma fácil e direta: aparecem nos termos, no aviso de privacidade e no acordo de dados, e o rodapé de todas as páginas tem a ligação "Informação legal" para os termos. Se não quiseres a morada de casa à vista, confirma com o contabilista uma morada comercial (domiciliação);
  - o WhatsApp (`whatsapp`) tem o teu número pessoal, de propósito (decidido a 2/11/2026). É opcional: sem número, o "Envia-nos mensagem", o "Pedir ajuda" da app e o fim do `/comecar` abrem um email para o `email`, e o rodapé mostra só o email;
  - o `emailGoogle`: o de uma conta Google tua, que os clientes juntam como gestor do perfil no Google Maps (já está: `consultorioaberto.pt@gmail.com`, a conta do projeto, que serve também para a OVH, o serviço de email, o servidor e o Instagram);
  - o `fornecedorServidor`, se não ficares com a OVH (`OVH SAS (França)`), e o `fornecedorEmail`, se não ficares com a Brevo (`Brevo (França)`). Aparecem no aviso de privacidade (o do servidor também no acordo de dados).
- [ ] O servidor (`producao/LEIA-ME.md`, passos 1 a 7): na União Europeia, com o DNS, o Node, o Caddy e o código. O `.env.local` leva uma palavra-passe forte, um segredo novo, o `URL_PUBLICO`, chaves VAPID novas e o `ADMIN_EMAIL` (o email do projeto, para o código de reserva do painel).
- [ ] Com o servidor no ar, ligar os dois passos do painel (em Definições): a impressão digital ou o PIN do telemóvel e o do computador, e a app autenticadora como segunda forma. Guardar os 10 códigos de recuperação no gestor de palavras-passe, e ligar também a verificação em dois passos da conta Google do projeto (o código de reserva vai para lá).
- [ ] Validar o `Caddyfile` no servidor, com `caddy validate --config /etc/caddy/Caddyfile`, antes de ligar o Caddy. Ainda nunca foi validado.
- [ ] O envio de emails (passo 9): um serviço na União Europeia, os registos SPF e DKIM no DNS e os dados SMTP no `.env.local`. Sem ele, ninguém confirma a inscrição na lista. Se o plano do serviço tiver um limite diário, põe-no em `EMAIL_MAXIMO_POR_DIA`.
- [ ] Os alertas (passo 8) e as cópias fora do servidor (rclone, cifradas). Guarda as palavras-passe da cifra no gestor de palavras-passe: sem elas, as cópias não se abrem.
- [ ] Confirmar que `"preLancamento": true` está em `config.json` (já está): a página principal mostra a lista, e o `/comecar`, os pedidos e o diretório estão fechados.
- [ ] Inscrever-te tu na lista, no site já no ar, e confirmar que o email chega à caixa de entrada (e não ao spam).
- [ ] Confirmar no GitHub, no separador Actions, que os testes passam a cada `git push`.
- [ ] Antes de 11 de janeiro de 2027, quando a calculadora vai aos grupos do Facebook (semana 2 da campanha): pôr em `modelos/fiscal.json` os valores de 2027 (as taxas de IRS do Orçamento do Estado para 2027, em `irs.escaloes`, e o que mais mudar com o ano) e atualizar `verificado`. Hoje a calculadora usa as taxas de 2026, com a descida aprovada pelo Governo a 29/10/2026 (autorizada pela Lei n.º 64-B/2026). Pede ao Claude a verificação, com as fontes; o guia de quanto cobrar também a usa.

### Fase 1b: antes do piloto pago

Até 8 de janeiro de 2027: o piloto pago começa na semana 1 da campanha (a chamada a 7 de janeiro, os convites a 11), e a lei pede a atividade aberta antes de começares o trabalho (`pesquisa/17`, «O piloto pago»).

- [ ] Tudo o que é preciso para a atividade, a conta e os pagamentos, com o porquê e as fontes, está em `pesquisa/13-atividade-conta-e-pagamentos.md` (a lista de cima a baixo).
- [ ] Abrir atividade no Portal das Finanças (é grátis), antes de aceitares o primeiro pedido pago: a lei pede a declaração antes de começares a trabalhar, e não só antes de receberes (artigo 31.º do Código do IVA; a falta dá coima de 300 a 7.500 €, pelo artigo 117.º do RGIT). Regime simplificado, com a isenção de IVA do artigo 53.º. As faturas-recibo passam-se no próprio portal.
  - A atividade regista-se com um CAE (por exemplo, 62100, programação informática), e não com um código da tabela do artigo 151.º do CIRS: os serviços fora dessa tabela pagam IRS sobre 35% do que recebes (coeficiente 0,35), e os da tabela sobre 75%. Confirma o código com a AT ou com um contabilista antes de submeter.
  - Antes, confirma que o teu contrato de trabalho não tem cláusula de exclusividade.
  - Na previsão de faturação, a de janeiro a dezembro de 2027 (abaixo de 15.000 €, para a isenção de IVA e a dispensa de retenção na fonte).
- [ ] Depois de abrir atividade, registar o Consultório Aberto no Livro de Reclamações Eletrónico (livroreclamacoes.pt, grátis). Para um serviço só para profissionais, a obrigação é discutível, e o registo tira a dúvida (`pesquisa/06-revisao-juridica.md`, ponto 3).
- [ ] Abrir uma conta à ordem só para o projeto, num banco português (em teu nome: o Consultório Aberto é o nome da tua atividade, não uma empresa), com IBAN PT. Depois, pôr em `modelos/principal/config.json` o `iban` e o `titularIban` (o nome que aparece na transferência). Enquanto estiverem vazios, a página de aprovação diz que os dados de pagamento vão por email. A referência Multibanco e o MB Way vêm da Eupago (`pesquisa/13-atividade-conta-e-pagamentos.md`, ponto 3).
- [ ] (Opcional para o piloto: chegam a transferência e o MB Way.) A Eupago, depois de abrir a atividade: criar a conta a sério em eupago.pt (a de testes, em sandbox.eupago.pt, pode ser já), pôr no `.env.local` do servidor `EUPAGO_CHAVE` (a chave do canal) e `EUPAGO_URL=https://clientes.eupago.pt`, e no canal ligar "Receber notificação para um URL" com `https://consultorioaberto.pt/api/pagamentos/eupago`. Antes de abrir, fazer um pagamento de teste de ponta a ponta (uma referência e um MB Way) com a conta de testes.
- [ ] Confirmar a isenção de contribuições para a Segurança Social: nos primeiros 12 meses e, depois, por acumulares com o emprego. Confirma tudo isto com as Finanças ou com um contabilista.
- [ ] Antes do piloto pago, na primeira semana de janeiro, pedir ao Claude a revisão final dos textos legais, com a lei e as orientações em vigor nesse dia: os termos, o acordo de dados, o aviso de privacidade e os documentos para os pacientes (consentimento, contrato, aviso de privacidade e registo de tratamentos). Não há jurista: a decisão foi tua, e o Claude não é advogado (ver "Os textos legais, sem jurista", abaixo).
- [ ] Depois da revisão, decidir se tiras os avisos "Rascunho" e "Modelo por rever":
  - termos e acordo de dados: `termosRevistos` em `modelos/principal/config.json`;
  - documentos para os pacientes: `documentosRevistos` em `modelos/imprimir/config.json`. O consentimento informado e o contrato terapêutico já foram revistos a 2 de novembro de 2026, por serem os da ferramenta grátis (`pesquisa/06-revisao-juridica.md`); faltam o aviso de privacidade e o registo de tratamentos.

  O prazo para guardar os registos das consultas é de 5 anos depois do fim do acompanhamento: é o mínimo do Código Deontológico de 2024 (ponto 5.5).

- [ ] O plano de ausência (`producao/ausencia.md`): escolher a pessoa de confiança, ligar o acesso de emergência no gestor de palavras-passe e deixar-lhe a folha com o que fazer. Confirmar que o alerta chega ao telemóvel e que as cópias saem para fora do servidor.

### Fase 2: o lançamento

A data decide-se na semana 8 da campanha (22 a 28 de fevereiro de 2027), com os critérios de `pesquisa/17`: em março, para psicólogos, ou a 20 de abril.

- [ ] Confirmar os preços:
  - 199 € de entrada e 119 € por ano, finais (com o IVA incluído, se um dia for devido);
  - o preço de lançamento, 149 € e 99 € por ano, para quem confirmou a inscrição na lista e pede o site com o mesmo email nos 30 dias a seguir à abertura (`diasPrecoLancamento`). Fica sozinho no pedido; no painel, em "Outros", dá-se a quem usou outro email;
  - clínicas a 499 € e 249 € por ano, com até 5 profissionais, mais 30 € por ano por cada um a mais;
  - fundadores a 99 € e 79 € por ano (combina-se no painel, em cada cliente; os do piloto já vêm marcados);
  - 20 € de desconto por convite (`descontoConvite`).
- [ ] Mudar `"preLancamento"` para `false` em `config.json`, e pôr o dia de hoje em `"dataDoLancamento"` (por exemplo, `"2027-04-20"`): a página principal deixa a lista, abrem-se o `/comecar`, os pedidos e o diretório, e o preço de lançamento passa a acabar 30 dias depois (o painel diz o dia).
- [ ] No painel, em "Lista de lançamento": enviar um teste para ti e, depois, o email a toda a lista.
- [ ] Uns 10 dias depois, no mesmo sítio: o "Lembrete", para quem recebeu o email e ainda não pediu o site. E uns 3 dias antes do fim do preço de lançamento: "Os últimos dias do preço de lançamento". Cada um vai uma vez a cada pessoa, e as ligações têm origens próprias (`lista-lembrete` e `lista-ultimos-dias`), para veres em `/painel/origens` quantos pedidos trouxe cada um.


### Os textos legais, sem jurista

Os textos foram escritos e revistos ponto a ponto contra o RGPD, a Lei 58/2019, o Decreto-Lei 7/2004, o Código Deontológico da Ordem dos Psicólogos (2024), o regime da publicidade em saúde (Decreto-Lei 238/2015 e Regulamento da ERS 1058/2016) e o do livro de reclamações (Decreto-Lei 156/2005), mas não por um advogado. A revisão de 29 de outubro de 2026, com as fontes, está em `pesquisa/06-revisao-juridica.md`. O que te protege:

- **Os termos dizem que os documentos são modelos**, que não são aconselhamento jurídico e que o profissional os revê e adapta antes de usar. E limitam a tua responsabilidade ao que o cliente pagou em 12 meses (salvo dolo ou culpa grave).
- **Quem usa os documentos com os pacientes é o profissional**, que é o responsável pelos dados deles. O teu papel é o de subcontratante, só nas estatísticas dos sites (o acordo de dados).
- **Antes do piloto pago, a revisão final** (na fase 1b) apanha o que mudar na lei até lá.

O risco que fica é pequeno, mas existe: um erro num documento pode trazer uma queixa ou um diferendo com um cliente, e um erro no teu aviso de privacidade pode trazer uma queixa à CNPD. Se um dia faturares mais, ou um cliente reclamar, uma consulta de uma hora com um advogado, só para os documentos dos pacientes, é o passo seguinte.

### No primeiro perfil do Google Maps

- [ ] Confirmar que a categoria se chama mesmo "Psicólogo" e que o menu para juntar gestores é "Pessoas e acesso". Se não for, corrige em `modelos/site/profissoes.json` e em `src/componentes/app/GoogleMapsMeu.js`.

### Todos os anos

- [ ] Atualizar `modelos/fiscal.json` com o Orçamento do Estado: os escalões de IRS, o IAS, o mínimo de existência, o IRS Jovem e a Segurança Social da calculadora, as fontes e a data em `verificado`. O teste `calculadora` tem contas feitas à mão com os valores de 2026 e falha de propósito: refaz as contas com os valores novos.

### Mais tarde

- [ ] Quando houver mais movimento, passar do SQLite para PostgreSQL. Só muda `src/lib/base/bd.js`.

## Ainda não existe

- Aviso por email quando chega um pedido novo (há notificações no telemóvel, ver acima).
- Pagamentos online. Os pagamentos registam-se à mão no painel (ver acima).
