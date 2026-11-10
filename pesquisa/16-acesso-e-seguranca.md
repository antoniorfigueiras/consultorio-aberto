# O acesso às apps e a segurança

Escrito a 6 de novembro de 2026. Decidiu-se reforçar a segurança sem palavras-passe e de forma prática para o
profissional e para a clínica, a começar no momento em que pagam e recebem o acesso à app.

## Porque não palavras-passe

Uma palavra-passe não era mais segura do que um link:
- as pessoas repetem-nas;
- quem se esquece recupera-a pelo email, por isso o email continuava a ser a chave;
- passávamos a guardar palavras-passe que é preciso proteger.

O caminho é outro: links que servem uma vez, avisos de aparelhos novos e, a seguir, as passkeys (Face ID ou impressão
digital).

## 1. Feito a 6/11/2026 (`lib/acesso/acesso.js`, teste `acesso`)

- **O link do painel** serve uma vez e vale 7 dias. Antes, valia até se criar outro.
- **O link pedido por email** serve uma vez e vale meia hora.
- **Abrir um link** leva à página «Entrar» (`/meu/entrar/confirmar`), e só o toque em «Entrar» o gasta. O WhatsApp, o Gmail e o Outlook abrem os links sozinhos (para a pré-visualização ou para os verificar), e assim não os gastam.
- **Colar o link na app instalada** entra logo, porque é a própria pessoa.
- **Cada aparelho fica registado** (só um resumo da chave e uma descrição, como «iPhone · Safari»). Quando entra um aparelho novo e já havia outro, o profissional recebe uma notificação e um email, com o que fazer se não foi ele.
- **Na app, a secção «Segurança»** mostra os aparelhos e tem «Terminar sessão nos outros aparelhos». Fecha as outras sessões, e este aparelho fica com uma sessão nova.
- **Um link novo criado no painel** continua a terminar as sessões abertas.
- **O link de «Enviar para aprovação»** continua a valer até ao envio seguinte, enquanto o site não estiver publicado. Também passa pela página «Entrar».

## 2. Feito a 6/11/2026: entrar com Face ID ou impressão digital (passkeys)

Feito em `lib/acesso/passkeys.js` (com a biblioteca @simplewebauthn), em `componentes/entrar/passkeysNoBrowser.js` e no teste `passkeys`, que usa um autenticador virtual do Chrome. O código por email está em `app/api/meu/codigo`: tem 6 algarismos, serve uma vez, vale meia hora e deixa de servir ao fim de 5 tentativas erradas. O ecrã de entrada mostra, por esta ordem, o Face ID, o código por email e o colar do link. No topo da app, um convite: «Da próxima vez, entra com Face ID».

- **Na primeira entrada,** a app propõe «Entrar com Face ID ou impressão digital da próxima vez». O telemóvel guarda uma passkey, e o servidor guarda só a chave pública.
- **Depois,** no ecrã de entrada: «Entrar com Face ID». Funciona na app instalada no iPhone, que hoje obriga a colar o link, porque a app instalada não fica com a sessão do Safari.
- **Sem a passkey,** há um código de 6 algarismos por email, que se escreve na própria app. É mais prático do que colar um link.
- **Na secção «Segurança»,** a lista das passkeys, para as apagar.
- **Testes:** com um autenticador virtual do Chrome, no browser dos testes.

## 3. Feito a 6/11/2026: o painel com dois passos (`lib/acesso/doisPassos.js`, teste `dois-passos`)

O painel dá acesso a todos os clientes, por isso é o mais sensível. Liga-se em **Definições → Entrar com dois passos**; enquanto estiver desligado, o Início do painel lembra-te (no servidor).

- **A palavra-passe já não chega:** certa, abre só o «meio caminho» (um cookie de 5 minutos) para o segundo passo. O painel continua fechado.
- **O segundo passo, com o que estiver ligado:**
  - **a impressão digital, o rosto ou o PIN** do aparelho (uma chave de acesso, como as passkeys da app). Não precisa de Face ID: serve a impressão digital do Android, o PIN do telemóvel ou o Windows Hello do computador. Ativa-se uma vez em cada aparelho;
  - **o código de uma app autenticadora** (Google Authenticator ou Microsoft Authenticator, grátis): lê-se o código QR uma vez, e a app mostra um código novo a cada 30 segundos, mesmo sem rede. Cada código só serve uma vez;
  - **um código por email, de reserva:** 6 algarismos para o `ADMIN_EMAIL` (o email do projeto), que vale 10 minutos e deixa de servir ao fim de 5 tentativas erradas. Para não ficares de fora, mas só é seguro se a conta Google do projeto tiver a verificação em dois passos;
  - **um código de recuperação:** 10 códigos (como `abcd-efgh`) dados quando se liga a primeira forma, cada um serve uma vez. Gerar novos desativa os antigos.
- **Em emergência** (sem o telemóvel, sem os códigos e sem o email): `CONSULTORIO_SEM_DOIS_PASSOS=sim` no `.env.local` do servidor desliga o segundo passo até se tirar. Quem tem acesso ao servidor já tem acesso a tudo, por isso não abre nenhuma porta nova.
- **Recomendação:** a chave no telemóvel e no computador, a app autenticadora como segunda forma, e os códigos de recuperação no gestor de palavras-passe.

## Para o profissional e para a clínica, quando pagam (feito a 6/11/2026: `lib/acesso/boasVindas.js`, teste `boas-vindas`)

Quando o site vai para o ar pela primeira vez (no painel, «Publicar»), a app dá as boas-vindas sozinha:
- **Um link de entrada novo,** que serve uma vez e vale 7 dias. Não fecha a sessão que o cliente já tinha aberta na app (da aprovação): a marca das sessões passou a ser só a versão, que muda com «Criar link» no painel e com «Terminar sessão nos outros aparelhos».
- **A mensagem,** por email (se estiver ligado) e numa notificação (se a app já as tiver ligadas). No painel, em «Acesso do cliente», fica «Enviar as boas-vindas por WhatsApp» e «Copiar a mensagem». Diz que o site está no ar, com o endereço, e os passos, por esta ordem (a que funciona no iPhone, onde a app instalada não fica com a sessão do Safari, mas a chave serve nas duas, e as notificações só funcionam na app instalada):
  1. abrir o link e tocar em «Entrar»;
  2. ativar a impressão digital ou o rosto;
  3. instalar a app no ecrã principal (no Android, o botão «Instalar»; no iPhone, Partilhar → Adicionar ao ecrã principal);
  4. abrir a app pelo ícone e ligar as notificações.

  Noutro aparelho, ou com o link fora do prazo, pede-se um código por email no ecrã de entrada.
- **Na app, «Põe a app pronta»** (`componentes/app/AppPronta.js`): no topo, com o site no ar, os mesmos passos neste aparelho, cada um com o seu botão e marcado quando está feito. No primeiro mês, o título é «O teu site está no ar». Some quando está tudo feito, ou com «Fechar» (só nesse aparelho). Substitui o convite da chave, que fica para antes de o site estar no ar.
- **Os textos** falam da impressão digital, do rosto ou do PIN, e não só do Face ID, porque muitos telemóveis Android não o têm.

## Os textos legais (feito a 6/11/2026, teste `legal`)

O que mudou com a entrada sem palavras-passe e com a agenda, para os textos dizerem só o que a app faz:

- **O aviso de privacidade** (`modelos/principal/privacidade.html`):
  - os dados: os aparelhos (o tipo e o browser, a primeira e a última entrada), a chave pública da impressão digital, do rosto ou do PIN (a impressão digital e o rosto nunca saem do telemóvel), e só um resumo dos links e dos códigos;
  - o fundamento: o contrato e o interesse legítimo em proteger a conta;
  - os prazos: os aparelhos sem entradas há um ano apagam-se sozinhos (a tarefa diária `apagarAcessosAntigos`, que apaga também os códigos e os links por email fora do prazo); as chaves ficam até se apagarem na app;
  - os emails da app (o código, as boas-vindas, o aviso de um aparelho novo) e os cookies da entrada: a sessão (180 dias), o aparelho (2 anos) e o desafio da chave (5 minutos), necessários e sem consentimento; e o que a app guarda só no browser;
  - as horas pedidas nos sites: recebemos só a hora e com quem é.
- **O acordo de tratamento de dados** (`acordo-dados.html`): as horas pedidas (só a hora e com quem é, até o profissional responder, o IP só em memória, até 4 por hora), a página «A sua consulta» (os dados vão na parte da ligação que o browser não envia) e, nas medidas de segurança, a entrada sem palavras-passe, os avisos de aparelho novo e o painel com dois passos. **Por isso, os dois passos do painel têm de estar ligados antes de abrir** (está na lista da fase 1 do README).
- **Os termos** (`termos.html`, «O que te cabe a ti»): guardar o acesso ao email e ao telemóvel, não reenviar os links e terminar a sessão num aparelho perdido.
- **O aviso de privacidade de cada site** (`lib/sites/privacidade.js`): só nos sites com horas livres, o que acontece ao tocar numa hora e a página «A sua consulta».
- **O registo de tratamentos para imprimir** (`modelos/imprimir/registo-tratamentos.html`): as horas pedidas, nas estatísticas do site.
- **A data** dos textos passou a 6 de novembro de 2026 (`config.json`, que é também a versão dos termos aceites nos pedidos).

Ficam para a revisão final dos textos legais, antes do lançamento, como o resto da `pesquisa/06-revisao-juridica.md`.
