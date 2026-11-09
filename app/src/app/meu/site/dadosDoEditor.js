import { NOMES_CLIENTE, PREDEFINICOES } from '@/lib/pedido/campos';
import { daProfissao } from '@/lib/pedido/profissao';
import { partesDe } from '@/lib/pedido/partesDoSite';
import { servicosDe } from '@/lib/pedido/servicos';
import { comFamiliaQueServe } from '@/lib/sites/identidade/index.js';
import { APRESENTACAO, profissoesDe } from '@/lib/sites/identidade/propostas';
import { clienteComIdentidade, comPredefinicoes, configPrincipal, linkDeMensagem, profissoes } from '@/lib/sites/modelo';
import { textosParaOEditor } from '@/lib/textos/textosDoSite';

// O que as páginas de «O meu site» (o índice e cada parte, lib/pedido/partesDoSite.js) precisam do cliente da sessão.
// Fica fora de page.js porque as páginas só podem exportar o que o Next conhece.
export function dadosDoEditor(cliente) {
  const { nome, fotografia = '', logotipo = '', galeria = [], tipo, equipa = [] } = cliente.dados;
  const clinica = tipo === 'clinica';
  const config = configPrincipal();
  const profissao = daProfissao(cliente.dados.profissao);
  // A que o site mostra: uma família exclusiva de outra profissão (a Sala, se deixou de ser psicologia) dá lugar à que a
  // substitui (lib/sites/identidade/index.js, comFamiliaQueServe)
  const identidade = comFamiliaQueServe(clienteComIdentidade(cliente).dados.identidade, cliente.dados);
  return {
    cliente,
    nome,
    clinica,
    fotografia,
    logotipo,
    galeria,
    equipa,
    identidade,
    // As profissões do site, para «O aspeto» mostrar as famílias de cada uma (a Sala, na psicologia)
    profissoes: profissoesDe(cliente.dados),
    sessao: profissao.sessao,
    partes: partesDe({ clinica, sessao: profissao.sessao }),
    dados: Object.fromEntries(NOMES_CLIENTE.map((campo) => [campo, cliente.dados[campo]])),
    servicos: servicosDe(cliente.dados),
    publicado: cliente.estado === 'publicado',
    precos: { profissionaisIncluidos: config.profissionaisIncluidos, anuidadeExtra: config.anuidadeProfissionalExtra },
    textos: textosParaOEditor(cliente.dados),
    linkAjuda: linkDeMensagem(config, clinica ? `Olá! Escrevo em nome de ${nome}. Queria mudar no nosso site: ` : `Olá, sou ${nome}. Queria mudar no meu site: `),
    familia: APRESENTACAO[identidade?.familia]?.titulo ?? '',
    deSempre: textosDeSempre(cliente.dados),
    extras: { ordemDasPerguntas: cliente.dados.ordemDasPerguntas ?? [], perguntasOcultas: cliente.dados.perguntasOcultas ?? [], textosOcultos: cliente.dados.textosOcultos ?? [] },
  };
}

/**
 * O que o site mostra quando os campos estão em branco (para o editor os mostrar em cinzento): a primeira consulta da
 * profissão, a nota dos contactos (no plural, numa clínica), a regra de desmarcar e as perguntas da profissão. Também
 * no painel (app/painel/[id]).
 */
export function textosDeSempre(dados) {
  const comTudo = comPredefinicoes({ profissao: dados.profissao });
  return {
    primeiraConsulta: comTudo.primeiraConsulta,
    notaContacto: dados.tipo === 'clinica' ? 'Respondemos às mensagens no próprio dia útil.' : PREDEFINICOES.notaContacto,
    desmarcacao: PREDEFINICOES.desmarcacao,
    perguntas: (profissoes()[dados.profissao ?? PREDEFINICOES.profissao]?.perguntas ?? []).map(({ pergunta, resposta }) => ({ pergunta, resposta })),
  };
}

const curto = (texto, maximo = 70) => {
  const limpo = String(texto ?? '').replace(/\s+/g, ' ').trim();
  return limpo.length > maximo ? `${limpo.slice(0, maximo - 1).trimEnd()}…` : limpo;
};
const contar = (n, um, varios) => (n === 1 ? `1 ${um}` : `${n} ${varios}`);

/** O resumo de cada parte, no índice: o que o site mostra agora, numa linha */
export function resumoDaParte(id, editor) {
  const { dados, servicos, clinica, fotografia, logotipo, galeria, equipa, familia, cliente } = editor;
  switch (id) {
    case 'aspeto':
      return familia ? `Desenho ${familia}` : 'O desenho e as cores';
    case 'fotografias':
      return [
        !clinica && (fotografia ? 'A tua fotografia' : 'Sem fotografia (o site mostra as iniciais)'),
        logotipo ? 'com logótipo' : 'sem logótipo',
        galeria.length ? contar(galeria.length, 'do consultório', 'do consultório') : 'nenhuma do consultório',
      ]
        .filter(Boolean)
        .join(' · ');
    case 'equipa':
      return curto(equipa.map((membro) => membro.nome).join(', '));
    case 'contactos':
      return [dados.telefone, dados.email].filter(Boolean).join(' · ') || 'Por preencher';
    case 'onde':
      return curto(dados.consultasOnde) || 'Por preencher';
    case 'consultas': {
      const [primeiro] = servicos;
      if (!primeiro) return 'Por preencher';
      // A duração e o preço como o site os escreve: «45 min» e «40 €» (com o espaço que não parte)
      const minutos = String(primeiro.duracao ?? '').replace(/\D/g, '');
      const euros = String(primeiro.preco ?? '').replace(/\s*€\s*$/, '').trim();
      const linha = [primeiro.nome, minutos && `${minutos} min`, euros && `${euros} €`].filter(Boolean).join(' · ');
      return servicos.length > 1 ? `${linha}, e mais ${servicos.length - 1}` : linha;
    }
    case 'textos':
      return dados.frase ? `«${curto(dados.frase, 60)}»` : 'A frase de abertura e o resto, por escrever';
    case 'perguntas': {
      const proprias = (cliente.dados.perguntas ?? []).length;
      return proprias ? `${contar(proprias, clinica ? 'vossa' : 'tua', clinica ? 'vossas' : 'tuas')} e as da profissão` : 'Só as da profissão';
    }
    default:
      return '';
  }
}
