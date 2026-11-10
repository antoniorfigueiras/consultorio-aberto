import { lerDeTodos, lerDoCliente, listarClientes, pagamentosDoCliente } from '../base/bd';
import { LARGURAS_WEBP, nomeWebp } from '../imagens/fotografias';
import { configPrincipal, escapar } from '../sites/modelo';
import { paraCentimos } from './pagamentos';
import { ligacaoComOrigem, urlDoSite } from '../publico/rede';

// Os primeiros psicólogos («fundadores»): um preço combinado contigo e, se autorizarem, o nome, a fotografia,
// uma frase deles e a ligação para o site na página principal. A autorização pode ser retirada na app.

export const MAXIMO_FRASE = 240;
const MAXIMO_NA_PAGINA = 6;

export const fundadorDoCliente = (id) => lerDoCliente('fundador', id);

// O domínio tratado por nós (lib/presenca/dominiosPedidos.js), pedido ou registado: o preço por ano soma-se à entrada (que
// inclui o primeiro ano) e à anuidade, também no preço combinado com um fundador
const precoDoDominio = (dados) => (dados?.dominioPorNos ? Number(configPrincipal().precoDominio) || 0 : 0);
const somar = (valor, mais) => {
  if (!mais) return valor;
  const total = Number(String(valor ?? '').replace(/[€\s]/g, '').replace(',', '.')) + mais;
  return Number.isInteger(total) ? String(total) : total.toFixed(2).replace('.', ',');
};

// O preço de lançamento vale para a entrada (com o primeiro ano) e para as primeiras renovações; a partir da seguinte, a
// anuidade normal (decidido a 10/11/2026: um preço de renovação para sempre prendia a receita, porque os primeiros
// clientes vão ser a maioria durante muito tempo). O de fundador fica enquanto renovar (são só 5: lib/publico/piloto.js).
export const RENOVACOES_A_PRECO_DE_LANCAMENTO = 2;

// O preço normal (config.json), sem o combinado com um fundador:
// - uma clínica paga o seu preço, com os profissionais a mais da equipa somados à anuidade;
// - quem estava na lista de lançamento (precoLancamento) paga o preço de lançamento: a entrada e as duas primeiras
//   renovações (anuidadesPagas: as anuidades que já pagou);
// - os outros, o preço normal;
// - com o domínio tratado por nós, mais o preço dele.
export function precoBase(dados = {}, { anuidadesPagas = 0 } = {}) {
  const config = configPrincipal();
  const dominio = precoDoDominio(dados);
  let base;
  if (dados.tipo === 'clinica') {
    const aMais = Math.max(0, (dados.equipa?.length ?? 0) - Number(config.profissionaisIncluidos));
    base = { entrada: config.precoClinica, anuidade: String(Number(config.anuidadeClinica) + aMais * Number(config.anuidadeProfissionalExtra)) };
  } else if (dados.precoLancamento === 'sim') {
    base = { entrada: config.precoLancamento, anuidade: anuidadesPagas < RENOVACOES_A_PRECO_DE_LANCAMENTO ? config.anuidadeLancamento : config.anuidade };
  }
  else base = { entrada: config.preco, anuidade: config.anuidade };
  return { entrada: somar(base.entrada, dominio), anuidade: somar(base.anuidade, dominio) };
}

// O preço da entrada e da anuidade deste cliente: o combinado, se for fundador (mais o domínio), ou o normal (precoBase,
// com as anuidades que já pagou). pagamentos: os do cliente, se já estiverem lidos (no painel, os de todos de uma vez)
export function precosDoCliente(fundador, cliente, pagamentos = cliente?.id ? pagamentosDoCliente(cliente.id) : []) {
  const base = precoBase(cliente?.dados, { anuidadesPagas: pagamentos.filter((pagamento) => pagamento.tipo === 'anuidade').length });
  const dominio = precoDoDominio(cliente?.dados);
  return {
    entrada: fundador?.entrada ? somar(fundador.entrada, dominio) : base.entrada,
    anuidade: fundador?.anuidade ? somar(fundador.anuidade, dominio) : base.anuidade,
  };
}

const preco = (texto) => String(texto ?? '').replace(/€/g, '').trim();

// Valida o que o painel envia. Devolve { fundador } (null deixa de ser fundador) ou { erros }.
export function normalizarFundador(corpo, atual) {
  if (!corpo?.fundador) return { fundador: null };
  const entrada = preco(corpo.entrada);
  const anuidade = preco(corpo.anuidade);
  const frase = String(corpo.frase ?? '').replace(/\s+/g, ' ').trim();
  const erros = {};
  if (entrada && paraCentimos(entrada) === null) erros.entrada = 'Escreve o valor, por exemplo 99 ou 99,50.';
  if (anuidade && paraCentimos(anuidade) === null) erros.anuidade = 'Escreve o valor, por exemplo 79 ou 79,50.';
  if (frase.length > MAXIMO_FRASE) erros.frase = `A frase pode ter até ${MAXIMO_FRASE} caracteres.`;
  if (corpo.autorizado && !frase) erros.frase = 'Escreve a frase que o cliente autorizou.';
  if (Object.keys(erros).length) return { erros };

  const agora = new Date().toISOString();
  // A data da autorização fica a primeira; se o cliente a retirou e voltou a dar, conta a nova
  const autorizadoEm = corpo.autorizado ? atual?.autorizadoEm || agora : '';
  return {
    fundador: {
      desde: atual?.desde || agora,
      entrada,
      anuidade,
      frase,
      autorizadoEm,
      retiradoEm: autorizadoEm ? '' : (atual?.retiradoEm ?? ''),
    },
  };
}

// Quem aparece na página principal: sites publicados, com frase e autorização, pela ordem em que autorizaram
export function fundadoresNaPagina() {
  const fundadores = lerDeTodos('fundador');
  return listarClientes()
    .map((cliente) => ({ cliente, fundador: fundadores.get(cliente.id) }))
    .filter(({ cliente, fundador }) => cliente.estado === 'publicado' && fundador?.autorizadoEm && fundador.frase)
    .sort((a, b) => a.fundador.autorizadoEm.localeCompare(b.fundador.autorizadoEm))
    .slice(0, MAXIMO_NA_PAGINA);
}

const iniciais = (nome) => {
  const partes = nome.trim().split(/\s+/);
  return (partes[0][0] + (partes.length > 1 ? partes[partes.length - 1][0] : '')).toUpperCase();
};

// A secção da página principal ({{{fundadoresHtml}}} em modelos/principal/index.html). Sem ninguém, não aparece.
export function fundadoresHtml(lista = fundadoresNaPagina()) {
  if (!lista.length) return '';
  const cartoes = lista.map(({ cliente, fundador }) => {
    const { nome, titulo, cidade, fotografia } = cliente.dados;
    const foto = fotografia
      ? `<picture><source type="image/webp" srcset="/api/fotografias/${escapar(nomeWebp(fotografia, LARGURAS_WEBP[0]))}"><img class="fundador__foto" src="/api/fotografias/${escapar(fotografia)}" alt="" width="64" height="80" loading="lazy"></picture>`
      : `<span class="fundador__foto fundador__foto--iniciais" aria-hidden="true">${escapar(iniciais(nome))}</span>`;
    return `
        <li>
          <figure class="fundador">
            <blockquote class="fundador__frase"><p>${escapar(fundador.frase)}</p></blockquote>
            <figcaption class="fundador__pessoa">
              ${foto}
              <span class="fundador__nome"><strong>${escapar(nome)}</strong><span>${escapar([titulo, cidade].filter(Boolean).join(' · '))}</span></span>
            </figcaption>
            <a class="fundador__site" href="${escapar(ligacaoComOrigem(urlDoSite(cliente), 'principal'))}">Ver o site<span class="escondido"> de ${escapar(nome)}</span></a>
          </figure>
        </li>`;
  });
  return `<section class="seccao seccao--seguida" id="fundadores" aria-labelledby="t-fundadores">
    <div class="contentor">
      <p class="sobretitulo">Fundadores</p>
      <h2 id="t-fundadores">Quem já abriu o consultório <em>connosco</em>.</h2>
      <ul class="fundadores">${cartoes.join('')}
      </ul>
    </div>
  </section>`;
}
