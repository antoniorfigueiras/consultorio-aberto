import { after } from 'next/server';
import { comIdentidadeNova } from '@/lib/sites/aspetoDoSite';
import { atualizarCliente } from '@/lib/base/bd';
import { CAMPOS, NOMES_CLIENTE, normalizar, textosOcultosDepois } from '@/lib/pedido/campos';
import { normalizarEquipa } from '@/lib/pedido/equipa';
import { avisarAlteracao } from '@/lib/base/notificacoes';
import { normalizarChavesDasPerguntas, normalizarPerguntas, semIds } from '@/lib/pedido/perguntas';
import { republicarSePublicado } from '@/lib/sites/publicar';
import { espelhoDaPrincipal, normalizarServicos, servicosDe } from '@/lib/pedido/servicos';
import { clienteDaSessao, naoAutorizado } from '@/lib/acesso/sessao';
import { normalizarTextosDasAreas } from '@/lib/textos/textosDoSite';

// Um campo nunca preenchido (undefined) e um campo vazio ('' ou []) contam como iguais
const valorComparavel = (valor) => JSON.stringify(valor == null || (Array.isArray(valor) && !valor.length) ? '' : valor);

// O cliente muda os textos do site na app "O meu consultório". Só os campos de NOMES_CLIENTE: o nome, o título e a cédula passam por ti.
export async function PUT(pedido) {
  const cliente = await clienteDaSessao();
  if (!cliente) return naoAutorizado();

  const corpo = await pedido.json().catch(() => null);
  if (!corpo || typeof corpo !== 'object' || Array.isArray(corpo)) return Response.json({ ok: false, erro: 'Pedido inválido.' }, { status: 400 });

  const { dados, erros } = normalizar(corpo, NOMES_CLIENTE, { profissao: cliente.dados.profissao });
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
  // Os serviços (componentes/editar/EditarServicos.js, lib/pedido/servicos.js): a duração e o preço da consulta principal ficam também
  // em duracao e preco, para o diretório e os cartões
  let servicos = null;
  if (corpo.servicos !== undefined && corpo.servicos !== '') {
    const lidos = normalizarServicos(corpo.servicos, { profissao: cliente.dados.profissao });
    if (lidos.erro) erros.servicos = lidos.erro;
    else servicos = lidos.servicos;
  }
  // As perguntas frequentes próprias (componentes/editar/EditarPerguntas.js, lib/pedido/perguntas.js); uma lista vazia tira-as todas
  let perguntas = null;
  if (corpo.perguntas !== undefined) {
    const lidas = normalizarPerguntas(corpo.perguntas, { profissao: cliente.dados.profissao });
    if (lidas.erro) erros.perguntas = lidas.erro;
    else perguntas = lidas.perguntas;
  }
  // A ordem das perguntas e as da profissão tiradas (lib/pedido/perguntas.js), e os textos de sempre tirados do site
  // (lib/pedido/campos.js, TEXTOS_OCULTAVEIS): só o que vem no pedido muda
  const extras = {};
  for (const nome of ['ordemDasPerguntas', 'perguntasOcultas']) {
    if (corpo[nome] === undefined) continue;
    const lidas = normalizarChavesDasPerguntas(corpo[nome]);
    if (!lidas) erros.perguntas = 'Não foi possível ler a ordem das perguntas.';
    else extras[nome] = lidas;
  }
  if (corpo.textosOcultos !== undefined) extras.textosOcultos = textosOcultosDepois(cliente.dados.textosOcultos, corpo.textosOcultos);
  // O texto de cada área (componentes/editar/EditarTextosDasAreas.js, lib/textos/textosDoSite.js): só os das áreas guardadas agora
  let textosDasAreas = null;
  if (corpo.textosDasAreas !== undefined) {
    const lidos = normalizarTextosDasAreas(corpo.textosDasAreas, { areas: dados.areas ?? [], profissao: cliente.dados.profissao });
    if (lidos.erro) erros.textosDasAreas = lidos.erro;
    else textosDasAreas = lidos.textosDasAreas;
  }
  // O aspeto escolhido em "O aspeto do teu site" e ainda não guardado vem junto (componentes/editar/AspetoDoSite.js): sem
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
  // Os serviços contam como mudados só se o que o site mostra mudou (sem os ids, que o editor cria)
  const semId = (lista) => lista.map(({ id, ...servico }) => servico);
  if (servicos && valorComparavel(semId(servicos)) !== valorComparavel(semId(servicosDe(cliente.dados)))) mudados.push('servicos');
  if (perguntas && valorComparavel(semIds(perguntas)) !== valorComparavel(semIds(cliente.dados.perguntas))) mudados.push('perguntas');
  if (textosDasAreas && valorComparavel(textosDasAreas) !== valorComparavel(cliente.dados.textosDasAreas ?? {})) mudados.push('textosDasAreas');
  for (const [nome, valor] of Object.entries(extras)) if (valorComparavel(valor) !== valorComparavel(cliente.dados[nome])) mudados.push(nome);
  const comServicos = { ...(servicos ? { servicos, ...espelhoDaPrincipal(servicos) } : {}), ...(perguntas ? { perguntas } : {}), ...(textosDasAreas ? { textosDasAreas } : {}), ...extras };
  const respostaDoAspeto = aspeto ? { aspeto: { identidade: aspeto.identidade, anteriores: aspeto.identidadesAnteriores } } : {};
  // O que o editor guarda à parte dos campos (a ordem das perguntas, as tiradas e os textos tirados), como ficou
  const extrasDe = (dadosDoSite) => ({ ordemDasPerguntas: dadosDoSite.ordemDasPerguntas ?? [], perguntasOcultas: dadosDoSite.perguntasOcultas ?? [], textosOcultos: dadosDoSite.textosOcultos ?? [] });
  if (!mudados.length) return Response.json({ ok: true, dados, servicos: servicosDe(cliente.dados), perguntas: cliente.dados.perguntas ?? [], textosDasAreas: cliente.dados.textosDasAreas ?? {}, extras: extrasDe(cliente.dados), ...respostaDoAspeto });

  let atualizado = atualizarCliente(cliente.id, { slug: cliente.slug, dados: { ...cliente.dados, ...dados, ...aspeto, ...comServicos } });
  const NOMES_A_PARTE = {
    equipa: 'a equipa',
    identidade: 'o aspeto do site',
    servicos: 'as consultas e os preços',
    perguntas: 'as perguntas frequentes',
    ordemDasPerguntas: 'a ordem das perguntas',
    perguntasOcultas: 'as perguntas da profissão',
    textosOcultos: 'os textos de sempre que aparecem no site',
    textosDasAreas: 'os textos das áreas',
  };
  const nomeDoMudado = (nome) => NOMES_A_PARTE[nome] ?? CAMPOS[nome].rotulo;
  after(() => avisarAlteracao(atualizado, `Mudou: ${mudados.map(nomeDoMudado).join(', ')}.`));

  try {
    atualizado = await republicarSePublicado(atualizado);
  } catch {
    return Response.json({ ok: false, erro: 'Ficou guardado, mas o site não foi atualizado. Avisa-nos.' }, { status: 500 });
  }
  return Response.json({ ok: true, dados, servicos: servicosDe(atualizado.dados), perguntas: atualizado.dados.perguntas ?? [], textosDasAreas: atualizado.dados.textosDasAreas ?? {}, extras: extrasDe(atualizado.dados), ...respostaDoAspeto });
}
