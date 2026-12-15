# A agenda e as marcações: guardar ou não os dados dos pacientes

Escrito a 6 de novembro de 2026, a partir de duas perguntas:

- **«A agenda está muito manual e dá demasiado trabalho.»** É aí que podemos ganhar mais clientes.
- **«Não devíamos passar a receber os dados dos pacientes?»** Não guardar dados pode ser só uma forma de contornar o problema. Será que nos beneficia, e será que o profissional quer saber disso?

Este documento compara os caminhos, o que cada um custa e o que exige, e acaba com uma recomendação por fases. Não é
parecer jurídico: antes de guardar dados de pacientes, a consulta a um advogado de proteção de dados faz parte do plano
(ver 6). As fontes estão no fim.

## A resposta curta

**Decidido a 6 de novembro de 2026:** segue-se a recomendação (ver 9).

**Recomendo não guardar dados de pacientes antes do lançamento,** e fazer até lá uma agenda sem dados muito boa.

**A agenda sem dados tira quase todo o trabalho manual:**
- o horário da semana, preenchido uma vez;
- as horas livres no site, sozinhas;
- o Google Calendar a tirar as horas ocupadas;
- um toque quando não há Google.

**A marcação completa** (o paciente marca e recebe lembretes, e nós guardamos o nome e o contacto) fica preparada **como extra pago**. Entra quando houver três coisas:
- clientes a pedi-la;
- a tua proteção (um advogado, um seguro e, de preferência, uma sociedade);
- a segurança técnica.

O mais cedo possível, no outono de 2027, em vez de 2028.

**As razões, por ordem de peso:**

1. **Em nome individual, respondes com o teu património.** Abres a atividade como trabalhador independente: uma fuga de dados de saúde, uma coima ou um pedido de indemnização é contigo, não com uma empresa. A pesquisa 07 já juntava a agenda à sociedade unipessoal e a um seguro de ciber-riscos.
2. **O trabalho manual resolve-se sem dados.** O que cansa hoje é juntar as horas uma a uma e tirá-las depois de marcadas. Isso desaparece com o horário da semana e o calendário. A marcação completa só poupa o resto: a resposta no WhatsApp, os lembretes e as desmarcações.
3. **A base é a mesma nos dois caminhos.** Sem o horário da semana e a ligação ao calendário, a marcação completa deixava marcar horas já ocupadas por telefone ou ao vivo. Nada do que se fizer agora se deita fora.
4. **O profissional quer menos trabalho; «sem dados» importa pouco à maioria.** A Doctoralia guarda tudo e é muito usada, por isso guardar dados não afasta clientes. Mas também não os traz: o que traz clientes é a frase «as tuas horas livres aparecem sozinhas». Na psicologia, o primeiro contacto por mensagem tem valor: muitos psicólogos preferem falar antes de aceitar alguém.
5. **O tempo até 20 de abril.**
   - A revisão final dos textos legais é até 25 de março, e o piloto é em março.
   - Guardar dados de saúde agora juntava a isso o advogado, a avaliação de impacto, um acordo de dados novo, o seguro e a segurança técnica.
   - Tudo isto a 5 meses do lançamento, e com o teu emprego.

## 1. O problema de hoje

Na app, cada hora livre junta-se à mão (o dia, a hora e onde; até 20, nos próximos 90 dias). Depois de a marcar, o
profissional tem de voltar e carregar em «Já está marcado» (`app/src/componentes/HorariosLivres.js`). Nas clínicas, as
horas são da clínica, não de cada profissional. O campo «Horário» é texto livre, escrito à parte.

**O resultado:** quase ninguém vai manter isto em dia, e um site com horas que já não existem é pior do que um site sem
horas.

**Os passos de cada marcação, para o profissional:**

| Passo | Hoje | Agenda sem dados (proposta) | Marcação completa (mais tarde) |
|---|---|---|---|
| Pôr as horas livres no site | À mão, todas as semanas | Uma vez: o horário da semana | Uma vez |
| O paciente pede | WhatsApp com a mensagem escrita | WhatsApp com a hora certa já escrita | No site, com o nome e o contacto |
| Confirmar | Responder no WhatsApp | Responder no WhatsApp | Um toque na app (ou sozinho) |
| Tirar a hora do site | À mão, na app | Sozinho (Google) ou um toque | Sozinho |
| Escrever na agenda | À mão | À mão (é o que tira a hora, com o Google) | Sozinho, no calendário dele |
| Lembrar o paciente | À mão, se lembrar | O paciente guarda no calendário dele (ver 5) | Sozinho, por email (e SMS, se quiser) |
| Desmarcações | Pelo WhatsApp | Pelo WhatsApp | O paciente desmarca sozinho |

## 2. O que o profissional quer

- **Menos trabalho com as marcações:** não ter de manter horas em dia nem andar em mensagens para trás e para a frente.
- **Menos faltas:**
  - os lembretes reduzem as faltas;
  - numa revisão de estudos em hospitais, as faltas desceram cerca de um terço;
  - noutros estudos, o efeito do SMS sozinho foi pequeno;
  - os resultados variam com o sítio e com a forma de lembrar.
- **Ser encontrado e contactado a qualquer hora:**
  - os dados da Doctoralia (do Brasil, com 255 milhões de visitas) dizem que um terço dos pacientes prefere marcar fora do horário de trabalho;
  - com o pedido pelo WhatsApp, o paciente pode escrever às 23h, e o profissional responde de manhã.
- **Não ter problemas com os dados:** é ele o responsável pelo tratamento dos dados dos pacientes. A maioria não pergunta onde ficam, desde que seja legal. Alguns psicólogos perguntam, pelo dever de sigilo.

**O que isto quer dizer:** vende-se «menos trabalho» e não «sem dados». A frase «Não guardamos dados dos teus pacientes» fica como argumento secundário, bom para os psicólogos.

## 3. Os caminhos possíveis

| Caminho | Trabalho do profissional | Dados de pacientes connosco | O que exige de nós | Veredicto |
|---|---|---|---|---|
| A. Como está (horas à mão) | Muito | Não | Nada | Não serve |
| B. Horário da semana e um toque | Pouco: um toque por marcação | Não | Só código | **Sim, já** |
| C. B e o Google Calendar (só livre/ocupado) | Quase nenhum, para quem usa o Google | Não (só as horas ocupadas do profissional, sem nomes) | Código e a verificação da Google (grátis) | **Sim, já** (a verificação a partir de fevereiro) |
| D. Marcação completa no site | Quase nenhum, e com lembretes | **Sim**: nome, contacto e hora | Advogado, acordo de dados novo, avaliação de impacto, seguro, sociedade, segurança técnica | **Sim, mais tarde**, como extra pago, com os sinais da secção 6 |
| E. A página de marcações grátis da Google | Pouco | Ficam na Google, na conta do profissional | Pouco | Não: nas contas grátis, os lembretes são pagos, e a Google só oferece o acordo de tratamento de dados nas contas Workspace (pagas). Não é sítio para dados de saúde. Quem quiser, já pode pôr o link em «Link de marcação online» |
| F. Ler o calendário pelo endereço iCal secreto | Quase nenhum | Recebíamos os títulos das marcações (muitas vezes, o nome do paciente) | Pouco | Não: recebíamos muito mais do que precisamos. O livre/ocupado da Google dá só as horas |

## 4. Guardar os dados dos pacientes: o que implica

**Porque são dados de saúde:** o simples facto de alguém marcar uma consulta de psicologia, de nutrição ou de fisioterapia diz alguma coisa sobre a saúde dessa pessoa. São dados de categoria especial (artigo 9.º do RGPD), com as regras mais exigentes.

**O que passávamos a ter de fazer:**

- **No papel:**
  - um acordo de dados novo com cada profissional (artigo 28.º). O de hoje diz que as mensagens dos pacientes «vão diretamente para ti, sem passarem pelo Consultório Aberto»;
  - o aviso de privacidade de cada site com a marcação;
  - os termos;
  - o registo das atividades de tratamento.
- **A avaliação de impacto (artigo 35.º):**
  - é obrigatória quando há dados de saúde em grande escala;
  - com poucos clientes, talvez não seja, mas a lista da CNPD (Regulamento 1/2018) junta outros casos com dados de saúde;
  - recomendo fazê-la de qualquer forma: é um documento curto que eu escrevo e tu revês, e mostra cuidado se um dia alguém perguntar.
- **A segurança (artigo 32.º):**
  - os dados das marcações numa base à parte e cifrada;
  - entrada com dois passos no painel, e o painel sem mostrar os dados dos pacientes;
  - o registo de quem vê o quê;
  - as cópias de segurança cifradas (hoje vão para fora sem dados de pacientes);
  - apagar cada marcação no dia a seguir à consulta.
- **As fugas de dados (artigo 33.º):** avisar a CNPD em 72 horas, com um procedimento escrito antes de precisar dele.
- **Os subcontratantes:** o serviço de email e o de SMS passam a ver dados de pacientes (quem, quando e com quem). Têm de estar na União Europeia, ou ter as garantias do RGPD.
- **Para ti:**
  - uma consulta com um advogado de proteção de dados;
  - um seguro de responsabilidade e de ciber-riscos;
  - de preferência, uma sociedade unipessoal, para não responderes com o teu património.
  
  Os três custos são a pedir orçamento. A sociedade traz também o contabilista todos os meses.

**O risco que fica:** uma fuga com a lista de pacientes de um psicólogo acabava com a confiança no projeto. Guardar só
o mínimo e apagar logo a seguir à consulta reduz muito o que se pode perder: em cada momento, só as marcações das
próximas semanas.

## 5. A proposta para o lançamento: a agenda sem dados

**O protótipo:** `pesquisa/agenda/prototipo.html` (abre-se com duplo clique). Tem os três telemóveis ligados entre si: a app, o site e o telemóvel do profissional, com a notificação e o ecrã da Google. Dá para um profissional e para uma clínica.

**O profissional:**

- **O horário da semana, preenchido uma vez.** Por exemplo, às terças e quintas, das 14h às 19h, no consultório, e às sextas, das 9h às 13h, online.
  - Com a duração da consulta e um intervalo, o site mostra sozinho as horas das próximas 2 a 3 semanas.
  - As horas são calculadas no próprio site, como já acontece com as que passam, que saem sozinhas.
  - O campo «Horário» passa a vir daqui.
- **As férias e as faltas:**
  - o aviso que já existe tira os dias de férias;
  - «Fechar este dia» trata de uma falta, num toque.
- **Nas clínicas,** cada profissional tem o seu horário, e o paciente escolhe primeiro com quem quer a consulta (ou «o mais cedo possível»).
- **Com o Google Calendar ligado** (opcional), as horas ocupadas saem do site sozinhas.
  - Usa a autorização «só livre/ocupado» da Google: nunca vemos nomes, títulos nem notas.
  - Funciona no Android e no iPhone com o calendário ligado a uma conta Google; não funciona só com o iCloud nem com a agenda de papel.
- **Sem o Google:**
  - quando alguém toca numa hora do site, chega à app a notificação «Pediram terça, 4 de março, às 15h. Ficou marcado?»;
  - «Sim» tira a hora do site;
  - enquanto não responde, a hora fica escondida 24 horas;
  - para as marcações por telefone, há «Ocupado» na lista da semana.

**O paciente:**

- Escolhe a hora no site, e o WhatsApp abre com a mensagem pronta: a hora, o sítio, se é a primeira consulta e para quem. O pedido em 3 toques já existe.
- **Um lembrete sem passar por nós:**
  - quando o profissional confirma, a app dá-lhe a mensagem de confirmação para colar no WhatsApp, com um link «Guardar no calendário»;
  - o link abre o site do profissional, e é o telemóvel do paciente que cria o evento, com um lembrete na véspera;
  - a data e a hora vão no link e nunca chegam ao nosso servidor.

**A verificação da Google:**
- O que é preciso: um formulário, a política de privacidade, o domínio confirmado e um vídeo a mostrar o uso. É grátis, mas pode levar semanas.
- Antes de ser verificada, a app só aceita até 100 pessoas de teste, e a ligação expira ao fim de 7 dias. Serve para desenvolver, não para clientes.
- O pedido só pode sair com a página no ar (26 de fevereiro). Por isso, o Google entra no lançamento se a verificação chegar a tempo, ou logo a seguir. A parte sem o Google funciona sem isso.

**No papel:** o acordo de dados e o aviso de privacidade passam a dizer que lemos as horas ocupadas do calendário do
profissional, sem nomes nem títulos, só para o site não mostrar horas ocupadas. Entra na revisão de 25 de março.

## 6. A marcação completa, mais tarde

**O produto** é o que estava na pesquisa 07, fase 3, com uma diferença: o profissional escolhe se confirma cada pedido.
- **A marcação:** o paciente escolhe a hora e deixa o nome e o contacto, nada sobre o motivo.
- **A confirmação:** o profissional escolhe entre «Confirmo eu cada pedido» (o normal na psicologia, onde o primeiro contacto conta) e «Marca logo» (mais comum na fisioterapia e na nutrição).
- **Os lembretes:**
  - a confirmação e o lembrete na véspera vão por email;
  - o SMS é uma opção paga, porque cada mensagem custa uns 4 cêntimos.
- **Desmarcar:** o paciente desmarca sozinho, e a hora volta ao site.
- **A agenda do profissional:** as marcações entram no calendário dele.
- **Os dados:** tudo se apaga no dia a seguir à consulta.

**O preço:** um extra, como estava na pesquisa 07, de 60 a 90 € por ano.
- Com o site, fica muito abaixo da Doctoralia (384 a 744 € por ano, ver 7).
- Abaixo também da agenda 24agenda (cerca de 180 € por ano).
- Ajuda a subir a média por cliente.

**Os sinais para avançar (os três):**

1. **A procura:**
   - nas respostas da lista («O que te tira mais tempo no consultório?», em `/painel/lancamento`), as marcações e as faltas estão no topo;
   - pelo menos 3 dos 5 do piloto dizem que usavam e que pagavam;
   - ou 10 clientes pedem-na nos primeiros meses.
2. **A proteção:** a consulta ao advogado feita, o seguro contratado e a decisão sobre a sociedade tomada.
3. **A segurança técnica pronta** (ver 4), com a avaliação de impacto escrita.

**As datas:**
- se os sinais aparecerem até ao verão de 2027, a marcação completa entra no outono (fase 2 da pesquisa 07);
- se não, fica para 2028, como estava.

## 7. O mercado

| Quem | O que dá | Quanto custa |
|---|---|---|
| Doctoralia (Portugal) | Perfil no diretório, marcação online, lembretes, e no Plus a teleconsulta e o pagamento | Starter 32 €, Plus 42 €, VIP 62 € por mês, com contrato anual (384 a 744 € por ano) |
| 24agenda (português) | Marcações online, lembretes por email e SMS, faturação | 15 € por mês até 5 profissionais, mais 6 € por cada um (página em inglês, a confirmar) |
| Google Calendar, marcações | Uma página de marcação grátis numa conta pessoal; os lembretes por email e mais páginas só nas contas pagas | 0 € (sem lembretes) |
| Calendly | Grátis com um tipo de consulta; os lembretes no plano pago | 0 € ou ~10 € por mês |
| Consultório Aberto, hoje | O site, a app, as vagas, o pedido em 3 toques e o diretório | 149 € de entrada e 99 € por ano (lançamento) |

**O que isto mostra:**
- os profissionais pagam por marcações e lembretes: a Doctoralia vive disso, e do diretório;
- o nosso ano inteiro custa menos do que três meses da Doctoralia. A agenda sem dados reforça o «sem mensalidade», e a marcação completa como extra continua barata.

## 8. Como validar, sem gastar

- **A pergunta da lista,** que já existe: contar quantas respostas falam de marcações, faltas ou agenda.
- **O piloto (março e abril de 2027).** Três perguntas a cada um:
  1. Como marcas hoje, e quanto tempo te leva por semana?
  2. Quantas faltas tens por mês?
  3. Se o paciente marcasse sozinho e recebesse um lembrete, usavas? Pagavas mais 60 a 90 € por ano?
- **Na app, depois do lançamento,** um botão «Quero marcação online quando existir», que guarda só o interesse do profissional. Conta os pedidos sem prometer datas.

## 9. As decisões (6 de novembro de 2026)

1. **A agenda sem dados entra no lançamento,** como na secção 5. Por esta ordem:
   - o horário da semana e as horas livres sozinhas;
   - o toque «Ficou marcado?» e «Ocupado»;
   - as clínicas com um horário por profissional;
   - a confirmação com «Guardar no calendário»;
   - o Google Calendar.
2. **A verificação da Google:** fazes tu o pedido, com a conta do projeto, quando a página estiver no ar (26 de fevereiro). Eu preparo os textos e o guião do vídeo (secção 10).
3. **A marcação completa** fica como extra pago, com os sinais da secção 6. Até lá, os sites continuam sem guardar dados de pacientes.
4. **A agenda é opcional** (6/11/2026). Cada profissional escolhe na app, e numa clínica cada profissional tem a sua forma. Há três formas de marcar:
   - **«Pelo contacto»,** por omissão: o botão «Marcar consulta» abre o WhatsApp com as perguntas, ou liga, como hoje, sem nada para gerir;
   - **«Com horas livres no site»:** a agenda nova;
   - **«Na minha agenda online»:** o link para a Doctoralia, o Calendly ou outra, que já existe.

   O `/comecar` não pergunta nada sobre a agenda, para continuar em 3 minutos. Quem não a usa não recebe notificações nem lembretes dela. Está no protótipo (capturas 02, 16 e 17).

**O que já está na app (6/11/2026):**
- a escolha «Como te marcam consulta?»;
- o horário da semana de cada pessoa (numa clínica, um por pessoa da equipa), com as horas calculadas sozinhas;
- «Ocupada» e «Fechar este dia»;
- os dias do aviso e «Sem vagas» a tirar as horas;
- no site, até 8 horas, com o nome de quem dá a consulta numa clínica;
- a publicação diária dos sites com agenda;
- as pedidas que voltam ao site depois de 24 horas (`lib/agenda/agenda.js`, `componentes/app/HorarioMeu.js`, teste `agenda`). Desde 10/11/2026, já não voltam sozinhas: ficam fora do site até o profissional responder («Não, volta ao site» devolve-a), com um lembrete ao fim de 24 horas sem resposta.

**Feito depois, no mesmo dia:**
- a hora tocada no site fica pedida e sai do site até o profissional responder, com um lembrete ao fim de 24 horas (`lib/agenda/pedidas.js`; até 10/11/2026, voltava sozinha ao fim de 24 horas);
- a notificação «Ficou marcado?», com os botões «Sim, tirar do site» e «Ainda não»;
- a mensagem de confirmação, enviada pelo WhatsApp sem precisarmos do número do paciente;
- a página «A sua consulta» (`marcado.html`), que guarda a consulta no calendário do paciente, com um lembrete na véspera, e monta-se no telemóvel dele.

**Feito a 6/11/2026, depois** (teste `agenda`, no browser):
- **numa clínica, «Com quem?»** por cima das horas: «O mais cedo possível» (as primeiras 8 de todos) e cada pessoa da equipa (as suas, até 8). O site leva até 8 horas de cada pessoa; sem scripts, vêem-se as primeiras 8 de todos;
- **tocar numa hora** abre o pedido em 3 toques só com o que falta: se é a primeira consulta e para quem (o dia, a hora, o sítio e com quem já estão escolhidos). O WhatsApp abre com a mensagem da hora e as respostas («… Gostava de o marcar. Seria uma primeira consulta, para uma criança.»). A hora só fica pedida quando o WhatsApp abre, e não ao abrir as perguntas. «Prefiro escrever a mensagem» abre o WhatsApp com a mensagem da hora;
- pelo caminho, as terras com artigo: «no Porto», «na Maia» (e não «em Porto»), nos sites, no diretório e no `/comecar` (`lib/textos/cidades.js`).

**Falta:** o Google Calendar, a partir de janeiro (secção 10).

**As vagas: «Não mostrar» feito a 6/11/2026** (teste `vagas`). Antes eram quase obrigatórias:
- o `/comecar` pergunta-as;
- o site mostra sempre o selo, e sem resposta fica «Aceito novos pacientes»;
- a app pede, de 30 em 30 dias, para confirmar se continuam certas, também no resumo da semana.

Passou a haver uma quarta escolha, «Não mostrar» («Prefiro não mostrar» no `/comecar`), a juntar a «Aceito novos pacientes», «Poucas vagas» e «Sem vagas». Com ela:
- o site fica sem selo;
- não há lembretes;
- não entra nas listas de «colegas com vagas».

Por omissão, continua «Aceito novos pacientes».

## 10. A verificação da Google, explicada

**O que é:** quando uma app pede a alguém acesso a dados da conta Google dessa pessoa, a Google quer saber antes quem é a app e para que quer os dados. No nosso caso, os dados são as horas ocupadas do calendário. A verificação é esse controlo, feito uma vez para a app inteira, e não por cliente.

**O que o profissional vê, depois de verificada:**
1. Na app, carrega em «Ligar o meu Google Calendar».
2. Abre o ecrã da Google: «O Consultório Aberto quer ver a disponibilidade nos seus calendários».
3. Carrega em «Permitir».

A partir daí, as horas ocupadas saem do site sozinhas. Pode desligar quando quiser, na app ou na conta Google.

**Sem a verificação:**
- **Em modo de teste:** só funciona para as pessoas que juntarmos à mão (até 100), e a ligação deixa de funcionar ao fim de 7 dias. Serve para eu programar e para tu experimentares com o teu calendário, não para clientes.
- **Publicada sem verificação:** a Google mostra o aviso «A Google não verificou esta app», que assusta qualquer pessoa, e só deixa entrar 100 pessoas novas no total.

**O que a Google pede:**

| O quê | Quem | Notas |
|---|---|---|
| Um projeto na Google Cloud, com o ecrã de autorização (o nome, o logótipo, o site, a política de privacidade e a autorização «só livre/ocupado») | Tu, com a conta do projeto; eu dou os passos (uns 15 minutos) | Grátis. Daqui saem as duas chaves que vão para o `.env.local` |
| A página principal no domínio, a explicar o que a app faz | Já existe; vai para o ar a 26 de fevereiro | Não pode ser só uma página de entrada |
| A política de privacidade no mesmo domínio, a dizer o que fazemos com os dados da Google | Eu escrevo, tu revês | Só as horas ocupadas, sem nomes nem títulos; não guardamos, não partilhamos, não usamos para publicidade |
| Provar que o domínio é nosso, na Google Search Console | Tu | Serve também para o Google (pesquisa) mostrar bem o site, e para ver como o encontram |
| A justificação: porque é precisa esta autorização e não uma menor | Eu escrevo | É a mais pequena que existe para isto |
| Um vídeo: o ecrã da Google com a autorização e as horas a sair do site | Tu gravas o ecrã, com o meu guião (uns 2 minutos) | No YouTube, como «não listado» |

**Quanto custa e quanto demora:**
- **O custo:** é grátis. A auditoria de segurança paga só se exige às autorizações «restritas» (como ler o Gmail). A do calendário deve ser «sensível», e o painel da Google mostra a classificação quando se cria o projeto.
- **A demora:** a Google não dá prazo. Pode pedir mudanças por email, e cada volta leva dias. Conta com algumas semanas.

**E se a Google demorar ou recusar:** a agenda funciona na mesma, com o horário da semana e o toque «Ficou marcado?». O Google é um extra, para quem o usa.

**O que fazes tu, e quando:**
- [ ] **Janeiro de 2027:** criar o projeto na Google Cloud com a conta do projeto (consultorioaberto.pt@gmail.com), com os meus passos. Pôr-te como pessoa de teste, para experimentares com o teu calendário.
- [ ] **26 de fevereiro de 2027** (com a página no ar):
  - confirmar o domínio na Google Search Console;
  - gravar o vídeo;
  - enviar o pedido de verificação.
- [ ] **Depois:** responder aos emails da Google, se pedirem alguma coisa.

## 11. Vale a pena para o negócio? (avaliado a 6/11/2026)

A pergunta: a agenda nova atrai pessoas, faz o negócio valer mais, e deixa subir os preços? As contas usam o plano dos
15.000 € da pesquisa 07: 73 clientes em 2027 (22 no lançamento, 45 de maio a dezembro e 6 clínicas).

**Atrai pessoas? Algumas, mas não é o que as traz.**

- **O que traz clientes** continua a ser não ter site (ou ter um parado), o preço, os 3 dias e as regras da profissão. A agenda é a razão para nos escolherem a nós e não um construtor de sites, uma agência ou ficar como estão: é a diferença que se mostra em 10 segundos («84 toques por semana passam a 0»).
- **Onde pesa mais:**
  - nas clínicas, onde a receção perde mais tempo e há várias agendas;
  - na nutrição e na fisioterapia, onde se marca mais vezes.
- **Onde pesa menos:** na psicologia, onde o primeiro contacto conta e muitos só abrem vagas de vez em quando.
- **Não tira clientes à Doctoralia:** quem lá está paga sobretudo para ser encontrado. Mas a quem não quer pagar 32 a 62 € por mês, damos as horas livres no site sem mensalidade.
- **Sem prova ainda:**
  - um exemplo: se subir a compra no lançamento de 12% para 14% da lista, são mais 3 a 4 clientes, uns 500 €;
  - a prova vem do piloto e da pergunta da lista.

**O negócio vale mais? Sim, sobretudo porque os clientes ficam.**

- **O dinheiro a sério está nas renovações** (pesquisa 07). Se os 73 clientes renovassem todos, eram cerca de 8.900 € por ano:
  - 6 fundadores a 79 €;
  - 16 a 99 €;
  - 45 a 119 €;
  - 6 clínicas a 249 €.
- **Cada 10 pontos de renovação valem uns 900 € por ano,** e somam-se de ano para ano.
- **Um site que não se abre é posto em causa quando chega a anuidade:** «para que pago isto?». Uma agenda que se usa todas as semanas passa a ser uma ferramenta de trabalho, e é a melhor defesa da renovação. Hoje a app abre-se quando mudam as vagas; com a agenda, abre-se a cada marcação.
- **Prepara o extra pago:** a marcação completa, de 60 a 90 € por ano (secção 6). Se 30% dos 73 a quiserem, a 75 €, são uns 1.650 € por ano, sem mexer no preço do site.

**Subir os preços? Em 2027, não. Mais tarde, com provas.**

- **Os preços estão prometidos:** o de lançamento (149 € e 99 €) e o normal (199 € e 119 €) estão nas peças do Instagram e na lista. Mudá-los antes de abrir estraga a confiança.
- **Sem clientes, opiniões nem renovações medidas,** subir é um palpite. A meta de 2027 precisa de clientes (73), não de preço, e é o limite da isenção de IVA.
- **A melhor subida é o extra:** a quem quer mais, sem afastar quem entra.
- **Quando rever:** em janeiro de 2028, com a renovação e o uso da agenda medidos.
  - Por exemplo, 229 € e 139 € por ano para os clientes novos, e os antigos mantêm o preço.
  - Mesmo assim, fica muito abaixo da Doctoralia (384 a 744 € por ano) e de uma agência.
  - Nas clínicas, a agenda por profissional dá valor ao profissional a mais, e os 30 € por ano podem ser revistos primeiro.

**O que medir, para decidir com números:**
- quantos clientes preenchem o horário na primeira semana;
- quantas vezes por semana abrem a app;
- quantos ligam o Google;
- os toques em «Quero marcação online»;
- quantos renovam ao fim de 12 meses.

**A conclusão:** vale a pena fazer a agenda, mais para os clientes ficarem e para a venda se fazer com facilidade do que para trazer pessoas novas sozinha. Os preços ficam em 2027; a receita por cliente cresce com o extra e, a partir de 2028, com preços revistos com provas.

## 12. Uma primeira conversa, em vez das horas todas (ideia de 16/11/2026, para depois do piloto)

Uma avaliação de fora propôs que o site mostre só horas para **uma primeira conversa de 15 minutos**, por telefone ou videochamada, que o psicólogo define uma vez (por exemplo, 3 por semana), em vez de todas as horas livres.

- **Porque faz sentido:** muitos psicólogos preferem falar antes de aceitar alguém, e há muito menos horas para manter atualizadas.
- **Como se faria:** como uma opção a mais em «Como te marcam consulta?», ao lado do contacto, das horas no site e da agenda online. A agenda serve como está (o horário, as horas pedidas, «Ficou marcado?»): mudam a duração (15 minutos) e o texto no site («uma primeira conversa por telefone ou videochamada»).
- **Na nutrição e na fisioterapia faz menos sentido:** por isso é uma opção, e não a substituição das horas.
- **Quando se decide:** depois do piloto. Mede-se quantos dos 5 ligam as horas no site e quantos as mantêm ao fim de 3 semanas. Se forem poucos, esta é a resposta natural.

## Fontes

- [Doctoralia Portugal: preços dos planos](https://pro.doctoralia.com/pt/preco)
- [Shelf: ferramentas para psicólogos (2026), com os preços da Doctoralia em Portugal](https://shelf.pt/blog/ferramentas-para-psicologos)
- [24agenda: preços](https://www.24agenda.com/?locale=en)
- [Google: comparar as funcionalidades pagas das marcações](https://support.google.com/calendar/answer/16287038)
- [Google: as marcações no Google Calendar](https://support.google.com/calendar/answer/11608416)
- [Google Calendar API: escolher as autorizações (inclui «só livre/ocupado»)](https://developers.google.com/workspace/calendar/api/auth?hl=pt-br)
- [Google: a verificação das apps (OAuth)](https://support.google.com/cloud/answer/13463073)
- [Google: o que se pede às autorizações sensíveis](https://support.google.com/cloud/answer/13464321)
- [Google: as apps não verificadas (o aviso e o limite de 100 pessoas)](https://support.google.com/cloud/answer/7454865)
- [Google: o OAuth 2.0 (a ligação de 7 dias em modo de teste)](https://developers.google.com/identity/protocols/oauth2)
- [Unified.to: a verificação de uma app do Google Calendar (fonte secundária)](https://docs.unified.to/skills/google-calendar-oauth-app/SKILL.md)
- [Calendly e Cal.com: o que dão os planos grátis (fonte secundária)](https://koalendar.com/blog/calcom-vs-calendly)
- [BMC Health Services Research (2023): intervenções para reduzir as faltas, 61 estudos](https://doi.org/10.1186/s12913-023-10059-9)
- [JAMIA: lembretes e faltas, revisão rápida](https://api.crossref.org/works/10.1093%2FJAMIA%2FOCAC242)
- [Medicina S/A: o perfil do paciente digital, dados da Doctoralia no Brasil](https://medicinasa.com.br/perfil-paciente-doctoralia/)
- [Sent.dm: o preço do SMS em Portugal](https://sent.dm/resources/portugal-sms-pricing)
- [CNPD, Regulamento 1/2018: a lista de tratamentos sujeitos a avaliação de impacto (no Diário da República)](https://diariodarepublica.pt/dr/detalhe/anuncio/136-2018-115917147)
- [Abreu Advogados: a lista da CNPD explicada](https://abreuadvogados.com/en/knowledge/publications/articles-en/list-of-personal-data-processing-activities-subject-to-a-data/)
- [Lei n.º 58/2019, que aplica o RGPD em Portugal](https://diariodarepublica.pt/dr/detalhe/lei/58-2019-123815982)
