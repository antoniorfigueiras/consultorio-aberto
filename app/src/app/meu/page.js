import EntrarComLink from '@/componentes/EntrarComLink';
import MeuConsultorio from '@/componentes/MeuConsultorio';
import { horariosFuturos } from '@/lib/disponibilidade';
import { resumoEstatisticas } from '@/lib/estatisticas';
import { listaDePecas } from '@/lib/imprimir';
import { configPrincipal, linkWhatsapp, profissoes } from '@/lib/modelo';
import { chavePublica } from '@/lib/notificacoes';
import { enderecoCompleto, enderecoCurto, urlDoSite } from '@/lib/rede';
import { clienteDaSessao } from '@/lib/sessao';
import { origemDoPedido } from '@/lib/vistas';

export const metadata = { title: 'O meu consultório' };

// O que /meu/entrar responde quando não deixa entrar
const ERROS = {
  link: 'Este link já não é válido. Pede-nos um novo por mensagem.',
  limite: 'Houve muitas tentativas seguidas. Espera um quarto de hora e abre o link outra vez.',
};

// Passados estes dias sem mudar nem confirmar as vagas, a app pergunta se continuam certas
const DIAS_PARA_CONFIRMAR_VAGAS = 30;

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
  const { dados } = cliente;
  const { nome, titulo, fotografia = '', vagas = 'sim', rede = 'nao', diretorio = 'sim', vagasAtualizadoEm = '' } = dados;
  const publicado = cliente.estado === 'publicado';
  const { cor, corClara, corTexto } = profissoes()[dados.profissao] ?? profissoes().psicologia;
  const vagasDesde = vagasAtualizadoEm || cliente.publicadoEm || cliente.criadoEm;
  const online = dados.online !== 'nao';

  return (
    <MeuConsultorio
      inicial={{ nome, vagas, rede, diretorio, vagasAtualizadoEm }}
      vagasPorConfirmar={Date.now() - Date.parse(vagasDesde) > DIAS_PARA_CONFIRMAR_VAGAS * 86_400_000}
      publicado={publicado}
      linkSite={publicado ? urlDoSite(cliente) : null}
      linkAjuda={linkWhatsapp(config.whatsapp, `Olá, sou ${nome}. Queria mudar no meu site: `)}
      partilha={publicado ? { nome, titulo, fotografia, cor, corClara, corTexto, endereco: enderecoCurto(enderecoCompleto(cliente, await origemDoPedido())) } : null}
      pecas={listaDePecas()}
      estatisticas={publicado ? resumoEstatisticas(cliente.id, { textos: dados.textos ?? [] }) : null}
      horariosLivres={horariosFuturos(dados.horariosLivres)}
      // Sem morada, só online; sem consultas online, só no consultório
      opcoesOnde={[(dados.morada || !online) && 'consultorio', online && 'online'].filter(Boolean)}
      aviso={dados.aviso ?? null}
      totalTextos={(dados.textos ?? []).length}
      chavePublica={chavePublica()}
    />
  );
}
