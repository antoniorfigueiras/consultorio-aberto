import { headers } from 'next/headers';
import CabecalhoDoSite from '@/componentes/CabecalhoDoSite';
import ScriptOrigem from '@/componentes/ScriptOrigem';
import { DURACOES, ONDE, TITULOS } from '@/lib/assistente';
import { ERROS_DO_FORMULARIO } from '@/lib/consentimento';
import { preLancamento } from '@/lib/lancamento';
import { origemPrincipal } from '@/lib/origens';

export const metadata = {
  title: 'Consentimento informado para psicólogos: modelo grátis · Consultório Aberto',
  description:
    'Escreve o teu nome, a cédula e os contactos e sai o consentimento informado pronto a imprimir, para as tuas consultas de psicologia. Também o contrato terapêutico. Grátis e sem registo.',
};

export const dynamic = 'force-dynamic';

// Ferramenta grátis para atrair psicólogos (lib/consentimento.js): o formulário funciona sem JavaScript, e cada
// documento abre num separador novo, para o formulário ficar preenchido. No fim, leva à lista ou ao /comecar.
export default async function ConsentimentoInformado({ searchParams }) {
  const { de, erro } = await searchParams;
  const origem = origemPrincipal({ de, referer: (await headers()).get('referer') });
  const mensagemDeErro = ERROS_DO_FORMULARIO[erro];
  const antesDeAbrir = preLancamento();

  return (
    <>
      <CabecalhoDoSite pagina="consentimento" />
      <main className="contentor contentor--estreito">
        <h1 className="titulo-pagina">Consentimento informado para psicólogos</h1>
        <p className="intro">
          Escreve os teus dados e sai o consentimento informado pronto a imprimir, ou a guardar em PDF. Também há o contrato terapêutico. É grátis, sem registo, e
          não guardamos nada do que escreves.
        </p>

        <form className="grupo" id="formulario" data-seccao="Os teus dados" method="post" action="/consentimento-informado/documento" target="_blank">
          <h2>Os teus dados</h2>
          {mensagemDeErro && (
            <p className="campo__erro" role="alert">
              {mensagemDeErro}
            </p>
          )}
          <div className="campos-documento">
            <div className="campo">
              <label htmlFor="d-nome">Nome</label>
              <input id="d-nome" name="nome" type="text" autoComplete="name" maxLength={80} required />
            </div>
            <div className="campo">
              <label htmlFor="d-titulo">Como te apresentas</label>
              <input id="d-titulo" name="titulo" type="text" list="d-titulos" maxLength={80} placeholder="Por exemplo, Psicóloga clínica" required />
              <datalist id="d-titulos">
                {TITULOS.map((titulo) => (
                  <option key={titulo} value={titulo} />
                ))}
              </datalist>
            </div>
            <div className="campo">
              <label htmlFor="d-cedula">Cédula profissional n.º</label>
              <input id="d-cedula" name="cedula" type="text" inputMode="numeric" maxLength={20} required />
            </div>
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
              <input id="d-cidade" name="cidade" type="text" maxLength={60} />
            </div>
            <div className="campo">
              <label htmlFor="d-morada">
                Morada <span className="campo__opcional">(opcional)</span>
              </label>
              <input id="d-morada" name="morada" type="text" maxLength={200} />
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
              <input id="d-preco" name="preco" type="text" inputMode="decimal" maxLength={6} pattern="\d{1,3}([.,]\d{1,2})?" required />
            </div>
            <div className="campo">
              <label htmlFor="d-telefone">Telefone</label>
              <input id="d-telefone" name="telefone" type="tel" autoComplete="tel" maxLength={30} required />
            </div>
            <div className="campo">
              <label htmlFor="d-email">Email</label>
              <input id="d-email" name="email" type="email" autoComplete="email" maxLength={120} required />
            </div>
          </div>
          <div className="acoes">
            <button className="botao botao--tinta" type="submit" name="peca" value="consentimento">
              Ver o consentimento informado
            </button>
            <button className="botao botao--contorno" type="submit" name="peca" value="contrato">
              Ver o contrato terapêutico
            </button>
          </div>
          <p className="campo__ajuda">Abre num separador novo. Antes de imprimir, revê o texto: podes mudá-lo ali mesmo, a escrever por cima.</p>
        </form>

        <section className="grupo" id="o-que-diz" data-seccao="O que diz o consentimento" aria-labelledby="t-inclui">
          <h2 id="t-inclui">O que diz o consentimento</h2>
          <p>
            Quem és e como te contactar, como funciona o acompanhamento, a confidencialidade e os seus limites, os registos que guardas, as consultas online, os
            honorários e as faltas, e o contacto entre consultas. No fim, a declaração e a assinatura do paciente.
          </p>
          <p className="campo__ajuda">
            É um modelo: lê-o com atenção e adapta-o à tua prática. Não substitui o aconselhamento jurídico. Para saberes mais, lê o guia{' '}
            <a href="/guias/consentimento-informado-o-que-deve-ter">o que deve ter um consentimento informado</a>.
          </p>
        </section>

        <section className="grupo" id="o-teu-site" data-seccao="O teu site" aria-labelledby="t-site">
          <h2 id="t-site">Isto, e muito mais, já vem feito</h2>
          <p>
            Nos sites do Consultório Aberto, estes documentos vêm preenchidos com os teus dados, junto com o aviso de privacidade para os pacientes, os cartões de
            visita e um cartaz com código QR. O site fica pronto em 48 horas.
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
      </main>
      <ScriptOrigem pagina="consentimento" de={origem} />
    </>
  );
}
