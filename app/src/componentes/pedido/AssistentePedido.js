'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CAMPOS_DO_PASSO,
  MAXIMO_EQUIPA,
  ONDE,
  PASSOS_OPCIONAIS,
  REDE,
  RESPOSTAS_INICIAIS,
  VAGAS,
  erroDoCampo,
  erroDoPasso,
  errosDasRespostas,
  listasDe,
  passosDe,
} from '@/lib/pedido/assistente';
import { tomDoLogotipo } from '@/lib/sites/aspeto';
import { daProfissao } from '@/lib/pedido/profissao';
import { comAPalavraDaProfissao } from '@/lib/pedido/partesDoSite';
import { reduzirFotografia } from '@/lib/imagens/reduzirFotografia';
import { corBase, coresDaImagem } from '@/lib/sites/identidade/fotografia';
import { APRESENTACAO, CORES_DO_GOSTO, SENTIR, aberturaDe, comCriancas, familiaServe, feitaPara, outraCor, outroPadrao, profissoesDe, propostasPara, sementeNova } from '@/lib/sites/identidade/propostas';
import { desviar, propostasLivres } from '@/lib/sites/identidade/unicidade';
import AmostraProposta from '@/componentes/pedido/AmostraProposta';
import MiniaturaDoSite from '@/componentes/pedido/MiniaturaDoSite';
import { ESTILO_DO_QUADRO, atualizarQuadro } from '@/componentes/pedido/quadroDoSite';
import CampoTelefone from '@/componentes/comuns/CampoTelefone';
import EscolherDominio from '@/componentes/pedido/EscolherDominio';

const CHAVE_GUARDADA = 'consultorio-aberto:pedido';
const MAXIMO_FOTOGRAFIA = 10 * 1024 * 1024;
const MAXIMO_GALERIA = 4;
const FORMATOS_IMAGEM = ['image/jpeg', 'image/png', 'image/webp'];
const TIPOS = [
  { valor: 'individual', nome: 'Para mim' },
  { valor: 'clinica', nome: 'Para a minha clínica' },
];

// Secção do site que a pré-visualização mostra em cada passo (os outros mostram o início)
const PASSOS_COM_PREVIA_PEQUENA = ['cedula', 'percurso', 'equipa', 'registo', 'onde', 'paraQuem', 'areas', 'consulta', 'contactos', 'vagas'];
const SECCAO_DO_PASSO = { percurso: 'sobre', equipa: 'equipa', onde: 'consultas', paraQuem: 'ajuda', areas: 'ajuda', consulta: 'consultas', contactos: 'contactos' };

// As intensidades do gosto, e quantas vezes se pediu outra cor e outro padrão em cada uma das três propostas
const INTENSIDADES = [
  { valor: 'suave', nome: 'Suaves' },
  { valor: 'viva', nome: 'Vivas' },
];
const SEM_VARIACOES = [0, 1, 2].map(() => ({ cor: 0, padrao: 0 }));

// A largura a que o site é desenhado em cada aparelho. O quadro encolhe-o para caber: no computador, vê-se o site como
// num ecrã grande, e no telemóvel cabe numa janela pequena por cima das perguntas.
const LARGURA_VIRTUAL = { telemovel: 390, computador: 1280 };

// Os passos em partes, para a barra de progresso dizer em que parte se vai
const PARTES = [
  { nome: 'Quem és', nomeClinica: 'A clínica', passos: ['profissao', 'nome', 'titulo', 'cedula', 'percurso', 'equipa', 'registo'] },
  { nome: 'As consultas', passos: ['onde', 'paraQuem', 'areas', 'consulta'] },
  { nome: 'Contactos e vagas', passos: ['contactos', 'vagas'] },
  { nome: 'O aspeto', passos: ['gosto', 'fotografia', 'propostas'] },
  { nome: 'Rever', passos: ['enviar'] },
];

// Quanto demora cada passo, em segundos: os de escolher são rápidos, os de escrever e de fotografias nem tanto. Os
// passos de quem trabalha sozinho cabem nos 3 minutos que a página principal promete.
const SEGUNDOS_DO_PASSO = { profissao: 5, percurso: 15, equipa: 45, gosto: 15, fotografia: 25, propostas: 20 };

function tempoEmFalta(passosEmFalta) {
  if (!passosEmFalta.length) return 'Último passo';
  const segundos = passosEmFalta.reduce((soma, nome) => soma + (SEGUNDOS_DO_PASSO[nome] ?? 12), 0);
  if (segundos < 45) return 'Falta menos de 1 minuto';
  const minutos = Math.round(segundos / 60);
  return minutos <= 1 ? 'Falta cerca de 1 minuto' : `Faltam uns ${minutos} minutos`;
}

// O endereço do site em consultorioaberto.pt, como o painel o cria (gerarSlug, em lib/base/bd.js)
function enderecoDe(nome) {
  const slug = String(nome)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50);
  return `consultorioaberto.pt/${slug || 'o-teu-nome'}`;
}

// As respostas ficam guardadas neste browser, para não se perderem se a página fechar a meio
function lerGuardadas() {
  try {
    const texto = window.localStorage.getItem(CHAVE_GUARDADA);
    return texto ? { ...RESPOSTAS_INICIAIS, ...JSON.parse(texto) } : null;
  } catch {
    return null;
  }
}

function guardar(respostas) {
  try {
    window.localStorage.setItem(CHAVE_GUARDADA, JSON.stringify(respostas));
  } catch {}
}

function esquecer() {
  try {
    window.localStorage.removeItem(CHAVE_GUARDADA);
  } catch {}
}

// O tom do logótipo escolhido (lib/sites/aspeto.js), lido num canvas pequeno: a pré-visualização põe-no numa placa quando o
// fundo do estilo é do mesmo tom, como o site publicado. Se não der para ler, ''.
async function tomDaImagem(url) {
  try {
    const imagem = new Image();
    imagem.src = url;
    await imagem.decode();
    const escala = Math.min(1, 160 / Math.max(imagem.naturalWidth, imagem.naturalHeight));
    const tela = document.createElement('canvas');
    tela.width = Math.max(1, Math.round(imagem.naturalWidth * escala));
    tela.height = Math.max(1, Math.round(imagem.naturalHeight * escala));
    const contexto = tela.getContext('2d', { willReadFrequently: true });
    contexto.drawImage(imagem, 0, 0, tela.width, tela.height);
    return tomDoLogotipo(contexto.getImageData(0, 0, tela.width, tela.height).data);
  } catch {
    return '';
  }
}

// A cor base de uma fotografia, para as propostas (sites/identidade/fotografia.js), lida numa amostra de 64×64 neste
// browser: a fotografia não sai daqui antes de "Enviar". No retrato, os tons de pele não contam. Se não der, null.
async function corDaImagem(url, retrato) {
  try {
    const imagem = new Image();
    imagem.src = url;
    await imagem.decode();
    const tela = document.createElement('canvas');
    tela.width = 64;
    tela.height = 64;
    const contexto = tela.getContext('2d', { willReadFrequently: true });
    contexto.drawImage(imagem, 0, 0, 64, 64);
    return corBase(coresDaImagem(contexto.getImageData(0, 0, 64, 64).data, { retrato }));
  } catch {
    return null;
  }
}

// O que se pode escrever em cada campo, como no telefone (componentes/comuns/CampoTelefone.js): só algarismos no NIF, na
// duração e no preço (com a vírgula), e na cédula os caracteres da profissão (algarismos e, na nutrição e na terapia da
// fala, as letras e o hífen)
const soAlgarismos = (valor, maximo) => valor.replace(/\D/g, '').slice(0, maximo);
const limparCedula = (valor, regra) => (regra.numerica ? valor.replace(/\D/g, '') : valor.toUpperCase().replace(/[^0-9A-Z-]/g, ''));
const limparPreco = (valor) => valor.replace(/[^\d,.]/g, '').replace('.', ',');

// Uma proposta com as cores e os padrões pedidos a mais ("Outra cor", "Outro padrão")
const comVariacoes = (proposta, { cor, padrao }) => {
  const comCor = cor ? outraCor(proposta, cor) : proposta;
  return padrao ? outroPadrao(comCor, padrao) : comCor;
};

// A proposta trazida da secção "Experimenta" da página principal, se for uma proposta a sério (a mesma, sem cópia: as
// propostas só se refazem quando ela muda). O servidor volta a validá-la, se for a escolhida.
const propostaDaPaginaPrincipal = (proposta) =>
  proposta && typeof proposta === 'object' && Object.hasOwn(APRESENTACAO, proposta.familia) && Number.isFinite(proposta.matiz) && typeof proposta.semente === 'string' ? proposta : null;

const semMovimento = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const CERTO = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

const CADEADO = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="5" y="11" width="14" height="10" rx="2" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </svg>
);

// O símbolo da marca com o acento na cor da profissão, como em pesquisa/marca/logotipo (a mesma geometria)
const SimboloProfissao = ({ cor }) => (
  <svg className="opcao-profissao__simbolo" viewBox="11 8.21 68.74 84.79" aria-hidden="true">
    <path d="M64.06 41.93A27 27 0 1 1 37.47 33.8" fill="none" stroke="#14352D" strokeWidth="12" strokeLinecap="round" />
    <path d="M77.41 19.32Q72.61 24.42 66.89 28.46A2.1 2.1 0 0 1 63.5 26.26Q64.87 19.39 67.58 12.93A6.1 6.1 0 1 1 77.41 19.32Z" fill={cor} />
  </svg>
);

const FECHAR = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

// Duas setas em volta: "Ver outras três" propostas
const OUTRAS = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 11a8 8 0 0 0-14.3-4.9L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16M20 20v-4h-4" />
  </svg>
);

const AMPLIAR = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" />
  </svg>
);

function Fichas({ rotulo, opcoes, escolhidas, aoEscolher, classe = '' }) {
  return (
    <div className={`fichas ${classe}`.trim()} role="group" aria-label={rotulo}>
      {opcoes.map((opcao) => {
        const valor = typeof opcao === 'string' ? opcao : opcao.valor;
        const nome = typeof opcao === 'string' ? opcao : opcao.nome;
        const ativa = escolhidas.includes(valor);
        return (
          <button key={valor} type="button" className="ficha" aria-pressed={ativa} onClick={() => aoEscolher(valor)}>
            {ativa && CERTO}
            {nome}
          </button>
        );
      })}
    </div>
  );
}

function Acrescentar({ id, rotulo, aoAcrescentar }) {
  const [valor, setValor] = useState('');
  const juntar = () => {
    const limpo = valor.trim().replace(/\s+/g, ' ');
    if (limpo) aoAcrescentar(limpo.charAt(0).toUpperCase() + limpo.slice(1));
    setValor('');
  };
  return (
    <div className="acrescentar">
      <label htmlFor={id}>{rotulo}</label>
      <div className="acrescentar__linha">
        <input
          id={id}
          type="text"
          value={valor}
          maxLength={40}
          onChange={(evento) => setValor(evento.target.value)}
          onKeyDown={(evento) => {
            if (evento.key === 'Enter') {
              evento.preventDefault();
              juntar();
            }
          }}
        />
        <button type="button" className="botao botao--contorno botao--pequeno" onClick={juntar}>
          Juntar
        </button>
      </div>
    </div>
  );
}

// Os esboços do guia das fotografias: como enquadrar cada uma
const ESBOCO_RETRATO = (
  <svg className="guia-fotografia__esboco" viewBox="0 0 56 56" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="10" y="4" width="36" height="48" rx="8" />
    <circle cx="28" cy="22" r="7" />
    <path d="M16 44c2.5-6.5 7-9.5 12-9.5s9.5 3 12 9.5" />
  </svg>
);
const ESBOCO_ESPACO = (
  <svg className="guia-fotografia__esboco" viewBox="0 0 56 56" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6 48h44" />
    <rect x="10" y="10" width="16" height="38" rx="2" />
    <circle cx="22" cy="30" r="1.2" fill="currentColor" />
    <rect x="32" y="12" width="16" height="16" rx="2" />
    <path d="M40 12v16M32 20h16" />
    <path d="M34 48v-9h12v9" />
  </svg>
);

// Uma imagem por escolher: no computador, também se pode largar aqui
function ZonaDeLargar({ aoLargar, children }) {
  const [porCima, setPorCima] = useState(false);
  return (
    <div
      className={`zona-largar${porCima ? ' zona-largar--por-cima' : ''}`}
      onDragOver={(evento) => {
        evento.preventDefault();
        setPorCima(true);
      }}
      onDragLeave={() => setPorCima(false)}
      onDrop={(evento) => {
        evento.preventDefault();
        setPorCima(false);
        const ficheiros = [...(evento.dataTransfer.files ?? [])];
        if (ficheiros.length) aoLargar({ target: { files: ficheiros, value: '' } });
      }}
    >
      {children}
      <p className="zona-largar__dica" aria-hidden="true">
        ou arrasta para aqui
      </p>
    </div>
  );
}

// origem: de onde veio quem está a responder (lib/numeros/origens.js); convite: { codigo, nome, desconto } de quem o convidou, ou null.
// Antes de abrir (preLancamento), dá para experimentar tudo, mas o último passo inscreve na lista de lançamento em vez de
// enviar o pedido: as respostas ficam neste browser para o dia em que abrirmos. colega: o código da ligação de um colega
// da lista que convidou (lib/publico/lancamento.js). piloto: { codigo, entrada, anuidade } de um convite do piloto ainda por
// usar (lib/publico/piloto.js), com o preço de fundador, que deixa enviar o pedido antes de abrir; pilotoUsado: veio com
// um convite que já foi usado ou não existe.
// para: 'clinica' quando se chega pelo botão das clínicas (/comecar?para=clinica). profissoes: [{ valor, nome, cor }], as
// que se podem escolher (as de modelos/site/profissoes.json que não estão escondidas).
export default function AssistentePedido({ origem = '', convite = null, preLancamento = false, piloto = null, pilotoUsado = false, colega = '', para = '', profissoes = [], precoDominio = '30' }) {
  // Fechado: antes de abrir e sem convite do piloto, o último passo inscreve na lista em vez de enviar o pedido
  const fechado = preLancamento && !piloto;
  const [respostas, setRespostas] = useState(RESPOSTAS_INICIAIS);
  const [indice, setIndice] = useState(0);
  // Para onde vai o passo novo ao entrar: para a frente ou para trás
  const [sentido, setSentido] = useState('frente');
  const [erro, setErro] = useState('');
  const [fotografia, setFotografia] = useState(null);
  // O logótipo e as fotografias do consultório: { ficheiro, url } escolhidos neste browser, enviados com o pedido
  const [logotipo, setLogotipo] = useState(null);
  const [galeria, setGaleria] = useState([]);
  // Quem junta fotografias confirma que não aparece nenhum paciente, documento ou ecrã
  const [confirmoFotografias, setConfirmoFotografias] = useState(false);
  // A cor base das fotografias (a do espaço ou, sem ela, a do retrato), para as propostas
  const [corDasFotografias, setCorDasFotografias] = useState(null);
  // As propostas à vista: a ronda ("Ver outras três") e, em cada uma, as cores e os padrões pedidos a mais
  const [ronda, setRonda] = useState(0);
  const [variacoes, setVariacoes] = useState(SEM_VARIACOES);
  const [consentimento, setConsentimento] = useState(false);
  // O email para a lista de lançamento: o das respostas, até ser mudado
  const [emailLista, setEmailLista] = useState(null);
  const [aEnviar, setAEnviar] = useState(false);
  // O primeiro site vai para o quadro do zero; os seguintes entram por cima (atualizarQuadro), sem o recarregar
  const [html, setHtml] = useState('');
  const [previaAberta, setPreviaAberta] = useState(false);
  // Quantas vezes o site chegou: no telemóvel, a cada mudança o «Ver em grande» acende-se (o primeiro site não conta)
  const [chegadas, setChegadas] = useState(0);
  const [largura, setLargura] = useState('telemovel');
  const carregadas = useRef(false);
  const quadro = useRef(null);
  const ecra = useRef(null);
  const ultimoHtml = useRef('');
  const posicao = useRef(0);
  const titulo = useRef(null);

  const PASSOS = passosDe(respostas);
  const clinica = respostas.tipo === 'clinica';
  // Numa clínica não há retrato: a fotografia escolhida antes de mudar para clínica passa para as da clínica (se couber)
  useEffect(() => {
    if (!clinica || !fotografia) return;
    if (galeria.length < MAXIMO_GALERIA) setGaleria([fotografia, ...galeria]);
    else URL.revokeObjectURL(fotografia.url);
    setFotografia(null);
  }, [clinica, fotografia, galeria]);
  // Os títulos, os públicos, as áreas, as durações e a cédula da profissão escolhida (lib/pedido/profissao.js)
  const listas = listasDe(respostas);
  const passo = PASSOS[indice];
  // No telemóvel, nos passos de preencher (a cédula, a morada, as áreas, os contactos...), a pré-visualização encolhe para
  // uma faixa com o endereço e o «Ver em grande», e a pergunta sobe; fica grande onde o site muda à vista (o nome, o
  // título, o gosto, as fotografias, as propostas e a revisão)
  const previaPequena = PASSOS_COM_PREVIA_PEQUENA.includes(passo);
  const total = PASSOS.length;
  const opcional = PASSOS_OPCIONAIS.includes(passo);
  // Numa clínica, o "nome" é o da clínica: os títulos ficam sem ele ("Gostas do que vês?", e não "…, Clínica?")
  const primeiroNome = clinica ? '' : respostas.nome.trim().split(/\s+/)[0];
  const partes = PARTES.map((parte) => ({ ...parte, passos: parte.passos.filter((nome) => PASSOS.includes(nome)) })).filter((parte) => parte.passos.length);
  const parteAtual = partes.find((parte) => parte.passos.includes(passo));

  // As três propostas, a partir do gosto, da cor das fotografias e da semente; a abertura de cada uma é a que as
  // fotografias permitem (o retrato, a sala ou o monograma)
  const temSala = galeria.length > 0;
  const inicio = fotografia ? 'retrato' : temSala ? 'sala' : 'tipografico';
  const abertura = (familia) => aberturaDe(familia, inicio, temSala);
  // As cores que os sites da mesma cidade já usam (lib/sites/identidade/unicidade.js): as propostas desviam-se delas, para
  // nunca repetirem um site da cidade. Pedem-se a partir do gosto, uma vez por cidade.
  const [ocupadas, setOcupadas] = useState([]);
  const cidadeDasPropostas = respostas.onde === 'online' ? '' : (respostas.cidade ?? '').trim();
  const depoisDoGosto = PASSOS.includes('gosto') && indice >= PASSOS.indexOf('gosto');
  useEffect(() => {
    if (!depoisDoGosto) return undefined;
    const controlo = new AbortController();
    fetch(`/api/identidades-ocupadas?cidade=${encodeURIComponent(cidadeDasPropostas)}`, { signal: controlo.signal })
      .then((resposta) => (resposta.ok ? resposta.json() : []))
      .then((lista) => setOcupadas(Array.isArray(lista) ? lista : []))
      .catch(() => {});
    return () => controlo.abort();
  }, [depoisDoGosto, cidadeDasPropostas]);
  // A proposta escolhida na secção "Experimenta" da página principal (modelos/principal/experimenta.js), se se veio de lá:
  // fica à frente nas três primeiras, mesmo depois de responder ao gosto, no lugar da da mesma família (ou da última),
  // para as três continuarem de famílias diferentes. "Ver outras três" passa às do gosto.
  // As profissões do site (numa clínica, as da equipa): com uma só que tenha famílias próprias (as da psicologia),
  // duas em cada três propostas são delas, com «Feita para a psicologia»; uma escolhida antes que já não sirva (mudou a
  // profissão, ou a clínica passou a ter várias) fica de fora (identidade/propostas.js)
  const profissoesDoSite = profissoesDe(respostas).join();
  const serve = (identidade) => familiaServe(identidade.familia, profissoesDoSite.split(','));
  const vinda = ronda === 0 ? propostaDaPaginaPrincipal(respostas.propostaDaPaginaPrincipal) : null;
  const daPaginaPrincipal = vinda && serve(vinda) ? vinda : null;
  // Com crianças no "Para quem", ou na terapia da fala, o Caderno entra nas propostas (só aí) (identidade/propostas.js)
  const criancas = comCriancas({ paraQuem: respostas.paraQuem, profissao: respostas.profissao });
  const bases = useMemo(() => {
    const geradas = propostasPara({ semente: respostas.semente || 'semente', gosto: { ...respostas.gosto, corDasFotografias }, inicio, temSala, ronda, criancas, clinica, profissoes: profissoesDoSite.split(',') });
    if (!daPaginaPrincipal) return geradas;
    const mesmaFamilia = geradas.findIndex((proposta) => proposta.familia === daPaginaPrincipal.familia);
    const sai = mesmaFamilia >= 0 ? mesmaFamilia : geradas.length - 1;
    return [{ ...daPaginaPrincipal, variantes: { ...daPaginaPrincipal.variantes, inicio: abertura(daPaginaPrincipal.familia) } }, ...geradas.filter((_, i) => i !== sai)];
  }, [respostas.semente, respostas.gosto, corDasFotografias, inicio, temSala, ronda, daPaginaPrincipal, criancas, clinica, profissoesDoSite]);
  const propostas = useMemo(
    () => propostasLivres(bases.map((proposta, i) => comVariacoes(proposta, variacoes[i])), cidadeDasPropostas, ocupadas),
    [bases, variacoes, cidadeDasPropostas, ocupadas],
  );
  // A escolhida (sem escolha, a primeira), sempre com a abertura das fotografias de agora: é a que o site ao lado mostra
  const guardada = respostas.identidade && serve(respostas.identidade) ? respostas.identidade : null;
  const escolhida = useMemo(() => {
    const proposta = guardada ?? propostas[0];
    return { ...proposta, variantes: { inicio: aberturaDe(proposta.familia, inicio, temSala) } };
  }, [guardada, propostas, inicio, temSala]);
  const mesmaProposta = (a, b) => a.familia === b.familia && a.semente === b.semente && a.matiz === b.matiz && a.estrategia === b.estrategia;

  // As respostas guardadas neste browser; a semente das propostas sorteia-se na primeira visita
  useEffect(() => {
    const guardadas = lerGuardadas() ?? RESPOSTAS_INICIAIS;
    setRespostas({ ...guardadas, ...(para === 'clinica' ? { tipo: 'clinica' } : {}), semente: guardadas.semente || sementeNova() });
    carregadas.current = true;
  }, []);

  // A cor das fotografias, tirada aqui no browser sempre que mudam
  useEffect(() => {
    const fonte = galeria[0] ?? fotografia;
    if (!fonte) {
      setCorDasFotografias(null);
      return undefined;
    }
    let atual = true;
    corDaImagem(fonte.url, !galeria[0]).then((cor) => {
      if (atual) setCorDasFotografias(cor);
    });
    return () => {
      atual = false;
    };
  }, [fotografia, galeria]);

  // As respostas vazias do início não se guardam: no modo de desenvolvimento, o React corre os efeitos duas vezes, e
  // gravá-las apagava as guardadas antes de serem lidas
  useEffect(() => {
    if (carregadas.current && respostas !== RESPOSTAS_INICIAIS) guardar(respostas);
  }, [respostas]);

  // O pedido do site com as respostas e uma proposta (as fotografias ainda só existem neste browser: vão os endereços)
  const pedirSite = (identidade, signal) =>
    fetch('/api/pre-visualizar-pedido', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        respostas: { ...respostas, identidade },
        fotografiaPrevia: fotografia?.url ?? '',
        logotipoPrevia: logotipo?.url ?? '',
        logotipoTom: logotipo?.tom ?? '',
        galeriaPrevia: galeria.map((foto) => foto.url),
      }),
      signal,
    });

  // Pede ao servidor o site com as respostas, pouco depois da última mudança
  useEffect(() => {
    const controlo = new AbortController();
    const espera = setTimeout(async () => {
      try {
        const resposta = await pedirSite(escolhida, controlo.signal);
        if (!resposta.ok) return;
        const novo = await resposta.text();
        if (novo !== ultimoHtml.current) setChegadas((n) => n + 1);
        ultimoHtml.current = novo;
        if (atualizarQuadro(quadro.current, novo)) return;
        posicao.current = quadro.current?.contentWindow?.scrollY ?? 0;
        if (quadro.current) quadro.current.dataset.pronto = '';
        setHtml(novo);
      } catch {}
    }, 300);
    return () => {
      clearTimeout(espera);
      controlo.abort();
    };
  }, [respostas, fotografia, logotipo, galeria, escolhida]);

  // As miniaturas das propostas, só no passo delas: o site de cada uma, com as mesmas respostas e fotografias que o site
  // ao lado (a escolhida é a mesma do site ao lado). Escolher uma não as pede outra vez: contam as respostas sem a escolha.
  // Ficam só as das propostas à vista.
  const [miniaturas, setMiniaturas] = useState({});
  const respostasSemEscolha = JSON.stringify({ ...respostas, identidade: null });
  const naMiniatura = (proposta) => ({ ...proposta, variantes: { inicio: abertura(proposta.familia) } });
  useEffect(() => {
    if (passo !== 'propostas') return undefined;
    const controlo = new AbortController();
    const espera = setTimeout(() => {
      const chaves = propostas.map((proposta) => JSON.stringify(proposta));
      propostas.forEach(async (proposta, i) => {
        try {
          const resposta = await pedirSite(naMiniatura(proposta), controlo.signal);
          if (!resposta.ok) return;
          const novo = await resposta.text();
          setMiniaturas((antes) => Object.fromEntries(chaves.map((chave) => [chave, chave === chaves[i] ? novo : antes[chave]]).filter(([, site]) => site)));
        } catch {}
      });
    }, 300);
    return () => {
      clearTimeout(espera);
      controlo.abort();
    };
  }, [passo, propostas, respostasSemEscolha, fotografia, logotipo, galeria, inicio]);

  // O site é desenhado à largura do aparelho escolhido e encolhido para caber no quadro
  useEffect(() => {
    const caixa = ecra.current;
    if (!caixa || typeof ResizeObserver === 'undefined') return;
    const medir = () => caixa.style.setProperty('--escala', String(Math.min(1, caixa.clientWidth / LARGURA_VIRTUAL[largura]) || 1));
    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(caixa);
    return () => observador.disconnect();
  }, [largura]);

  // Na equipa de uma clínica, a primeira linha aparece já aberta
  useEffect(() => {
    if (passo === 'equipa' && !respostas.equipa.length) setRespostas((atuais) => ({ ...atuais, equipa: [{ nome: '', titulo: '', cedula: '', profissao: atuais.profissao }] }));
  }, [passo]);

  // Em cada passo: a página volta ao topo, o foco vai para a resposta (ou para o título) e o site mostra a secção certa
  useEffect(() => {
    if (window.scrollY > 0) window.scrollTo({ top: 0 });
    const principal = document.querySelector('[data-principal]');
    if (principal) principal.focus({ preventScroll: true });
    else titulo.current?.focus({ preventScroll: true });
    mostrarSeccao();
  }, [indice]);

  // Leva o site no quadro até à secção do passo (sem mexer na página à volta, como faria o scrollIntoView)
  function mostrarSeccao() {
    const janela = quadro.current?.contentWindow;
    const documento = quadro.current?.contentDocument;
    if (!janela || !documento?.body) return;
    const comportamento = semMovimento() ? 'auto' : 'smooth';
    const seccao = SECCAO_DO_PASSO[passo] && documento.getElementById(SECCAO_DO_PASSO[passo]);
    if (seccao) {
      const topo = documento.querySelector('.topo')?.offsetHeight ?? 0;
      janela.scrollTo({ top: seccao.getBoundingClientRect().top + janela.scrollY - topo, behavior: comportamento });
    } else if (['profissao', 'nome', 'titulo', 'cedula', 'registo', 'vagas', 'gosto', 'fotografia', 'propostas', 'enviar'].includes(passo)) {
      janela.scrollTo({ top: 0, behavior: comportamento });
    }
  }

  function quadroCarregado() {
    const iframe = quadro.current;
    const documento = iframe?.contentDocument;
    // O quadro vazio do início também "carrega": só conta quando já tem o site
    if (!documento?.querySelector('link[rel="stylesheet"]')) return;
    const estilo = documento.createElement('style');
    estilo.textContent = ESTILO_DO_QUADRO;
    documento.head.append(estilo);
    iframe.dataset.pronto = 'sim';
    iframe.contentWindow.scrollTo(0, posicao.current);
    // Se entretanto chegou um site mais novo, entra já
    if (ultimoHtml.current && ultimoHtml.current !== html) atualizarQuadro(iframe, ultimoHtml.current);
    if (!posicao.current) mostrarSeccao();
  }

  const mudar = (campo, valor) => {
    setRespostas((atuais) => ({ ...atuais, [campo]: valor }));
    setErro('');
  };

  // Outra profissão: sai o que veio das listas da anterior (o título sugerido, os públicos e as áreas que esta não tem, a
  // duração por omissão); o que a pessoa escreveu fica
  const mudarProfissao = (valor) => {
    setRespostas((atuais) => {
      if (atuais.profissao === valor) return atuais;
      const antes = daProfissao(atuais.profissao);
      const depois = daProfissao(valor);
      const daAnterior = (lista, item) => antes[lista].includes(item) && !depois[lista].includes(item);
      return {
        ...atuais,
        profissao: valor,
        titulo: [...antes.titulos, ...antes.titulosClinica].includes(atuais.titulo) ? '' : atuais.titulo,
        paraQuem: atuais.paraQuem.filter((item) => !daAnterior('paraQuem', item)),
        areas: atuais.areas.filter((item) => !daAnterior('areas', item)),
        duracao: !atuais.duracao || atuais.duracao === antes.duracao ? depois.duracao : atuais.duracao,
      };
    });
    setErro('');
  };

  const alternar = (campo, valor) => {
    setRespostas((atuais) => {
      const lista = atuais[campo];
      return { ...atuais, [campo]: lista.includes(valor) ? lista.filter((item) => item !== valor) : [...lista, valor] };
    });
    setErro('');
  };

  const irPara = (nomePasso) => {
    const destino = PASSOS.indexOf(nomePasso);
    setSentido(destino < indice ? 'tras' : 'frente');
    setErro('');
    setIndice(destino);
  };

  // Com fotografias (o logótipo não conta), a confirmação de que não aparece nenhum paciente, documento ou ecrã; muda
  // uma fotografia, confirma-se outra vez
  const temFotografias = Boolean(fotografia || galeria.length);
  useEffect(() => setConfirmoFotografias(false), [fotografia, galeria]);
  const ERRO_DAS_FOTOGRAFIAS = 'Confirma que nas fotografias não aparece nenhum paciente, documento ou ecrã.';

  // ---------- A verificação ao vivo, como no consentimento (componentes/publico/VerificarFormulario.js) ----------
  // O erro de um campo aparece debaixo dele ao sair (ou ao tentar continuar) e, a partir daí, atualiza-se a cada tecla;
  // um campo certo e escrito ganha um visto. As regras são as de erroDoCampo (lib/pedido/assistente.js), as mesmas do servidor.
  const [visitados, setVisitados] = useState(() => new Set());
  const visitar = (chaves) => setVisitados((atuais) => (chaves.every((chave) => atuais.has(chave)) ? atuais : new Set([...atuais, ...chaves])));
  const aVista = (chave, erro) => (visitados.has(chave) ? erro : '');
  // As propriedades de um campo verificado (chave: o nome do campo, ou o de uma pessoa da equipa) e a mensagem dele
  const verificado = (chave, id, erro, valor, ajuda = '') => ({
    'data-campo': chave,
    'aria-invalid': aVista(chave, erro) ? 'true' : undefined,
    'aria-describedby': [ajuda, `${id}-erro`].filter(Boolean).join(' '),
    'data-certo': !erro && String(valor ?? '').trim() ? '' : undefined,
    onBlur: (evento) => {
      if (evento.target.value.trim() || visitados.has(chave)) visitar([chave]);
    },
  });
  const mensagem = (chave, id, erro) => (
    <p className="campo__erro" id={`${id}-erro`} aria-live="polite" hidden={!aVista(chave, erro)}>
      {aVista(chave, erro)}
    </p>
  );
  // Os campos das respostas
  const campo = (nome, id, ajuda) => verificado(nome, id, erroDoCampo(nome, respostas), respostas[nome], ajuda);
  const mensagemDo = (nome, id) => mensagem(nome, id, erroDoCampo(nome, respostas));
  // O telefone e o WhatsApp (componentes/comuns/CampoTelefone.js): conta a saída do número, e não da lista dos indicativos
  const sairDoTelefone = (evento, nome) => {
    if (evento.target.matches('input') && (evento.target.value.trim() || visitados.has(nome))) visitar([nome]);
  };
  // E os de cada pessoa da equipa (a cédula no formato da profissão dela)
  const erroDoMembro = (membro, qual) => {
    if (qual === 'nome') return membro.nome.trim().length < 2 ? 'Escreve o nome.' : '';
    if (!membro.cedula.trim()) return 'Escreve o número da cédula.';
    return erroDoCampo('cedula', { cedula: membro.cedula, profissao: membro.profissao || respostas.profissao });
  };

  // Ao tentar continuar com erros: cada campo mostra o seu e o foco vai para o primeiro. Devolve false se o erro não é de
  // nenhum campo de escrever (aí, aparece por baixo do passo).
  function mostrarErrosDosCampos(nomePasso) {
    const chaves =
      nomePasso === 'equipa'
        ? respostas.equipa.flatMap((membro, i) => ['nome', 'cedula'].filter((qual) => erroDoMembro(membro, qual)).map((qual) => `equipa-${i}-${qual}`))
        : (CAMPOS_DO_PASSO[nomePasso] ?? []).filter((nome) => erroDoCampo(nome, respostas));
    if (!chaves.length) return false;
    visitar(chaves);
    requestAnimationFrame(() => {
      const alvo = document.querySelector(`[data-campo="${chaves[0]}"]`);
      (alvo?.matches('input, select, textarea') ? alvo : alvo?.querySelector('input'))?.focus();
    });
    return true;
  }

  function avancar(evento) {
    evento.preventDefault();
    const encontrado = erroDoPasso(passo, respostas) || (passo === 'fotografia' && temFotografias && !confirmoFotografias ? ERRO_DAS_FOTOGRAFIAS : '');
    if (encontrado) {
      setErro(mostrarErrosDosCampos(passo) ? '' : encontrado);
      return;
    }
    setErro('');
    setSentido('frente');
    setIndice((atual) => Math.min(atual + 1, total - 1));
  }

  // O gosto mudou: as propostas recomeçam (e a escolha anterior sai, para o site ao lado mostrar a primeira nova, que é a
  // da página principal, se se veio de lá)
  const mudarGosto = (campo, valor) => {
    setRespostas((atuais) => ({ ...atuais, gosto: { ...RESPOSTAS_INICIAIS.gosto, ...atuais.gosto, [campo]: valor }, identidade: null }));
    setRonda(0);
    setVariacoes(SEM_VARIACOES);
    setErro('');
  };

  const escolherProposta = (proposta) => mudar('identidade', { ...proposta, variantes: { inicio: abertura(proposta.familia) } });

  // "Outra cor" e "Outro padrão" numa proposta: muda e fica escolhida, para se ver logo ao lado
  function variar(i, campo) {
    const novas = variacoes.map((atual, j) => (j === i ? { ...atual, [campo]: atual[campo] + 1 } : atual));
    setVariacoes(novas);
    escolherProposta(desviar(comVariacoes(bases[i], novas[i]), cidadeDasPropostas, ocupadas));
  }

  function verOutras() {
    setRonda((atual) => atual + 1);
    setVariacoes(SEM_VARIACOES);
    mudar('identidade', null);
  }

  function saltar() {
    setErro('');
    setSentido('frente');
    setIndice((atual) => Math.min(atual + 1, total - 1));
  }

  function escolherFotografia(evento) {
    const ficheiro = evento.target.files?.[0];
    evento.target.value = '';
    if (!ficheiro) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(ficheiro.type)) {
      setErro('Usa uma fotografia em JPG, PNG ou WEBP.');
      return;
    }
    if (ficheiro.size > MAXIMO_FOTOGRAFIA) {
      setErro('A fotografia pode ter até 10 MB.');
      return;
    }
    if (fotografia) URL.revokeObjectURL(fotografia.url);
    setFotografia({ ficheiro, url: URL.createObjectURL(ficheiro) });
    setErro('');
  }

  function tirarFotografia() {
    if (fotografia) URL.revokeObjectURL(fotografia.url);
    setFotografia(null);
  }

  // Uma imagem escolhida neste browser, já validada, ou null (e o erro no ecrã)
  function imagemValida(ficheiro) {
    if (!ficheiro) return null;
    if (!FORMATOS_IMAGEM.includes(ficheiro.type)) {
      setErro('Usa uma imagem em JPG, PNG ou WEBP.');
      return null;
    }
    if (ficheiro.size > MAXIMO_FOTOGRAFIA) {
      setErro('A imagem pode ter até 10 MB.');
      return null;
    }
    setErro('');
    return { ficheiro, url: URL.createObjectURL(ficheiro) };
  }

  function escolherLogotipo(evento) {
    const escolhido = imagemValida(evento.target.files?.[0]);
    evento.target.value = '';
    if (!escolhido) return;
    if (logotipo) URL.revokeObjectURL(logotipo.url);
    setLogotipo(escolhido);
    tomDaImagem(escolhido.url).then((tom) => setLogotipo((atual) => (atual?.url === escolhido.url ? { ...atual, tom } : atual)));
  }

  function tirarLogotipo() {
    if (logotipo) URL.revokeObjectURL(logotipo.url);
    setLogotipo(null);
  }

  // Uma ou várias de uma vez, até às 4
  function juntarAGaleria(evento) {
    const ficheiros = [...(evento.target.files ?? [])].slice(0, MAXIMO_GALERIA - galeria.length);
    evento.target.value = '';
    const escolhidas = ficheiros.map(imagemValida).filter(Boolean);
    if (escolhidas.length) setGaleria((atual) => [...atual, ...escolhidas].slice(0, MAXIMO_GALERIA));
  }

  function tirarDaGaleria(url) {
    URL.revokeObjectURL(url);
    setGaleria((atual) => atual.filter((foto) => foto.url !== url));
  }

  // A equipa de uma clínica: cada linha é um profissional
  const mudarMembro = (i, campo, valor) => {
    setRespostas((atuais) => ({ ...atuais, equipa: atuais.equipa.map((membro, j) => (j === i ? { ...membro, [campo]: valor } : membro)) }));
    setErro('');
  };
  const juntarMembro = () =>
    setRespostas((atuais) => ({ ...atuais, equipa: [...atuais.equipa, { nome: '', titulo: '', cedula: '', profissao: atuais.profissao }].slice(0, MAXIMO_EQUIPA) }));
  const tirarMembro = (i) => setRespostas((atuais) => ({ ...atuais, equipa: atuais.equipa.filter((_, j) => j !== i) }));

  // Antes de abrir: inscreve na lista de lançamento (as respostas ficam guardadas neste browser)
  async function inscrever(evento) {
    evento.preventDefault();
    if (!consentimento) {
      setErro('Para te avisarmos, marca a caixa a aceitar o email do lançamento.');
      return;
    }
    setAEnviar(true);
    setErro('');
    try {
      const resposta = await fetch('/api/lancamento', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: emailLista ?? respostas.email, profissao: respostas.profissao, consentimento: true, origem, colega }),
      });
      const resultado = await resposta.json().catch(() => ({}));
      if (resultado.ok) {
        window.location.href = '/lancamento/obrigado';
        return;
      }
      setErro(resultado.erro ?? 'Não foi possível inscrever-te. Tenta outra vez.');
    } catch {
      setErro('Sem ligação à internet. Tenta outra vez.');
    }
    setAEnviar(false);
  }

  function apagarRespostas() {
    esquecer();
    tirarFotografia();
    tirarLogotipo();
    for (const foto of galeria) URL.revokeObjectURL(foto.url);
    setGaleria([]);
    setConfirmoFotografias(false);
    setRonda(0);
    setVariacoes(SEM_VARIACOES);
    setRespostas({ ...RESPOSTAS_INICIAIS, semente: sementeNova() });
    setEmailLista(null);
    setSentido('tras');
    setIndice(0);
  }

  async function enviar(evento) {
    evento.preventDefault();
    const erros = errosDasRespostas(respostas);
    const primeiroErro = PASSOS.find((nome) => erros[nome]);
    if (primeiroErro) {
      irPara(primeiroErro);
      setErro(mostrarErrosDosCampos(primeiroErro) ? '' : erros[primeiroErro]);
      return;
    }
    if (temFotografias && !confirmoFotografias) {
      irPara('fotografia');
      setErro(ERRO_DAS_FOTOGRAFIAS);
      return;
    }
    if (!consentimento) {
      setErro('Para continuar, confirma que leste os termos do serviço e o aviso de privacidade.');
      return;
    }

    setAEnviar(true);
    setErro('');
    const corpo = new FormData();
    // Com a proposta escolhida (ou a primeira), que o servidor volta a validar
    corpo.append('respostas', JSON.stringify({ ...respostas, identidade: escolhida }));
    corpo.append('consentimento', 'sim');
    corpo.append('origem', origem);
    if (convite) corpo.append('convite', convite.codigo);
    if (piloto) corpo.append('piloto', piloto.codigo);
    // As fotografias reduzidas no telemóvel, sem a localização (lib/imagens/reduzirFotografia.js); o logótipo vai como está
    if (fotografia) corpo.append('fotografia', await reduzirFotografia(fotografia.ficheiro));
    if (logotipo) corpo.append('logotipo', logotipo.ficheiro);
    for (const foto of galeria) corpo.append('galeria', await reduzirFotografia(foto.ficheiro));

    try {
      const resposta = await fetch('/api/pedidos', { method: 'POST', body: corpo });
      const resultado = await resposta.json();
      if (resultado.ok) {
        esquecer();
        window.location.href = piloto ? '/comecar/obrigado?piloto=1' : '/comecar/obrigado';
        return;
      }
      const passoComErro = PASSOS.find((nome) => resultado.erros?.[nome]);
      if (passoComErro && passoComErro !== 'enviar') irPara(passoComErro);
      setErro(resultado.erros?.[passoComErro] ?? resultado.erro ?? 'Não foi possível enviar.');
    } catch {
      setErro('Não foi possível enviar. Verifica a ligação à internet e tenta outra vez.');
    }
    setAEnviar(false);
  }

  const onde = ONDE.find((opcao) => opcao.valor === respostas.onde);
  const extras = (lista, base) => [...base, ...lista.filter((item) => !base.includes(item))];

  const resumo = [
    { passo: 'nome', rotulo: clinica ? 'Clínica' : 'Nome', valor: respostas.nome },
    { passo: 'titulo', rotulo: clinica ? 'Como se apresenta' : 'Como te apresentas', valor: respostas.titulo },
    ...(clinica
      ? [
          {
            passo: 'equipa',
            rotulo: 'Equipa',
            valor: respostas.equipa.map((membro) => membro.nome.trim()).filter(Boolean).join(', '),
          },
          {
            passo: 'registo',
            rotulo: 'Empresa, ERS e NIF',
            valor: [respostas.entidade, respostas.ers && `ERS ${respostas.ers}`, respostas.nif && `NIF ${respostas.nif}`].filter(Boolean).join(' · '),
          },
        ]
      : [
          {
            passo: 'cedula',
            rotulo: 'Cédula, ERS e NIF',
            valor: [respostas.cedula, respostas.ers && `ERS ${respostas.ers}`, respostas.nif && `NIF ${respostas.nif}`].filter(Boolean).join(' · '),
          },
        ]),
    ...(clinica
      ? []
      : [
          {
            passo: 'percurso',
            rotulo: 'Percurso',
            valor: [respostas.desde && `Desde ${respostas.desde}`, ...String(respostas.formacao ?? '').split('\n').map((linha) => linha.trim())].filter(Boolean).join(' · ') || 'Juntas depois',
          },
        ]),
    { passo: 'onde', rotulo: 'Onde', valor: [onde?.nome, respostas.onde !== 'online' && respostas.cidade].filter(Boolean).join(', ') },
    { passo: 'paraQuem', rotulo: 'Com quem trabalhas', valor: respostas.paraQuem.join(', ') },
    { passo: 'areas', rotulo: 'Áreas', valor: respostas.areas.join(', ') },
    { passo: 'consulta', rotulo: listas.sessoes, valor: `${respostas.duracao} minutos · ${respostas.preco}\u00a0€` },
    { passo: 'contactos', rotulo: 'Contactos', valor: [respostas.telefone, respostas.email].filter(Boolean).join(' · ') },
    {
      passo: 'vagas',
      rotulo: 'Vagas e rede',
      valor: [VAGAS.find((opcao) => opcao.valor === respostas.vagas)?.nome, respostas.rede === 'sim' ? 'Na rede' : respostas.rede === 'nao' ? 'Fora da rede' : '']
        .filter(Boolean)
        .join(' · '),
    },
    {
      passo: 'propostas',
      rotulo: 'Aspeto',
      valor: `${APRESENTACAO[escolhida.familia].titulo}: ${APRESENTACAO[escolhida.familia].palavras.join(', ').toLowerCase()}`,
    },
    {
      passo: 'fotografia',
      rotulo: 'Fotografias',
      valor: [fotografia && 'fotografia', logotipo && 'logótipo', galeria.length && `${galeria.length} do espaço`].filter(Boolean).join(', ') || 'Envias depois',
    },
  ];

  const listaDoResumo = (
    <dl className="resumo">
      {resumo.map((linha) => (
        <div key={linha.passo}>
          <dt>{linha.rotulo}</dt>
          <dd>{linha.valor || '—'}</dd>
          <button type="button" className="resumo__mudar" onClick={() => irPara(linha.passo)}>
            Mudar<span className="escondido"> {linha.rotulo}</span>
          </button>
        </div>
      ))}
    </dl>
  );

  // Um domínio só deles, tratado por nós (opcional, lib/presenca/dominio.js): verificamos se está livre, registamo-lo em nome
  // deles e ligamo-lo ao site. Fechado, para não pesar no caminho essencial.
  const escolhaDoDominio = (
    <details className="dominio-opcional">
      <summary>
        {clinica ? 'Um endereço só da clínica?' : 'Um endereço só teu?'}{' '}
        <span className="campo__opcional">{respostas.dominioPedido ? `(${respostas.dominioPedido})` : `(opcional, mais ${precoDominio}\u00a0€ por ano)`}</span>
      </summary>
      <p className="passo__ajuda">
        Sem ele, o site fica em {enderecoDe(respostas.nome)}. Com ele, verificamos se está livre, registamo-lo em {clinica ? 'nome da clínica' : 'teu nome'} e
        ligamo-lo ao site, por mais {precoDominio} € por ano. Se um dia saíres, o domínio é {clinica ? 'vosso' : 'teu'}.
      </p>
      <label htmlFor="r-dominio">O domínio que queres</label>
      <EscolherDominio id="r-dominio" nome={respostas.nome} valor={respostas.dominioPedido ?? ''} aoMudar={(valor) => mudar('dominioPedido', valor)} />
    </details>
  );

  // Para quem já tem site: passamos os textos, as fotografias e o domínio para o novo, sem custo a mais (painel, «O pedido»)
  const escolhaDoSiteAtual = (
    <details className="dominio-opcional">
      <summary>
        {clinica ? 'Já têm site?' : 'Já tens site?'} <span className="campo__opcional">{respostas.siteAtual ? `(${respostas.siteAtual})` : '(opcional)'}</span>
      </summary>
      <p className="passo__ajuda">
        Passamos os textos e as fotografias para o site novo, sem custo a mais. Se o domínio for {clinica ? 'vosso' : 'teu'}, fica o mesmo. O site antigo continua no ar até{' '}
        {clinica ? 'aprovarem' : 'aprovares'} o novo.
      </p>
      <label htmlFor="r-site-atual">O endereço do site</label>
      <input
        id="r-site-atual"
        type="text"
        inputMode="url"
        autoCapitalize="none"
        spellCheck={false}
        maxLength={200}
        placeholder="Por exemplo, joanasilva.pt"
        value={respostas.siteAtual ?? ''}
        onChange={(evento) => mudar('siteAtual', evento.target.value)}
      />
    </details>
  );

  const verEmGrande = (
    <button type="button" className="botao botao--contorno so-telemovel" onClick={() => setPreviaAberta(true)}>
      Ver o meu site em grande
    </button>
  );

  return (
    <div className="assistente">
      <div className="assistente__cabeca">
        <header className="assistente__topo">
          <a href="/">
            <img src="/recursos/partilhado/marca/logotipo-claro.svg" alt="Consultório Aberto" />
          </a>
        </header>
        {convite && (
          <p className="assistente__convite">
            <strong>Convite de {convite.nome}.</strong> Se fizeres o teu site connosco, tens {convite.desconto} € de desconto na primeira anuidade.
          </p>
        )}
        {piloto && (
          <p className="assistente__convite">
            <strong>Convite para o piloto.</strong> Fazemos o teu site antes de abrirmos, a preço de fundador ({piloto.entrada}&nbsp;€ de entrada e {piloto.anuidade}&nbsp;€
            por ano), e só pagas depois de o aprovares. Em troca, pedimos-te a tua opinião sincera.
          </p>
        )}
        {fechado && (
          <p className="assistente__convite">
            <strong>{pilotoUsado ? 'Este convite para o piloto já não é válido.' : 'Ainda não abrimos.'}</strong>{' '}
            {pilotoUsado ? 'Cada convite serve para um pedido. Se achas que é engano, escreve-nos; entretanto, podes experimentar à vontade.' : 'Experimenta à vontade e, no fim, deixa o email para te avisarmos.'}
          </p>
        )}

        <div
          className="progresso"
          role="progressbar"
          aria-label="Progresso"
          aria-valuemin={1}
          aria-valuemax={total}
          aria-valuenow={indice + 1}
          aria-valuetext={`Passo ${indice + 1} de ${total}: ${parteAtual?.nome ?? ''}`}
        >
          {partes.map((parte) => {
            const feitos = parte.passos.filter((nome) => PASSOS.indexOf(nome) <= indice).length;
            return (
              <span key={parte.nome} className="progresso__parte" style={{ flexGrow: parte.passos.length }}>
                <span style={{ width: `${(feitos / parte.passos.length) * 100}%` }} />
              </span>
            );
          })}
        </div>
        <p className="progresso__texto">
          {/* «As sessões» na fisioterapia e na terapia da fala (lib/pedido/partesDoSite.js) */}
          <strong>{clinica && parteAtual?.nomeClinica ? parteAtual.nomeClinica : comAPalavraDaProfissao(parteAtual?.nome, listas.sessao)}</strong>
          <span>
            Passo {indice + 1} de {total} · {tempoEmFalta(PASSOS.slice(indice, -1))}
          </span>
        </p>
      </div>

      <aside
        className={`assistente__previa${previaAberta ? ' assistente__previa--aberta' : ''}${previaPequena ? ' assistente__previa--pequena' : ''}`}
        aria-label="Pré-visualização do teu site"
      >
        <div className="previa__barra">
          <p className="previa__titulo">O teu site, a nascer</p>
          <button type="button" className="botao botao--tinta botao--pequeno previa__fechar" onClick={() => setPreviaAberta(false)}>
            {FECHAR}
            Fechar
          </button>
          <div className="previa__larguras" role="group" aria-label="Ver como">
            <button type="button" aria-pressed={largura === 'telemovel'} onClick={() => setLargura('telemovel')}>
              Telemóvel
            </button>
            <button type="button" aria-pressed={largura === 'computador'} onClick={() => setLargura('computador')}>
              Computador
            </button>
          </div>
        </div>
        <div className={`moldura moldura--${largura}`}>
          <div className="moldura__aparelho">
            <div className="moldura__barra">
              <span className="moldura__endereco" title="O endereço do teu site. Também podes usar um domínio teu.">
                {CADEADO}
                <span>{enderecoDe(respostas.nome)}</span>
              </span>
            </div>
            <div className="moldura__ecra" ref={ecra}>
              <iframe ref={quadro} title="Pré-visualização do teu site" srcDoc={html} sandbox="allow-same-origin" onLoad={quadroCarregado} />
            </div>
          </div>
        </div>
        {!previaAberta && (
          <button type="button" className="previa__abrir" onClick={() => setPreviaAberta(true)}>
            <span className="previa__abrir-titulo">O teu site, a nascer</span>
            <span className="previa__abrir-botao" key={chegadas} data-mudou={chegadas > 1 ? '' : undefined}>
              {AMPLIAR}
              Ver em grande
            </span>
          </button>
        )}
      </aside>

      <form className={`passo passo--${sentido}`} key={passo} data-passo={passo} onSubmit={passo !== 'enviar' ? avancar : fechado ? inscrever : enviar} noValidate>
        {passo === 'profissao' && (
          <>
            <Fichas rotulo="Para quem é o site" opcoes={TIPOS} escolhidas={[respostas.tipo]} aoEscolher={(valor) => mudar('tipo', valor)} classe="fichas--alternar" />
            {/* Com uma profissão só (antes de abrir, só a psicologia: pesquisa/17), não se pergunta: diz-se para quem é */}
            <h1 ref={titulo} tabIndex={-1}>
              {profissoes.length === 1
                ? clinica
                  ? 'Olá! Vamos fazer o site da clínica.'
                  : 'Olá! Vamos fazer o teu site.'
                : clinica
                  ? 'Olá! Que consultas dá a clínica?'
                  : 'Olá! Qual é a tua profissão?'}
            </h1>
            <p className="passo__ajuda">
              {profissoes.length === 1
                ? profissoes[0].valor === 'psicologia'
                  ? 'Por agora, só para psicólogos: o site segue as regras da Ordem, e as perguntas a seguir são as da psicologia.'
                  : `As perguntas a seguir são as de ${profissoes[0].nome.toLowerCase()}.`
                : clinica
                  ? 'Escolhe a principal. Na equipa, cada pessoa pode ser de outra profissão.'
                  : 'O site segue as regras da tua profissão, e as perguntas a seguir são as dela.'}
            </p>
            {profissoes.length > 1 && (
              <div className="opcoes-aspeto opcoes-profissao" role="group" aria-label="Profissão">
                {profissoes.map((profissao) => (
                  <button
                    key={profissao.valor}
                    type="button"
                    className="opcao-aspeto opcao-profissao"
                    aria-pressed={respostas.profissao === profissao.valor}
                    onClick={() => mudarProfissao(profissao.valor)}
                  >
                    <SimboloProfissao cor={profissao.cor} />
                    <strong>
                      {respostas.profissao === profissao.valor && CERTO}
                      {profissao.nome}
                    </strong>
                  </button>
                ))}
              </div>
            )}
            <ul className="passo__garantias">
              <li>{CERTO}Uns 3 minutos</li>
              <li>{CERTO}Não precisas de nada preparado</li>
              <li>{CERTO}Fica guardado neste browser</li>
            </ul>
          </>
        )}

        {passo === 'nome' && (
          <>
            <h1 ref={titulo} tabIndex={-1}>
              {clinica ? 'Como se chama a clínica?' : 'Como te chamas?'}
            </h1>
            <p className="passo__ajuda">
              {clinica ? 'É assim que a clínica vai aparecer no site. A equipa vem a seguir.' : 'É assim que vais aparecer no teu site. Escreve e vê-o a mudar.'}
            </p>
            <label className="escondido" htmlFor="r-nome">
              {clinica ? 'Nome da clínica' : 'Nome'}
            </label>
            <input
              id="r-nome"
              data-principal
              className="entrada-grande"
              type="text"
              autoComplete={clinica ? 'organization' : 'name'}
              maxLength={80}
              placeholder={clinica ? 'Por exemplo, Clínica Mente Serena' : 'Por exemplo, Joana Silva'}
              value={respostas.nome}
              onChange={(evento) => mudar('nome', evento.target.value)}
              {...campo('nome', 'r-nome')}
            />
            {mensagemDo('nome', 'r-nome')}
          </>
        )}

        {passo === 'titulo' && (
          <>
            <h1 ref={titulo} tabIndex={-1}>
              {clinica ? 'Como se apresenta a clínica?' : primeiroNome ? `Prazer, ${primeiroNome}. Como te apresentas?` : 'Como te apresentas?'}
            </h1>
            <p className="passo__ajuda">Escolhe uma opção ou escreve a tua.</p>
            <Fichas
              rotulo="Como te apresentas"
              opcoes={clinica ? listas.titulosClinica : listas.titulos}
              escolhidas={[respostas.titulo]}
              aoEscolher={(valor) => mudar('titulo', valor)}
            />
            <div className="acrescentar">
              <label htmlFor="r-titulo">Ou escreve como preferes</label>
              <input
                id="r-titulo"
                type="text"
                maxLength={80}
                placeholder={`Por exemplo, ${clinica ? listas.exemploTituloClinica : listas.exemploTitulo}`}
                value={(clinica ? listas.titulosClinica : listas.titulos).includes(respostas.titulo) ? '' : respostas.titulo}
                onChange={(evento) => mudar('titulo', evento.target.value)}
                {...verificado('titulo', 'r-titulo', erroDoCampo('titulo', respostas), (clinica ? listas.titulosClinica : listas.titulos).includes(respostas.titulo) ? '' : respostas.titulo)}
              />
              {mensagemDo('titulo', 'r-titulo')}
            </div>
            {listas.termoNoTitulo && !clinica && <p className="passo__ajuda passo__ajuda--nota">O código da Ordem pede que o título diga sempre «Fisioterapeuta».</p>}
          </>
        )}

        {passo === 'cedula' && (
          <>
            <h1 ref={titulo} tabIndex={-1}>
              Qual é o número da tua cédula profissional?
            </h1>
            <p className="passo__ajuda">{listas.cedula.ajuda}</p>
            <label className="escondido" htmlFor="r-cedula">
              Número da cédula
            </label>
            <input
              id="r-cedula"
              data-principal
              className="entrada-grande"
              type="text"
              inputMode={listas.cedula.numerica ? 'numeric' : 'text'}
              autoCapitalize="characters"
              maxLength={20}
              placeholder={`Por exemplo, ${listas.cedula.exemplo}`}
              value={respostas.cedula}
              onChange={(evento) => mudar('cedula', limparCedula(evento.target.value, listas.cedula))}
              {...campo('cedula', 'r-cedula')}
            />
            {mensagemDo('cedula', 'r-cedula')}
            <div className="campos-extra">
              <p className="passo__ajuda">
                A lei pede também, nos sites de saúde, o registo na ERS (está na certidão, por exemplo E123456) e o NIF. Ficam no fundo do site.
              </p>
              <div className="acrescentar">
                <label htmlFor="r-ers">
                  Número de registo na ERS <span className="campo__opcional">(opcional, podes juntar depois)</span>
                </label>
                <input
                  id="r-ers"
                  type="text"
                  maxLength={20}
                  autoCapitalize="characters"
                  value={respostas.ers ?? ''}
                  onChange={(evento) => mudar('ers', evento.target.value.toUpperCase())}
                  {...campo('ers', 'r-ers', 'r-ers-ajuda')}
                />
                {mensagemDo('ers', 'r-ers')}
                <p className="campo__ajuda" id="r-ers-ajuda">
                  Também para quem dá só consultas online ou ao domicílio. Custa 1000 € e depois 500 € por ano; se trabalhas sozinho, em espaço próprio, menos de 28 horas por semana e também prestas cuidados de saúde noutra instituição ou tens reforma, 200 € e depois 25 € por ano.
                </p>
              </div>
              {listas.licenca && (
                <div className="acrescentar">
                  <label htmlFor="r-licenca-propria">
                    Licença de funcionamento <span className="campo__opcional">(se tiveres espaço próprio)</span>
                  </label>
                  <input
                    id="r-licenca-propria"
                    type="text"
                    maxLength={40}
                    value={respostas.licenca ?? ''}
                    onChange={(evento) => mudar('licenca', evento.target.value)}
                    {...campo('licenca', 'r-licenca-propria', 'r-licenca-propria-ajuda')}
                  />
                  {mensagemDo('licenca', 'r-licenca-propria')}
                  <p className="campo__ajuda" id="r-licenca-propria-ajuda">
                    Um espaço de {listas.nome.toLowerCase()} precisa de licença da ERS, além do registo (Portaria 88/2024/1). Se trabalhas numa sala de uma clínica,
                    confirma com a clínica e com a ERS se a licença dela te cobre.{listas.notaDoEspaco && ` ${listas.notaDoEspaco}`}
                  </p>
                </div>
              )}
              <div className="acrescentar">
                <label htmlFor="r-nif">
                  NIF <span className="campo__opcional">(opcional, podes juntar depois)</span>
                </label>
                <input
                  id="r-nif"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={9}
                  value={respostas.nif ?? ''}
                  onChange={(evento) => mudar('nif', soAlgarismos(evento.target.value, 9))}
                  {...campo('nif', 'r-nif')}
                />
                {mensagemDo('nif', 'r-nif')}
              </div>
            </div>
          </>
        )}

        {passo === 'percurso' && (
          <>
            <h1 ref={titulo} tabIndex={-1}>
              Qual é o teu percurso?
            </h1>
            <p className="passo__ajuda">Ajuda as pessoas a escolher. Também podes juntar depois.</p>
            <div className="campos-extra">
              <div className="acrescentar">
                <label htmlFor="r-desde">
                  Em que ano começaste a dar {listas.sessoes.toLowerCase()}? <span className="campo__opcional">(opcional)</span>
                </label>
                <input
                  id="r-desde"
                  data-principal
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={4}
                  placeholder="Por exemplo, 2018"
                  value={respostas.desde ?? ''}
                  onChange={(evento) => mudar('desde', soAlgarismos(evento.target.value, 4))}
                  {...campo('desde', 'r-desde')}
                />
                {mensagemDo('desde', 'r-desde')}
              </div>
              <div className="acrescentar">
                <label htmlFor="r-formacao">
                  Formação <span className="campo__opcional">(opcional, uma por linha)</span>
                </label>
                <textarea
                  id="r-formacao"
                  rows={3}
                  maxLength={500}
                  placeholder={`Por exemplo, Mestrado em ${listas.nome}`}
                  value={respostas.formacao ?? ''}
                  onChange={(evento) => mudar('formacao', evento.target.value)}
                  {...campo('formacao', 'r-formacao', 'r-formacao-ajuda')}
                />
                {mensagemDo('formacao', 'r-formacao')}
                <p className="campo__ajuda" id="r-formacao-ajuda">
                  Escreve «especialista» só se tiveres esse título, atribuído pela Ordem.
                </p>
              </div>
            </div>
          </>
        )}

        {passo === 'equipa' && (
          <>
            <h1 ref={titulo} tabIndex={-1}>
              Quem faz parte da equipa?
            </h1>
            <p className="passo__ajuda">
              O nome, a profissão, o título e a cédula de cada pessoa: a lei pede a cédula de cada um no site. As fotografias e as áreas de cada um juntam-se
              depois, na app. O preço inclui até 5 profissionais.
            </p>
            <ol className="equipa-pedido">
              {respostas.equipa.map((membro, i) => {
                const doMembro = daProfissao(membro.profissao || respostas.profissao);
                return (
                  <li key={i} className="equipa-pedido__membro">
                    <div className="acrescentar">
                      <label htmlFor={`r-equipa-${i}-nome`}>Nome</label>
                      <input
                        id={`r-equipa-${i}-nome`}
                        type="text"
                        maxLength={80}
                        value={membro.nome}
                        onChange={(evento) => mudarMembro(i, 'nome', evento.target.value)}
                        {...verificado(`equipa-${i}-nome`, `r-equipa-${i}-nome`, erroDoMembro(membro, 'nome'), membro.nome)}
                      />
                      {mensagem(`equipa-${i}-nome`, `r-equipa-${i}-nome`, erroDoMembro(membro, 'nome'))}
                    </div>
                    {profissoes.length > 1 && (
                      <div className="acrescentar">
                        <label htmlFor={`r-equipa-${i}-profissao`}>Profissão</label>
                        <select
                          id={`r-equipa-${i}-profissao`}
                          value={membro.profissao || respostas.profissao}
                          onChange={(evento) => mudarMembro(i, 'profissao', evento.target.value)}
                        >
                          {profissoes.map((profissao) => (
                            <option key={profissao.valor} value={profissao.valor}>
                              {profissao.nome}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                    <div className="acrescentar">
                      <label htmlFor={`r-equipa-${i}-titulo`}>Título</label>
                      <input
                        id={`r-equipa-${i}-titulo`}
                        type="text"
                        maxLength={80}
                        list={`titulos-equipa-${i}`}
                        placeholder={`Por exemplo, ${doMembro.titulos[0]}`}
                        value={membro.titulo}
                        onChange={(evento) => mudarMembro(i, 'titulo', evento.target.value)}
                      />
                      <datalist id={`titulos-equipa-${i}`}>
                        {doMembro.titulos.map((opcao) => (
                          <option key={opcao} value={opcao} />
                        ))}
                      </datalist>
                    </div>
                    <div className="acrescentar">
                      <label htmlFor={`r-equipa-${i}-cedula`}>Cédula profissional n.º</label>
                      <input
                        id={`r-equipa-${i}-cedula`}
                        type="text"
                        inputMode={doMembro.cedula.numerica ? 'numeric' : 'text'}
                        autoCapitalize="characters"
                        maxLength={20}
                        placeholder={`Por exemplo, ${doMembro.cedula.exemplo}`}
                        value={membro.cedula}
                        onChange={(evento) => mudarMembro(i, 'cedula', limparCedula(evento.target.value, doMembro.cedula))}
                        {...verificado(`equipa-${i}-cedula`, `r-equipa-${i}-cedula`, erroDoMembro(membro, 'cedula'), membro.cedula)}
                      />
                      {mensagem(`equipa-${i}-cedula`, `r-equipa-${i}-cedula`, erroDoMembro(membro, 'cedula'))}
                    </div>
                    {respostas.equipa.length > 1 && (
                      <button type="button" className="botao botao--texto" onClick={() => tirarMembro(i)}>
                        Tirar<span className="escondido"> {membro.nome || `o profissional ${i + 1}`}</span>
                      </button>
                    )}
                  </li>
                );
              })}
            </ol>
            {respostas.equipa.length < MAXIMO_EQUIPA && (
              <button type="button" className="botao botao--contorno" onClick={juntarMembro}>
                Juntar outra pessoa
              </button>
            )}
          </>
        )}

        {passo === 'registo' && (
          <>
            <h1 ref={titulo} tabIndex={-1}>
              Os dados da clínica
            </h1>
            <p className="passo__ajuda">A lei pede que os sites de saúde mostrem quem presta os cuidados. Ficam no fundo do site. Tudo opcional agora: podes juntar depois.</p>
            <div className="campos-extra">
              <div className="acrescentar">
                <label htmlFor="r-entidade">
                  Denominação social <span className="campo__opcional">(por exemplo, Mente Serena, Lda.)</span>
                </label>
                <input
                  id="r-entidade"
                  type="text"
                  maxLength={120}
                  autoComplete="organization"
                  value={respostas.entidade ?? ''}
                  onChange={(evento) => mudar('entidade', evento.target.value)}
                  {...campo('entidade', 'r-entidade')}
                />
                {mensagemDo('entidade', 'r-entidade')}
              </div>
              <div className="acrescentar">
                <label htmlFor="r-nif-clinica">NIF da empresa</label>
                <input
                  id="r-nif-clinica"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={9}
                  value={respostas.nif ?? ''}
                  onChange={(evento) => mudar('nif', soAlgarismos(evento.target.value, 9))}
                  {...campo('nif', 'r-nif-clinica')}
                />
                {mensagemDo('nif', 'r-nif-clinica')}
              </div>
              <div className="acrescentar">
                <label htmlFor="r-ers-clinica">
                  Número de registo na ERS <span className="campo__opcional">(está na certidão, por exemplo E123456)</span>
                </label>
                <input
                  id="r-ers-clinica"
                  type="text"
                  maxLength={20}
                  autoCapitalize="characters"
                  value={respostas.ers ?? ''}
                  onChange={(evento) => mudar('ers', evento.target.value.toUpperCase())}
                  {...campo('ers', 'r-ers-clinica')}
                />
                {mensagemDo('ers', 'r-ers-clinica')}
              </div>
              <div className="acrescentar">
                <label htmlFor="r-licenca">
                  Licença de funcionamento <span className="campo__opcional">(só se a clínica tiver uma)</span>
                </label>
                <input id="r-licenca" type="text" maxLength={40} value={respostas.licenca ?? ''} onChange={(evento) => mudar('licenca', evento.target.value)} {...campo('licenca', 'r-licenca')} />
                {mensagemDo('licenca', 'r-licenca')}
              </div>
            </div>
          </>
        )}

        {passo === 'gosto' && (
          <>
            <h1 ref={titulo} tabIndex={-1}>
              {clinica ? 'Como queres que o site da clínica seja?' : 'Como queres que o teu site seja?'}
            </h1>
            <p className="passo__ajuda">Três toques, sem respostas certas. Daqui saem as tuas três propostas.</p>
            <h2 className="passo__subtitulo">Ao abrir o site, as pessoas sentem-se…</h2>
            <Fichas rotulo="Como se sentem as pessoas" opcoes={SENTIR} escolhidas={[respostas.gosto?.sentir]} aoEscolher={(valor) => mudarGosto('sentir', valor)} />
            <h2 className="passo__subtitulo">Que cores?</h2>
            <Fichas rotulo="Que cores" opcoes={CORES_DO_GOSTO} escolhidas={[respostas.gosto?.cores]} aoEscolher={(valor) => mudarGosto('cores', valor)} />
            {respostas.gosto?.cores === 'fotografias' && (
              <p className="passo__ajuda passo__ajuda--nota">As cores saem das fotografias que juntares a seguir. Sem fotografias, escolhemos nós.</p>
            )}
            <h2 className="passo__subtitulo">Suaves ou vivas?</h2>
            <Fichas rotulo="Suaves ou vivas" opcoes={INTENSIDADES} escolhidas={[respostas.gosto?.intensidade]} aoEscolher={(valor) => mudarGosto('intensidade', valor)} />
          </>
        )}

        {passo === 'onde' && (
          <>
            <h1 ref={titulo} tabIndex={-1}>
              {clinica ? `Onde são as ${listas.sessoes.toLowerCase()}?` : `Onde dás ${listas.sessoes.toLowerCase()}?`}
            </h1>
            <Fichas rotulo={`Onde dás ${listas.sessoes.toLowerCase()}`} opcoes={ONDE} escolhidas={[respostas.onde]} aoEscolher={(valor) => mudar('onde', valor)} />
            {respostas.onde && respostas.onde !== 'online' && (
              <div className="campos-extra">
                <div className="acrescentar">
                  <label htmlFor="r-cidade">Em que cidade?</label>
                  <input id="r-cidade" type="text" maxLength={60} value={respostas.cidade} onChange={(evento) => mudar('cidade', evento.target.value)} {...campo('cidade', 'r-cidade')} />
                  {mensagemDo('cidade', 'r-cidade')}
                </div>
                <div className="acrescentar">
                  <label htmlFor="r-morada">
                    Morada do consultório <span className="campo__opcional">(opcional, podes juntar depois)</span>
                  </label>
                  <input id="r-morada" type="text" maxLength={200} value={respostas.morada} onChange={(evento) => mudar('morada', evento.target.value)} {...campo('morada', 'r-morada')} />
                  {mensagemDo('morada', 'r-morada')}
                </div>
              </div>
            )}
            {respostas.onde === 'online' && (
              <div className="campos-extra">
                <p className="passo__ajuda">
                  Mesmo só com consultas online, a lei pede a morada onde estás estabelecido (pode ser a do registo na ERS). Fica só no fundo do site, não nos contactos.
                </p>
                <div className="acrescentar">
                  <label htmlFor="r-morada-profissional">
                    Morada profissional <span className="campo__opcional">(opcional, podes juntar depois)</span>
                  </label>
                  <input
                    id="r-morada-profissional"
                    type="text"
                    maxLength={200}
                    value={respostas.moradaProfissional ?? ''}
                    onChange={(evento) => mudar('moradaProfissional', evento.target.value)}
                    {...campo('moradaProfissional', 'r-morada-profissional')}
                  />
                  {mensagemDo('moradaProfissional', 'r-morada-profissional')}
                </div>
              </div>
            )}
          </>
        )}

        {passo === 'paraQuem' && (
          <>
            <h1 ref={titulo} tabIndex={-1}>
              {clinica ? 'Com quem trabalham?' : 'Com quem trabalhas?'}
            </h1>
            <p className="passo__ajuda">Escolhe todas as que se aplicam.</p>
            <Fichas
              rotulo="Com quem trabalhas"
              opcoes={extras(respostas.paraQuem, listas.paraQuem)}
              escolhidas={respostas.paraQuem}
              aoEscolher={(valor) => alternar('paraQuem', valor)}
            />
            <Acrescentar id="r-para-quem" rotulo="Outro grupo" aoAcrescentar={(valor) => !respostas.paraQuem.includes(valor) && alternar('paraQuem', valor)} />
          </>
        )}

        {passo === 'areas' && (
          <>
            <h1 ref={titulo} tabIndex={-1}>
              {clinica ? 'Em que áreas trabalham?' : 'Em que áreas trabalhas?'}
            </h1>
            <p className="passo__ajuda">Escolhe até 8. No site aparecem em «Como posso ajudar».</p>
            <Fichas rotulo="Áreas" opcoes={extras(respostas.areas, listas.areas)} escolhidas={respostas.areas} aoEscolher={(valor) => alternar('areas', valor)} />
            <Acrescentar id="r-areas" rotulo="Outra área" aoAcrescentar={(valor) => !respostas.areas.includes(valor) && alternar('areas', valor)} />
          </>
        )}

        {passo === 'consulta' && (
          <>
            <h1 ref={titulo} tabIndex={-1}>
              {clinica ? `Como são as ${listas.sessoes.toLowerCase()}?` : `Como são as tuas ${listas.sessoes.toLowerCase()}?`}
            </h1>
            <p className="rotulo-grupo" id="r-duracao-rotulo">
              Duração
            </p>
            <Fichas
              rotulo="Duração"
              opcoes={listas.duracoes.map((minutos) => ({ valor: minutos, nome: `${minutos} minutos` }))}
              escolhidas={[respostas.duracao]}
              aoEscolher={(valor) => mudar('duracao', valor)}
            />
            <div className="campos-extra">
              <div className="acrescentar">
                <label htmlFor="r-duracao">Outra duração, em minutos</label>
                <input
                  id="r-duracao"
                  type="text"
                  inputMode="numeric"
                  maxLength={3}
                  value={listas.duracoes.includes(respostas.duracao) ? '' : respostas.duracao}
                  onChange={(evento) => mudar('duracao', soAlgarismos(evento.target.value, 3))}
                  {...verificado('duracao', 'r-duracao', erroDoCampo('duracao', respostas), listas.duracoes.includes(respostas.duracao) ? '' : respostas.duracao)}
                />
                {mensagemDo('duracao', 'r-duracao')}
              </div>
              <div className="acrescentar">
                <label htmlFor="r-preco">Preço por {listas.servico.split(' ')[0].toLowerCase()}</label>
                <div className="com-unidade">
                  <input
                    id="r-preco"
                    data-principal
                    type="text"
                    inputMode="decimal"
                    maxLength={6}
                    value={respostas.preco}
                    onChange={(evento) => mudar('preco', limparPreco(evento.target.value))}
                    {...campo('preco', 'r-preco')}
                  />
                  <span aria-hidden="true">€</span>
                </div>
                {mensagemDo('preco', 'r-preco')}
                <a className="passo__ligacao" href="/quanto-cobrar" target="_blank" rel="noopener">
                  Não sabes quanto cobrar? Calcula aqui
                </a>
              </div>
            </div>
          </>
        )}

        {passo === 'contactos' && (
          <>
            <h1 ref={titulo} tabIndex={-1}>
              {clinica ? 'Como vos podem contactar?' : 'Como te podem contactar?'}
            </h1>
            <p className="passo__ajuda">Os pacientes marcam por WhatsApp ou por telefone.</p>
            <div className="campos-extra">
              <div className="acrescentar" data-campo="telefone" onBlur={(evento) => sairDoTelefone(evento, 'telefone')}>
                <label htmlFor="r-telefone">Telefone</label>
                <CampoTelefone
                  id="r-telefone"
                  principal
                  valorInicial={respostas.telefone}
                  aoMudar={(valor) => mudar('telefone', valor)}
                  describedBy="r-telefone-erro"
                  invalido={Boolean(aVista('telefone', erroDoCampo('telefone', respostas)))}
                  certo={!erroDoCampo('telefone', respostas)}
                />
                {mensagemDo('telefone', 'r-telefone')}
              </div>
              <div className="caixa-verificacao">
                <input
                  id="r-mesmo-whatsapp"
                  type="checkbox"
                  checked={respostas.mesmoWhatsapp}
                  onChange={(evento) => mudar('mesmoWhatsapp', evento.target.checked)}
                />
                <label htmlFor="r-mesmo-whatsapp">Uso este número no WhatsApp</label>
              </div>
              {!respostas.mesmoWhatsapp && (
                <div className="acrescentar" data-campo="whatsapp" onBlur={(evento) => sairDoTelefone(evento, 'whatsapp')}>
                  <label htmlFor="r-whatsapp">Número do WhatsApp</label>
                  <CampoTelefone
                    id="r-whatsapp"
                    valorInicial={respostas.whatsapp}
                    aoMudar={(valor) => mudar('whatsapp', valor)}
                    describedBy="r-whatsapp-erro"
                    invalido={Boolean(aVista('whatsapp', erroDoCampo('whatsapp', respostas)))}
                    certo={!erroDoCampo('whatsapp', respostas)}
                  />
                  {mensagemDo('whatsapp', 'r-whatsapp')}
                </div>
              )}
              <div className="acrescentar">
                <label htmlFor="r-email">Email</label>
                <input id="r-email" type="email" autoComplete="email" maxLength={120} value={respostas.email} onChange={(evento) => mudar('email', evento.target.value)} {...campo('email', 'r-email')} />
                {mensagemDo('email', 'r-email')}
              </div>
            </div>
          </>
        )}

        {passo === 'vagas' && (
          <>
            <h1 ref={titulo} tabIndex={-1}>
              {clinica ? 'Neste momento aceitam novos pacientes?' : 'Neste momento aceitas novos pacientes?'}
            </h1>
            <p className="passo__ajuda">O teu site mostra isto. Depois mudas num toque, na app.</p>
            <Fichas rotulo="Aceitas novos pacientes" opcoes={VAGAS} escolhidas={[respostas.vagas]} aoEscolher={(valor) => mudar('vagas', valor)} />
            <h2 className="passo__subtitulo">Queres fazer parte da rede de colegas?</h2>
            <p className="passo__ajuda">
              Sem vagas, o teu site indica colegas com vagas. Com vagas, apareces nos sites de colegas cheios. Sem perfis nem
              avaliações, e ninguém paga por isso.
            </p>
            <Fichas rotulo="Rede de colegas" opcoes={REDE} escolhidas={[respostas.rede]} aoEscolher={(valor) => mudar('rede', valor)} />
          </>
        )}

        {passo === 'fotografia' && (
          <>
            <h1 ref={titulo} tabIndex={-1}>
              E fotografias?
            </h1>
            <p className="passo__ajuda">
              São o que faz o site parecer {clinica ? 'vosso' : 'teu'}, e as cores das propostas saem delas. Ficam neste aparelho até enviares. Também as podes enviar depois.
            </p>
            <div className="guia-fotografias">
              <section className="guia-fotografia" aria-labelledby="t-guia-retrato">
                {ESBOCO_RETRATO}
                <h2 id="t-guia-retrato">{clinica ? 'A equipa' : 'Tu'}</h2>
                <p>
                  {clinica
                    ? 'A fotografia de cada pessoa junta-se depois, na app: o topo do site pode abrir com as vossas caras. Uma fotografia de grupo pode ir com as da clínica.'
                    : 'Vertical, de frente e com luz de janela. Dá confiança a quem procura ajuda.'}
                </p>
                {/* Numa clínica não há retrato (lib/sites/familias/comuns.js): o cartão só explica */}
                {!clinica && (
                  <ZonaDeLargar aoLargar={escolherFotografia}>
                    <div className="fotografia">
                      {fotografia && <img src={fotografia.url} alt="A fotografia que escolheste" />}
                      <div className="fotografia__acoes">
                        <label className="botao botao--tinta botao--pequeno so-telemovel" htmlFor="r-fotografia-camara">
                          Tirar agora
                        </label>
                        <input id="r-fotografia-camara" className="escondido" type="file" accept="image/*" capture="user" onChange={escolherFotografia} />
                        <label className="botao botao--contorno botao--pequeno" htmlFor="r-fotografia">
                          {fotografia ? 'Escolher outra' : 'Escolher da galeria'}
                        </label>
                        <input id="r-fotografia" className="escondido" type="file" accept="image/jpeg,image/png,image/webp" onChange={escolherFotografia} />
                        {fotografia && (
                          <button type="button" className="botao botao--texto botao--pequeno" onClick={tirarFotografia}>
                            Tirar
                          </button>
                        )}
                      </div>
                    </div>
                  </ZonaDeLargar>
                )}
              </section>

              <section className="guia-fotografia" aria-labelledby="t-guia-espaco">
                {ESBOCO_ESPACO}
                <h2 id="t-guia-espaco">{respostas.onde === 'online' ? 'Onde trabalhas' : clinica ? 'A clínica' : 'O consultório'}</h2>
                <p>
                  {respostas.onde === 'online'
                    ? 'Um pormenor do espaço onde dás as consultas, sem nada que mostre a casa ou a rua.'
                    : clinica
                      ? 'A entrada e os gabinetes: de um canto, à altura do peito e com luz do dia. Uma fotografia de grupo da equipa também pode ir aqui.'
                      : 'A porta e a sala: de um canto, à altura do peito e com luz do dia. Sem pessoas.'}{' '}
                  Até {MAXIMO_GALERIA}.
                </p>
                {galeria.length > 0 && (
                  <ul className="galeria-editor">
                    {galeria.map((foto, i) => (
                      <li key={foto.url}>
                        <img src={foto.url} alt={`Fotografia ${i + 1}`} />
                        <button type="button" className="botao botao--contorno botao--pequeno" onClick={() => tirarDaGaleria(foto.url)}>
                          Tirar<span className="escondido"> a fotografia {i + 1}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
                {galeria.length < MAXIMO_GALERIA && (
                  <ZonaDeLargar aoLargar={juntarAGaleria}>
                    <div className="fotografia__acoes">
                      <label className="botao botao--tinta botao--pequeno so-telemovel" htmlFor="r-galeria-camara">
                        Tirar agora
                      </label>
                      <input id="r-galeria-camara" className="escondido" type="file" accept="image/*" capture="environment" onChange={juntarAGaleria} />
                      <label className="botao botao--contorno botao--pequeno" htmlFor="r-galeria">
                        {galeria.length ? 'Juntar mais' : 'Escolher da galeria'}
                      </label>
                      <input id="r-galeria" className="escondido" type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={juntarAGaleria} />
                    </div>
                  </ZonaDeLargar>
                )}
              </section>

              <section className="guia-fotografia guia-fotografia--logotipo" aria-labelledby="t-guia-logotipo">
                <h2 id="t-guia-logotipo">
                  O logótipo <span className="campo__opcional">(se tiveres)</span>
                </h2>
                <p>De preferência em PNG com fundo transparente. Fica no lugar do nome, no cabeçalho.</p>
                <ZonaDeLargar aoLargar={escolherLogotipo}>
                  <div className="fotografia fotografia--logotipo">
                    {logotipo && <img src={logotipo.url} alt="O logótipo que escolheste" />}
                    <div className="fotografia__acoes">
                      <label className="botao botao--contorno botao--pequeno" htmlFor="r-logotipo">
                        {logotipo ? 'Escolher outro' : 'Escolher logótipo'}
                      </label>
                      <input id="r-logotipo" className="escondido" type="file" accept="image/jpeg,image/png,image/webp" onChange={escolherLogotipo} />
                      {logotipo && (
                        <button type="button" className="botao botao--texto botao--pequeno" onClick={tirarLogotipo}>
                          Tirar
                        </button>
                      )}
                    </div>
                  </div>
                </ZonaDeLargar>
              </section>
            </div>
            {temFotografias && (
              <div className="caixa-verificacao">
                <input
                  id="r-confirmo-fotografias"
                  type="checkbox"
                  checked={confirmoFotografias}
                  onChange={(evento) => {
                    setConfirmoFotografias(evento.target.checked);
                    setErro('');
                  }}
                />
                <label htmlFor="r-confirmo-fotografias">Confirmo que não aparece nenhum paciente, documento ou ecrã, e que posso usar estas fotografias.</label>
              </div>
            )}
          </>
        )}

        {passo === 'propostas' && (
          <>
            <h1 ref={titulo} tabIndex={-1}>
              {primeiroNome ? `Três propostas, feitas para ti, ${primeiroNome}` : 'Três propostas, feitas para ti'}
            </h1>
            <p className="passo__ajuda">Cada uma já é o teu site, noutro desenho. Escolhe a de que gostas mais. Em cada uma podes pedir outra cor.</p>
            <ul className="propostas">
              {propostas.map((proposta, i) => {
                const apresentacao = APRESENTACAO[proposta.familia];
                const ativa = mesmaProposta(proposta, escolhida);
                return (
                  <li key={i} className="proposta" data-escolhida={ativa ? 'sim' : undefined}>
                    {/* O primeiro ecrã do site nesta proposta; enquanto não chega, a amostra (o nome nas letras e nas cores dela) */}
                    <MiniaturaDoSite html={miniaturas[JSON.stringify(proposta)]}>
                      <AmostraProposta proposta={proposta} nome={respostas.nome.trim() || (clinica ? 'A tua clínica' : 'O teu nome')} />
                    </MiniaturaDoSite>
                    <div className="proposta__corpo">
                      <p className="proposta__titulo">
                        <strong>{apresentacao.titulo}</strong>
                        <span>{apresentacao.palavras.join(' · ')}</span>
                      </p>
                      {feitaPara(proposta.familia) && <p className="proposta__origem proposta__origem--profissao">{feitaPara(proposta.familia)}</p>}
                      {daPaginaPrincipal && i === 0 && <p className="proposta__origem">A que escolheste na página principal</p>}
                      <div className="proposta__acoes">
                        <button type="button" className={`botao botao--pequeno ${ativa ? 'botao--tinta' : 'botao--contorno'}`} aria-pressed={ativa} onClick={() => escolherProposta(proposta)}>
                          {ativa && CERTO}
                          {ativa ? 'Escolhida' : 'Escolher esta'}
                        </button>
                        <button type="button" className="botao botao--texto botao--pequeno" onClick={() => variar(i, 'cor')}>
                          Outra cor<span className="escondido"> na proposta {apresentacao.titulo}</span>
                        </button>
                        {apresentacao.padrao && (
                          <button type="button" className="botao botao--texto botao--pequeno" onClick={() => variar(i, 'padrao')}>
                            Outro padrão<span className="escondido"> na proposta {apresentacao.titulo}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="propostas__mais">
              <button type="button" className="botao botao--contorno" onClick={verOutras}>
                {OUTRAS}
                Ver outras três
              </button>
              <button type="button" className="botao botao--contorno so-telemovel" onClick={() => setPreviaAberta(true)}>
                {AMPLIAR}
                Ver em grande
              </button>
            </div>
            <p className="passo__ajuda passo__ajuda--nota">É um rascunho feito agora. Depois de enviares, revemos tudo à mão.</p>
          </>
        )}

        {passo === 'enviar' && fechado && (
          <>
            <h1 ref={titulo} tabIndex={-1}>
              {primeiroNome ? `Gostas do que vês, ${primeiroNome}?` : 'Gostas do que vês?'}
            </h1>
            <p className="passo__ajuda">
              Este é o teu site. Ainda não abrimos, mas as tuas respostas ficam guardadas neste browser: no dia em que abrirmos, voltas aqui e envias o pedido, sem
              responder outra vez.
            </p>
            {verEmGrande}
            <p className="passo__ajuda passo__ajuda--antes-do-campo">Deixa o teu email e avisamos-te no dia em que abrirmos. É só esse email: nada de newsletters.</p>
            <div className="acrescentar">
              <label htmlFor="r-email-lista">O teu email</label>
              <input
                id="r-email-lista"
                type="email"
                autoComplete="email"
                maxLength={200}
                value={emailLista ?? respostas.email}
                onChange={(evento) => {
                  setEmailLista(evento.target.value);
                  setErro('');
                }}
              />
            </div>
            <div className="caixa-verificacao">
              <input id="r-lista" type="checkbox" checked={consentimento} onChange={(evento) => setConsentimento(evento.target.checked)} />
              <label htmlFor="r-lista">
                Aceito receber um email quando o Consultório Aberto abrir. Posso sair da lista quando quiser (
                <a href="/privacidade" target="_blank" rel="noopener">
                  aviso de privacidade
                </a>
                ).
              </label>
            </div>
            {escolhaDoSiteAtual}
            {escolhaDoDominio}
            <details className="resumo-dobravel">
              <summary>Rever as respostas</summary>
              {listaDoResumo}
            </details>
            <button type="button" className="botao botao--texto passo__apagar" onClick={apagarRespostas}>
              Apagar as minhas respostas deste browser
            </button>
          </>
        )}

        {passo === 'enviar' && !fechado && (
          <>
            <h1 ref={titulo} tabIndex={-1}>
              {primeiroNome ? `Está quase, ${primeiroNome}!` : 'Está quase!'}
            </h1>
            <p className="passo__ajuda">
              Revê as tuas respostas. Mostramos-te o site em até 3 dias úteis. {clinica ? 'O texto sobre a clínica' : 'O texto sobre ti'}, a forma de trabalhar e o horário
              juntam-se depois, na app.
            </p>
            {piloto ? (
              <p className="passo__ajuda">
                É o piloto, a preço de fundador: {piloto.entrada}&nbsp;€ de entrada, já com o primeiro ano, e {piloto.anuidade}&nbsp;€ por ano. Pagas depois de
                veres o site e o aprovares; se não o aprovares, não pagas e enviamos-te os teus textos e fotografias.
              </p>
            ) : (
              <p className="passo__ajuda">
                Com o site publicado, apareces também no diretório, onde os pacientes procuram por cidade. Podes sair quando quiseres, na app.
              </p>
            )}
            {verEmGrande}
            {listaDoResumo}
            {escolhaDoSiteAtual}
            {escolhaDoDominio}
            <div className="caixa-verificacao">
              <input id="r-consentimento" type="checkbox" checked={consentimento} onChange={(evento) => setConsentimento(evento.target.checked)} />
              <label htmlFor="r-consentimento">
                Li e aceito os{' '}
                <a href="/termos" target="_blank" rel="noopener">
                  termos do serviço
                </a>
                , e li o{' '}
                <a href="/privacidade" target="_blank" rel="noopener">
                  aviso de privacidade
                </a>
                .
              </label>
            </div>
          </>
        )}

        {erro && (
          <p className="campo__erro passo__erro" role="alert">
            {erro}
          </p>
        )}

        <div className="navegacao">
          {indice > 0 && (
            <button type="button" className="botao botao--contorno" onClick={() => irPara(PASSOS[indice - 1])}>
              Voltar
            </button>
          )}
          {opcional && (
            <button type="button" className="botao botao--texto" onClick={saltar}>
              Fica para depois
            </button>
          )}
          <button type="submit" className="botao botao--luz navegacao__seguinte" disabled={aEnviar}>
            {passo !== 'enviar' ? 'Continuar' : aEnviar ? 'A enviar…' : fechado ? 'Avisa-me no lançamento' : 'Enviar'}
          </button>
        </div>
      </form>
    </div>
  );
}
