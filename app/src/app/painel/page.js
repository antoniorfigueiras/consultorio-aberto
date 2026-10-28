import { redirect } from 'next/navigation';
import BotaoSair from '@/componentes/BotaoSair';
import Cabecalho from '@/componentes/Cabecalho';
import NotificacoesNoTelemovel from '@/componentes/NotificacoesNoTelemovel';
import PublicarTodos from '@/componentes/PublicarTodos';
import { listarClientes } from '@/lib/bd';
import { urlPublico } from '@/lib/caminhos';
import { estadoDasCopias, horasDesdeAUltimaCopia } from '@/lib/copias';
import { dataPorExtenso, profissoes } from '@/lib/modelo';
import { chavePublica } from '@/lib/notificacoes';
import { eAdmin } from '@/lib/sessao';

export const metadata = { title: 'Painel · Consultório Aberto', robots: { index: false } };

const NOMES_ESTADO ={ por_rever: 'Por rever', publicado: 'Publicado', exemplo: 'Exemplo' };

export default async function Painel() {
  if (!(await eAdmin())) redirect('/painel/entrar');
  const clientes = listarClientes();
  const lista = profissoes();
  const porRever = clientes.filter((cliente) => cliente.estado === 'por_rever').length;
  // As cópias de segurança só existem no servidor (URL_PUBLICO definido)
  const copias = urlPublico() ? estadoDasCopias(await horasDesdeAUltimaCopia()) : null;

  return (
    <>
      <Cabecalho ligacao="/painel/">
        <BotaoSair />
      </Cabecalho>
      <main className="contentor">
        <h1 className="titulo-pagina">Clientes</h1>
        <p className="intro">
          {porRever === 0 ? 'Não há pedidos por rever.' : porRever === 1 ? 'Há 1 pedido por rever.' : `Há ${porRever} pedidos por rever.`}
        </p>
        {clientes.length === 0 ? (
          <p>Ainda não há clientes.</p>
        ) : (
          <ul className="lista-clientes">
            {clientes.map((cliente) => (
              <li key={cliente.id}>
                <a className="cartao-cliente" href={`/painel/${cliente.id}`}>
                  <span className="cartao-cliente__nome">{cliente.dados.nome}</span>
                  <span className={`estado estado--${cliente.estado}`}>{NOMES_ESTADO[cliente.estado] ?? cliente.estado}</span>
                  <span className="cartao-cliente__info">
                    {cliente.dados.titulo} · {lista[cliente.dados.profissao]?.nome ?? cliente.dados.profissao} · Pedido a{' '}
                    {dataPorExtenso(cliente.criadoEm)}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        )}
        <NotificacoesNoTelemovel chavePublica={chavePublica()} app="painel" />
        {clientes.some((cliente) => cliente.estado === 'publicado') && <PublicarTodos />}
        {copias && (
          <section className="grupo" aria-labelledby="t-copias">
            <h2 id="t-copias">Cópias de segurança</h2>
            <p className={copias.atrasada ? 'aviso aviso--erro' : 'campo__ajuda'}>{copias.texto}</p>
          </section>
        )}
      </main>
    </>
  );
}
