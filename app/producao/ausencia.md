# Se eu não puder responder: o plano de ausência

Para uma ausência planeada (férias) ou não planeada (doença, uma emergência). Os clientes confiam-nos a presença profissional deles, por isso este plano tem de estar pronto **antes do primeiro cliente pagante** (`pesquisa/17-avaliacao-e-plano.md`).

## O que continua a funcionar sozinho

- **Os sites com domínio próprio** são ficheiros estáticos servidos pelo Caddy (`Caddyfile`, o bloco `https://`): ficam no ar mesmo com a app parada, enquanto o servidor estiver pago.
- **No browser de cada paciente,** o aviso e as horas livres acertam-se sozinhos, sem a app.
- **As cópias de segurança** fazem-se todos os dias (`consultorio-copia.timer`) e vão para fora do servidor, cifradas (`LEIA-ME.md`, «Cópias fora do servidor»).
- **Os domínios** (o nosso e os tratados por nós) renovam-se sozinhos na OVH, com a renovação automática ligada.
- **Os alertas** (UptimeRobot, `LEIA-ME.md`, passo 8) avisam-te por email e no telemóvel quando o site ou a app caem.
- **A app dos clientes:** cada um muda sozinho as vagas, o aviso, os textos e as fotografias.

## O que para sem ti

- **Os sites sem domínio próprio** (`consultorioaberto.pt/<endereço>/`) passam pela app: se a app parar, deixam de abrir. O alerta avisa-te.
- **Os pedidos novos:** publicar em até 3 dias úteis depende de ti.
- **O que passa por ti:** o nome, o título, a cédula, a ERS e o NIF; as duas alterações por ano feitas por nós; o apoio.
- **Os pagamentos:** confirmar as transferências e passar as faturas.

## Antes de uma ausência planeada

Uma semana antes:
1. **Publica tudo o que estiver pendente.** Não aceites pedidos que não consigas entregar antes de sair, e diz a data a quem pedir.
2. **Responde automaticamente com a data de regresso:**
   - no `ola@` (na caixa da OVH: Definições → Resposta automática);
   - no WhatsApp Business (Ferramentas da empresa → Mensagem de ausência).

   O texto:

   > Obrigado pela mensagem! Estou fora até [dia]. Os sites continuam no ar e podes mudar as vagas, o aviso e os textos na tua app. Respondo a partir de [dia].

3. **Deixa uma story** no Instagram com a data de regresso, para quem estiver a pensar pedir o site.
4. **Confirma que o alerta chega ao telemóvel** e que a última cópia saiu para fora do servidor (no painel, «Cópias de segurança»).

## Numa ausência que não estava planeada

**A pessoa de confiança:** escolhe uma pessoa (da família ou um amigo) que saiba onde estão as coisas. Não precisa de mexer no servidor nem no código.

- **O acesso:** o gestor de palavras-passe com **acesso de emergência** (Bitwarden: «Acesso de emergência»; 1Password: «Kit de emergência»). A pessoa só consegue entrar depois de um prazo que tu escolhes (por exemplo, 7 dias sem responderes), e tu podes recusar.
- **O que a pessoa faz:** só três coisas, por esta ordem:
  1. liga as respostas automáticas no `ola@` e no WhatsApp Business, com o texto de cima e «Respondo assim que puder» no lugar da data;
  2. publica uma story curta no Instagram: «Estamos com um atraso nas respostas. Os sites continuam no ar»;
  3. se a ausência passar de 4 semanas, avisa os clientes por email, a partir do `ola@`, com o mesmo texto. A lista dos emails está no painel, em «Clientes».
- **O que a pessoa não faz:** mexer no servidor, nos sites ou nos pagamentos.

**Numa folha, no gestor de palavras-passe e numa cópia em papel guardada com a pessoa:**
- este ficheiro (ou o caminho para ele no GitHub);
- onde estão as palavras-passe e a cifra das cópias (sem elas, as cópias não se abrem);
- os contactos da OVH (o servidor e os domínios) e do serviço de emails;
- os custos que continuam a correr e o cartão de onde saem (o servidor todos os meses, os domínios todos os anos), para nada ser cortado por falta de pagamento.

## Se for para parar de vez

Os termos já dizem o que acontece se o serviço acabar: cada cliente leva o que é dele (o domínio, os textos, as fotografias e os dados). No painel, «Descarregar o conteúdo» dá-lhe tudo, e o site inteiro sai num zip (`siteParaLevar`). Dá aos clientes pelo menos 30 dias de aviso, com o zip e as instruções para porem o site noutro alojamento.

## O que melhorar mais tarde

- **Servir os sites sem domínio próprio** (`consultorioaberto.pt/<endereço>/`) diretamente pelo Caddy, como os outros, para continuarem no ar com a app parada. Hoje passam pela app (`Caddyfile`, o bloco `consultorioaberto.pt`). Fica para depois do lançamento: está fora do congelamento de `pesquisa/17`.
