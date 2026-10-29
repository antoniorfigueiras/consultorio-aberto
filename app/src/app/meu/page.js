import EntrarComLink from '@/componentes/EntrarComLink';
import MeuConsultorio from '@/componentes/MeuConsultorio';
import PedirLinkPorEmail from '@/componentes/PedirLinkPorEmail';
import { urlPublico } from '@/lib/caminhos';
import { codigoDeConvite, convitesDoCliente, valorDoConvite } from '@/lib/convites';
import { horariosFuturos } from '@/lib/disponibilidade';
import { emailConfigurado } from '@/lib/email';
import { resumoEstatisticas } from '@/lib/estatisticas';
import { fundadorDoCliente, precosDoCliente } from '@/lib/fundadores';
import { dadosParaOGoogle, emailParaOGoogle, googleDoCliente, temConsultorio } from '@/lib/google';
import { listaDePecas } from '@/lib/imprimir';
import { configPrincipal, linkWhatsapp, profissoes } from '@/lib/modelo';
import { chavePublica } from '@/lib/notificacoes';
import { enderecoCompleto, enderecoCurto, urlDoSite } from '@/lib/rede';
import { clienteDaSessao } from '@/lib/sessao';
import { origemDoPedido } from '@/lib/vistas';

export const metadata = { title: 'O meu consultório' };

// O que /meu/entrar responde quando não deixa entrar. Com o envio de emails ligado, o link novo pede-se aqui mesmo.
const erros = (comEmail) => ({
  link: comEmail ? 'Este link já não é válido. Pede um novo aqui em baixo, ou por mensagem.' : 'Este link já não é válido. Pede-nos um novo por mensagem.',
  limite: 'Houve muitas tentativas seguidas. Espera um quarto de hora e abre o link outra vez.',
});

// Passados estes dias sem mudar nem confirmar as vagas, a app pergunta se continuam certas
const DIAS_PARA_CONFIRMAR_VAGAS = 30;

export default async function Meu({ searchParams }) {
  const { erro } = await searchParams;
  const cliente = await clienteDaSessao();

  if (!cliente) {
    const comEmail = emailConfigurado();
    return (
      <main className="contentor contentor--estreito meu-entrada">
        <img src="/recursos/partilhado/marca/logotipo-claro.svg" alt="Consultório Aberto" />
        <h1 className="titulo-pagina">O meu consultório</h1>
        <p className="intro">{erros(comEmail)[erro] ?? 'Para entrares, abre o link que te enviámos por mensagem.'}</p>
        <EntrarComLink />
        {comEmail && <PedirLinkPorEmail />}
      </main>
    );
  }

  const config = configPrincipal();
  const { dados } = cliente;
  const { nome, titulo, fotografia = '', vagas = 'sim', rede = 'nao', diretorio = 'sim', vagasAtualizadoEm = '' } = dados;
  const publicado = cliente.estado === 'publicado';
  const { cor, corClara, corTexto, ordem } = profissoes()[dados.profissao] ?? profissoes().psicologia;
  // A imagem para partilhar também é publicidade em saúde: leva a cédula, quem a emite e o registo na ERS (uma linha cada)
  const identificacao = [`Cédula n.º ${dados.cedula} · ${ordem}`, dados.ers ? `Registo ERS n.º ${dados.ers}` : ''].filter(Boolean);
  const vagasDesde = vagasAtualizadoEm || cliente.publicadoEm || cliente.criadoEm;
  const online = dados.online !== 'nao';
  const origem = await origemDoPedido();

  // O Google Maps só aparece na app quando é a vez do cliente (ou depois); a página principal, se autorizou
  const google = temConsultorio(cliente) ? googleDoCliente(cliente.id) : null;
  const fundador = fundadorDoCliente(cliente.id);

  // O link de convite, depois de o site estar publicado: para recomendar o que já se usa
  const convites = publicado ? convitesDoCliente(cliente, precosDoCliente(fundador, cliente).anuidade) : null;
  const convite = publicado
    ? {
        link: `${urlPublico() || origem}/?convite=${codigoDeConvite(cliente.id)}`,
        entraram: convites.entraram,
        descontoCentimos: convites.descontoCentimos,
        valor: valorDoConvite(),
      }
    : null;

  return (
    <MeuConsultorio
      inicial={{ nome, vagas, rede, diretorio, vagasAtualizadoEm }}
      vagasPorConfirmar={Date.now() - Date.parse(vagasDesde) > DIAS_PARA_CONFIRMAR_VAGAS * 86_400_000}
      publicado={publicado}
      linkSite={publicado ? urlDoSite(cliente) : null}
      linkAjuda={linkWhatsapp(config.whatsapp, `Olá, sou ${nome}. Queria mudar no meu site: `)}
      partilha={publicado ? { nome, titulo, fotografia, cor, corClara, corTexto, identificacao, endereco: enderecoCurto(enderecoCompleto(cliente, origem)) } : null}
      pecas={listaDePecas()}
      estatisticas={publicado ? resumoEstatisticas(cliente.id, { textos: dados.textos ?? [] }) : null}
      horariosLivres={horariosFuturos(dados.horariosLivres)}
      // Sem morada, só online; sem consultas online, só no consultório
      opcoesOnde={[(dados.morada || !online) && 'consultorio', online && 'online'].filter(Boolean)}
      aviso={dados.aviso ?? null}
      totalTextos={(dados.textos ?? []).length}
      chavePublica={chavePublica()}
      google={
        google && google.estado !== 'por_fazer'
          ? {
              inicial: google,
              dados: dadosParaOGoogle(cliente, origem, { paraOCliente: true }),
              emailGoogle: emailParaOGoogle(),
              linkAjuda: linkWhatsapp(config.whatsapp, `Olá, sou ${nome}. Preciso de ajuda com o Google Maps.`),
            }
          : null
      }
      fraseNaPaginaPrincipal={fundador?.autorizadoEm ? fundador.frase : ''}
      convite={convite}
    />
  );
}
