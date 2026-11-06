// O domínio tratado por nós (lib/presenca/dominio.js, lib/presenca/dominioLivre.js, lib/presenca/dominiosPedidos.js): o que se pode pedir, a
// verificação de que está livre (com um WHOIS do .pt e um RDAP do .com falsos, para os testes não dependerem da
// internet), o pedido no /comecar e na app, o cartão no painel e "Já registei", que publica o site no domínio.
const fs = require('node:fs');
const net = require('node:net');
const http = require('node:http');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { APP, abrirBaseDeDados, arrancarApp, entrarComoCliente, entrarNoPainel, executar, fazerPedido, json, obter, publicar, texto, verificar } = require('./ajudas.cjs');

// Os registos falsos: os domínios que começam por "ocupado" existem; os outros estão livres
const existe = (dominio) => dominio.startsWith('ocupado');
function whoisFalso() {
  const servidor = net.createServer((ligacao) => {
    ligacao.once('data', (pedido) => {
      const dominio = String(pedido).trim();
      ligacao.end(existe(dominio) ? `Domain: ${dominio}\r\nDomain Status: Registered\r\n` : `${dominio} - No Match\r\n`);
    });
  });
  return new Promise((resolver) => servidor.listen(0, '127.0.0.1', () => resolver(servidor)));
}
function rdapFalso() {
  const servidor = http.createServer((pedido, resposta) => {
    const dominio = decodeURIComponent(pedido.url.split('/domain/')[1] ?? '');
    resposta.writeHead(existe(dominio) ? 200 : 404, { 'content-type': 'application/rdap+json' }).end('{}');
  });
  return new Promise((resolver) => servidor.listen(0, '127.0.0.1', () => resolver(servidor)));
}

executar(async () => {
  // ---------- O que se pode pedir e as sugestões (sem a app) ----------
  const { arrumarDominio, erroDoDominio, sugestoesDeDominio } = await import(pathToFileURL(path.join(APP, 'src', 'lib', 'presenca', 'dominio.js')).href);
  verificar('arruma o que se escreve (https://, www., maiúsculas, barras)', arrumarDominio(' https://www.JoanaSilva.pt/contactos ') === 'joanasilva.pt');
  verificar('aceita .pt e .com', !erroDoDominio('joanasilva.pt') && !erroDoDominio('joana-silva.com'));
  verificar('recusa outras terminações, acentos, hífenes nas pontas, dois hífenes e nomes de uma letra', ['joana.org', 'joão.pt', '-joana.pt', 'joana-.pt', 'jo--ana.pt', 'a.pt', 'joanasilva'].every((dominio) => erroDoDominio(dominio)));
  verificar('sugere a partir do nome, sem acentos nem partículas', sugestoesDeDominio('Joana da Silva').join() === 'joanasilva.pt,joana-silva.pt,joanasilva.com', sugestoesDeDominio('Joana da Silva').join());
  verificar('com uma palavra só, sem repetir', sugestoesDeDominio('Inês').join() === 'ines.pt,ines.com', sugestoesDeDominio('Inês').join());

  const [whois, rdap] = await Promise.all([whoisFalso(), rdapFalso()]);
  const app = await arrancarApp({ env: { DOMINIOS_WHOIS_PT: `127.0.0.1:${whois.address().port}`, DOMINIOS_RDAP_COM: `http://127.0.0.1:${rdap.address().port}/` } });
  let base;
  try {
    // ---------- Se está livre ----------
    const estado = async (dominio) => (await (await obter(`/api/dominios/livre?dominio=${encodeURIComponent(dominio)}`)).json()).estado;
    verificar('um .pt livre e um ocupado (o WHOIS do DNS.pt)', (await estado('martadominio.pt')) === 'livre' && (await estado('ocupadomarta.pt')) === 'ocupado');
    verificar('um .com livre e um ocupado (o RDAP da Verisign)', (await estado('martadominio.com')) === 'livre' && (await estado('ocupadomarta.com')) === 'ocupado');
    verificar('um domínio inválido não chega a perguntar', (await estado('marta.org')) === 'invalido');

    // ---------- O pedido no /comecar ----------
    let r = await fazerPedido({ nome: 'Marta Ocupada', email: 'ocupada@example.com', dominioPedido: 'ocupadomarta.pt' });
    verificar('um domínio já registado não se pede (o erro vem no último passo)', r.status === 400 && /já está registado/.test(r.corpo.erros?.enviar ?? ''), JSON.stringify(r.corpo));
    r = await fazerPedido({ nome: 'Marta Dominio', email: 'marta@example.com', nif: '123456789', dominioPedido: 'https://www.MartaDominio.pt' });
    verificar('o pedido com um domínio livre entra', r.status === 200, JSON.stringify(r.corpo));
    base = abrirBaseDeDados(app);
    const marta = base.cliente('Marta Dominio');
    verificar('e fica por registar, arrumado', marta.dados.dominioPorNos?.dominio === 'martadominio.pt' && marta.dados.dominioPorNos.estado === 'pedido' && !marta.dados.dominio, JSON.stringify(marta.dados.dominioPorNos));
    verificar('a partir daí, conta como ocupado para os outros', (await estado('martadominio.pt')) === 'ocupado');

    // ---------- O painel: o cartão, o preço e "Já registei" ----------
    const admin = await entrarNoPainel();
    let html = await texto(`/painel/${marta.id}`, admin);
    verificar(
      'o painel mostra o domínio por registar, o que diz o registo, os passos e os dados do titular',
      html.includes('Domínio tratado por nós') && html.includes('martadominio.pt') && html.includes('Já registei e apontei o DNS') && html.includes('123456789') && html.includes('está livre'),
    );
    verificar('o pagamento do domínio aparece entre os tipos', html.includes('Domínio (o primeiro ano)'));
    await publicar(admin, marta.id);
    r = await obter(`/api/clientes/${marta.id}/dominio`, { method: 'POST', ...json({ acao: 'registado' }, admin) });
    const registado = await r.json();
    verificar('"Já registei" passa o domínio para o site', r.status === 200 && registado.dominio === 'martadominio.pt' && registado.dominioPorNos.estado === 'registado', JSON.stringify(registado));
    verificar('e o site publicado fica logo no domínio', fs.existsSync(path.join(app.dominios, 'martadominio.pt', 'index.html')));
    verificar('o Caddy pode pedir o certificado', (await obter('/api/dominio-permitido?domain=www.martadominio.pt')).status === 200);
    html = await texto(`/painel/${marta.id}`, admin);
    verificar('registado, o painel diz que se renova com a anuidade', html.includes('Renova-se todos os anos na OVHcloud'));

    // O pagamento do domínio não conta um ano de site (cada entrada e cada anuidade contam)
    const pagar = (corpo) => obter(`/api/clientes/${marta.id}/pagamentos`, { method: 'POST', ...json(corpo, admin) }).then((resposta) => resposta.json());
    const comEntrada = await pagar({ dia: '2026-11-03', tipo: 'entrada', valor: '229', nota: '' });
    const comDominio = await pagar({ dia: '2026-11-04', tipo: 'dominio', valor: '30', nota: '' });
    verificar('o pagamento do domínio não mexe no "pago até"', comEntrada.estado?.ate && comDominio.estado?.ate === comEntrada.estado.ate, `${comEntrada.estado?.ate} / ${comDominio.estado?.ate}`);

    // ---------- Na app ----------
    await fazerPedido({ nome: 'Rui Semdominio', email: 'rui@example.com' });
    const rui = base.cliente('Rui Semdominio');
    const sessao = await entrarComoCliente(admin, rui.id);
    html = await texto('/meu', sessao);
    verificar('a app mostra a secção do domínio, com o preço', html.includes('id="t-dominio"') && html.includes('por mais 30 € por ano'));
    const pedir = (dominio) => obter('/api/meu/dominio', { method: 'POST', ...json({ dominio }, sessao) }).then((resposta) => resposta.json());
    verificar('na app, um domínio ocupado não se pede', !(await pedir('ocupadorui.pt')).ok);
    verificar('um livre pede-se', (await pedir('ruidominio.com')).dominioPorNos?.dominio === 'ruidominio.com');
    verificar('e só um de cada vez', /Já pediste/.test((await pedir('ruioutro.pt')).erro ?? ''));
    const desistiu = await (await obter('/api/meu/dominio', { method: 'DELETE', headers: { cookie: sessao } })).json();
    verificar('enquanto não está registado, pode desistir', desistiu.ok && !base.cliente('Rui Semdominio').dados.dominioPorNos);
    r = await obter(`/api/clientes/${rui.id}/dominio`, { method: 'POST', ...json({ acao: 'registado' }, admin) });
    verificar('sem pedido, não há nada para marcar como registado', r.status === 400);
  } finally {
    base?.fechar();
    await app.parar();
    whois.close();
    rdap.close();
  }
});
