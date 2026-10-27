import EntrarComLink from '@/componentes/EntrarComLink';
import MeuConsultorio from '@/componentes/MeuConsultorio';
import { listaDePecas } from '@/lib/imprimir';
import { configPrincipal, linkWhatsapp, profissoes } from '@/lib/modelo';
import { enderecoCompleto, enderecoCurto, urlDoSite } from '@/lib/rede';
import { clienteDaSessao } from '@/lib/sessao';
import { origemDoPedido } from '@/lib/vistas';

export const metadata = { title: 'O meu consultório' };

// O que /meu/entrar responde quando não deixa entrar
const ERROS = {
  link: 'Este link já não é válido. Pede-nos um novo por mensagem.',
  limite: 'Houve muitas tentativas seguidas. Espera um quarto de hora e abre o link outra vez.',
};

export default async function Meu({ searchParams }) {
  const { erro } = await searchParams;
  const cliente = await clienteDaSessao();

  if (!cliente) {
    return (
      <main className="contentor contentor--estreito meu-entrada">
        <img src="/recursos/partilhado/marca/logotipo-claro.svg" alt="Consultório Aberto" />
        <h1 className="titulo-pagina">O meu consultório</h1>
        <p className="intro">{ERROS[erro] ?? 'Para entrares, abre o link que te enviámos por mensagem.'}</p>
        <EntrarComLink />
      </main>
    );
  }

  const config = configPrincipal();
  const { nome, titulo, fotografia = '', vagas = 'sim', rede = 'nao', diretorio = 'sim', vagasAtualizadoEm = '' } = cliente.dados;
  const publicado = cliente.estado === 'publicado';
  const { cor, corClara, corTexto } = profissoes()[cliente.dados.profissao] ?? profissoes().psicologia;

  return (
    <MeuConsultorio
      inicial={{ nome, vagas, rede, diretorio, vagasAtualizadoEm }}
      publicado={publicado}
      linkSite={publicado ? urlDoSite(cliente) : null}
      linkAjuda={linkWhatsapp(config.whatsapp, `Olá, sou ${nome}. Queria mudar no meu site: `)}
      partilha={publicado ? { nome, titulo, fotografia, cor, corClara, corTexto, endereco: enderecoCurto(enderecoCompleto(cliente, await origemDoPedido())) } : null}
      pecas={listaDePecas()}
    />
  );
}
