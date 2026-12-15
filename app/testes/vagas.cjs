// «Não mostrar» nas vagas (dados.vagas = 'oculto'): para quem não quer gerir vagas. O /comecar e a app aceitam-no, o
// site e o cartão do diretório ficam sem selo, a app deixa de perguntar se continuam certas, a imagem das vagas sai, e
// não conta como «com vagas» (nem na rede, nem na descrição do diretório).
const fs = require('node:fs');
const path = require('node:path');
const { abrirBaseDeDados, arrancarApp, entrarComoCliente, entrarNoPainel, executar, fazerPedido, json, obter, publicar, texto, verificar } = require('./ajudas.cjs');

executar(async () => {
  const app = await arrancarApp();
  let base;
  try {
    // ---------- O /comecar aceita «Prefiro não mostrar» ----------
    const pedido = await fazerPedido({ nome: 'Olga Oculta', cidade: 'Braga', onde: 'consultorio', vagas: 'oculto', rede: 'sim' });
    verificar('o pedido aceita «Prefiro não mostrar»', pedido.status === 200 || pedido.status === 201, JSON.stringify(pedido.corpo).slice(0, 200));
    await fazerPedido({ nome: 'Vera Vagas', cidade: 'Braga', onde: 'consultorio', vagas: 'sim', rede: 'sim' });
    const admin = await entrarNoPainel();
    base = abrirBaseDeDados(app);
    const olga = base.cliente('Olga Oculta');
    verificar('fica guardado como oculto', olga.dados.vagas === 'oculto');
    await publicar(admin, olga.id);
    await publicar(admin, base.cliente('Vera Vagas').id);

    // ---------- O site e o diretório ----------
    const site = fs.readFileSync(path.join(app.publicar, olga.slug, 'index.html'), 'utf8');
    verificar('o site não tem o selo das vagas', !site.includes('class="vagas') && !site.includes('Aceito novos pacientes'));
    verificar('e os botões ficam como com vagas (sem lista de espera)', site.includes('Marcar consulta') && !site.includes('Lista de espera'));
    const diretorio = await texto('/psicologos');
    // Só o cartão dela: do <li class="colega"> onde está o nome até ao cartão seguinte (ou ao fim da lista)
    const onde = diretorio.indexOf('Olga Oculta');
    const seguinte = [diretorio.indexOf('<li class="colega"', onde), diretorio.indexOf('</ul>', onde)].filter((i) => i > -1);
    const cartao = diretorio.slice(diretorio.lastIndexOf('<li class="colega"', onde), Math.min(...seguinte));
    verificar('no diretório aparece, sem selo', diretorio.includes('Olga Oculta') && !cartao.includes('estado-vagas'));
    verificar('e não conta como «com vagas» na descrição', !/2 com vagas/.test(diretorio));

    // ---------- A app ----------
    const sessao = await entrarComoCliente(admin, olga.id);
    base.bd.prepare("UPDATE clientes SET dados = json_set(dados, '$.vagasAtualizadoEm', '2020-01-01T00:00:00.000Z') WHERE id = ?").run(olga.id);
    let html = await texto('/meu', sessao);
    verificar('a app mostra a porta sem vagas, com «Voltar a mostrar as vagas»', html.includes('class="m-cena" data-vagas="oculto"') && html.includes('Voltar a mostrar as vagas'));
    verificar('e não pergunta se as vagas continuam certas, mesmo passados meses', !html.includes('Continuam certas?'));
    verificar('nem oferece a imagem das vagas', html.includes('não há imagem delas') && !html.includes('Partilhar ou guardar'));
    let r = await obter('/api/meu', { method: 'PATCH', ...json({ vagas: 'sim' }, sessao) });
    verificar('na app, passa a mostrar as vagas', r.status === 200 && (await r.json()).vagas === 'sim');
    r = await obter('/api/meu', { method: 'PATCH', ...json({ vagas: 'oculto' }, sessao) });
    verificar('e volta a «Não mostrar»', r.status === 200 && (await r.json()).vagas === 'oculto');
    r = await obter('/api/meu', { method: 'PATCH', ...json({ vagas: 'talvez' }, sessao) });
    verificar('um valor inventado é recusado', r.status === 400);
  } finally {
    base?.fechar();
    await app.parar();
  }
});
