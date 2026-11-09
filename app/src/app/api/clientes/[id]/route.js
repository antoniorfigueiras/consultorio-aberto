import { comIdentidadeNova } from '@/lib/sites/aspetoDoSite';
import { GRUPOS_EDITOR, normalizar, textosOcultosDepois } from '@/lib/pedido/campos';
import { apagarCliente, atualizarCliente, listarClientes, obterCliente, slugDisponivel } from '@/lib/base/bd';
import { ENDERECOS_RESERVADOS } from '@/lib/sites/enderecos';
import { normalizarEquipa } from '@/lib/pedido/equipa';
import { apagarFotografias } from '@/lib/imagens/fotografias';
import { profissoes } from '@/lib/sites/modelo';
import { retirarSite } from '@/lib/sites/publicar';
import { normalizarChavesDasPerguntas, normalizarPerguntas } from '@/lib/pedido/perguntas';
import { espelhoDaPrincipal, normalizarServicos } from '@/lib/pedido/servicos';
import { normalizarTextosDasAreas } from '@/lib/textos/textosDoSite';
import { eAdmin, naoAutorizado } from '@/lib/acesso/sessao';

const NOMES = GRUPOS_EDITOR.flatMap((grupo) => grupo.campos);

// Guardar as alterações feitas no painel
export async function PUT(pedido, { params }) {
  if (!(await eAdmin())) return naoAutorizado();
  const { id } = await params;
  const cliente = obterCliente(id);
  if (!cliente) return Response.json({ ok: false, erro: 'Cliente não encontrado.' }, { status: 404 });

  const corpo = await pedido.json().catch(() => ({}));
  const { dados, erros } = normalizar(corpo, NOMES, { profissao: corpo.profissao ?? cliente.dados.profissao });

  const slug = String(corpo.slug ?? '').trim();
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slug.length > 60) {
    erros.slug = 'Usa só letras minúsculas sem acentos, algarismos e hífenes.';
  } else if (ENDERECOS_RESERVADOS.has(slug)) {
    erros.slug = 'Este endereço é de uma página do Consultório Aberto. Escolhe outro, por exemplo com o apelido.';
  } else if (!slugDisponivel(slug, cliente.id)) {
    erros.slug = 'Já existe outro cliente com este endereço.';
  }

  // As profissões escondidas (profissoes.json, "oculta") não se escolhem, a não ser que o cliente já tenha uma
  const profissao = Object.hasOwn(profissoes(), corpo.profissao) ? profissoes()[corpo.profissao] : null;
  if (!profissao || (profissao.oculta && corpo.profissao !== cliente.dados.profissao)) erros.profissao = 'Escolhe uma profissão.';

  // Numa clínica, a cédula é de cada pessoa da equipa (lib/pedido/equipa.js), e a equipa tem de ter alguém
  const clinica = dados.tipo === 'clinica';
  if (clinica) delete erros.cedula;
  let equipa = cliente.dados.equipa;
  if (corpo.equipa !== undefined) {
    const lida = normalizarEquipa(corpo.equipa, cliente.dados.equipa ?? [], corpo.profissao ?? cliente.dados.profissao);
    if (lida.erro) erros.equipa = lida.erro;
    else equipa = lida.equipa;
  }
  if (clinica && !equipa?.length && !erros.equipa) erros.equipa = 'Junta pelo menos um profissional à equipa.';

  // Os serviços (componentes/editar/EditarServicos.js, lib/pedido/servicos.js): a duração e o preço da consulta principal ficam também
  // em duracao e preco, para o diretório e os cartões
  let servicos = null;
  if (corpo.servicos !== undefined && corpo.servicos !== '') {
    const lidos = normalizarServicos(corpo.servicos, { profissao: corpo.profissao ?? cliente.dados.profissao });
    if (lidos.erro) erros.servicos = lidos.erro;
    else servicos = lidos.servicos;
  }

  // As perguntas frequentes próprias (componentes/editar/EditarPerguntas.js, lib/pedido/perguntas.js)
  let perguntas = null;
  if (corpo.perguntas !== undefined) {
    const lidas = normalizarPerguntas(corpo.perguntas, { profissao: corpo.profissao ?? cliente.dados.profissao });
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
    const lidos = normalizarTextosDasAreas(corpo.textosDasAreas, { areas: dados.areas ?? cliente.dados.areas ?? [], profissao: corpo.profissao ?? cliente.dados.profissao });
    if (lidos.erro) erros.textosDasAreas = lidos.erro;
    else textosDasAreas = lidos.textosDasAreas;
  }

  // Cada domínio tem uma pasta só sua no servidor (ver publicar.js)
  if (dados.dominio && listarClientes().some((outro) => outro.id !== cliente.id && outro.dados.dominio === dados.dominio)) {
    erros.dominio = 'Já existe outro cliente com este domínio.';
  }

  // O aspeto escolhido em "O aspeto do site" e ainda não guardado vem junto (componentes/editar/AspetoDoSite.js): sem isto,
  // o "Guardar" e o "Publicar" deixavam-no para trás
  let aspeto = {};
  if (corpo.identidade != null) {
    const nova = comIdentidadeNova(cliente.dados, corpo.identidade);
    if (nova.erro) erros.identidade = nova.erro;
    else aspeto = { identidade: nova.dados.identidade, identidadesAnteriores: nova.dados.identidadesAnteriores };
  }

  if (Object.keys(erros).length) {
    return Response.json({ ok: false, erro: erros.identidade ?? 'Há campos por corrigir.', erros }, { status: 400 });
  }

  const vagasMudaram = dados.vagas !== (cliente.dados.vagas ?? 'sim');
  // O que não está no editor (horários livres, aviso, textos…) é do cliente e fica como está
  const atualizado = atualizarCliente(cliente.id, {
    slug,
    dados: {
      ...cliente.dados,
      ...dados,
      ...aspeto,
      profissao: corpo.profissao,
      fotografia: cliente.dados.fotografia ?? '',
      ...(equipa ? { equipa } : {}),
      ...(servicos ? { servicos, ...espelhoDaPrincipal(servicos) } : {}),
      ...(perguntas ? { perguntas } : {}),
      ...(textosDasAreas ? { textosDasAreas } : {}),
      ...extras,
      vagasAtualizadoEm: vagasMudaram ? new Date().toISOString() : (cliente.dados.vagasAtualizadoEm ?? ''),
    },
  });
  return Response.json({ ok: true, cliente: atualizado });
}

// Apagar o cliente: o site sai do ar e saem os dados, as fotografias, as estatísticas e os pagamentos.
// Nas cópias de segurança, os dados ainda ficam os dias que elas guardam (14).
export async function DELETE(_pedido, { params }) {
  if (!(await eAdmin())) return naoAutorizado();
  const { id } = await params;
  const cliente = obterCliente(id);
  if (!cliente) return Response.json({ ok: false, erro: 'Cliente não encontrado.' }, { status: 404 });
  if (cliente.estado === 'exemplo') return Response.json({ ok: false, erro: 'O site de exemplo não se apaga: muda-se em modelos/exemplo.json.' }, { status: 400 });

  await retirarSite(cliente);
  await apagarFotografias(cliente);
  apagarCliente(cliente.id);
  return Response.json({ ok: true });
}
