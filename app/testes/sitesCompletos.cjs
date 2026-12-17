// Os sites completos dos testes do peso e da velocidade (testes/pesos.cjs e testes/velocidade.cjs): um consultório com
// retrato, três fotografias do espaço verdadeiras (as do site de exemplo, em modelos/exemplo) e o conteúdo todo, e uma
// clínica com três pessoas na equipa (as fotografias do marketing) e duas do espaço. Cada caso publica-se nas nove
// famílias (publicarEm). Os dois são de psicologia, por isso também nas exclusivas dela.
const fs = require('node:fs');
const path = require('node:path');
const { APP, abrirBaseDeDados, entrarNoPainel, fazerPedido, guardarNoPainel, obter, publicar } = require('./ajudas.cjs');

const FAMILIAS = ['editorial', 'atelier', 'mosaico', 'essencial', 'caderno', 'sala', 'lado', 'tarde', 'indice'];
const ficheiro = (relativo) => fs.readFileSync(path.join(APP, '..', relativo));
const comoBlob = (relativo) => new Blob([ficheiro(relativo)], { type: 'image/jpeg' });

const CONTEUDO = {
  comoTrabalho: 'Trabalho com terapia cognitivo-comportamental, uma abordagem prática e com base científica.\n\nDefinimos juntos objetivos claros e vamos vendo, consulta a consulta, o que muda.',
  formacao: 'Mestrado em Psicologia Clínica\nPós-graduação em Terapia Cognitivo-Comportamental\nMembro efetivo da Ordem dos Psicólogos Portugueses',
  comoChegar: 'O consultório fica no 1.º andar, com elevador.\n\nHá estacionamento pago na rua e um parque a cinco minutos a pé.',
  comoOnline: 'As consultas online são por videochamada. O link chega por email na véspera.',
  naoAcompanho: 'Crianças com menos de 12 anos: indico colegas\nAvaliações para tribunal',
  perguntas: JSON.stringify([
    { pergunta: 'Atende ao sábado?', resposta: 'Sim, de manhã, uma vez por mês.' },
    { pergunta: 'A consulta pode ser em inglês?', resposta: 'Sim, em português ou em inglês.' },
  ]),
};

// Junta uma imagem pela rota do painel (tipo galeria, ou equipa com o id da pessoa)
async function juntarImagem(admin, clienteId, tipo, relativo, membro = '') {
  const formulario = new FormData();
  formulario.append('tipo', tipo);
  if (membro) formulario.append('membro', membro);
  formulario.append('ficheiro', comoBlob(relativo), 'fotografia.jpg');
  const resposta = await obter(`/api/clientes/${clienteId}/imagens`, { method: 'POST', headers: { cookie: admin }, body: formulario });
  if (resposta.status !== 200) throw new Error(`A imagem ${relativo} não entrou: ${await resposta.text()}`);
}

/**
 * Faz os dois pedidos e junta as fotografias. Devolve { admin, base, casos }: casos, os sites a medir, cada um
 * { descricao, nome, inicio } (o consultório com o retrato e com a sala; a clínica com a equipa no topo).
 */
async function prepararSitesCompletos(app) {
  const pedido = await fazerPedido({ nome: 'Inês Completa', onde: 'ambos', cidade: 'Braga', areas: ['Ansiedade', 'Depressão', 'Luto', 'Relações', 'Autoestima', 'Stress'] }, {
    foto: ficheiro('app/modelos/exemplo/ines-exemplo-5.jpg'),
    campos: { galeria: comoBlob('app/modelos/exemplo/ines-exemplo-1.jpg') },
  });
  if (pedido.status !== 200) throw new Error(JSON.stringify(pedido.corpo));
  const equipa = ['Ana', 'Bruno', 'Carla'].map((nome, i) => ({ nome: `${nome} Completa`, titulo: 'Psicóloga clínica', cedula: `2222${i}` }));
  const daClinica = await fazerPedido(
    { tipo: 'clinica', nome: 'Clínica Completa', titulo: 'Clínica de psicologia', cedula: '', equipa, entidade: 'Completa, Lda.', onde: 'ambos', cidade: 'Porto' },
    { campos: { galeria: comoBlob('marketing/fonte/fotografias/sala-com-sol.jpg') } },
  );
  if (daClinica.status !== 200) throw new Error(JSON.stringify(daClinica.corpo));
  const admin = await entrarNoPainel();
  const base = abrirBaseDeDados(app);
  const ines = base.cliente('Inês Completa');
  const clinica = base.cliente('Clínica Completa');
  for (const relativo of ['app/modelos/exemplo/ines-exemplo-2.jpg', 'app/modelos/exemplo/ines-exemplo-3.jpg']) await juntarImagem(admin, ines.id, 'galeria', relativo);
  await juntarImagem(admin, clinica.id, 'galeria', 'marketing/fonte/fotografias/sala-de-consulta.jpg');
  for (const [i, membro] of clinica.dados.equipa.entries()) {
    await juntarImagem(admin, clinica.id, 'equipa', `marketing/fonte/fotografias/equipa-${['ana', 'bruno', 'carla'][i]}.jpg`, membro.id);
  }
  const casos = [
    { descricao: 'consultório com o retrato', nome: 'Inês Completa', inicio: 'retrato' },
    { descricao: 'consultório com a sala', nome: 'Inês Completa', inicio: 'sala' },
    { descricao: 'clínica com a equipa', nome: 'Clínica Completa', inicio: 'retrato' },
  ];
  return { admin, base, casos };
}

/** Publica o caso nesta família, com o conteúdo todo. Devolve o cliente publicado. */
async function publicarEm(admin, base, { nome, inicio }, familia) {
  const resposta = await guardarNoPainel(admin, base, nome, { ...CONTEUDO, identidade: { ...base.cliente(nome).dados.identidade, familia, variantes: { inicio } } });
  if (resposta.status !== 200) throw new Error(JSON.stringify(resposta.corpo));
  const cliente = base.cliente(nome);
  const publicado = await publicar(admin, cliente.id);
  if (publicado.status !== 200) throw new Error(`Não consegui publicar ${nome} em ${familia}.`);
  return cliente;
}

module.exports = { FAMILIAS, prepararSitesCompletos, publicarEm };
