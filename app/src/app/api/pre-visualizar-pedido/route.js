import { dadosDoAssistente } from '@/lib/pedido/assistente';
import { clienteDeExemplo } from '@/lib/sites/exemplo';
import { demasiadosPedidos, excedeLimite } from '@/lib/base/limites';
import { paginasCliente, respostaHtml } from '@/lib/sites/modelo';
import { textosDaBiblioteca, tomDoSite } from '@/lib/textos/textosDoSite';
import { clienteDeExemploNovo } from '@/lib/sites/exemplos';

// No Experimenta, as fotografias de cada desenho: as do exemplo que o mostra na página principal (modelos/exemplos)
const EXEMPLO_DO_DESENHO = { tarde: 'sofia', sala: 'sofia', lado: 'duarte', indice: 'beatriz', atelier: 'duarte', caderno: 'marta', mosaico: 'carolina', essencial: 'beatriz' };

// Gera o site com as respostas do assistente, enquanto o psicólogo as vai dando. Não guarda nada, por isso também
// funciona antes de abrir, para experimentar (os pedidos, esses, só depois).
export async function POST(pedido) {
  // O assistente pede uma por cada pausa a escrever: 600 em 10 minutos dão para escrever à vontade
  const espera = excedeLimite('pre-visualizar', pedido, 600, 10 * 60);
  if (espera) return demasiadosPedidos(espera);

  const bruto = await pedido.text();
  if (bruto.length > 20000) return new Response('Pedido demasiado grande', { status: 413 });

  let corpo;
  try {
    corpo = JSON.parse(bruto);
  } catch {
    return new Response('Pedido inválido', { status: 400 });
  }

  const respostas = corpo?.respostas ?? {};
  const dados = dadosDoAssistente(respostas, { rascunho: true });
  // Os textos da biblioteca, como no pedido (lib/textos/textosDoSite.js), sem contar com os outros sites: sem cidade ainda,
  // a frase diz "na tua cidade"
  Object.assign(
    dados,
    textosDaBiblioteca(dados, { tom: tomDoSite({ profissao: dados.profissao, gosto: respostas.gosto }), semente: dados.identidade?.semente, semCidade: !String(respostas.cidade ?? '').trim() }),
  );
  // A fotografia escolhida ainda só existe no browser: chega como endereço blob: e só serve para ver
  const blob = (valor) => /^blob:https?:\/\/[^\s"'<>]+$/.test(String(valor ?? ''));
  if (blob(corpo?.fotografiaPrevia)) dados.fotografia = corpo.fotografiaPrevia;
  // O logótipo e as fotografias do consultório, também só no browser
  if (blob(corpo?.logotipoPrevia)) {
    dados.logotipo = corpo.logotipoPrevia;
    // O tom, medido no browser (lib/sites/aspeto.js, tomDoLogotipo)
    if (['escuro', 'claro'].includes(corpo?.logotipoTom)) dados.logotipoTom = corpo.logotipoTom;
  }
  if (Array.isArray(corpo?.galeriaPrevia)) dados.galeria = corpo.galeriaPrevia.filter(blob).slice(0, 4);
  // A secção "Experimenta" da página principal usa as fotografias de um consultório de exemplo. Cada desenho tem o seu
  // (desde 11/11/2026, pesquisa/19: com a mesma sala nas três propostas, pareciam peles do mesmo site): as do exemplo
  // desse desenho, servidas em /exemplos/<nome>/imagens/, sem retratos. O Mosaico fica sem fotografias, como a Carolina.
  // No Editorial, as da Inês, já servidas em /api/fotografias/. O retrato só vai com o nome da Inês: é de uma modelo, e
  // só aparece como exemplo (CREDITOS.md).
  if (corpo?.fotografiasDoExemplo === true) {
    const doDesenho = EXEMPLO_DO_DESENHO[dados.identidade?.familia];
    const exemplo = clienteDeExemplo()?.dados;
    if (doDesenho) {
      dados.galeria = (clienteDeExemploNovo(doDesenho)?.dados.galeria ?? []).map((nome) => `/exemplos/${doDesenho}/imagens/${nome}`);
    } else if (exemplo) {
      dados.galeria = (exemplo.galeria ?? []).map((nome) => `/api/fotografias/${nome}`);
      if (exemplo.fotografia && dados.nome === exemplo.nome) dados.fotografia = `/api/fotografias/${exemplo.fotografia}`;
    }
  }

  let html;
  try {
    html = paginasCliente(
      { dados, atualizadoEm: new Date().toISOString() },
      { raizPartilhado: '/recursos/partilhado/', raizModelo: '/recursos/site/', raizSites: '/recursos/sites/', raizFotografia: '', linkInicio: '#', linkPrivacidade: '#', linkContacto: '#', urlRede: '/rede/', semScripts: true },
    ).index;
  } catch {
    return new Response('Não foi possível gerar a pré-visualização', { status: 400 });
  }

  // Dentro do quadro de pré-visualização, as ligações não levam a lado nenhum. Sem o script do site, a barra de marcar não
  // se esconde com o botão da abertura à vista: sai aqui, para não se verem dois botões iguais seguidos
  return respostaHtml(html.replace('<head>', '<head>\n<base target="_blank">').replace('</head>', '<style>.barra-movel:not([data-sempre]){display:none}</style>\n</head>'));
}
