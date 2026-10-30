import { redirect } from 'next/navigation';
import BotaoSair from '@/componentes/BotaoSair';
import Cabecalho from '@/componentes/Cabecalho';
import MenuPainel from '@/componentes/MenuPainel';
import NotificacoesNoTelemovel from '@/componentes/NotificacoesNoTelemovel';
import PublicarTodos from '@/componentes/PublicarTodos';
import { listarClientes } from '@/lib/bd';
import { urlPublico } from '@/lib/caminhos';
import { estadoDasCopias, horasDesdeAUltimaCopia } from '@/lib/copias';
import { chavePublica } from '@/lib/notificacoes';
import { eAdmin } from '@/lib/sessao';

export const metadata = { title: 'Definições · Consultório Aberto', robots: { index: false } };

// O que é do sistema, fora do caminho do dia a dia: o painel no telemóvel e as notificações, publicar todos os sites de
// novo e as cópias de segurança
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
