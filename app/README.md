# Consultório Aberto · App

Servidor Next.js com base de dados. Tem a página principal, o questionário para os psicólogos, o teu painel e a publicação dos sites.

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
| `/` | Página principal |
| `/exemplo` | Site de exemplo (Inês Exemplo) |
| `/comecar` | Assistente para o psicólogo, com o site a nascer ao lado |
| `/quanto-cobrar` | Calculadora grátis do preço da consulta, com Segurança Social, IRS e IRS Jovem. Serve para atrair psicólogos e leva ao `/comecar` |
| `/painel/` | O teu painel (PWA instalável, com notificações de pedidos novos). A palavra-passe está no ficheiro `.env.local` |
| `/meu/` | App do psicólogo (PWA instalável): muda as vagas e a rede e, em `/meu/site`, os textos, os contactos, o preço, o horário e a fotografia. O nome, o título e a cédula só mudam no painel. Cada mudança volta a publicar o site e envia-te uma notificação. Entra com o link criado no painel, aberto ou colado na própria app |
| `/rede/<endereço>` | Colegas com vagas, para onde o site de um psicólogo sem vagas envia os pacientes |
| `/psicologos` | Diretório público para pacientes, por cidade (`/psicologos/braga`, `/psicologos/online`) e por área. Mostra os sites publicados, a não ser que o psicólogo saia na app. Quem tem vagas aparece primeiro |
| `/meu/imprimir/<peça>` | Consentimento informado, contrato terapêutico, aviso de privacidade para os pacientes, registo de tratamentos, cartões de visita e cartaz com QR, já preenchidos. O cliente abre-os na app; tu, no painel, em cada cliente |

## Vagas e rede de colegas

- Cada site mostra "Aceito novos pacientes", "Poucas vagas" ou "Sem vagas de momento".
- Sem vagas, o botão principal passa a "Lista de espera" (WhatsApp). Se o psicólogo estiver na rede, aparece também "Colegas com vagas".
- A página da rede é calculada a cada visita. Mostra colegas publicados, na rede, com vagas, da mesma cidade ou com consultas online, ordenados pelas áreas e pelo público em comum.
- Quando o psicólogo muda as vagas na app, o site dele é publicado de novo, sozinho.
- No painel, em cada cliente, "Criar link de acesso" gera o link para a app. Um link novo desativa o anterior.

O aviso "ExperimentalWarning: SQLite" no terminal é normal: a base de dados usa o SQLite que vem com o Node.

## Imagens para partilhar e pré-visualização dos links

- Na app, com o site publicado, o psicólogo cria uma imagem com as vagas (publicação 4:5 ou story) e partilha-a no Instagram ou no WhatsApp. A imagem é desenhada no próprio telemóvel.
- Quando alguém partilha o link do site, aparece a fotografia do psicólogo. Isto só funciona no site publicado com domínio próprio ou com o `URL_PUBLICO` definido, porque precisa do endereço completo.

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

## Como funciona

1. **O psicólogo preenche `/comecar`.** Os dados e a fotografia ficam guardados como "Por rever".
2. **Tu entras em `/painel`.** Revês, corriges os textos, trocas a fotografia se for preciso e escolhes o endereço.
3. **Pré-visualizar** mostra o site com a última versão guardada.
4. **Publicar** gera o site em `publicar/clientes/<endereço>/`. Vês o resultado em `/sites/<endereço>/`. Se o cliente tiver domínio próprio, o site também fica em `publicar/dominios/<domínio>/`, que o Caddy serve nesse domínio. Em produção, `/sites/<endereço>/` passa então a levar ao domínio, para os QR já impressos continuarem a funcionar.

A fotografia de um cliente só fica pública depois de o site ser publicado. Quando chega, é endireitada, reduzida a 1200 px e gravada em JPG sem metadados, incluindo as coordenadas GPS que os telemóveis juntam às fotografias. O original não fica guardado.

## Onde mudar o quê

| Quero mudar | Ficheiro |
|---|---|
| WhatsApp, email, preço e o teu nome na página principal | `modelos/principal/config.json` |
| Textos da página principal | `modelos/principal/index.html` |
| Modelo dos sites dos clientes | `modelos/site/index.html` e `modelos/site/estilos.css` |
| Cores, nomes e perguntas frequentes das profissões | `modelos/site/profissoes.json` |
| Perguntas do questionário | `src/lib/campos.js` |
| Documentos, cartões e cartaz para imprimir | `modelos/imprimir/` (um `.html` por peça e o `imprimir.css`) |
| Tirar o aviso "Modelo por rever" dos documentos, depois de um jurista os rever | `modelos/imprimir/config.json` (`"documentosRevistos": true`) |
| Escalões de IRS, IAS e Segurança Social da calculadora. **Atualizar todos os anos, com o Orçamento do Estado** | `modelos/fiscal.json` |
| Site de exemplo | `modelos/exemplo.json` (volta a ser lido sempre que o servidor arranca) |

As mudanças nos modelos aparecem logo, sem reiniciar.

## Estrutura

| Pasta | O que é |
|---|---|
| `modelos/` | Modelos HTML e CSS, letras e logótipos |
| `src/app/` | Páginas e rotas do Next.js |
| `src/componentes/` | Formulários do questionário e do painel |
| `src/lib/` | Base de dados, modelos, publicação, sessão e validação |
| `public/` | Favicons e ícones da app |
| `producao/` | Configuração do servidor (Caddy, serviços, cópias de segurança) e o guia para pôr no ar |
| `dados/` | Base de dados (`consultorio.db`) e fotografias. No servidor, é copiada todos os dias para `copias/` |
| `publicar/` | Sites gerados: `clientes/` e, para os domínios próprios, `dominios/`. Pode ser apagada: volta a ser gerada com "Voltar a publicar todos os sites", no painel |

Para recomeçar do zero no teu computador, apaga a pasta `dados/`.

## Antes de ir para produção

- [ ] Trocar o WhatsApp (`+351 900 000 000`) e o responsável (`[O teu nome]`) em `modelos/principal/config.json`.
- [ ] Rever os avisos de privacidade com um jurista.
- [ ] Pôr no servidor com o guia em `producao/LEIA-ME.md`. Inclui o `.env.local` do servidor, com uma palavra-passe forte, um segredo novo, o `URL_PUBLICO` e chaves VAPID novas.
- [ ] Quando houver mais movimento, passar do SQLite para PostgreSQL. Só muda `src/lib/bd.js`.

## Ainda não existe

- Aviso por email quando chega um pedido novo (há notificações no telemóvel, ver acima).
- Pagamentos.
