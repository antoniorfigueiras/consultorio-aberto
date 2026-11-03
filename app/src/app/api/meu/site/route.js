import { after } from 'next/server';
import { comIdentidadeNova } from '@/lib/aspetoDoSite';
import { atualizarCliente } from '@/lib/bd';
import { CAMPOS, NOMES_CLIENTE, normalizar } from '@/lib/campos';
import { normalizarEquipa } from '@/lib/equipa';
import { avisarAlteracao } from '@/lib/notificacoes';
import { republicarSePublicado } from '@/lib/publicar';
import { clienteDaSessao, naoAutorizado } from '@/lib/sessao';

// Um campo nunca preenchido (undefined) e um campo vazio ('' ou []) contam como iguais
const valorComparavel = (valor) => JSON.stringify(valor == null || (Array.isArray(valor) && !valor.length) ? '' : valor);

// O cliente muda os textos do site na app "O meu consultório". Só os campos de NOMES_CLIENTE: o nome, o título e a cédula passam por ti.
export async function PUT(pedido) {
  const cliente = await clienteDaSessao();
  if (!cliente) return naoAutorizado();

  const corpo = await pedido.json().catch(() => null);
  if (!corpo || typeof corpo !== 'object' || Array.isArray(corpo)) return Response.json({ ok: false, erro: 'Pedido inválido.' }, { status: 400 });

  const { dados, erros } = normalizar(corpo, NOMES_CLIENTE);
  // Os campos que não vêm no pedido ficam como estão (por exemplo, o aspeto, numa versão antiga da app)
  for (const nome of NOMES_CLIENTE) {
    if (corpo[nome] !== undefined) continue;
    dados[nome] = cliente.dados[nome];
    delete erros[nome];
  }
  // Numa clínica, a equipa também se muda aqui (sem as fotografias, que vão pela rota das imagens)
  if (cliente.dados.tipo === 'clinica' && corpo.equipa !== undefined) {
    const lida = normalizarEquipa(corpo.equipa, cliente.dados.equipa ?? [], cliente.dados.profissao);
    if (lida.erro) erros.equipa = lida.erro;
    else if (!lida.equipa.length) erros.equipa = 'A equipa precisa de pelo menos um profissional.';
    else dados.equipa = lida.equipa;
  }
  // O aspeto escolhido em "O aspeto do teu site" e ainda não guardado vem junto (componentes/AspetoDoSite.js): sem
  // isto, o "Guardar" deixava-o para trás
  let aspeto = null;
  if (corpo.identidade != null) {
    const nova = comIdentidadeNova(cliente.dados, corpo.identidade);
    if (nova.erro) erros.identidade = nova.erro;
    else aspeto = { identidade: nova.dados.identidade, identidadesAnteriores: nova.dados.identidadesAnteriores };
  }
  if (Object.keys(erros).length) return Response.json({ ok: false, erro: erros.identidade ?? 'Há campos por corrigir.', erros }, { status: 400 });

  const mudados = NOMES_CLIENTE.filter((nome) => valorComparavel(dados[nome]) !== valorComparavel(cliente.dados[nome]));
  if (dados.equipa && valorComparavel(dados.equipa) !== valorComparavel(cliente.dados.equipa)) mudados.push('equipa');
  if (aspeto && valorComparavel(aspeto.identidade) !== valorComparavel(cliente.dados.identidade)) mudados.push('identidade');
  const respostaDoAspeto = aspeto ? { aspeto: { identidade: aspeto.identidade, anteriores: aspeto.identidadesAnteriores } } : {};
  if (!mudados.length) return Response.json({ ok: true, dados, ...respostaDoAspeto });

  let atualizado = atualizarCliente(cliente.id, { slug: cliente.slug, dados: { ...cliente.dados, ...dados, ...aspeto } });
  const nomeDoMudado = (nome) => (nome === 'equipa' ? 'a equipa' : nome === 'identidade' ? 'o aspeto do site' : CAMPOS[nome].rotulo);
  after(() => avisarAlteracao(atualizado, `Mudou: ${mudados.map(nomeDoMudado).join(', ')}.`));

  try {
    atualizado = await republicarSePublicado(atualizado);
  } catch {
    return Response.json({ ok: false, erro: 'Ficou guardado, mas o site não foi atualizado. Avisa-nos.' }, { status: 500 });
  }
  return Response.json({ ok: true, dados, ...respostaDoAspeto });
}
