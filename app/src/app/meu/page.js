import { cookies } from 'next/headers';
import EntrarComLink from '@/componentes/EntrarComLink';
import { COOKIE_APARELHO, resumoDoAparelho } from '@/lib/acesso';
import { aparelhosDoCliente } from '@/lib/bd';
import MeuConsultorio from '@/componentes/MeuConsultorio';
import PedirLinkPorEmail from '@/componentes/PedirLinkPorEmail';
import { urlPublico } from '@/lib/caminhos';
import { codigoDeConvite, convitesDoCliente, valorDoConvite } from '@/lib/convites';
import { formaDeMarcar, minutosDaDuracao, pessoasDaAgenda } from '@/lib/agenda';
import { emailConfigurado } from '@/lib/email';
import { resumoEstatisticas } from '@/lib/estatisticas';
import { fundadorDoCliente, precosDoCliente } from '@/lib/fundadores';
import { dadosParaOGoogle, emailParaOGoogle, googleDoCliente, temConsultorio } from '@/lib/google';
import { listaDePecas } from '@/lib/imprimir';
import { configPrincipal, linkDeMensagem, profissoes } from '@/lib/modelo';
import { infoDaFotografia } from '@/lib/fotografias';
import { desenhoDasPecas } from '@/lib/sites/pecas';
import { chavePublica } from '@/lib/notificacoes';
import { colegaParaAApp, enderecoCompleto, enderecoCurto, indicadosDe, urlDoSite } from '@/lib/rede';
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
  const { ordem } = profissoes()[dados.profissao] ?? profissoes().psicologia;
  // Numa clínica, quem usa a app gere-a: fala-se com essa pessoa, mas o nome, o site e as vagas são da clínica
  const clinica = dados.tipo === 'clinica';
  // A imagem para partilhar também é publicidade em saúde: leva a cédula, quem a emite e o registo na ERS (uma linha cada).
  // Uma clínica não tem cédula própria (as de cada um estão no site): leva o registo na ERS ou, sem ele, o NIF.
  // O «n.º» fica colado ao número (um espaço que não parte): na imagem, a linha nunca acaba em «n.º».
  const identificacao = clinica
    ? [dados.ers ? `Registo ERS n.º ${dados.ers}` : dados.nif ? `NIF ${dados.nif}` : ''].filter(Boolean)
    : [`Cédula n.º ${dados.cedula} · ${ordem}`, dados.ers ? `Registo ERS n.º ${dados.ers}` : ''].filter(Boolean);
  const quemEscreve = clinica ? `Olá! Escrevo em nome de ${nome}.` : `Olá, sou ${nome}.`;
  const vagasDesde = vagasAtualizadoEm || cliente.publicadoEm || cliente.criadoEm;
  const online = dados.online !== 'nao';
  // A fotografia da imagem das vagas: o retrato ou, sem ele, a primeira do espaço; numa clínica (sem retrato), a primeira
  // do espaço ou, sem nenhuma, a de alguém da equipa
  const fotografiaDaImagem = clinica
    ? dados.galeria?.[0] || (dados.equipa ?? []).find((membro) => membro.fotografia)?.fotografia || ''
    : fotografia || dados.galeria?.[0] || '';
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
        clinica,
      }
    : null;

  return (
    <MeuConsultorio
      inicial={{ nome, clinica, vagas, rede, diretorio, vagasAtualizadoEm }}
      vagasPorConfirmar={vagas !== 'oculto' && Date.now() - Date.parse(vagasDesde) > DIAS_PARA_CONFIRMAR_VAGAS * 86_400_000}
      publicado={publicado}
      // O site enviado para aprovar (lib/aprovacao.js), enquanto não está publicado
      aprovacao={
        cliente.estado === 'por_rever' && cliente.dados.aprovacao?.estado ? { estado: cliente.dados.aprovacao.estado, piloto: cliente.dados.piloto === 'sim' } : null
      }
      linkSite={publicado ? urlDoSite(cliente) : null}
      linkAjuda={linkDeMensagem(config, `${quemEscreve} Queria mudar no ${clinica ? 'nosso' : 'meu'} site: `)}
      partilha={
        publicado
          ? {
              nome,
              titulo,
              cidade: dados.cidade ?? '',
              online,
              areas: dados.areas ?? [],
              fotografia: fotografiaDaImagem ? `/api/fotografias/${fotografiaDaImagem}` : '',
              // O ponto mais importante dela (a cara), para o recorte (lib/fotografias.js)
              foco: infoDaFotografia(fotografiaDaImagem)?.foco ?? null,
              identificacao,
              clinica,
              endereco: enderecoCurto(enderecoCompleto(cliente, origem)),
              // O desenho do site (a família, as cores, o monograma e as letras), para a imagem ter o aspeto dele
              desenho: desenhoDasPecas(cliente),
            }
          : null
      }
      pecas={listaDePecas()}
      estatisticas={publicado ? resumoEstatisticas(cliente.id, { textos: dados.textos ?? [] }) : null}
      // A agenda (lib/agenda.js): como se marca consulta, o link da agenda online e o horário de cada pessoa
      agenda={{ forma: formaDeMarcar(dados), link: dados.marcacaoOnline ?? '', agenda: dados.agenda ?? null, pessoas: pessoasDaAgenda(dados), duracao: minutosDaDuracao(dados.duracao), morada: dados.morada ?? '' }}
      // Sem morada, só online; sem consultas online, só no consultório
      opcoesOnde={[(dados.morada || !online) && 'consultorio', online && 'online'].filter(Boolean)}
      aviso={dados.aviso ?? null}
      totalTextos={(dados.textos ?? []).length}
      chavePublica={chavePublica()}
      // A segurança (lib/acesso.js): os aparelhos onde se entrou, e qual é este
      seguranca={{ aparelhos: aparelhosDoCliente(cliente.id), atual: resumoDoAparelho((await cookies()).get(COOKIE_APARELHO)?.value ?? '') }}
      google={
        google && google.estado !== 'por_fazer'
          ? {
              inicial: google,
              dados: dadosParaOGoogle(cliente, origem, { paraOCliente: true }),
              emailGoogle: emailParaOGoogle(),
              linkAjuda: linkDeMensagem(config, `${quemEscreve} Preciso de ajuda com o Google Maps.`),
            }
          : null
      }
      fraseNaPaginaPrincipal={fundador?.autorizadoEm ? fundador.frase : ''}
      convite={convite}
      indicados={indicadosDe(cliente).map(({ cliente: colega, estado }) => colegaParaAApp(colega, estado))}
      dominio={{
        atual: dados.dominio ?? '',
        pedido: dados.dominioPorNos ?? null,
        nome,
        endereco: enderecoCurto(enderecoCompleto(cliente, origem)),
        preco: config.precoDominio,
        clinica,
      }}
    />
  );
}
