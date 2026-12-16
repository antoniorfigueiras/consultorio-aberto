// O cabeçalho do Consultório Aberto, o mesmo em todas as páginas para profissionais: a página principal, os guias e os
// textos legais (modelos/principal, por paginaPrincipal em lib/sites/modelo.js) e as ferramentas grátis do Next (a calculadora
// e o consentimento, por componentes/publico/CabecalhoDoSite.js). O estilo está em modelos/partilhado/cabecalho.css, e o menu
// funciona com modelos/partilhado/cabecalho.js, que lhe junta as secções da página (os elementos com data-seccao).
// Não importa nada, para lib/sites/modelo.js o poder usar sem importações em círculo.

const escapar = (texto) => String(texto).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// As ferramentas grátis, no menu de todas as páginas
const FERRAMENTAS = [
  { chave: 'calculadora', ligacao: '/quanto-cobrar', nome: 'Quanto cobrar', descricao: 'A calculadora do preço da consulta' },
  { chave: 'consentimento', ligacao: '/consentimento-informado', nome: 'Consentimento informado', descricao: 'Pronto a imprimir, com os teus dados' },
  { chave: 'teste', ligacao: '/site-em-ordem', nome: 'O teu site está em ordem?', descricao: 'Dez perguntas para quem já tem site' },
  { chave: 'guias', ligacao: '/guias', nome: 'Guias', descricao: 'Para quem abre consultório' },
];

// As ligações do cabeçalho da página principal, no computador (no telemóvel estão no menu, com as outras secções)
const LIGACOES_DO_INICIO = [
  ['#como-funciona', 'Como funciona'],
  ['#inclui', 'O que inclui'],
  ['#rede', 'Rede de colegas'],
  ['#preco', 'Preço'],
];
// As da página principal antes de abrir (pre-lancamento.html), que não tem o «Como funciona» nem a rede
const LIGACOES_DO_PRE = [
  ['#experimenta', 'Experimenta'],
  ['#inclui', 'O que inclui'],
  ['#desenhos', 'Os desenhos'],
  ['#ja-tens-site', 'Já tens site?'],
  ['#preco', 'Preço'],
];

const seta = (caminho) =>
  `<svg class="topo__menu-seta-botao" viewBox="0 0 20 20" aria-hidden="true"><path d="${caminho}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const SETA = seta('M4 10h11M11 5l5 5-5 5');
const SETA_PARA_TRAS = seta('M16 10H5M9 5l-5 5 5 5');

/**
 * O HTML do cabeçalho.
 * pagina: inicio (a página principal), pre (a página principal antes de abrir), calculadora, consentimento, teste, guias (a lista e cada guia), clinicas
 * (a página das clínicas depois de abrir) ou texto (os textos legais, as mensagens da lista e as clínicas antes de abrir). antesDeAbrir: no pré-lançamento, os botões levam à lista em vez do /comecar.
 * topo: { ligacao, texto } do botão do cabeçalho no computador; chamada: { ligacao, texto } do botão do menu.
 */
export function cabecalhoDoSite({ pagina, antesDeAbrir, topo, chamada }) {
  // A página principal antes de abrir é também uma página de início: o logótipo leva ao topo, e o menu não tem «Voltar»
  const inicio = pagina === 'inicio' || pagina === 'pre';
  const doInicio = pagina === 'pre' ? LIGACOES_DO_PRE : LIGACOES_DO_INICIO;
  const botaoDoTopo = topo ?? (antesDeAbrir ? { ligacao: '/#lista', texto: 'Avisa-me' } : { ligacao: '/comecar', texto: 'Experimentar grátis' });
  const botaoDoMenu = chamada ?? (antesDeAbrir ? { ligacao: '/#lista', texto: 'Avisa-me no lançamento' } : { ligacao: '/comecar', texto: 'Vê o teu site em 3 minutos' });

  const ligacoes = inicio
    ? `\n    <nav class="topo__nav" aria-label="Principal">${doInicio.map(([ligacao, nome]) => `<a href="${ligacao}">${nome}</a>`).join('')}</nav>`
    : '';
  // A ferramenta desta página fica marcada pelo desenho do cartão (cabecalho.css), sem texto
  const ferramentas = FERRAMENTAS.map((ferramenta) => {
    const atual = ferramenta.chave === pagina;
    return `<li><a href="${ferramenta.ligacao}"${atual ? ' aria-current="page"' : ''}><strong>${ferramenta.nome}</strong><span>${ferramenta.descricao}</span></a></li>`;
  }).join('');
  const voltar = inicio ? '' : `\n              <a class="topo__menu-acao" href="/">${SETA_PARA_TRAS}Voltar ao início</a>`;

  // O cabeçalho é escuro, como a abertura de cada página (a do pré-lançamento, ou a .abertura-pinho das outras: em
  // modelos/partilhado/cabecalho.css), menos nas páginas completas do início e das clínicas, que têm a abertura clara
  const escuro = pagina !== 'inicio' && pagina !== 'clinicas';
  return `<header class="topo${inicio ? ' topo--inicio' : ''}${escuro ? ' topo--escuro' : ''}">
  <div class="topo__linha">
    <a class="topo__logo" href="${pagina === 'pre' ? '#experimenta' : inicio ? '#inicio' : '/'}"><img src="/recursos/partilhado/marca/logotipo-${escuro ? 'escuro' : 'claro'}.svg" alt="Consultório Aberto" width="223" height="32"></a>${ligacoes}
    <a class="topo__botao" href="${escapar(botaoDoTopo.ligacao)}">${escapar(botaoDoTopo.texto)}</a>
    <details class="topo__menu">
      <summary class="topo__menu-botao"><span class="topo__menu-icone" aria-hidden="true"><i></i><i></i><b></b></span><span class="topo__menu-abrir">Menu</span><span class="topo__menu-fechar">Fechar</span></summary>
      <nav class="topo__menu-painel" aria-label="Menu">
        <div class="topo__menu-conteudo">
          <ol class="topo__menu-seccoes" hidden></ol>
          <div class="topo__menu-lado">
            <p class="topo__menu-titulo">Ferramentas grátis</p>
            <ul class="topo__menu-ferramentas">${ferramentas}</ul>
            <div class="topo__menu-acoes">
              <a class="topo__menu-acao topo__menu-acao--principal" href="${escapar(botaoDoMenu.ligacao)}">${escapar(botaoDoMenu.texto)}${SETA}</a>${voltar}
            </div>
          </div>
        </div>
      </nav>
    </details>
  </div>
</header>`;
}
