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

## 1. Feito a 6/11/2026 (`lib/acesso.js`, teste `acesso`)

- **O link do painel** serve uma vez e vale 7 dias. Antes, valia até se criar outro.
- **O link pedido por email** serve uma vez e vale meia hora.
- **Abrir um link** leva à página «Entrar» (`/meu/entrar/confirmar`), e só o toque em «Entrar» o gasta. O WhatsApp, o Gmail e o Outlook abrem os links sozinhos (para a pré-visualização ou para os verificar), e assim não os gastam.
- **Colar o link na app instalada** entra logo, porque é a própria pessoa.
- **Cada aparelho fica registado** (só um resumo da chave e uma descrição, como «iPhone · Safari»). Quando entra um aparelho novo e já havia outro, o profissional recebe uma notificação e um email, com o que fazer se não foi ele.
- **Na app, a secção «Segurança»** mostra os aparelhos e tem «Terminar sessão nos outros aparelhos». Fecha as outras sessões, e este aparelho fica com uma sessão nova.
- **Um link novo criado no painel** continua a terminar as sessões abertas.
- **O link de «Enviar para aprovação»** continua a valer até ao envio seguinte, enquanto o site não estiver publicado. Também passa pela página «Entrar».

## 2. A seguir: entrar com Face ID ou impressão digital (passkeys)

- **Na primeira entrada,** a app propõe «Entrar com Face ID ou impressão digital da próxima vez». O telemóvel guarda uma passkey, e o servidor guarda só a chave pública.
- **Depois,** no ecrã de entrada: «Entrar com Face ID». Funciona na app instalada no iPhone, que hoje obriga a colar o link, porque a app instalada não fica com a sessão do Safari.
- **Sem a passkey,** há um código de 6 algarismos por email, que se escreve na própria app. É mais prático do que colar um link.
- **Na secção «Segurança»,** a lista das passkeys, para as apagar.
- **Testes:** com um autenticador virtual do Chrome, no browser dos testes.

## 3. Depois: o painel com dois passos

O painel dá acesso a todos os clientes, por isso é o mais sensível.
- **A entrada passa a pedir** a palavra-passe e uma passkey (ou um código de uma app como o Google Authenticator).
- **Há uma forma de recuperar o acesso:** códigos de recuperação, guardados por ti, e uma variável no servidor para emergências.

## Para o profissional e para a clínica, quando pagam

Depois de pagar e de o site ir para o ar, recebem uma mensagem clara:
1. **O link de entrada,** que serve uma vez e vale 7 dias, e o que fazer depois: instalar a app no ecrã principal e ligar as notificações.
2. **Na app,** a sugestão de ativar o Face ID ou a impressão digital (no passo 2).
3. **Noutro aparelho,** um link ou um código por email, sempre no ecrã de entrada da app.
