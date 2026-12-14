import { headers } from 'next/headers';
import CabecalhoDoSite from '@/componentes/publico/CabecalhoDoSite';
import CampoTelefone from '@/componentes/comuns/CampoTelefone';
import CamposDaProfissao from '@/componentes/publico/CamposDaProfissao';
import LembrarDados from '@/componentes/publico/LembrarDados';
import SugestoesDoCampo from '@/componentes/publico/SugestoesDoCampo';
import VerificarFormulario from '@/componentes/publico/VerificarFormulario';
import PreVisualizacaoDocumento from '@/componentes/publico/PreVisualizacaoDocumento';
import ScriptOrigem from '@/componentes/publico/ScriptOrigem';
import { DURACOES, ONDE, TITULOS } from '@/lib/pedido/assistente';
import { PROFISSOES } from '@/lib/pedido/profissao';
import { ERROS_DO_FORMULARIO } from '@/lib/publico/consentimento';
import { preLancamento } from '@/lib/publico/lancamento';
import { profissoesAbertas } from '@/lib/sites/modelo';
import { origemPrincipal } from '@/lib/numeros/origens';
import { enderecoDaApp } from '@/lib/publico/rede';

// Antes de abrir, só para psicólogos (pesquisa/17), também no Google e no que aparece ao partilhar. As ligações com
// ?de= (as campanhas) mostram a mesma página: o endereço canónico é sempre o sem parâmetros (como na calculadora).
export function generateMetadata() {
  const soPsicologos = preLancamento();
  const titulo = soPsicologos ? 'Consentimento informado para psicólogos: modelo grátis' : 'Consentimento informado para psicólogos e outros profissionais de saúde: modelo grátis';
  const descricao = `Escreve o teu nome, a cédula e os contactos e sai o consentimento informado pronto a imprimir, para as tuas consultas de ${
    soPsicologos ? 'psicologia, com o Código Deontológico da Ordem' : 'psicologia, nutrição, fisioterapia ou terapia da fala'
  }. Também o contrato terapêutico. Grátis e sem registo.`;
  const endereco = `${enderecoDaApp()}/consentimento-informado`;
  return {
    title: `${titulo} · Consultório Aberto`,
    description: descricao,
    alternates: { canonical: endereco },
    openGraph: {
      title: titulo,
      description: 'O consentimento informado e o contrato terapêutico com os teus dados, prontos a imprimir ou a guardar em PDF. Grátis e sem registo.',
      url: endereco,
      siteName: 'Consultório Aberto',
      locale: 'pt_PT',
      type: 'website',
      // A imagem de partilha da página principal, como na calculadora (antes de abrir, a dos psicólogos)
      images: [
        soPsicologos
          ? { url: `${enderecoDaApp()}/partilha-psicologos.png`, width: 1200, height: 630, alt: 'Consultório Aberto: vais abrir consultório? Começa com tudo em ordem. Para psicólogos, abrimos em breve.' }
          : { url: `${enderecoDaApp()}/partilha.png`, width: 1200, height: 630, alt: 'Consultório Aberto: sites para profissionais de saúde, prontos em 3 dias úteis' },
      ],
    },
    twitter: { card: 'summary_large_image' },
  };
}

export const dynamic = 'force-dynamic';

// Os dois documentos, para escolher em cartões (o valor vai no formulário, em "peca")
const DOCUMENTOS = [
  {
    valor: 'consentimento',
    nome: 'Consentimento informado',
    descricao: 'O que o paciente lê e assina antes de começar: o acompanhamento, o sigilo e os seus limites, os registos e os honorários.',
  },
  {
    valor: 'contrato',
    nome: 'Contrato terapêutico',
    descricao: 'O que combinam no início: os objetivos, a frequência, o pagamento, as faltas e o fim do acompanhamento.',
  },
];

// O que o consentimento cobre, com os pontos do Código Deontológico dos psicólogos de 2024 (pesquisa/06-revisao-juridica.md);
// nas outras profissões, segue o código de cada uma (pesquisa/10-outras-profissoes.md)
const COBRE = [
  ['Quem és e como te contactar'],
  ['Como funciona o acompanhamento, e o que esperar', '1.2'],
  ['A participação voluntária e o direito de terminar', '1.5 e 1.6'],
  ['O sigilo e os seus limites', '2.7, 2.11 e 2.12'],
  ['Os registos, guardados 5 anos, e as gravações', '5.5, 5.6 e 1.15'],
  ['As consultas online', '2.9 e 5.17'],
  ['Os honorários, as faltas e os serviços extra', '5.20'],
  ['Os menores e os pais separados', '1.8 e 1.9'],
  ['A declaração de consentimento, em duplicado'],
];

const Certo = () => (
  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
    <path d="M3 8.5 6.5 12 13 4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// Ferramenta grátis para atrair profissionais (lib/publico/consentimento.js): escolhe-se o documento, escrevem-se os dados e o
// documento abre num separador novo, para o formulário ficar preenchido. Funciona sem JavaScript; com ele, a folha ao
// lado (no computador) preenche-se enquanto se escreve. No fim, leva à lista ou ao /comecar.
export default async function ConsentimentoInformado({ searchParams }) {
  const { de, erro, preco } = await searchParams;
  // O preço que vem da calculadora (?preco=37): só se for um preço
  const precoDaCalculadora = /^\d{1,3}([.,]\d{1,2})?$/.test(String(preco ?? '')) ? String(preco) : '';
  const origem = origemPrincipal({ de, referer: (await headers()).get('referer') });
  const mensagemDeErro = ERROS_DO_FORMULARIO[erro];
  const antesDeAbrir = preLancamento();
  const profissoes = profissoesAbertas();

  return (
    <>
      <CabecalhoDoSite pagina="consentimento" />
      <main>
        {/* A abertura verde-pinho, como a das outras páginas (modelos/partilhado/cabecalho.css), com o formulário e a folha
            pousados na fronteira */}
        <section className="abertura-pinho abertura-pinho--pousada">
          <div className="contentor">
            <div className="ferramenta__principal">
              <h1 className="titulo-pagina">Consentimento informado</h1>
              <p className="intro">
                O consentimento informado, ou o contrato terapêutico, com os teus dados e pronto a imprimir ou a guardar em PDF.{' '}
                {antesDeAbrir ? 'Para psicólogos, com o Código Deontológico da Ordem.' : 'Para psicólogos, nutricionistas, fisioterapeutas e terapeutas da fala.'}
              </p>
              <ul className="selos">
                <li>
                  <Certo />
                  {antesDeAbrir ? 'Segue o Código Deontológico' : 'Segue o código da tua profissão'}
                </li>
                <li>
                  <Certo />
                  Grátis e sem registo
                </li>
                <li>
                  <Certo />
                  Não guardamos nada do que escreves
                </li>
              </ul>
            </div>
          </div>
        </section>
        <div className="contentor pousado">
        <div className="ferramenta">
          <div className="ferramenta__principal">
            <form id="formulario" method="post" action="/consentimento-informado/documento" target="_blank">
              {/* Quando falta um dado, o formulário volta com ?erro=<passo>#formulario: a mensagem fica logo à vista */}
              {mensagemDeErro && (
                <p className="aviso-formulario" role="alert">
                  {mensagemDeErro}
                </p>
              )}
              <section className="grupo" id="documento" data-seccao="O documento" aria-labelledby="t-documento">
                <h2 id="t-documento">
                  <span className="passo-numero" aria-hidden="true">
                    1
                  </span>
                  Escolhe o documento
                </h2>
                <fieldset className="escolha-documento">
                  <legend className="escondido">Que documento queres?</legend>
                  {DOCUMENTOS.map((documento) => (
                    <label key={documento.valor} className="escolha-documento__opcao">
                      <input type="radio" name="peca" value={documento.valor} defaultChecked={documento.valor === 'consentimento'} />
                      <span className="escolha-documento__icone" aria-hidden="true">
                        <i />
                        <i />
                        <i />
                      </span>
                      <span className="escolha-documento__texto">
                        <strong>{documento.nome}</strong>
                        <span>{documento.descricao}</span>
                      </span>
                    </label>
                  ))}
                </fieldset>
              </section>

              <section className="grupo" id="dados" data-seccao="Os teus dados" aria-labelledby="t-dados">
                <h2 id="t-dados">
                  <span className="passo-numero" aria-hidden="true">
                    2
                  </span>
                  Os teus dados
                </h2>
                <fieldset className="campos-grupo">
                  <legend>Quem és</legend>
                  <div className="campos-documento">
                    {/* Antes de abrir, só a psicologia (pesquisa/17): a profissão vai escondida, com o mesmo id, para as
                        sugestões e a folha ao lado a lerem na mesma */}
                    {Object.keys(profissoes).length === 1 ? (
                      <input type="hidden" id="d-profissao" name="profissao" value={Object.keys(profissoes)[0]} />
                    ) : (
                      <div className="campo">
                        <label htmlFor="d-profissao">Profissão</label>
                        <select id="d-profissao" name="profissao" defaultValue="psicologia">
                          {Object.entries(profissoes).map(([valor, { nome }]) => (
                            <option key={valor} value={valor}>
                              {nome}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                    <div className="campo">
                      <label htmlFor="d-nome">Nome</label>
                      <input id="d-nome" name="nome" type="text" autoComplete="name" maxLength={80} required aria-describedby="d-nome-erro" />
                      <p className="campo__erro" id="d-nome-erro" aria-live="polite" hidden />
                    </div>
                    <div className="campo">
                      <label htmlFor="d-titulo">Como te apresentas</label>
                      <input id="d-titulo" name="titulo" type="text" maxLength={80} placeholder={`Por exemplo, ${PROFISSOES.psicologia.exemploTitulo}`} required aria-describedby="d-titulo-erro" />
                      <p className="campo__erro" id="d-titulo-erro" aria-live="polite" hidden />
                      <SugestoesDoCampo
                        campo="d-titulo"
                        opcoes={TITULOS}
                        grupo="d-profissao"
                        opcoesPorGrupo={Object.fromEntries(Object.entries(PROFISSOES).map(([chave, { titulos }]) => [chave, titulos]))}
                        rotulo="Sugestões para como te apresentas"
                      />
                    </div>
                    <div className="campo">
                      <label htmlFor="d-cedula">Cédula profissional n.º</label>
                      <input id="d-cedula" name="cedula" type="text" inputMode="numeric" maxLength={20} placeholder="Por exemplo, 12345" required aria-describedby="d-cedula-erro" />
                      <p className="campo__erro" id="d-cedula-erro" aria-live="polite" hidden />
                      <CamposDaProfissao grupo="d-profissao" titulo="d-titulo" cedula="d-cedula" />
                    </div>
                  </div>
                </fieldset>
                <fieldset className="campos-grupo">
                  <legend>As consultas</legend>
                  <div className="campos-documento">
                    <div className="campo">
                      <label htmlFor="d-onde">Onde dás consultas</label>
                      <select id="d-onde" name="onde" defaultValue="ambos">
                        {ONDE.map((opcao) => (
                          <option key={opcao.valor} value={opcao.valor}>
                            {opcao.nome}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="campo">
                      <label htmlFor="d-cidade">
                        Cidade do consultório <span className="campo__opcional">(se tiveres)</span>
                      </label>
                      <input id="d-cidade" name="cidade" type="text" maxLength={60} aria-describedby="d-cidade-erro" />
                      <p className="campo__erro" id="d-cidade-erro" aria-live="polite" hidden />
                    </div>
                    <div className="campo">
                      <label htmlFor="d-morada">
                        Morada <span className="campo__opcional">(opcional)</span>
                      </label>
                      <input id="d-morada" name="morada" type="text" maxLength={200} aria-describedby="d-morada-erro" />
                      <p className="campo__erro" id="d-morada-erro" aria-live="polite" hidden />
                    </div>
                    <div className="campo">
                      <label htmlFor="d-duracao">Duração da consulta</label>
                      <select id="d-duracao" name="duracao" defaultValue="50">
                        {DURACOES.map((minutos) => (
                          <option key={minutos} value={minutos}>
                            {minutos} minutos
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="campo">
                      <label htmlFor="d-preco">Preço da consulta, em euros</label>
                      <input
                        id="d-preco"
                        name="preco"
                        type="text"
                        inputMode="decimal"
                        maxLength={6}
                        pattern="\d{1,3}([.,]\d{1,2})?"
                        defaultValue={precoDaCalculadora}
                        placeholder="Por exemplo, 55"
                        required
                        aria-describedby="d-preco-erro"
                      />
                      <p className="campo__erro" id="d-preco-erro" aria-live="polite" hidden />
                    </div>
                  </div>
                </fieldset>
                <fieldset className="campos-grupo">
                  <legend>Contactos</legend>
                  <div className="campos-documento">
                    <div className="campo">
                      <label htmlFor="d-telefone">Telefone</label>
                      <CampoTelefone id="d-telefone" nome="telefone" nomeIndicativo="indicativo" required describedBy="d-telefone-erro" />
                      <p className="campo__erro" id="d-telefone-erro" aria-live="polite" hidden />
                    </div>
                    <div className="campo">
                      <label htmlFor="d-email">Email</label>
                      <input id="d-email" name="email" type="email" autoComplete="email" maxLength={120} required aria-describedby="d-email-erro" />
                      <p className="campo__erro" id="d-email-erro" aria-live="polite" hidden />
                    </div>
                  </div>
                </fieldset>
                <div className="ferramenta__enviar">
                  <button className="botao botao--tinta" type="submit">
                    Criar o documento
                    <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" focusable="false">
                      <path d="M7 4h9v9M16 4 5 15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                  <p className="campo__ajuda">Abre num separador novo, pronto a imprimir ou a guardar em PDF. Antes, podes mudar o texto: carrega nele e escreve.</p>
                  <LembrarDados formulario="formulario" />
                  <VerificarFormulario formulario="formulario" />
                </div>
              </section>
            </form>

            <section className="grupo" id="o-que-diz" data-seccao="O que diz o consentimento" aria-labelledby="t-inclui">
              <h2 id="t-inclui">O que diz o consentimento</h2>
              <ul className="documento-cobre">
                {COBRE.map(([texto, pontos]) => (
                  <li key={texto}>
                    <Certo />
                    <span>
                      {texto}
                      {pontos && <span className="documento-cobre__pontos">Código dos psicólogos, {pontos}</span>}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="campo__ajuda">
                {antesDeAbrir ? '' : 'Na nutrição, na fisioterapia e na terapia da fala, o documento segue o código de cada profissão. '}É um modelo: lê-o com atenção e adapta-o à tua prática. Não substitui o aconselhamento jurídico. Para saberes mais, lê o guia{' '}
                <a href="/guias/consentimento-informado-o-que-deve-ter">o que deve ter um consentimento informado</a>.
              </p>
            </section>

            <section className="grupo" id="o-teu-site" data-seccao="O teu site" aria-labelledby="t-site">
              <h2 id="t-site">Isto, e muito mais, já vem feito</h2>
              <p>
                Nos sites do Consultório Aberto, estes documentos vêm preenchidos com os teus dados, junto com o aviso de privacidade para os pacientes, os cartões de
                visita e um cartaz com código QR. O site fica pronto em até 3 dias úteis.
              </p>
              {antesDeAbrir ? <p className="campo__ajuda">O Consultório Aberto abre em breve. Deixa o teu email e avisamos-te no dia.</p> : null}
              <div className="acoes">
                <a className="botao botao--luz" href={antesDeAbrir ? '/#lista' : '/comecar'}>
                  {antesDeAbrir ? 'Avisa-me no lançamento' : 'Vê o teu site em 3 minutos'}
                </a>
                <a className="botao botao--contorno" href="/quanto-cobrar">
                  Quanto devo cobrar?
                </a>
              </div>
            </section>
          </div>

          <aside className="ferramenta__lado">
            <PreVisualizacaoDocumento
              formulario="formulario"
              profissoes={Object.fromEntries(
                Object.entries(profissoes).map(([chave, { ordem, regulador, corTexto, documentos }]) => [
                  chave,
                  { ordem, regulador, cor: corTexto, acompanhamento: documentos.acompanhamento, sessoes: PROFISSOES[chave].sessoes, exemploTitulo: PROFISSOES[chave].exemploTitulo },
                ]),
              )}
            />
          </aside>
        </div>
        </div>
      </main>
      <ScriptOrigem pagina="consentimento" de={origem} />
    </>
  );
}
