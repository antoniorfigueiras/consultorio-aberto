import { lerDeTodos, lerDoCliente, listarClientes } from './bd';
import { LARGURAS_WEBP, nomeWebp } from './fotografias';
import { configPrincipal, escapar } from './modelo';
import { paraCentimos } from './pagamentos';
import { ligacaoComOrigem, urlDoSite } from './rede';

// Os primeiros psicólogos («fundadores»): um preço combinado contigo e, se autorizarem, o nome, a fotografia,
// uma frase deles e a ligação para o site na página principal. A autorização pode ser retirada na app.

export const MAXIMO_FRASE = 240;
const MAXIMO_NA_PAGINA = 6;

export const fundadorDoCliente = (id) => lerDoCliente('fundador', id);

// O preço normal (config.json), sem o combinado com um fundador:
// - uma clínica paga o seu preço, com os profissionais a mais da equipa somados à anuidade;
// - quem estava na lista de lançamento (precoLancamento) paga o preço de lançamento;
// - os outros, o preço normal.
export function precoBase(dados = {}) {
  const config = configPrincipal();
  if (dados.tipo === 'clinica') {
    const aMais = Math.max(0, (dados.equipa?.length ?? 0) - Number(config.profissionaisIncluidos));
    return { entrada: config.precoClinica, anuidade: String(Number(config.anuidadeClinica) + aMais * Number(config.anuidadeProfissionalExtra)) };
  }
  if (dados.precoLancamento === 'sim') return { entrada: config.precoLancamento, anuidade: config.anuidadeLancamento };
  return { entrada: config.preco, anuidade: config.anuidade };
}

// O preço da entrada e da anuidade deste cliente: o combinado, se for fundador, ou o normal (precoBase)
export function precosDoCliente(fundador, cliente) {
  const base = precoBase(cliente?.dados);
  return { entrada: fundador?.entrada || base.entrada, anuidade: fundador?.anuidade || base.anuidade };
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
