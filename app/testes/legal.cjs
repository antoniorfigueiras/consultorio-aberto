// Os textos legais revistos (termos, acordo de dados, avisos de privacidade e documentos para os pacientes),
// o consentimento no /comecar e as limpezas que o aviso de privacidade promete (os pedidos parados há mais de um ano, os
// aparelhos sem entradas há um ano e os códigos de entrada fora do prazo)
const fs = require('node:fs');
const path = require('node:path');
const {
  BASE, abrirBaseDeDados, arrancarApp, diaLisboa, entrarComoCliente, entrarNoPainel, esperarPor, executar, fazerPedido, fotografia, guardarNoPainel, json, obter,
  publicar, servicoDeNotificacoes, subscreverAdmin, texto, verificar,
} = require('./ajudas.cjs');

// O que ficou entre parênteses retos nos rascunhos, para decidir
const PENDENTES = /\[(Por confirmar|cidade|30\]|nome do fornecedor)/;
// Os dados do config.json: o fornecedor do servidor (no acordo de dados e no aviso de privacidade) e quem presta o
// serviço (o nome, o NIF e a morada, nos termos)
const CONFIG = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'modelos', 'principal', 'config.json'), 'utf8'));
const FORNECEDOR = CONFIG.fornecedorServidor;

executar(async () => {
  const push = await servicoDeNotificacoes();
  let app = await arrancarApp();
  let base;
  try {
    // ---------- Termos e acordo de dados ----------
    let html = await texto('/termos');
    verificar('os termos já não têm decisões por tomar', !PENDENTES.test(html), html.match(PENDENTES)?.[0]);
    verificar(
      'identificam quem presta o serviço (nome, NIF e morada)',
      html.includes(`${CONFIG.responsavel}, com o número de identificação fiscal ${CONFIG.nif} e morada em ${CONFIG.morada}`),
    );
    verificar('dizem que o serviço é para profissionais', html.includes('O serviço é para profissionais, para a sua atividade profissional.'));
    verificar(
      'os preços são finais enquanto isentos de IVA; se deixarmos de estar, o IVA acresce, com aviso',
      html.includes('Os preços são finais enquanto estivermos isentos de IVA') && html.includes('artigo 53.º do Código do IVA') && html.includes('o IVA acresce a estes preços') && !html.includes('o IVA fica incluído'),
    );
    verificar(
      'o preço de lançamento vale nas duas primeiras renovações, e os fundadores são só os 5 do piloto',
      html.includes('por ano nas duas primeiras renovações') && html.includes('A partir da terceira renovação, paga a anuidade normal') && html.includes('convidamos até 5 psicólogos da lista'),
    );
    verificar('com as regras dos convites e dos preços combinados', html.includes('tens 20&nbsp;€ de desconto na anuidade seguinte') && html.includes('Se combinarmos contigo um preço diferente'));
    verificar('a limitação de responsabilidade respeita a lei', html.includes('Estes limites não se aplicam quando houver dolo ou culpa grave'));
    verificar('e o foro segue a lei geral', html.includes('tribunais portugueses competentes'));
    verificar('dizem como se faz o contrato (Decreto-Lei 7/2004, artigo 28.º)', html.includes('Como se faz o contrato') && html.includes('O contrato é em português'));
    verificar('e que o site só se publica com o registo na ERS e o NIF', html.includes('o registo na Entidade Reguladora da Saúde (ERS) e o NIF'));
    const principal = await texto('/');
    verificar(
      'a página principal leva à identificação nos termos, sem o NIF nem a morada no rodapé',
      principal.includes('href="/termos">Informação legal</a>') && !principal.includes(CONFIG.nif) && !principal.includes(CONFIG.morada),
    );
    // O número do WhatsApp é opcional (2 de novembro de 2026: fica o pessoal do responsável, por decisão dele)
    verificar(
      CONFIG.whatsapp
        ? 'com número no config.json, as mensagens vão para o WhatsApp'
        : 'sem número no config.json, as mensagens vão para o email e o WhatsApp sai do rodapé e dos termos',
      CONFIG.whatsapp
        ? principal.includes(`https://wa.me/${CONFIG.whatsapp.replace(/\D/g, '').length === 9 ? '351' : ''}${CONFIG.whatsapp.replace(/\D/g, '')}`) && html.includes(`ou WhatsApp ${CONFIG.whatsapp}.`)
        : principal.includes('href="mailto:ola@consultorioaberto.pt?subject=') && !principal.includes('https://wa.me/') && !html.includes('ou WhatsApp'),
    );
    html = await texto('/acordo-dados');
    verificar('o acordo de dados nomeia o fornecedor do servidor', html.includes(FORNECEDOR) && !PENDENTES.test(html));
    verificar('e tem o que o artigo 28.º pede', ['dura enquanto durar o serviço', 'avisamos-te', 'avaliação de impacto', 'auditorias e inspeções', 'nunca é gravado em disco'].every((parte) => html.includes(parte)));
    verificar(
      'o acordo explica as horas pedidas (fora do site até responderes, desde 10/11/2026), a página «A sua consulta» e a segurança da entrada',
      ['tirarmos do site até nos responderes', 'até nos responderes se ficou marcada', 'só a hora e, numa clínica, com quem é', 'que o browser não envia a nenhum servidor', 'links e códigos que servem uma vez', 'pede dois passos'].every((parte) => html.includes(parte)) &&
        !html.includes('24 horas'),
    );

    // ---------- Aviso de privacidade do Consultório Aberto ----------
    html = await texto('/privacidade');
    verificar('o aviso diz o que se faz com os pagamentos, as origens e os convites', ['Os pagamentos (datas e valores)', 'De onde veio o teu pedido', 'quem te convidou'].every((parte) => html.includes(parte)));
    verificar('com o fundamento de cada coisa', ['alínea b)', 'alínea c)', 'alínea f)', 'alínea a)'].every((parte) => html.includes(parte)));
    verificar(
      'e diz que serviço envia os emails, nos da app, nos da lista e nos do guia por email (fornecedorEmail)',
      (html.match(new RegExp(`\\(${CONFIG.fornecedorEmail.replace(/[()]/g, '\\$&')}, na União Europeia\\)`, 'g')) ?? []).length === 3,
    );
    verificar('diz quanto tempo ficam os pedidos que não avançam', html.includes('apagamo-lo ao fim de um ano sem novidades'));
    verificar(
      'os áudios com as respostas para os textos: para que servem, quem os ouve e quando se apagam',
      ['ouve-o quem escreve os textos', 'não passa por programas de transcrição', 'não fales do caso de nenhum paciente', 'quando aprovares o site e, se não o aprovares, no máximo 60 dias'].every((parte) => html.includes(parte)),
    );
    verificar('com quem são partilhados e as transferências', html.includes(FORNECEDOR) && html.includes('Eupago, em Portugal') && html.includes('Quadro de Privacidade de Dados UE-EUA'));
    verificar(
      'e explica os cookies da entrada e o que fica guardado no browser',
      ['um mantém a sessão iniciada (até 180 dias)', 'reconhece o aparelho', 'de 5 minutos', 'as respostas ficam guardadas no teu browser', 'se fechaste os convites'].every((parte) => html.includes(parte)),
    );
    verificar(
      'a entrada sem palavra-passe: os aparelhos, as chaves e os códigos, com o fundamento e o prazo',
      ['os aparelhos onde entraste', 'a chave pública que o teu aparelho cria', 'nunca saem do teu telemóvel', 'só um resumo', 'proteger a tua conta', 'onde não entras há um ano apagam-se sozinhos', 'o aviso de um aparelho novo'].every((parte) => html.includes(parte)),
    );
    verificar('e as horas pedidas nos sites', html.includes('Recebemos só a hora') && html.includes('não passam por nós'));
    verificar('com todos os direitos', ['a portabilidade', 'opor-te', 'retirá-lo'].every((parte) => html.includes(parte)));

    // ---------- O consentimento no /comecar (a caixa só aparece no último passo, no browser) ----------
    const formulario = new FormData();
    formulario.append('respostas', JSON.stringify({ nome: 'Sem Consentimento' }));
    const r = await obter('/api/pedidos', { method: 'POST', body: formulario });
    verificar('sem a caixa marcada, o pedido não segue', r.status === 400 && (await r.json()).erros.enviar.includes('confirma que leste os termos'));

    // ---------- Os sites dos clientes e os documentos para os pacientes ----------
    const nifErrado = await fazerPedido({ nome: 'Nif Errado', nif: '123456780' });
    verificar('o assistente recusa um NIF que não confere', nifErrado.status === 400 && nifErrado.corpo.erros.cedula?.includes('NIF'));
    await fazerPedido({ nome: 'Joana Legal', onde: 'ambos', morada: 'Rua A, 1, 4700-001 Braga' });
    await fazerPedido({ nome: 'Rita Registada', ers: 'E123456', nif: '123 456 789' });
    const admin = await entrarNoPainel();
    base = abrirBaseDeDados(app);
    const joana = base.cliente('Joana Legal');

    // ---------- A prova de que aceitou os termos: quando, e que versão (a data dos textos legais) ----------
    const aceites = joana.dados.termosAceites;
    verificar(
      'o pedido guarda quando aceitou os termos e que versão',
      aceites?.versao === CONFIG.atualizado && Math.abs(Date.now() - Date.parse(aceites.em)) < 5 * 60_000,
      JSON.stringify(aceites),
    );
    verificar('e o painel mostra-o', (await texto(`/painel/${joana.id}`, admin)).includes(`(versão de ${CONFIG.atualizado})`));
    html = await texto('/termos');
    verificar(
      'os termos dizem que a aceitação fica guardada, e protegem o serviço (reclamações de terceiros, incumprimento, prazos, mudanças, quem continua)',
      ['a data em que aceitaste estes termos e a versão', 'reembolsas-nos das despesas razoáveis', 'tens 15 dias para corrigir', 'não um compromisso', 'Podemos melhorar e mudar o serviço', 'Quem continua o serviço'].every((parte) => html.includes(parte)),
    );

    const publicadaSemDados = await (await publicar(admin, joana.id)).json();
    verificar(
      'publicar sem o registo na ERS nem o NIF publica, mas avisa que a lei os pede',
      publicadaSemDados.ok && publicadaSemDados.aviso.startsWith('Falta o registo na ERS e o NIF'),
    );
    html = fs.readFileSync(path.join(app.publicar, joana.slug, 'index.html'), 'utf8');
    verificar(
      'o rodapé do site identifica o psicólogo, a ordem que emite a cédula e as regras da profissão',
      html.includes('<dt>Cédula profissional</dt><dd>N.º 11111, emitida pela Ordem dos Psicólogos Portugueses (Portugal)</dd>') &&
        html.includes('Estatuto da Ordem (Lei n.º 57/2008, na versão atual)') &&
        html.includes('href="https://www.ordemdospsicologos.pt/pt/cod_deontologico"'),
    );
    verificar('o livro de reclamações fica destacado', html.includes('class="rodape__reclamacoes" href="https://www.livroreclamacoes.pt"'));
    verificar('sem o aviso de resolução de litígios de consumo, que não se aplica à saúde', !html.includes('consumidor.gov.pt'));
    verificar('sem registo na ERS nem NIF, não aparecem', !html.includes('Registo na Entidade Reguladora da Saúde') && !html.includes('<dt>NIF</dt>'));
    const rita = base.cliente('Rita Registada');
    verificar('o NIF guarda-se sem espaços', rita.dados.ers === 'E123456' && rita.dados.nif === '123456789');
    verificar('com os dois, publicar não deixa aviso', (await (await publicar(admin, rita.id)).json()).aviso === '');
    html = fs.readFileSync(path.join(app.publicar, rita.slug, 'index.html'), 'utf8');
    verificar('o rodapé mostra o registo na ERS e o NIF', html.includes('<dt>Registo na Entidade Reguladora da Saúde</dt><dd>N.º E123456</dd>') && html.includes('<dt>NIF</dt><dd>123456789</dd>'));
    // Só consultas online: a morada profissional, que só aparece no fundo do site
    await fazerPedido({ nome: 'Olga Online', onde: 'online', cidade: '', ers: 'E654321', nif: '123456789' });
    const olga = base.cliente('Olga Online');
    verificar(
      'só online e sem morada profissional, publicar avisa que falta',
      (await (await publicar(admin, olga.id)).json()).aviso === 'Falta a morada profissional: a lei obriga a mostrá-la no site. Pede-a ao cliente e publica outra vez.',
    );
    const guardada = await guardarNoPainel(admin, base, 'Olga Online', { moradaProfissional: 'Rua B, 2, 1000-001 Lisboa' });
    verificar('com ela, publicar já não avisa', guardada.status === 200 && (await (await publicar(admin, olga.id)).json()).aviso === '');
    html = fs.readFileSync(path.join(app.publicar, olga.slug, 'index.html'), 'utf8');
    verificar('a morada profissional fica no rodapé, e não nos contactos', html.includes('<dt>Morada</dt><dd>Rua B, 2, 1000-001 Lisboa</dd>') && !html.slice(html.indexOf('id="contactos"'), html.indexOf('<footer')).includes('Rua B'));
    html = await texto('/psicologos');
    verificar('no diretório, cada cartão tem a cédula, quem a emite e o registo na ERS', html.includes('Registo na ERS n.º E123456') && html.includes('Cédula profissional n.º 11111, Ordem dos Psicólogos Portugueses'));
    verificar('a descrição para o perfil do Google também leva o registo na ERS', (await texto(`/painel/${rita.id}`, admin)).includes('Registo na ERS n.º E123456.'));
    const sessaoRita = await entrarComoCliente(admin, rita.id);
    verificar(
      'os cartões de visita e o cartaz levam o registo na ERS',
      (await texto('/meu/imprimir/cartoes', sessaoRita)).includes('Registo ERS n.º\u00A0E123456') && (await texto('/meu/imprimir/cartaz-qr', sessaoRita)).includes('Registo ERS n.º\u00A0E123456'),
    );
    html = fs.readFileSync(path.join(app.publicar, joana.slug, 'privacidade.html'), 'utf8');
    verificar(
      'o aviso do site do psicólogo tem os fundamentos e os direitos todos',
      ['artigo 29.º da Lei n.º 58/2019', 'alínea f)', 'portabilidade', 'trata estes dados só por minha conta'].every((parte) => html.includes(parte)),
    );
    verificar('e o prazo dos registos do Código Deontológico', html.includes('guardados durante 5 anos depois do fim do acompanhamento'));
    verificar('sem horas no site, o aviso não fala das horas pedidas', !html.includes('Quando toca numa hora livre') && !html.includes('horas pedidas'));
    const sessao = await entrarComoCliente(admin, joana.id);
    // Sem os sítios que não partem (nos cartões e no cartaz, o «n.º» fica colado ao número e o código postal inteiro:
    // lib/documentos/imprimir.js)
    const documento = async (peca) => (await texto(`/meu/imprimir/${peca}`, sessao)).replace(/\u00A0/g, ' ').replace(/\u2060/g, '');
    html = await documento('consentimento');
    verificar('consentimento: os dois pais assinam pelos menores, mesmo separados', html.includes('em regra, os dois pais, mesmo que estejam separados'));
    verificar('consentimento: a partir dos 16 anos, o jovem também consente (Código Deontológico, 1.8)', html.includes('a partir dos 16 anos, dá também o seu consentimento'));
    verificar('consentimento: remete para o aviso de privacidade', html.includes('como explica o aviso de privacidade, que lhe entreguei'));
    verificar('consentimento: os limites do sigilo do Código Deontológico (2.7, 2.11 e 2.12)', html.includes('maus-tratos') && html.includes('quando um tribunal o exigir') && html.includes('na minha defesa'));
    verificar('consentimento: o processo é do paciente e guarda-se 5 anos (5.5)', html.includes('O processo é seu') && html.includes('durante 5 anos depois do fim do acompanhamento'));
    verificar('consentimento: as consultas online, com os limites, e as gravações só com consentimento escrito (2.9 e 1.15)', html.includes('Têm, no entanto, limites') && html.includes('só se faz com o seu consentimento escrito'));
    verificar('consentimento: o preço dos relatórios combina-se antes (5.20)', html.includes('Relatórios, declarações, deslocações e outros serviços'));
    html = await documento('privacidade-pacientes');
    verificar('aviso aos pacientes: fundamentos, portabilidade e o que é obrigatório', ['artigo 6.º, n.º 1, alínea b)', 'artigo 29.º da Lei n.º 58/2019', 'portabilidade', 'Não tomo decisões automatizadas'].every((parte) => html.includes(parte)));
    verificar('aviso aos pacientes: prazos certos para o processo e para as faturas', html.includes('Guardo o processo durante 5 anos') && html.includes('em regra, 10 anos'));
    html = await documento('registo-tratamentos');
    verificar('registo de tratamentos: com as estatísticas do site e as transferências', html.includes('4. Estatísticas do site') && html.includes('Fora da UE'));
    html = await documento('contrato');
    verificar('contrato: as faltas podem ser cobradas, como no consentimento', html.includes('pode ser cobrada'));
    verificar('contrato: e o preço dos relatórios combina-se antes', html.includes('Relatórios, declarações, deslocações e outros serviços'));
    html = await documento('cartaz-qr');
    verificar('cartaz: com a ordem que emite a cédula e a morada do consultório', html.includes('Cédula n.º 11111 · Ordem dos Psicólogos Portugueses') && html.includes('Rua A, 1, 4700-001 Braga'));
    verificar('cartaz: sem registo na ERS nem NIF, a linha fica vazia (e escondida)', !html.includes('Registo ERS') && !html.includes('NIF '));

    // ---------- Pedidos parados há mais de um ano ----------
    const foto = await fotografia();
    await fazerPedido({ nome: 'Velho Sem Pagar' }, { foto });
    await fazerPedido({ nome: 'Velho Com Pagamento' });
    await fazerPedido({ nome: 'Recente Por Rever' });
    await fazerPedido({ nome: 'Velho Publicado' });
    await publicar(admin, base.cliente('Velho Publicado').id);
    await obter(`/api/clientes/${base.cliente('Velho Com Pagamento').id}/pagamentos`, { method: 'POST', ...json({ dia: diaLisboa(-400), tipo: 'entrada', valor: '149' }, admin) });
    const envelhecer = (nome, dias) =>
      base.bd.prepare('UPDATE clientes SET atualizado_em = ?, criado_em = ? WHERE id = ?').run(`${diaLisboa(-dias)}T10:00:00.000Z`, `${diaLisboa(-dias)}T10:00:00.000Z`, base.cliente(nome).id);
    for (const nome of ['Velho Sem Pagar', 'Velho Com Pagamento', 'Velho Publicado']) envelhecer(nome, 400);
    envelhecer('Recente Por Rever', 100);
    subscreverAdmin(base, push.subscricao('/admin'));
    const recente = base.cliente('Recente Por Rever').id;
    const aparelho = base.bd.prepare('INSERT INTO aparelhos (cliente_id, chave_hash, descricao, criado_em, visto_em) VALUES (?, ?, ?, ?, ?)');
    aparelho.run(recente, 'antigo', 'Android · Chrome', `${diaLisboa(-500)}T10:00:00.000Z`, `${diaLisboa(-370)}T10:00:00.000Z`);
    aparelho.run(recente, 'recente', 'iPhone · Safari', `${diaLisboa(-500)}T10:00:00.000Z`, `${diaLisboa(-300)}T10:00:00.000Z`);
    base.bd.prepare('INSERT INTO codigos_entrada (cliente_id, hash, expira, tentativas) VALUES (?, ?, ?, 0)').run(recente, 'resumo', Date.now() - 60_000);
    base.fechar();
    base = null;
  } catch (erro) {
    // Se esta parte falhar, o serviço de notificações fecha já: aberto, deixava o teste à espera para sempre
    await push.fechar();
    throw erro;
  } finally {
    base?.fechar();
    await app.parar();
  }

  // A app arranca outra vez, com as tarefas ligadas: a limpeza corre logo
  app = await arrancarApp({ pasta: app.pasta, env: { URL_PUBLICO: BASE, CONSULTORIO_TAREFAS_INICIO: '1' } });
  try {
    base = abrirBaseDeDados(app);
    const apagou = await esperarPor(() => !base.cliente('Velho Sem Pagar'), 10000);
    verificar('o pedido parado há mais de um ano, sem pagamentos, é apagado', apagou);
    verificar('com a fotografia', !fs.readdirSync(path.join(app.dados, 'fotografias')).some((nome) => nome.startsWith('velho-sem-pagar')));
    verificar('os que pagaram, os recentes e os publicados ficam', ['Velho Com Pagamento', 'Recente Por Rever', 'Velho Publicado'].every((nome) => base.cliente(nome)));
    // A limpeza dos acessos corre depois da dos pedidos (lib/base/tarefas.js): espera-se por ela
    const chaves = () => base.bd.prepare('SELECT chave_hash FROM aparelhos').all().map((linha) => linha.chave_hash);
    await esperarPor(() => !chaves().includes('antigo') && base.bd.prepare('SELECT COUNT(*) AS n FROM codigos_entrada').get().n === 0, 10000);
    const aparelhos = chaves();
    verificar('o aparelho sem entradas há mais de um ano é apagado, e o de há 300 dias fica', !aparelhos.includes('antigo') && aparelhos.includes('recente'), aparelhos.join(', '));
    verificar('e o código de entrada fora do prazo também', base.bd.prepare('SELECT COUNT(*) AS n FROM codigos_entrada').get().n === 0);
    verificar(
      'e tu és avisado',
      (await esperarPor(() => push.recebidas('/admin').some((aviso) => aviso.titulo === 'Pedidos antigos apagados'))) &&
        push.recebidas('/admin').find((aviso) => aviso.titulo === 'Pedidos antigos apagados').texto.startsWith('1 pedido sem novidades'),
    );
  } finally {
    base?.fechar();
    await app.parar();
    await push.fechar();
  }
});
