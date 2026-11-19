// Três contas de exemplo na base local (dados/consultorio.db), para testar a app do profissional (/meu) no desenvolvimento.
// Corre com o servidor de desenvolvimento a arrancar em CONSULTORIO_PRE_LANCAMENTO=nao (porta 3001); não toca no site real.
// Imprime os links de entrada (cada um serve uma vez). Corre de novo para novos links; não recria as contas.
process.env.PORTA_TESTES = process.env.PORTA_TESTES || '3001';
const fs = require('node:fs');
const path = require('node:path');
const APP = path.resolve(__dirname, '..');
const a = require(path.join(APP, 'testes', 'ajudas.cjs'));

const lerVariavel = (nome) => {
  const linha = fs.readFileSync(path.join(APP, '.env.local'), 'utf8').split('\n').find((l) => l.startsWith(`${nome}=`));
  return linha?.slice(nome.length + 1).trim().replace(/^["']|["']$/g, '');
};

const EXEMPLOS = [
  { nome: 'Marta Rocha', titulo: 'Psicóloga clínica', cidade: 'Braga', onde: 'ambos', areas: ['Ansiedade', 'Stress e burnout', 'Autoestima'] },
  { nome: 'Rita Por Aprovar', titulo: 'Psicóloga', cidade: 'Porto', onde: 'consultorio', areas: ['Depressão'] },
  {
    nome: 'Clínica do Largo', tipo: 'clinica', titulo: 'Clínica de psicologia', cedula: '', entidade: 'Largo, Lda.', cidade: 'Póvoa de Varzim', onde: 'ambos', areas: ['Ansiedade'],
    equipa: [{ nome: 'Ana Sá', titulo: 'Psicóloga', cedula: '22222' }, { nome: 'Rui Vaz', titulo: 'Psicólogo', cedula: '33333' }],
  },
];

async function main() {
  const palavraPasse = lerVariavel('ADMIN_PALAVRA_PASSE');
  if (!palavraPasse) throw new Error('Falta ADMIN_PALAVRA_PASSE no .env.local.');
  const entrada = await a.obter('/api/sessao', { method: 'POST', ...a.json({ palavraPasse }) });
  const admin = entrada.headers.get('set-cookie')?.split(';')[0];
  if (!admin) throw new Error('Não entrei no painel: confere a palavra-passe do .env.local.');

  const base = () => a.abrirBaseDeDados({ dados: path.join(APP, 'dados') });
  for (const exemplo of EXEMPLOS) {
    const bd = base();
    const existe = bd.cliente(exemplo.nome);
    bd.fechar();
    if (existe) continue;
    const { status, corpo } = await a.fazerPedido(exemplo);
    if (status !== 200) throw new Error(`Pedido de ${exemplo.nome} recusado (${status}): ${JSON.stringify(corpo)}. Arranca o dev com CONSULTORIO_PRE_LANCAMENTO=nao.`);
  }

  const bd = base();
  const marta = bd.cliente('Marta Rocha');
  const clinica = bd.cliente('Clínica do Largo');
  const rita = bd.cliente('Rita Por Aprovar');
  bd.fechar();

  const pedir = async (caminho) => (await (await a.obter(caminho, { method: 'POST', headers: { cookie: admin } })).json());
  await a.publicar(admin, marta.id);
  await a.publicar(admin, clinica.id);
  const { link: linkMarta } = await pedir(`/api/clientes/${marta.id}/link`);
  const { link: linkClinica } = await pedir(`/api/clientes/${clinica.id}/link`);
  const { link: linkRita } = await pedir(`/api/clientes/${rita.id}/aprovacao`);

  console.log('\nLinks de entrada (cada um serve uma vez e vale 7 dias):\n');
  console.log(`Marta Rocha, psicóloga, site no ar:\n  ${linkMarta}\n`);
  console.log(`Clínica do Largo, clínica, site no ar:\n  ${linkClinica}\n`);
  console.log(`Rita Por Aprovar, site por aprovar (aparece «Ver e aprovar»):\n  ${linkRita}\n`);
}

main().catch((erro) => {
  console.error(erro.message);
  process.exit(1);
});
