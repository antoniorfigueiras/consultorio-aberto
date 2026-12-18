# Pôr no ar, passo a passo: domínio, servidor, emails e redes sociais

Tudo o que é preciso para a página principal estar no ar com a lista de lançamento, e para as redes sociais estarem
prontas, **sem anúncio, de 17 a 23 de novembro de 2026** (antecipado a 10/11/2026, `pesquisa/17-avaliacao-e-plano.md`). As primeiras publicações saem no
arranque discreto, de 1 a 19 de dezembro, e a campanha vai de 4 de janeiro a 28 de fevereiro de 2027 (o calendário está em
`marketing/plano.md`).

**Mudado a 18/12/2026:** a divulgação só começa na 3.ª semana de janeiro. Até 17 de janeiro, não se publica nem se fala com ninguém de fora. O arranque passa para 18 de janeiro, com os posts 1, 2, 6 e 24, e a campanha para 18 de janeiro a 14 de março de 2027. As datas de dezembro e de janeiro deste guia ficam como registo: as atuais estão em `marketing/plano.md`.

**Podes fazer já** criar o Instagram com o nome `consultorioaberto` (passo 8), sem publicar nada, para ninguém o levar. O
domínio (passo 1) regista-se já, na semana de 10 a 16 de novembro, e o resto logo a seguir: o servidor só começa a custar quando o compras.

Os passos estão pela ordem certa: o domínio demora umas horas a "pegar", por isso vem primeiro. Os pormenores técnicos
do servidor estão em `app/producao/LEIA-ME.md`; aqui fica o caminho todo e o que esse guia não diz.

**O que fica para depois:** as Finanças, a conta do projeto e os textos legais fazem-se até 8 de janeiro de 2027, antes do piloto pago (a fase 1b da secção "Antes de ir para produção", em `app/README.md`). Os preços e o email à lista ficam para o lançamento, que se decide no fim de fevereiro (a fase 2).

**Regras para todas as contas:**
- **Usa sempre a conta do projeto,** `consultorioaberto.pt@gmail.com`. Nunca o teu email pessoal, nem nada da empresa onde trabalhas.
- **Ativa a verificação em 2 passos** em todas.
- **Guarda tudo num gestor de palavras-passe** (o Bitwarden é grátis): as palavras-passe e os códigos de recuperação.
- **Guarda as faturas** de tudo o que pagares, numa pasta.

## Quanto custa (confirma o preço na altura de comprar)

| O quê | Onde | Custo |
|---|---|---|
| Domínio `consultorioaberto.pt` | OVHcloud | cerca de 21 € no 1.º ano (16,99 € + IVA); depois, cerca de 16,50 € por ano (13,39 € + IVA) |
| Servidor (VPS) na União Europeia, com cópias de segurança | OVHcloud (VPS-1: 2 vCores, 4 GB de memória, 40 GB, uma cópia por dia incluída) | 4,69 € por mês (3,81 € + IVA), o preço a 10/11/2026. Não é «Alojamento web»: esse só corre PHP e WordPress, e a app precisa de Node |
| Caixa de correio `ola@consultorioaberto.pt` | OVHcloud (Zimbra Starter, incluída com o domínio) | 0 € (1 caixa de 15 GB); cada caixa a mais, 0,37 € por mês |
| Envio de emails da app (confirmações da lista) | Brevo (França) | 0 €, no plano grátis |
| Alertas quando o site cai | UptimeRobot ou Better Stack | 0 € |
| Cópias fora do servidor (opcional) | Ver `app/producao/LEIA-ME.md` | cerca de 4 € por mês |

**Total até ao lançamento:** cerca de 35 a 55 €.

## 1. Comprar o domínio e o servidor (OVHcloud) · cerca de 1 hora

Na OVHcloud fica tudo na mesma conta, com centros de dados em França (bom para o RGPD):
- o domínio `.pt`, com a caixa de correio incluída;
- o servidor;
- o editor de DNS.

1. **Cria a conta** em ovhcloud.com (versão portuguesa), com o email do projeto. Nos dados de faturação, pões os teus: és pessoa singular, ainda sem atividade aberta. Ativa a verificação em 2 passos.
2. **Regista o domínio:**
   - procura `consultorioaberto.pt` e compra 1 ano;
   - o titular és tu (nome, morada e NIF); o registador pede estes dados para o `.pt`;
   - **liga a renovação automática.** Perder o domínio é o pior que pode acontecer;
   - não compres extras: alojamento web, construtor de sites ou certificados. O servidor e o HTTPS já tratam disso.
3. **Cria uma chave SSH** no teu computador, se ainda não tens. No PowerShell: `ssh-keygen -t ed25519` e Enter a tudo. A chave pública fica em `C:\Users\<tu>\.ssh\id_ed25519.pub`.
4. **Encomenda o servidor:**
   - escolhe um VPS com pelo menos 2 GB de memória (o VPS-1 da OVH chega), com Ubuntu 24.04 LTS;
   - centro de dados em França;
   - junta a tua chave pública SSH;
   - **confirma que a cópia de segurança automática fica ligada** (no VPS-1 vem incluída uma por dia);
   - quando chegar o email de "servidor pronto", anota o IPv4 e, se tiver, o IPv6.

## 2. O DNS: todos os registos de uma vez

No painel da OVH, em **Domínios → consultorioaberto.pt → Zona DNS**:
- **Apaga primeiro** os registos A e AAAA de `@` e de `www` que lá estiverem (os da página "domínio estacionado"). Se ficarem, o HTTPS não arranca.
- **Depois cria os do site**, já. Os do email só se criam nos passos 3 e 4, porque é cada serviço que te dá os valores exatos.

| Para quê | Tipo | Nome | Valor |
|---|---|---|---|
| O site | A | `@` | o IPv4 do servidor |
| O site | A | `www` | o IPv4 do servidor |
| O site (se o servidor tiver IPv6) | AAAA | `@` e `www` | o IPv6 do servidor |
| A caixa `ola@` (passo 3) | MX | `@` | os servidores de email da OVH (com o domínio e o email na OVH, costumam ficar feitos sozinhos) |
| A caixa `ola@` (passo 3) | TXT | `@` | o SPF da OVH (`v=spf1 include:… ~all`) |
| A caixa `ola@` (passo 3) | TXT | o nome que a OVH indicar | a chave DKIM da OVH, se o painel do email a oferecer |
| O envio de emails (passo 4) | TXT | `@` | o código da Brevo (`brevo-code:…`) |
| O envio de emails (passo 4) | CNAME ou TXT | os nomes que a Brevo indicar | a chave DKIM da Brevo |
| As duas coisas | TXT | `_dmarc` | `v=DMARC1; p=none; rua=mailto:ola@consultorioaberto.pt` |

**Cuidados:**
- **Só pode haver um registo SPF** (o TXT que começa por `v=spf1`). Se a Brevo também te pedir um, junta os dois `include:` no mesmo registo; nunca cries dois. A Brevo normalmente não pede SPF, só o código e o DKIM.
- **Copia os valores exatamente** como cada serviço os mostra: são únicos para o teu domínio.
- **O DMARC manda para o `ola@` uns relatórios automáticos** (anexos `.zip` ou `.xml`, uns por dia). Não tens de os ler: cria no webmail um filtro que os guarde numa pasta.
- **Para confirmar o site,** no PowerShell: `nslookup consultorioaberto.pt` tem de mostrar o IP do servidor. Pode demorar de minutos a umas horas.

## 3. A caixa de correio `ola@consultorioaberto.pt` (incluída no domínio da OVH) · 20 minutos

É o contacto público: aparece nos termos e nos avisos de privacidade, recebe os teus testes da lista e é o email do Caddy para os certificados.

Cada domínio novo registado na OVH traz uma caixa de correio Zimbra Starter:
- 15 GB, guardados em França;
- webmail;
- funciona nas apps de email do telemóvel e do computador (IMAP).

1. **Cria o endereço:** no painel da OVH, em **Web Cloud**, abre a parte do email (Zimbra). A caixa incluída com o domínio já lá está, à espera de um endereço. Cria `ola@consultorioaberto.pt`, com uma palavra-passe forte guardada no gestor. A oferta é só para domínios novos registados na OVH; se não a encontrares, pergunta ao suporte da OVH.
2. **Confirma os registos do email:** em **Zona DNS**, tem de haver os MX a apontar para a OVH e um TXT a começar por `v=spf1`. Com o domínio e o email na OVH, costumam ficar feitos sozinhos. Se faltar algum, cria-o com os valores que o painel do email mostrar.
3. **No telemóvel,** junta a conta à app de email que já usas (a do iPhone, a do Android ou a do Gmail), com os dados IMAP do guia "configurar o email" da OVH.
4. **Escreve a assinatura:**

   > Consultório Aberto · Sites para psicólogos · consultorioaberto.pt

5. **Testa:** envia um email do Gmail do projeto para `ola@` e responde de volta.

**Plano B:** se a caixa incluída não aparecer, usa o Zoho Mail grátis, em zoho.eu (5 GB, só no browser e na app do Zoho). Os MX, o SPF e o DKIM passam a ser os que o Zoho indicar.

## 4. O envio de emails da app (Brevo) · 20 minutos

A app envia a confirmação da inscrição na lista. Sem isto, ninguém consegue confirmar, e a lista não serve.

1. **Cria a conta** em brevo.com, com o email do projeto.
2. Em **Remetentes e domínios → Domínios**, junta `consultorioaberto.pt`.
3. **Cria no DNS da OVH os registos que a Brevo mostrar** (o código e o DKIM) e o DMARC do passo 2, e carrega em "Verificar".
4. Em **Remetentes**, junta `ola@consultorioaberto.pt` e confirma-o (chega um email ao `ola@`).
5. Em **SMTP e API**, gera uma chave SMTP. Anota o servidor, a porta (587), o utilizador e a chave: vão para o `.env.local` do servidor, no passo 5.
6. **O limite do plano grátis** é de 300 emails por dia. No `.env.local`, fica `EMAIL_MAXIMO_POR_DIA=250`.
   - Esse limite só conta o email do lançamento e os lembretes. Os 50 que sobram ficam para as confirmações e os links de acesso desse dia.
   - O resto do lançamento sai sozinho nos dias seguintes.

## 5. O servidor e a app · 1 a 2 horas

1. **Confirma os teus dados** em `app/modelos/principal/config.json`. O nome, o NIF, a morada e o WhatsApp já lá estão, e aparecem nos termos e nos avisos de privacidade.
2. **Se mudaste alguma coisa,** faz commit e `git push` antes de continuar. O servidor vai buscar o código ao GitHub e só leva o que lá estiver.
3. **Segue `app/producao/LEIA-ME.md`, do passo 2 ao 7** (o passo 1 já está feito). Os comandos estão todos lá.
4. **Preenche o `.env.local` do servidor**, sempre com valores novos (nunca os do teu computador):
   - `ADMIN_PALAVRA_PASSE`: uma palavra-passe forte, guardada no gestor;
   - `SESSAO_SEGREDO` e as chaves `VAPID_PUBLICA` e `VAPID_PRIVADA`, geradas com os comandos do passo 5 do guia;
   - `URL_PUBLICO=https://consultorioaberto.pt`;
   - `VAPID_CONTACTO=mailto:ola@consultorioaberto.pt`;
   - os do envio de emails (passo 9 do guia), com os dados da Brevo: `EMAIL_SMTP_HOST`, `EMAIL_SMTP_PORTA=587`, `EMAIL_SMTP_UTILIZADOR`, `EMAIL_SMTP_PALAVRA_PASSE`, `EMAIL_REMETENTE="Consultório Aberto <ola@consultorioaberto.pt>"` e `EMAIL_MAXIMO_POR_DIA=250`.
5. **No passo 6, o `caddy validate` tem de acabar em `Valid configuration`.** O `Caddyfile` nunca foi validado, por isso é aqui que se vê pela primeira vez. Se der erro, mostra-o ao Claude tal como aparece.
6. **No fim,** `https://consultorioaberto.pt/api/saude` tem de responder `"ok":true`.

## 6. Alertas e cópias de segurança · 20 minutos

1. **Alertas** (`app/producao/LEIA-ME.md`, passo 8):
   - cria uma conta grátis no UptimeRobot ou no Better Stack, com o email do projeto;
   - cria um monitor do tipo **Keyword** para `https://consultorioaberto.pt/api/saude`, que avisa quando não aparecer `"ok":true`;
   - os avisos vão para `ola@` e para a app do serviço no telemóvel.
2. **Cópias:** confirma que as cópias automáticas da OVH estão ligadas. As cópias fora do servidor (cifradas, com o rclone) são opcionais, mas recomendadas: estão em "Cópias de segurança", no mesmo guia. Guarda a palavra-passe da cifra no gestor: sem ela, as cópias não abrem.

## 7. Confirmar, antes de divulgar

- [ ] `https://consultorioaberto.pt` abre com o cadeado. `www.consultorioaberto.pt` também abre.
- [ ] A página principal mostra "Abrimos em breve" e a lista, e o `/comecar` está fechado. Para isso, `"preLancamento"` tem de estar a `true` em `app/modelos/principal/config.json` (já está).
- [ ] Inscreves-te na lista com um email teu e **o email de confirmação chega à caixa de entrada, e não ao spam.** Carregas no link e ficas confirmado.
- [ ] Em mail-tester.com, testas os dois envios, e as duas notas ficam com 9 ou mais:
  - um email escrito no `ola@`;
  - a confirmação da lista (inscreve na lista o endereço que o site te der).
- [ ] O painel (`/painel`) entra com a palavra-passe nova.
- [ ] A calculadora (`/quanto-cobrar`), o consentimento grátis e o site de exemplo abrem no telemóvel.
- [ ] No GitHub, no separador Actions, os testes passam.
- [ ] Antes de 11 de janeiro, quando a calculadora vai aos grupos: a calculadora já tem os valores de 2027, com as taxas de IRS do Orçamento do Estado para 2027 (está na fase 1 de `app/README.md`).
- [ ] O alerta funciona: no UptimeRobot, carrega em "Testar notificação".

## 8. As redes sociais (a "semana 0" de `marketing/plano.md`)

Tudo com as contas do projeto. Nunca a partir da tua conta pessoal, e nunca escrevas aos teus contactos (está em `marketing/primeiros-100.md`).

### Instagram · 30 minutos

1. **Cria uma conta nova** na app do Instagram com o **email** do projeto (não com o número de telefone).
   - Se a app abrir na tua conta pessoal: Perfil → menu → Adicionar conta → Criar nova conta.
   - Se perguntar se queres pôr a conta nova no Centro de Contas da tua conta pessoal, ou entrar nas duas com os mesmos dados, diz que não.
2. **Nome de utilizador:** `consultorioaberto` (ou o mais parecido que estiver livre).
3. **Quando a app pedir para "encontrar contactos", ligar ao Facebook ou sincronizar contactos, toca sempre em "Ignorar" ou "Agora não".** É isso que evita que a conta seja sugerida aos teus contactos.
4. **Muda para conta profissional:** Definições e atividade → Tipo de conta e ferramentas (em "Para profissionais") → Mudar para conta profissional → Empresa. Os nomes dos menus mudam de vez em quando; se não os encontrares, procura "profissional" na pesquisa das definições.
   - **Categoria:** "Produto/serviço", ou a mais próxima de "sites".
   - **Contacto:** só o email `ola@consultorioaberto.pt`, sem telefone.
   - **"Ligar a uma página de Facebook":** escolhe "Ignorar" por agora.
5. **Edita o perfil** (os textos estão em `marketing/plano.md`, "O perfil"):
   - **Nome:** Consultório Aberto · Sites para psicólogos
   - **Fotografia:** `marketing/imagens/perfil-instagram.png`
   - **Bio:**

     > Sites para psicólogos, prontos em 48 horas, feitos para as regras da profissão e com as vagas sempre certas. Abrimos em breve: entra na lista 👇

   - **Ligações:** "Entra na lista", com `https://consultorioaberto.pt/?de=instagram`, e "Calculadora: quanto cobrar", com `https://consultorioaberto.pt/quanto-cobrar?de=instagram`.
6. **Ativa a verificação em 2 passos:** Definições e atividade → Centro de Contas → Palavra-passe e segurança → Autenticação de dois fatores.
7. **Os destaques** ("Lista", "O que inclui" e "Perguntas") só se criam com stories já publicadas.
   - No arranque discreto (1 a 19 de dezembro), publica uma story com a ligação da lista e guarda-a no destaque "Lista". A story 6 (a contagem decrescente) fica para quando houver data de lançamento.
   - Os outros dois enchem-se com as stories das semanas seguintes.
8. **Antes de 14 de dezembro, prepara** a lista de 30 contas para seguir:
   - psicólogos portugueses com 2 000 a 20 000 seguidores;
   - núcleos de estudantes de psicologia;
   - espaços que alugam consultórios à hora;
   - a Ordem dos Psicólogos.

### Página de Facebook · 20 minutos

**Uma coisa que não dá para contornar:** o Facebook só deixa criar páginas a partir de um perfil pessoal verdadeiro.
- Um perfil com um nome inventado, só para o projeto, vai contra as regras do Facebook. Costuma acabar bloqueado, e a página com ele.
- Por isso, a página cria-se a partir do teu perfil.

Mesmo assim:
- **o teu nome não aparece** como dono da página (a "transparência da página" só mostra o país de quem a gere);
- **o que a página publica não aparece** no teu perfil nem chega aos teus amigos, a não ser que os convides.

1. No Facebook (computador): Menu → Páginas → **Criar nova página**.
   - **Nome:** Consultório Aberto
   - **Categoria:** "Site" ou "Serviço de design web" (a mais próxima)
   - **Biografia:** a mesma do Instagram
2. **Quando pedir para "Convidar amigos", salta** ("Agora não" ou "Ignorar"). Nunca convides ninguém.
3. **Imagens:** a de perfil é `marketing/imagens/perfil-instagram.png` e a capa é `marketing/imagens/capa-facebook.png`.
4. **Dados da página:**
   - **site:** `https://consultorioaberto.pt/?de=facebook`;
   - **email:** `ola@consultorioaberto.pt`;
   - **sem telefone;**
   - **nome de utilizador:** `consultorioaberto`.
5. **Botão de ação:** "Inscrever-se" ou "Saber mais", com a ligação `https://consultorioaberto.pt/?de=facebook`.
6. **Ligar ao Instagram é opcional.**
   - Se o Facebook te pedir para juntar o Instagram ao Centro de Contas do teu perfil pessoal, não juntes. Assim, o Instagram nunca é sugerido aos teus amigos.
   - Liga-os só a partir das definições da página, se der.
   - Se não der sem o Centro de Contas, deixa as duas separadas e publica em cada uma.
7. **Nos grupos de psicólogos** (a partir da semana 2), escolhe sempre **interagir como a página**. Os grupos que não aceitam páginas ficam de fora.

### O primeiro dia e os seguintes

- **No arranque discreto (1 a 19 de dezembro),** publica os posts 1, 2 e 6, de seguida: quem chega encontra um perfil com conteúdo. As imagens estão em `marketing/posts/` e os textos em `marketing/posts.md`.
- **A partir daí,** 15 minutos por dia, como em `marketing/primeiros-100.md`:
  - seguir, até 20 contas por dia (o Instagram trava as contas novas que seguem muita gente de repente);
  - comentar com utilidade;
  - responder;
  - mandar as mensagens de parceria, sempre a partir do @consultorioaberto.
- **Cada ligação leva o seu `?de=`.** No painel, em "Lista de lançamento" e em "Origens", vês de onde vem cada inscrito.

## 9. Depois: o piloto pago e o lançamento

Até 8 de janeiro de 2027, a fase 1b de "Antes de ir para produção", em `app/README.md` (a atividade, a conta e os textos legais, antes do piloto pago). O lançamento decide-se no fim de fevereiro (`pesquisa/17`).

Está tudo na fase 2 de "Antes de ir para produção", em `app/README.md`:
- abrir atividade nas Finanças, antes de aceitares o primeiro pedido pago (a lei pede-a antes de começares a trabalhar, e não só antes de receberes);
- o registo no Livro de Reclamações Eletrónico;
- confirmar os preços;
- a revisão final dos textos legais, uma semana antes;
- `preLancamento` a `false` e o dia do lançamento em `dataDoLancamento`;
- o email do lançamento à lista e, depois, os lembretes.
