# Pôr o Consultório Aberto no ar

Tudo corre num servidor só:

```
Internet ──► Caddy (HTTPS, portas 80 e 443)
               ├── consultorioaberto.pt ──────► app Next.js (127.0.0.1:3000) ──► dados/ (base de dados e fotografias)
               └── joanasilva.pt, … ──────────► publicar/dominios/<domínio>/ (ficheiros estáticos)
```

- **O Caddy** recebe tudo o que vem da internet e pede e renova sozinho os certificados HTTPS, também os dos domínios dos clientes.
- **A app** só escuta dentro do servidor. Da internet, só se chega a ela pelo Caddy.
- **Os sites dos clientes com domínio próprio** são ficheiros estáticos que o Caddy serve diretamente. Se a app parar, continuam no ar.

| Ficheiro | Para quê |
|---|---|
| `Caddyfile` | Configuração do Caddy. Vai para `/etc/caddy/Caddyfile` |
| `consultorio-aberto.service` | Mantém a app a correr e arranca-a com o servidor |
| `consultorio-copia.service` e `.timer` | Cópia de segurança todos os dias às 03:30 |
| `copia-de-seguranca.mjs` | O script da cópia de segurança |
| `atualizar.sh` | Põe no servidor a versão nova da app |

Os comandos abaixo são para correr no servidor, como `root`. Onde aparece `IP_DO_SERVIDOR`, escreve o IP do teu servidor.

## Antes de começar

- **O domínio `consultorioaberto.pt`**, registado num registador de domínios `.pt`.
- **Um servidor virtual (VPS)** com Ubuntu 26.04 LTS (ou 24.04) e pelo menos 2 GB de memória (a compilação da app precisa). Escolhe um fornecedor com centros de dados na União Europeia, por causa do RGPD (por exemplo, a OVH, com o VPS-1 num centro de dados em França: tem 4 GB e uma cópia de segurança diária incluída). Liga as cópias de segurança automáticas do fornecedor: copiam o disco todo e salvam-te se perderes o servidor.
- **Uma chave SSH** no teu computador. Se ainda não tens, cria-a no PowerShell com `ssh-keygen -t ed25519` e carrega no Enter a todas as perguntas.
- **Acesso ao repositório** no GitHub.

Faz também a lista "Antes de ir para produção", no `README.md` da app.

## 1. Criar o servidor e apontar o domínio

1. Cria o servidor com Ubuntu 26.04 LTS (ou 24.04) e a tua chave SSH (sem palavra-passe). Anota o IPv4 e, se tiver, o IPv6.
2. No registador do domínio, cria estes registos no DNS:

   | Tipo | Nome | Valor |
   |---|---|---|
   | A | `@` | o IPv4 do servidor |
   | A | `www` | o IPv4 do servidor |
   | AAAA | `@` | o IPv6 do servidor (se tiver) |
   | AAAA | `www` | o IPv6 do servidor (se tiver) |

   Apaga os outros registos A e AAAA de `@` e de `www`, como os da página "domínio estacionado" do registador. Se ficarem, o Caddy não consegue o certificado.
3. As mudanças no DNS demoram de minutos a umas horas. Para confirmar, no PowerShell: `nslookup consultorioaberto.pt`. Tem de aparecer o IP do servidor.

## 2. Preparar o servidor

No PowerShell do teu computador:

```
ssh root@IP_DO_SERVIDOR
```

Na OVH, o Ubuntu não deixa entrar como `root`: entra com `ssh ubuntu@IP_DO_SERVIDOR` e passa a `root` com `sudo -i`.

E já no servidor:

```
apt update && apt upgrade -y
apt install -y git ufw
ufw allow OpenSSH
ufw allow 80/tcp
ufw allow 443
ufw enable
```

A firewall deixa entrar só o SSH e a web. A porta 443 fica aberta em TCP e em UDP (o Caddy usa HTTP/3). O Ubuntu instala sozinho as atualizações de segurança.

## 3. Instalar o Node 24 e o Caddy

```
curl -fsSL https://deb.nodesource.com/setup_24.x | bash -
apt install -y nodejs
node -v
```

O `node -v` tem de mostrar `v24.…`.

```
apt install -y debian-keyring debian-archive-keyring apt-transport-https curl
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | tee /etc/apt/sources.list.d/caddy-stable.list
chmod o+r /usr/share/keyrings/caddy-stable-archive-keyring.gpg
chmod o+r /etc/apt/sources.list.d/caddy-stable.list
apt update
apt install -y caddy
```

Se algum destes comandos falhar, os mais recentes estão em [caddyserver.com/docs/install](https://caddyserver.com/docs/install) (secção Debian, Ubuntu).

## 4. Criar o utilizador da app e trazer o código

A app corre com um utilizador só seu, `consultorio`, sem acesso ao resto do servidor. O Caddy entra no grupo dele para poder ler os sites publicados.

```
adduser --system --group --home /home/consultorio consultorio
mkdir /srv/consultorio-aberto
chown consultorio:consultorio /srv/consultorio-aberto
chmod 750 /srv/consultorio-aberto
usermod -aG consultorio caddy
```

O servidor precisa de uma chave para ler o repositório no GitHub (uma "deploy key", só de leitura):

```
sudo -u consultorio mkdir -p -m 700 /home/consultorio/.ssh
sudo -u consultorio ssh-keygen -t ed25519 -N "" -C "servidor consultorio-aberto" -f /home/consultorio/.ssh/id_ed25519
cat /home/consultorio/.ssh/id_ed25519.pub
```

No GitHub, abre o repositório, vai a **Settings → Deploy keys → Add deploy key**, cola a linha que o último comando mostrou e grava sem marcar "Allow write access". Depois, no servidor:

```
sudo -u consultorio git clone git@github.com:antoniorfigueiras/consultorio-aberto.git /srv/consultorio-aberto
```

Da primeira vez, pergunta se confias no `github.com`. Confirma que a impressão digital (fingerprint) é uma das que o GitHub publica em [docs.github.com](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/githubs-ssh-key-fingerprints) e escreve `yes`.

## 5. Configurar a app

```
cd /srv/consultorio-aberto/app
sudo -u consultorio mkdir -m 700 dados copias
sudo -u consultorio npm ci
sudo -u consultorio cp .env.exemplo .env.local
chmod 600 .env.local
```

As pastas `dados` (base de dados e fotografias) e `copias` e o `.env.local` só podem ser lidos pelo utilizador `consultorio`.

Gera um segredo para a sessão e as chaves das notificações:

```
node -e "console.log(require('crypto').randomBytes(36).toString('base64url'))"
sudo -u consultorio npx web-push generate-vapid-keys
```

Abre o `.env.local` com `sudo -u consultorio nano .env.local` e preenche:

| Linha | Valor |
|---|---|
| `ADMIN_PALAVRA_PASSE` | Uma palavra-passe forte e nova, diferente da do teu computador |
| `ADMIN_EMAIL` | `consultorioaberto.pt@gmail.com` (tira o `#`): recebe o código de reserva do painel |
| `URL_PUBLICO` | `https://consultorioaberto.pt` (tira o `#` do início da linha) |
| `SESSAO_SEGREDO` | O segredo gerado pelo primeiro comando |
| `VAPID_PUBLICA` e `VAPID_PRIVADA` | As chaves do segundo comando (Public Key e Private Key) |
| `VAPID_CONTACTO` | `mailto:` e o teu email |

Para gravar no `nano`: Ctrl+O, Enter e Ctrl+X.

**Guarda uma cópia do `.env.local` num gestor de palavras-passe.** Não entra nas cópias de segurança. Sem ele, se tiveres de montar outro servidor, os clientes precisam de links de acesso novos e as notificações têm de ser ativadas outra vez.

Por fim, compila a app:

```
sudo -u consultorio npm run build
```

## 6. Ligar tudo

```
cp producao/consultorio-aberto.service producao/consultorio-copia.service producao/consultorio-copia.timer /etc/systemd/system/
systemctl daemon-reload
systemctl enable --now consultorio-aberto consultorio-copia.timer
systemctl status consultorio-aberto
```

O `status` tem de dizer `active (running)`. Para sair, carrega em `q`.

```
cp producao/Caddyfile /etc/caddy/Caddyfile
caddy validate --config /etc/caddy/Caddyfile
systemctl restart caddy
```

O `validate` tem de acabar em `Valid configuration`. O email no início do `Caddyfile` é o da conta com que o Caddy pede os certificados: se quiseres outro, troca-o com `nano /etc/caddy/Caddyfile`.

Abre https://consultorioaberto.pt. A primeira visita demora uns segundos, enquanto o Caddy pede o certificado.

## 7. Confirmar que está tudo bem

1. Entra no painel, em https://consultorioaberto.pt/painel/, instala-o no telemóvel e ativa as notificações (as do teu computador não passam para aqui).
2. Carrega em "Enviar um teste". A notificação tem de chegar ao telemóvel. Podes também fazer um pedido de teste em `/comecar`: chega outra notificação, e depois apagas o cliente no painel (em "Cancelar o serviço").
3. Faz uma cópia de segurança agora, para ver se funciona:

   ```
   systemctl start consultorio-copia
   journalctl -u consultorio-copia -n 5
   ```

   Tem de aparecer "Cópia feita em …". No painel, em "Cópias de segurança", aparece quando foi a última.

## 8. Ser avisado quando alguma coisa falha

O endereço `https://consultorioaberto.pt/api/saude` responde `"ok":true` quando a app, a base de dados e o disco estão bem, e dá erro (503) quando não. Um serviço de alertas grátis consulta-o de 5 em 5 minutos e avisa-te se falhar:

1. Cria uma conta no [UptimeRobot](https://uptimerobot.com) (ou noutro serviço igual, como o Better Stack).
2. Cria um monitor do tipo **Keyword**, com o endereço `https://consultorioaberto.pt/api/saude` e a palavra `"ok":true`, para avisar quando a palavra **não** aparecer.
3. Cria outro, do tipo **HTTP(s)**, para o site de um cliente com domínio próprio. Os sites com domínio são servidos pelo Caddy sem passar pela app, por isso convém vigiá-los à parte.
4. Instala a app do serviço no telemóvel, ou escolhe o email, para receberes os alertas.

As cópias de segurança não fazem parte do alerta: a idade da última aparece em `/api/saude` e no painel, que fica a vermelho se passarem 36 horas.

## 9. Emails (lista de lançamento e links de acesso)

A app envia três tipos de email: a confirmação de quem se inscreve na lista de lançamento, o email do dia do lançamento (que envias no painel) e o link novo que o psicólogo pede no ecrã de entrada da app, se perdeu o acesso. Sem o envio de emails, a lista de lançamento não funciona: ninguém consegue confirmar a inscrição.

1. Cria uma conta num serviço de envio de emails com servidores na União Europeia (por exemplo, a Brevo ou a Mailjet, ambas em França). Os planos grátis chegam para estes emails.
2. No serviço, junta o domínio `consultorioaberto.pt` como remetente. Ele dá-te registos para pores no DNS do domínio (SPF, DKIM e, às vezes, DMARC). Sem eles, os emails vão parar ao spam.
3. Copia do serviço os dados SMTP (servidor, porta, utilizador e palavra-passe) para o `.env.local` do servidor:
   ```
   EMAIL_SMTP_HOST=...
   EMAIL_SMTP_PORTA=587
   EMAIL_SMTP_UTILIZADOR=...
   EMAIL_SMTP_PALAVRA_PASSE=...
   EMAIL_REMETENTE="Consultório Aberto <ola@consultorioaberto.pt>"
   EMAIL_MAXIMO_POR_DIA=250
   ```
   Na porta 587, a app só envia depois de cifrar a ligação. `EMAIL_MAXIMO_POR_DIA` é o limite diário do plano do serviço (os grátis andam pelos 200 a 300): o email do lançamento nunca passa dele, e o resto sai sozinho nos dias seguintes.
4. Reinicia a app: `systemctl restart consultorio-aberto`.
   Na Brevo, o primeiro envio falha com `525 5.7.1 Unauthorized IP address`: em «SMTP e API», em «Endereços IP não autorizados», aparece o IP do servidor, e é preciso autorizá-lo (o ✓ na linha dele). Depois disso, os emails saem sem reiniciar nada.
5. Experimenta: inscreve-te na lista de lançamento, na página principal, e confirma que o email chega à caixa de entrada (e não ao spam). Se não chegar, vê `journalctl -u consultorio-aberto -n 50`: os erros de envio aparecem lá.

## Quando um cliente tem domínio próprio

Há duas formas. Nas duas, o domínio fica em nome do cliente: se um dia sair, leva o domínio, os textos e as fotografias (o desenho do site fica connosco).

### O domínio tratado por nós (30 € por ano, `precoDominio` no `config.json`)

O cliente escolhe o domínio no fim do `/comecar` ou na app, e a app verifica se está livre. Os .pt perguntam-se ao WHOIS do DNS.pt (`whois.dns.pt`, porta 43) e os .com ao RDAP da Verisign. Recebes uma notificação, e o painel mostra o cartão **Domínio tratado por nós** com o que o registo diz dele, os passos e os dados do titular, prontos a copiar.

1. Na **OVHcloud** (a conta do projeto), encomenda o domínio com o cliente como titular: nome (ou o da empresa), NIF, morada, email e telefone. O .pt exige o NIF.
2. Na zona DNS do domínio, na OVHcloud, cria os mesmos registos do passo 1: A (e AAAA) para `@` e para `www`, com o IP do servidor. Apaga os outros registos A e AAAA de `@` e de `www`.
3. No cartão, carrega em **Já registei e apontei o DNS**. O domínio passa a ser o do site e, se o site já está publicado, publica-se logo nele.
4. Regista o pagamento. A entrada e a anuidade do cliente já incluem os 30 €. Se o cliente pediu o domínio depois de pagar a entrada, regista um pagamento **Domínio (o primeiro ano)**: não conta um ano de site.
5. Todos os anos, a renovação na OVHcloud paga-se com a anuidade do cliente. Liga a renovação automática na OVHcloud.

Se o cliente sair, dá-lhe o código de transferência do domínio (na OVHcloud), para o levar para outro registador.

### O domínio que o cliente já tem (ou regista sozinho)

1. No DNS desse domínio, cria os mesmos registos do passo 1: A (e AAAA) para `@` e para `www`, com o IP do servidor. Apaga os outros registos A e AAAA de `@` e de `www`.
2. No painel, abre o cliente, escreve o domínio em "Domínio do site" (por exemplo `joanasilva.pt`), guarda e carrega em **Publicar**.

Nos dois casos, abre depois `https://joanasilva.pt`. A primeira visita demora uns segundos, enquanto o Caddy pede o certificado. O `www.joanasilva.pt` também funciona e leva ao mesmo site.

Os cartões e cartazes impressos antes, com o QR para `consultorioaberto.pt/<endereço>/` (ou para o endereço antigo, `consultorioaberto.pt/sites/<endereço>/`), continuam a funcionar: passam a levar ao domínio.

Para mudar de domínio, muda-o no painel e publica outra vez: o servidor apaga a cópia do domínio antigo.

**Se o site não abrir**, vê o registo do Caddy com `journalctl -u caddy -n 50`. Quase sempre é o DNS: ainda não mudou, ou ficou um registo A ou AAAA a apontar para outro sítio. Só há certificado para domínios de clientes com o site publicado: quem decide é a app, em `/api/dominio-permitido`.

## Atualizar a app

Antes de atualizar, confirma que os testes passam: corre `npm test` no teu computador, ou vê o separador Actions do repositório no GitHub, que os corre a cada `git push`. Depois, no servidor:

```
sh /srv/consultorio-aberto/app/producao/atualizar.sh
```

Vai buscar a versão nova, instala, compila e reinicia a app. Durante um ou dois minutos a app pode dar erros, mas os sites com domínio próprio ficam sempre no ar.

Se mudaste os modelos dos sites (`modelos/site/` ou `modelos/partilhado/`), carrega depois em **Voltar a publicar todos os sites**, no painel. Os sites publicados só mudam quando são gerados outra vez.

## Cópias de segurança

- Todos os dias às 03:30 (hora do servidor), a base de dados e as fotografias são copiadas para `/srv/consultorio-aberto/app/copias/`. Ficam as 14 mais recentes.
- O painel mostra quando foi a última. Se passarem mais de 36 horas, aparece um aviso a vermelho.
- Os sites publicados não entram nas cópias: voltam a ser gerados com "Voltar a publicar todos os sites".
- Estas cópias protegem-te de erros (um cliente apagado, uma base de dados estragada), mas ficam no mesmo disco. Contra perderes o servidor, tens as cópias do fornecedor. De vez em quando, traz também uma cópia para o teu computador. No PowerShell:

  ```
  scp -r root@IP_DO_SERVIDOR:/srv/consultorio-aberto/app/copias .\copias-consultorio
  ```

### Cópias fora do servidor (recomendado)

As cópias em `copias/` ficam no mesmo disco. As do fornecedor salvam o servidor inteiro, mas também estão no mesmo sítio. Para teres uma cópia noutro lado, sem te lembrares de nada, a cópia diária pode ser espelhada todas as noites para um armazenamento na União Europeia, por exemplo uma Storage Box da Hetzner (SFTP), cifrada com o [rclone](https://rclone.org):

```
apt install -y rclone
sudo -u consultorio rclone config
```

No `rclone config`:
1. Cria um destino (`n`) chamado `caixa`, do tipo do teu armazenamento (por exemplo `sftp`), com os dados que o fornecedor te deu.
2. Cria outro chamado `copias-fora`, do tipo `crypt`, que guarda dentro do primeiro: em "remote" escreve `caixa:consultorio-copias`. Deixa o rclone gerar as palavras-passe da cifra e **guarda-as no gestor de palavras-passe**: sem elas, as cópias de fora não se abrem.

Depois, liga o envio e experimenta:

```
systemctl edit consultorio-copia
```

No editor que abre, escreve estas duas linhas e grava:

```
[Service]
Environment=COPIAS_FORA=copias-fora:
```

```
systemctl start consultorio-copia
journalctl -u consultorio-copia -n 5
```

Tem de aparecer "Cópias enviadas para copias-fora:". Lá fora ficam as mesmas 14 cópias que no servidor. Se o envio falhar, a cópia local fica feita e o registo diz porquê.

Para trazer uma cópia de fora (por exemplo, num servidor novo, depois de configurares o rclone com as mesmas palavras-passe):

```
sudo -u consultorio rclone copy copias-fora:2026-10-27_033000 /srv/consultorio-aberto/app/copias/2026-10-27_033000
```

Depois, restaura-a como abaixo.

### Restaurar uma cópia

```
systemctl stop consultorio-aberto
cd /srv/consultorio-aberto/app
ls copias
```

Escolhe a pasta da cópia (por exemplo `2026-10-27_033000`) e troca-a no comando abaixo:

```
mv dados dados-antes-de-restaurar
sudo -u consultorio mkdir -m 700 dados
sudo -u consultorio cp -r copias/2026-10-27_033000/. dados/
systemctl start consultorio-aberto
```

Depois, no painel, carrega em **Voltar a publicar todos os sites**. A pasta `dados-antes-de-restaurar` fica com o estado de antes: apaga-a quando vires que está tudo bem.

## Ver o que se passa

| Comando | O que mostra |
|---|---|
| `journalctl -u consultorio-aberto -n 100` | As últimas mensagens da app |
| `journalctl -u caddy -n 100` | O Caddy e os certificados |
| `journalctl -u consultorio-copia -n 20` | As cópias de segurança |
| `systemctl list-timers consultorio-copia` | Quando é a próxima cópia |
| `systemctl restart consultorio-aberto` | Reinicia a app |

## Proteções

- **Limites de pedidos por IP.** Entrar no painel: 10 tentativas por quarto de hora. Abrir links de acesso: 30 por quarto de hora. Pedidos de sites: 20 por hora. Pré-visualizações do assistente: 600 em 10 minutos. Passado o limite, a app responde "Demasiadas tentativas" até a janela acabar. As contagens ficam em memória: reiniciar a app recomeça-as. Os números estão em cada rota (procura `excedeLimite`).
- **Certificados só para quem é cliente.** O Caddy pergunta à app antes de pedir um certificado para um domínio novo. Assim, ninguém põe o servidor a pedir certificados para domínios quaisquer.
- **Ficheiros privados.** A base de dados, as fotografias por publicar, as cópias e o `.env.local` só podem ser lidos pelo utilizador `consultorio`. O Caddy só lê os sites publicados.
