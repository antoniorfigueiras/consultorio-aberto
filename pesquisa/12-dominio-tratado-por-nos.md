# O domínio tratado por nós

Pedido a 3 de novembro de 2026: o cliente escolhe o domínio que quer, o nosso site vê se está livre e nós tratamos do
registo em nome dele, por um valor. Feito no mesmo dia, a seguir à T9.

## As decisões (3/11/2026)

- **O registador:** a OVHcloud, a mesma empresa do servidor. Está na UE (França), vende .pt e .com e tem uma API, se um dia valer a pena automatizar o registo.
- **O preço:** 30 € por ano (`precoDominio` no `config.json`), somados à entrada e à anuidade. Inclui o registo, a renovação e o DNS.
- **O que é automático:**
  - a escolha e a verificação de que o domínio está livre, no fim do `/comecar` e na app;
  - o registo, à mão, a partir do cartão do painel (cerca de 5 minutos por cliente). Com uns 60 clientes no 1.º ano, a API ainda não compensa: precisava de conta, chaves, saldo pré-pago e mais um subcontratante no dia a dia.
- **De quem é o domínio:** do cliente, que fica como titular. Se sair, recebe o código de transferência (a política "o que é deles", decidida a 3/11).

## O que a pesquisa mostrou

- **Ver se está livre, sem conta nem custos.** Testado a 3/11 a partir deste computador:
  - **.pt:** o WHOIS do DNS.pt (`whois.dns.pt`, porta 43) responde "Domain Status: Registered" aos registados e "No Match" aos livres. O RDAP (`rdap.dns.pt`) não respondeu.
  - **.com:** o RDAP da Verisign (`https://rdap.verisign.com/com/v1/domain/<domínio>`) dá 200 se existe e 404 se está livre.
- **Registar um .pt:**
  - qualquer pessoa ou empresa pode ser titular, sem morada em Portugal ([OVHcloud](https://www.ovhcloud.com/pt/domains/tld/pt/));
  - quem é de cá dá o NIF ([Infomaniak](https://www.infomaniak.com/pt/suporte/faq/568/gerenciar-um-nome-de-dominio-pt));
  - as regras separam o titular de quem gere o registo ([regras de 2003](https://Dns.pt/fotos/editor2/relatorios/regrasnomesdominio-pt2003.pdf)).
- **As regras novas de 2026** ([PDF](https://www.pt.pt/fotos/editor2/pt_regras_registo_2026.pdf)): o texto não se deixou ler e não ficou confirmado se já estão em vigor. **Confirmar no [DNS.pt](https://www.pt.pt/en/faq)** antes do primeiro registo de um cliente.
- **Preços:** um .pt anda pelos 11 a 18 dólares por ano nos registadores mais baratos ([domainoffer.net](https://domainoffer.net/tld/pt), julho de 2026). Os registadores portugueses (PTisp, Amen) não apareceram e não foram comparados.
- **Outros registadores com API para .pt:** a [HEXONET](https://wiki.hexonet.net/wiki/PT) (revenda, AddDomain) e a [Netim](https://www.netim.com/en/domain-name/pt-domain).

## Onde está

| O quê | Onde |
|---|---|
| O que se pode pedir (.pt e .com) e as sugestões a partir do nome | `app/src/lib/presenca/dominio.js` |
| Se está livre (WHOIS e RDAP, 15 minutos de cache) | `app/src/lib/presenca/dominioLivre.js`, rota `/api/dominios/livre` |
| O pedido (`dados.dominioPorNos`: pedido → registado) | `app/src/lib/presenca/dominiosPedidos.js`, rotas `/api/meu/dominio` (app) e `/api/clientes/[id]/dominio` (painel) |
| O preço na entrada e na anuidade; o pagamento "Domínio (o primeiro ano)" | `app/src/lib/pagamentos/fundadores.js`, `app/src/lib/pagamentos/pagamentos.js` |
| Os ecrãs | `EscolherDominio.js` (`/comecar` e app), `DominioMeu.js` (app), `DominioCliente.js` (painel) |
| Os passos na OVHcloud | `app/producao/LEIA-ME.md`, "Quando um cliente tem domínio próprio" |
| O teste | `npm test -- dominios` (com um WHOIS e um RDAP falsos: os testes não vão à internet) |

## Mais tarde

- A API da OVHcloud (encomenda e DNS), se o registo à mão passar a pesar.
- Os domínios com acentos (por exemplo, joão.pt): o .pt aceita-os, mas por agora só letras sem acentos, algarismos e hífenes.
- Outras terminações (.com.pt, .eu), se os clientes as pedirem.
