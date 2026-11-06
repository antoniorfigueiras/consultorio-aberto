import { redirect } from 'next/navigation';
import BotaoSair from '@/componentes/entrar/BotaoSair';
import Cabecalho from '@/componentes/comuns/Cabecalho';
import MenuPainel from '@/componentes/painel/MenuPainel';
import NotificacoesNoTelemovel from '@/componentes/comuns/NotificacoesNoTelemovel';
import DoisPassos from '@/componentes/painel/DoisPassos';
import PublicarTodos from '@/componentes/painel/PublicarTodos';
import { listarClientes } from '@/lib/base/bd';
import { urlPublico } from '@/lib/base/caminhos';
import { estadoDasCopias, horasDesdeAUltimaCopia } from '@/lib/base/copias';
import { chavePublica } from '@/lib/base/notificacoes';
import { estadoDosDoisPassos } from '@/lib/acesso/doisPassos';
import { eAdmin } from '@/lib/acesso/sessao';
import { chavesDoPainel } from '@/lib/base/bd';

export const metadata = { title: 'Definições · Consultório Aberto', robots: { index: false } };

// O que é do sistema, fora do caminho do dia a dia: a entrada com dois passos, o painel no telemóvel e as notificações,
// publicar todos os sites de novo e as cópias de segurança
export default async function Definicoes() {
  if (!(await eAdmin())) redirect('/painel/entrar');
  // As cópias de segurança só existem no servidor (URL_PUBLICO definido)
  const copias = urlPublico() ? estadoDasCopias(await horasDesdeAUltimaCopia()) : null;

  return (
    <>
      <Cabecalho ligacao="/painel/">
        <BotaoSair />
      </Cabecalho>
      <MenuPainel atual="definicoes" />
      <main className="contentor contentor--estreito">
        <h1 className="titulo-pagina">Definições</h1>
        <DoisPassos inicial={{ ...estadoDosDoisPassos(), lista: chavesDoPainel().map(({ id, descricao, criadaEm, usadaEm }) => ({ id, descricao, criadaEm, usadaEm })) }} />
        <NotificacoesNoTelemovel chavePublica={chavePublica()} app="painel" />
        {listarClientes().some((cliente) => cliente.estado === 'publicado') && <PublicarTodos />}
        <section className="grupo" aria-labelledby="t-copias">
          <h2 id="t-copias">Cópias de segurança</h2>
          <p className={copias?.atrasada ? 'aviso aviso--erro' : 'campo__ajuda'}>
            {copias ? copias.texto : 'As cópias de segurança só correm no servidor (ver producao/LEIA-ME.md).'}
          </p>
        </section>
      </main>
    </>
  );
}
