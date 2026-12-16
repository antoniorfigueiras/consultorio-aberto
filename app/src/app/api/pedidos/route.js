import { after } from 'next/server';
import { identidadesOcupadas } from '@/lib/sites/aspetoDoSite';
import { dadosDoAssistente, errosDasRespostas } from '@/lib/pedido/assistente';
import { atualizarCliente, criarCliente, emailBase, emailBaseConfirmadoNaLista, guardarNoCliente, listarClientes, usarConvitePiloto } from '@/lib/base/bd';
import { arrumarDominio, erroDoDominio } from '@/lib/presenca/dominio';
import { estadoDoDominio } from '@/lib/presenca/dominioLivre';
import { limparOrigem } from '@/lib/numeros/campanhas';
import { quemConvida } from '@/lib/publico/convites';
import { MAXIMO_GALERIA, guardarFotografia, lerFotografia, lerLogotipo, temFicheiro } from '@/lib/imagens/fotografias';
import { aindaNaoAbrimos, preLancamento, precoDeLancamentoEmVigor } from '@/lib/publico/lancamento';
import { demasiadosPedidos, excedeLimite } from '@/lib/base/limites';
import { configPrincipal, profissoesVisiveis } from '@/lib/sites/modelo';
import { notificarAdmin } from '@/lib/base/notificacoes';
import { conviteDePilotoLivre, precoDoPiloto } from '@/lib/publico/piloto';
import { normalizarFundador } from '@/lib/pagamentos/fundadores';
import { normalizarIdentidade } from '@/lib/sites/identidade/index.js';
import { desviar } from '@/lib/sites/identidade/unicidade.js';
import { textosDaBiblioteca, tomDoSite } from '@/lib/textos/textosDoSite';

const pedidoInvalido = () => Response.json({ ok: false, erro: 'Não foi possível ler as respostas.' }, { status: 400 });

// Recebe as respostas do assistente (/comecar) e guarda o cliente como "por rever". Antes de abrir, só aceita pedidos
// com um convite do piloto ainda por usar (lib/publico/piloto.js), que ficam logo como fundadores.
export async function POST(pedido) {
  // Quem pede um site manda um pedido, ou poucos: 20 por hora, em cada IP, chegam e sobram
  const espera = excedeLimite('pedidos', pedido, 20, 60 * 60);
  if (espera) return demasiadosPedidos(espera);

  let formulario;
  try {
    formulario = await pedido.formData();
  } catch {
    return preLancamento() ? aindaNaoAbrimos() : pedidoInvalido();
  }
  const piloto = conviteDePilotoLivre(formulario.get('piloto'));
  if (preLancamento() && !piloto) return aindaNaoAbrimos();

  // Campo escondido: só os robôs o preenchem. Responde como se corresse bem, sem guardar nada.
  if (formulario.get('empresa')) return Response.json({ ok: true });

  let respostas;
  try {
    respostas = JSON.parse(String(formulario.get('respostas') ?? ''));
  } catch {
    return pedidoInvalido();
  }
  if (!respostas || typeof respostas !== 'object' || Array.isArray(respostas)) return pedidoInvalido();

  const erros = errosDasRespostas(respostas);
  // Só as profissões abertas recebem pedidos (as "oculta" de modelos/site/profissoes.json ainda não)
  if (respostas.profissao && !Object.hasOwn(profissoesVisiveis(), String(respostas.profissao))) erros.profissao = 'Ainda não fazemos sites para esta profissão.';
  if (formulario.get('consentimento') !== 'sim') erros.enviar = 'Para continuar, confirma que leste os termos do serviço e o aviso de privacidade.';
  // O domínio pedido (opcional) tem de estar livre: sem resposta do registo, aceita-se e confirma-se ao registar
  const dominioPedido = arrumarDominio(respostas.dominioPedido);
  if (!erros.enviar && dominioPedido && !erroDoDominio(dominioPedido)) {
    const deOutro = listarClientes().some((outro) => outro.dados.dominio === dominioPedido || outro.dados.dominioPorNos?.dominio === dominioPedido);
    if (deOutro || (await estadoDoDominio(dominioPedido)) === 'ocupado') erros.enviar = `O ${dominioPedido} já está registado. Escolhe outro, ou deixa o domínio para depois.`;
  }

  const ficheiro = formulario.get('fotografia');
  let fotografia = null;
  if (temFicheiro(ficheiro)) {
    fotografia = await lerFotografia(ficheiro);
    if (fotografia.erro) erros.fotografia = fotografia.erro;
  }
  // O logótipo e até 4 fotografias do consultório, se vierem
  let logotipo = null;
  if (temFicheiro(formulario.get('logotipo'))) {
    logotipo = await lerLogotipo(formulario.get('logotipo'));
    if (logotipo.erro) erros.fotografia = logotipo.erro;
  }
  const galeria = [];
  for (const foto of formulario.getAll('galeria').filter(temFicheiro).slice(0, MAXIMO_GALERIA)) {
    const lida = await lerFotografia(foto, 'espaco');
    if (lida.erro) erros.fotografia = lida.erro;
    else galeria.push(lida);
  }

  if (Object.keys(erros).length) {
    return Response.json({ ok: false, erro: 'Há respostas por corrigir.', erros }, { status: 400 });
  }

  // De onde veio (lib/numeros/origens.js) e, se veio pelo link de um cliente, quem o convidou (lib/publico/convites.js)
  const convidou = quemConvida(formulario.get('convite'));
  const origem = limparOrigem(formulario.get('origem')) || (convidou ? 'convite' : 'direto');
  // Quem confirmou a inscrição na lista de lançamento com este email, e pede o site no prazo (os 30 dias a seguir à
  // abertura), fica com o preço de lançamento (lib/pagamentos/fundadores.js)
  const dados = dadosDoAssistente(respostas);
  // A proposta escolhida (ou a primeira, sem escolha), validada aqui sem confiar no browser; sem uma válida, o site usa a
  // da migração (lib/sites/modelo.js, clienteComIdentidade)
  // E livre: se outro site da mesma cidade ficou com uma igual entretanto, o tom desvia-se (sites/identidade/unicidade.js)
  // Com os dados do pedido: uma família exclusiva de outra profissão (a Sala, fora da psicologia) passa à que a substitui
  const identidade = normalizarIdentidade(dados.identidade, dados);
  if (identidade) dados.identidade = desviar(identidade, dados.cidade ?? '', identidadesOcupadas());
  else delete dados.identidade;
  // Os textos da biblioteca, no tom do gosto: a frase de abertura menos usada na cidade e o texto de cada área
  // (lib/textos/textosDoSite.js); ficam no site, e mudam-se no painel e na app
  Object.assign(dados, textosDaBiblioteca(dados, { tom: tomDoSite({ profissao: dados.profissao, gosto: respostas.gosto }), semente: dados.identidade?.semente, outros: listarClientes().map((outro) => outro.dados) }));
  if (precoDeLancamentoEmVigor() && emailBaseConfirmadoNaLista(emailBase(dados.email))) dados.precoLancamento = 'sim';
  if (piloto) dados.piloto = 'sim';
  // A prova de que aceitou os termos (a caixa do último passo, verificada acima): quando, e que versão (a data da última
  // atualização dos textos legais, "atualizado" em config.json; o texto de cada versão fica no histórico do git)
  dados.termosAceites = { em: new Date().toISOString(), versao: configPrincipal().atualizado };
  const cliente = criarCliente(dados, { origem, convidadoPor: convidou?.id ?? null });
  if (piloto) {
    usarConvitePiloto(piloto.codigo, cliente.id);
    // O piloto é pago a preço de fundador: o pedido fica fundador, como se o marcasses no painel (api/clientes/[id]/fundador),
    // e a entrada paga-se depois de aprovar o site, como nos outros (lib/pagamentos/cobrancas.js)
    const { fundador } = normalizarFundador({ fundador: true, ...precoDoPiloto() }, null);
    if (fundador) guardarNoCliente('fundador', cliente.id, fundador);
  }
  // Numa clínica não há retrato: uma fotografia que venha como tal (uma fotografia de grupo) vai para a frente das do
  // espaço, se couber
  if (fotografia && dados.tipo === 'clinica') {
    if (galeria.length < MAXIMO_GALERIA) galeria.unshift(fotografia);
    fotografia = null;
  }
  if (fotografia || logotipo || galeria.length) {
    const imagens = {};
    if (fotografia) imagens.fotografia = await guardarFotografia(cliente.slug, fotografia);
    if (logotipo) {
      imagens.logotipo = await guardarFotografia(cliente.slug, logotipo);
      imagens.logotipoTom = logotipo.tom;
    }
    if (galeria.length) imagens.galeria = [];
    for (const foto of galeria) imagens.galeria.push(await guardarFotografia(cliente.slug, foto));
    atualizarCliente(cliente.id, { slug: cliente.slug, dados: { ...cliente.dados, ...imagens } });
  }

  // Avisa-te no telemóvel depois de responder, para o psicólogo não ficar à espera
  after(() =>
    notificarAdmin({
      titulo: 'Pedido novo',
      texto: `${cliente.dados.nome} · ${cliente.dados.titulo}${cliente.dados.dominioPorNos ? ` · pediu ${cliente.dados.dominioPorNos.dominio}` : ''}${cliente.dados.siteAtual ? ' · já tem site' : ''}`,
      url: `/painel/${cliente.id}`,
      tag: `pedido-${cliente.id}`,
    }),
  );
  return Response.json({ ok: true });
}
