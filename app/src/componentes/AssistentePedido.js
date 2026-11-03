'use client';

import { useEffect, useRef, useState } from 'react';
import {
  MAXIMO_EQUIPA,
  ONDE,
  PASSOS_OPCIONAIS,
  REDE,
  RESPOSTAS_INICIAIS,
  VAGAS,
  erroDoPasso,
  errosDasRespostas,
  listasDe,
  passosDe,
} from '@/lib/assistente';
import { CORES, ESTILOS, LETRAS, tomDoLogotipo } from '@/lib/aspeto';
import { daProfissao } from '@/lib/profissao';
import CampoTelefone from '@/componentes/CampoTelefone';

const CHAVE_GUARDADA = 'consultorio-aberto:pedido';
const MAXIMO_FOTOGRAFIA = 10 * 1024 * 1024;
const MAXIMO_GALERIA = 4;
const FORMATOS_IMAGEM = ['image/jpeg', 'image/png', 'image/webp'];
const TIPOS = [
  { valor: 'individual', nome: 'Para mim' },
  { valor: 'clinica', nome: 'Para a minha clínica' },
];

// Secção do site que a pré-visualização mostra em cada passo
const SECCAO_DO_PASSO = { equipa: 'equipa', onde: 'consultas', paraQuem: 'para-quem', areas: 'ajuda', consulta: 'consultas', contactos: 'contactos', sobre: 'sobre', fotografia: 'espaco' };

// A largura a que o site é desenhado em cada aparelho. O quadro encolhe-o para caber: no computador, vê-se o site como
// num ecrã grande, e no telemóvel cabe numa janela pequena por cima das perguntas.
const LARGURA_VIRTUAL = { telemovel: 390, computador: 1280 };

// Os passos em partes, para a barra de progresso dizer em que parte se vai
const PARTES = [
  { nome: 'Quem és', nomeClinica: 'A clínica', passos: ['profissao', 'nome', 'titulo', 'cedula', 'equipa', 'registo'] },
  { nome: 'As consultas', passos: ['onde', 'paraQuem', 'areas', 'consulta'] },
  { nome: 'Contactos e vagas', passos: ['contactos', 'vagas'] },
  { nome: 'O aspeto', passos: ['aspeto', 'sobre', 'fotografia'] },
  { nome: 'Rever', passos: ['enviar'] },
];

// Quanto demora cada passo, em segundos: os de escolher são rápidos, os de escrever e de fotografias nem tanto. Os 13
// passos de quem trabalha sozinho dão os 3 minutos que a página principal promete.
const SEGUNDOS_DO_PASSO = { profissao: 5, equipa: 45, aspeto: 25, sobre: 30, fotografia: 25 };

function tempoEmFalta(passosEmFalta) {
  if (!passosEmFalta.length) return 'Último passo';
  const segundos = passosEmFalta.reduce((soma, nome) => soma + (SEGUNDOS_DO_PASSO[nome] ?? 12), 0);
  if (segundos < 45) return 'Falta menos de 1 minuto';
  const minutos = Math.round(segundos / 60);
  return minutos <= 1 ? 'Falta cerca de 1 minuto' : `Faltam uns ${minutos} minutos`;
}

// O endereço do site em consultorioaberto.pt, como o painel o cria (gerarSlug, em lib/bd.js)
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

// O brilho no que acabou de mudar no site. O site não tem scripts: é esta página que o muda e o faz brilhar.
const ESTILO_DO_QUADRO = `
.previa-mudou { outline: 3px solid rgba(242, 166, 90, 0); outline-offset: 4px; animation: previa-mudou 1.6s ease-out; }
@keyframes previa-mudou { from { outline-color: rgba(242, 166, 90, 0.95); } to { outline-color: rgba(242, 166, 90, 0); } }
@media (prefers-reduced-motion: reduce) { .previa-mudou { animation: none; } }
`;

// Passa o que está em "antigo" a ser igual a "novo", mexendo só no que mudou, e junta a "mudados" o que mudou à vista.
// Os elementos com id (as secções) encontram-se pelo id, para uma secção nova não desarrumar as que vêm a seguir.
function morfar(antigo, novo, mudados) {
  if (antigo.nodeType !== 1) {
    if (antigo.nodeValue !== novo.nodeValue) {
      antigo.nodeValue = novo.nodeValue;
      if (antigo.nodeType === 3 && novo.nodeValue.trim()) mudados.add(antigo.parentElement);
    }
    return;
  }
  for (const { name } of [...antigo.attributes]) if (!novo.hasAttribute(name)) antigo.removeAttribute(name);
  for (const { name, value } of [...novo.attributes]) {
    if (antigo.getAttribute(name) === value) continue;
    antigo.setAttribute(name, value);
    if (name === 'src' || name === 'srcset') mudados.add(antigo);
  }
  const porId = new Map();
  for (const filho of antigo.children) if (filho.id) porId.set(filho.id, filho);
  let cursor = antigo.firstChild;
  for (const filhoNovo of [...novo.childNodes]) {
    let par = null;
    if (filhoNovo.nodeType === 1 && filhoNovo.id) par = porId.get(filhoNovo.id) ?? null;
    else if (cursor && cursor.nodeName === filhoNovo.nodeName && !(cursor.nodeType === 1 && cursor.id)) par = cursor;
    if (par) {
      if (par === cursor) cursor = cursor.nextSibling;
      else antigo.insertBefore(par, cursor);
      morfar(par, filhoNovo, mudados);
    } else {
      const importado = antigo.ownerDocument.importNode(filhoNovo, true);
      antigo.insertBefore(importado, cursor);
      if (importado.nodeType === 1) mudados.add(importado);
      else if (importado.nodeType === 3 && importado.nodeValue.trim()) mudados.add(antigo);
    }
  }
  while (cursor) {
    const seguinte = cursor.nextSibling;
    cursor.remove();
    cursor = seguinte;
  }
}

// Põe o site novo no quadro sem o recarregar: não pisca, fica no mesmo sítio, e o que mudou brilha um instante.
// Devolve false se o quadro ainda não tem um site carregado (aí, carrega-se do zero).
function atualizarQuadro(quadro, html) {
  const documento = quadro?.contentDocument;
  if (!documento?.body || quadro.dataset.pronto !== 'sim') return false;
  const novo = new DOMParser().parseFromString(html, 'text/html');
  // O <html> leva o estilo, a letra e as cores
  const raiz = documento.documentElement;
  for (const { name } of [...raiz.attributes]) if (!novo.documentElement.hasAttribute(name)) raiz.removeAttribute(name);
  for (const { name, value } of [...novo.documentElement.attributes]) if (raiz.getAttribute(name) !== value) raiz.setAttribute(name, value);
  documento.title = novo.title;
  const mudados = new Set();
  morfar(documento.body, novo.body, mudados);
  // Uma mudança em muitos sítios (o estilo, por exemplo) já salta à vista: o brilho é para as pequenas
  if (mudados.size <= 8) {
    for (const elemento of mudados) {
      if (!elemento?.classList || elemento === documento.body) continue;
      elemento.classList.remove('previa-mudou');
      void elemento.offsetWidth;
      elemento.classList.add('previa-mudou');
      elemento.addEventListener('animationend', () => elemento.classList.remove('previa-mudou'), { once: true });
    }
  }
  return true;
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

// O tom do logótipo escolhido (lib/aspeto.js), lido num canvas pequeno: a pré-visualização põe-no numa placa quando o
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
    <path d="M66.68 25.08L73.74 14.21" fill="none" stroke={cor} strokeWidth="12" strokeLinecap="round" />
  </svg>
);

const FECHAR = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
    <path d="M6 6l12 12M18 6L6 18" />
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

// Um esboço de cada estilo do site, na cor escolhida (--amostra), para escolher sem ler
function EsbocoEstilo({ estilo }) {
  const tinta = estilo === 'escuro' || estilo === 'fotografia' ? '#F7F3EC' : '#1F2A44';
  return (
    <svg className="esboco" viewBox="0 0 160 100" aria-hidden="true">
      {estilo === 'claro' && <rect width="160" height="100" fill="#FAF7F2" />}
      {estilo === 'minimal' && <rect width="160" height="100" fill="#FFFFFF" />}
      {estilo === 'escuro' && <rect width="160" height="100" fill="#1E2430" />}
      {estilo === 'fotografia' && (
        <>
          <rect width="160" height="100" fill="#6F6A60" />
          <rect x="70" y="20" width="90" height="80" fill="#9C9483" />
          <rect x="96" y="30" width="40" height="34" fill="#C9C1AF" opacity="0.8" />
          <rect width="160" height="100" fill="#1F2A44" opacity="0.38" />
          <rect width="160" height="20" fill="#FAF7F2" />
        </>
      )}
      {estilo === 'minimal' && <line x1="10" y1="20.5" x2="150" y2="20.5" stroke="#1F2A44" strokeOpacity="0.15" />}
      <rect x="10" y="8" width="34" height="4" rx="2" fill={estilo === 'fotografia' ? '#1F2A44' : tinta} opacity="0.75" />
      {estilo === 'minimal' ? (
        <rect x="122.75" y="5.75" width="27.5" height="8.5" rx="4.25" fill="none" className="esboco__traco" />
      ) : (
        <rect x="124" y="6" width="26" height="8" rx="4" className="esboco__acento" />
      )}
      <rect x="10" y="34" width="72" height={estilo === 'minimal' ? 5 : 7} rx="3" fill={tinta} />
      <rect x="10" y={estilo === 'minimal' ? 43 : 45} width="54" height={estilo === 'minimal' ? 5 : 7} rx="3" fill={tinta} />
      <rect x="10" y="59" width="64" height="3" rx="1.5" fill={tinta} opacity="0.4" />
      <rect x="10" y="65" width="50" height="3" rx="1.5" fill={tinta} opacity="0.4" />
      {estilo === 'minimal' ? (
        <rect x="10.75" y="76.75" width="30.5" height="8.5" rx="4.25" fill="none" className="esboco__traco" />
      ) : (
        <rect x="10" y="76" width="32" height="10" rx="5" className="esboco__acento" />
      )}
      {estilo === 'minimal' && <circle cx="124" cy="60" r="20" className="esboco__claro" />}
      {(estilo === 'claro' || estilo === 'escuro') && <path d="M102 96V58a22 22 0 0 1 44 0v38z" className="esboco__claro" />}
    </svg>
  );
}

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

// origem: de onde veio quem está a responder (lib/origens.js); convite: { codigo, nome, desconto } de quem o convidou, ou null.
// Antes de abrir (preLancamento), dá para experimentar tudo, mas o último passo inscreve na lista de lançamento em vez de
// enviar o pedido: as respostas ficam neste browser para o dia em que abrirmos. colega: o código da ligação de um colega
// da lista que convidou (lib/lancamento.js). piloto: { codigo, ate } de um convite do piloto ainda por usar (lib/piloto.js),
// que deixa enviar o pedido antes de abrir; pilotoUsado: veio com um convite que já foi usado ou não existe.
// para: 'clinica' quando se chega pelo botão das clínicas (/comecar?para=clinica). profissoes: [{ valor, nome, cor }], as
// que se podem escolher (as de modelos/site/profissoes.json que não estão escondidas).
export default function AssistentePedido({ origem = '', convite = null, preLancamento = false, piloto = null, pilotoUsado = false, colega = '', para = '', profissoes = [] }) {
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
  const [consentimento, setConsentimento] = useState(false);
  // O email para a lista de lançamento: o das respostas, até ser mudado
  const [emailLista, setEmailLista] = useState(null);
  const [aEnviar, setAEnviar] = useState(false);
  // O primeiro site vai para o quadro do zero; os seguintes entram por cima (atualizarQuadro), sem o recarregar
  const [html, setHtml] = useState('');
  const [previaAberta, setPreviaAberta] = useState(false);
  const [largura, setLargura] = useState('telemovel');
  const carregadas = useRef(false);
  const quadro = useRef(null);
  const ecra = useRef(null);
  const ultimoHtml = useRef('');
  const posicao = useRef(0);
  const titulo = useRef(null);

  const PASSOS = passosDe(respostas);
  const clinica = respostas.tipo === 'clinica';
  // Os títulos, os públicos, as áreas, as durações e a cédula da profissão escolhida (lib/profissao.js)
  const listas = listasDe(respostas);
  const passo = PASSOS[indice];
  const total = PASSOS.length;
  const opcional = PASSOS_OPCIONAIS.includes(passo);
  // Numa clínica, o "nome" é o da clínica: os títulos ficam sem ele ("Gostas do que vês?", e não "…, Clínica?")
  const primeiroNome = clinica ? '' : respostas.nome.trim().split(/\s+/)[0];
  const partes = PARTES.map((parte) => ({ ...parte, passos: parte.passos.filter((nome) => PASSOS.includes(nome)) })).filter((parte) => parte.passos.length);
  const parteAtual = partes.find((parte) => parte.passos.includes(passo));

  useEffect(() => {
    const guardadas = lerGuardadas();
    if (guardadas || para === 'clinica') setRespostas({ ...(guardadas ?? RESPOSTAS_INICIAIS), ...(para === 'clinica' ? { tipo: 'clinica' } : {}) });
    carregadas.current = true;
  }, []);

  // As respostas vazias do início não se guardam: no modo de desenvolvimento, o React corre os efeitos duas vezes, e
  // gravá-las apagava as guardadas antes de serem lidas
  useEffect(() => {
    if (carregadas.current && respostas !== RESPOSTAS_INICIAIS) guardar(respostas);
  }, [respostas]);

  // Pede ao servidor o site com as respostas, pouco depois da última mudança
  useEffect(() => {
    const controlo = new AbortController();
    const espera = setTimeout(async () => {
      try {
        const resposta = await fetch('/api/pre-visualizar-pedido', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            respostas,
            fotografiaPrevia: fotografia?.url ?? '',
            logotipoPrevia: logotipo?.url ?? '',
            logotipoTom: logotipo?.tom ?? '',
            galeriaPrevia: galeria.map((foto) => foto.url),
          }),
          signal: controlo.signal,
        });
        if (!resposta.ok) return;
        const novo = await resposta.text();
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
  }, [respostas, fotografia, logotipo, galeria]);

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
    } else if (['profissao', 'nome', 'titulo', 'cedula', 'registo', 'vagas', 'aspeto', 'fotografia', 'enviar'].includes(passo)) {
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

  function avancar(evento) {
    evento.preventDefault();
    const encontrado = erroDoPasso(passo, respostas);
    if (encontrado) {
      setErro(encontrado);
      return;
    }
    setErro('');
    setSentido('frente');
    setIndice((atual) => Math.min(atual + 1, total - 1));
  }

  function saltar() {
    if (passo === 'sobre') mudar('sobre', '');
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
    setRespostas(RESPOSTAS_INICIAIS);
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
      setErro(erros[primeiroErro]);
      return;
    }
    if (!consentimento) {
      setErro('Para continuar, confirma que leste os termos do serviço e o aviso de privacidade.');
      return;
    }

    setAEnviar(true);
    setErro('');
    const corpo = new FormData();
    corpo.append('respostas', JSON.stringify(respostas));
    corpo.append('consentimento', 'sim');
    corpo.append('origem', origem);
    if (convite) corpo.append('convite', convite.codigo);
    if (piloto) corpo.append('piloto', piloto.codigo);
    if (fotografia) corpo.append('fotografia', fotografia.ficheiro);
    if (logotipo) corpo.append('logotipo', logotipo.ficheiro);
    for (const foto of galeria) corpo.append('galeria', foto.ficheiro);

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
  const corEscolhida = CORES.find((opcao) => opcao.valor === (respostas.cor || 'violeta')) ?? CORES[0];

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
    { passo: 'onde', rotulo: 'Onde', valor: [onde?.nome, respostas.onde !== 'online' && respostas.cidade].filter(Boolean).join(', ') },
    { passo: 'paraQuem', rotulo: 'Com quem trabalhas', valor: respostas.paraQuem.join(', ') },
    { passo: 'areas', rotulo: 'Áreas', valor: respostas.areas.join(', ') },
    { passo: 'consulta', rotulo: 'Consultas', valor: `${respostas.duracao} minutos · ${respostas.preco} €` },
    { passo: 'contactos', rotulo: 'Contactos', valor: [respostas.telefone, respostas.email].filter(Boolean).join(' · ') },
    {
      passo: 'vagas',
      rotulo: 'Vagas e rede',
      valor: [VAGAS.find((opcao) => opcao.valor === respostas.vagas)?.nome, respostas.rede === 'sim' ? 'Na rede' : respostas.rede === 'nao' ? 'Fora da rede' : '']
        .filter(Boolean)
        .join(' · '),
    },
    {
      passo: 'aspeto',
      rotulo: 'Aspeto',
      valor: [
        ESTILOS.find((opcao) => opcao.valor === respostas.estilo)?.nome,
        corEscolhida.nome,
        `letra ${LETRAS.find((opcao) => opcao.valor === respostas.letra)?.nome.toLowerCase()}`,
      ]
        .filter(Boolean)
        .join(' · '),
    },
    { passo: 'sobre', rotulo: clinica ? 'Sobre a clínica' : 'Sobre ti', valor: respostas.sobre.trim() ? 'Escrito por ti' : 'Escrevemos uma primeira versão' },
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
            <strong>Convite para o piloto.</strong> O teu site é grátis {piloto.ate}, sem compromisso. Em troca, pedimos-te a tua opinião sincera.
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
          <strong>{clinica && parteAtual?.nomeClinica ? parteAtual.nomeClinica : parteAtual?.nome}</strong>
          <span>
            Passo {indice + 1} de {total} · {tempoEmFalta(PASSOS.slice(indice, -1))}
          </span>
        </p>
      </div>

      <aside className={`assistente__previa${previaAberta ? ' assistente__previa--aberta' : ''}`} aria-label="Pré-visualização do teu site">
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
            <span className="previa__abrir-botao">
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
            <h1 ref={titulo} tabIndex={-1}>
              {clinica ? 'Olá! Que consultas dá a clínica?' : 'Olá! Qual é a tua profissão?'}
            </h1>
            <p className="passo__ajuda">
              {clinica
                ? 'Escolhe a principal. Na equipa, cada pessoa pode ser de outra profissão.'
                : 'O site segue as regras da tua profissão, e as perguntas a seguir são as dela.'}
            </p>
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
            />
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
              />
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
              onChange={(evento) => mudar('cedula', evento.target.value)}
            />
            <div className="campos-extra">
              <p className="passo__ajuda">
                A lei pede que os sites de saúde mostrem também o registo na Entidade Reguladora da Saúde (está na certidão, por exemplo E123456) e o NIF. Ficam
                no fundo do site.
              </p>
              <div className="acrescentar">
                <label htmlFor="r-ers">
                  Número de registo na ERS <span className="campo__opcional">(opcional, podes juntar depois)</span>
                </label>
                <input id="r-ers" type="text" maxLength={20} aria-describedby="r-ers-ajuda" value={respostas.ers ?? ''} onChange={(evento) => mudar('ers', evento.target.value)} />
                <p className="campo__ajuda" id="r-ers-ajuda">
                  Também para quem dá só consultas online ou ao domicílio. A tempo parcial (menos de 28 horas por semana), custa 200 € e depois 25 € por ano.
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
                    aria-describedby="r-licenca-propria-ajuda"
                    value={respostas.licenca ?? ''}
                    onChange={(evento) => mudar('licenca', evento.target.value)}
                  />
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
                  maxLength={11}
                  value={respostas.nif ?? ''}
                  onChange={(evento) => mudar('nif', evento.target.value)}
                />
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
                      <input id={`r-equipa-${i}-nome`} type="text" maxLength={80} value={membro.nome} onChange={(evento) => mudarMembro(i, 'nome', evento.target.value)} />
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
                        onChange={(evento) => mudarMembro(i, 'cedula', evento.target.value)}
                      />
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
                <input id="r-entidade" type="text" maxLength={120} autoComplete="organization" value={respostas.entidade ?? ''} onChange={(evento) => mudar('entidade', evento.target.value)} />
              </div>
              <div className="acrescentar">
                <label htmlFor="r-nif-clinica">NIF da empresa</label>
                <input id="r-nif-clinica" type="text" inputMode="numeric" autoComplete="off" maxLength={11} value={respostas.nif ?? ''} onChange={(evento) => mudar('nif', evento.target.value)} />
              </div>
              <div className="acrescentar">
                <label htmlFor="r-ers-clinica">
                  Número de registo na ERS <span className="campo__opcional">(está na certidão, por exemplo E123456)</span>
                </label>
                <input id="r-ers-clinica" type="text" maxLength={20} value={respostas.ers ?? ''} onChange={(evento) => mudar('ers', evento.target.value)} />
              </div>
              <div className="acrescentar">
                <label htmlFor="r-licenca">
                  Licença de funcionamento <span className="campo__opcional">(só se a clínica tiver uma)</span>
                </label>
                <input id="r-licenca" type="text" maxLength={40} value={respostas.licenca ?? ''} onChange={(evento) => mudar('licenca', evento.target.value)} />
              </div>
            </div>
          </>
        )}

        {passo === 'aspeto' && (
          <>
            <h1 ref={titulo} tabIndex={-1}>
              Que cara queres dar ao site?
            </h1>
            <p className="passo__ajuda">Experimenta: o site muda logo. E podes mudar quando quiseres, na app.</p>
            <h2 className="passo__subtitulo">Estilo</h2>
            <div className="opcoes-aspeto opcoes-aspeto--estilos" role="group" aria-label="Estilo do site" style={{ '--amostra': corEscolhida.cor }}>
              {ESTILOS.map((estilo) => (
                <button key={estilo.valor} type="button" className="opcao-aspeto" aria-pressed={respostas.estilo === estilo.valor} onClick={() => mudar('estilo', estilo.valor)}>
                  <EsbocoEstilo estilo={estilo.valor} />
                  <strong>
                    {respostas.estilo === estilo.valor && CERTO}
                    {estilo.nome}
                  </strong>
                  <span>{estilo.descricao}</span>
                </button>
              ))}
            </div>
            {respostas.estilo === 'fotografia' && !galeria.length && (
              <p className="passo__ajuda passo__ajuda--nota">Junta as fotografias {clinica ? 'da clínica' : 'do consultório'} no último passo. Sem elas, o site fica no estilo claro.</p>
            )}
            <h2 className="passo__subtitulo">Cor</h2>
            <div className="cores" role="group" aria-label="Cor">
              {CORES.map((cor) => (
                <button
                  key={cor.valor}
                  type="button"
                  className="cor"
                  style={{ '--amostra': cor.cor }}
                  aria-pressed={(respostas.cor || 'violeta') === cor.valor}
                  onClick={() => mudar('cor', cor.valor)}
                >
                  <span className="cor__amostra">{(respostas.cor || 'violeta') === cor.valor && CERTO}</span>
                  {cor.nome}
                </button>
              ))}
            </div>
            <h2 className="passo__subtitulo">Letra dos títulos</h2>
            <div className="opcoes-aspeto" role="group" aria-label="Letra dos títulos">
              {LETRAS.map((letra) => (
                <button
                  key={letra.valor}
                  type="button"
                  className={`opcao-aspeto opcao-aspeto--${letra.valor}`}
                  aria-pressed={respostas.letra === letra.valor}
                  onClick={() => mudar('letra', letra.valor)}
                >
                  <strong>{letra.nome}</strong>
                  <span>{letra.descricao}</span>
                </button>
              ))}
            </div>
          </>
        )}

        {passo === 'onde' && (
          <>
            <h1 ref={titulo} tabIndex={-1}>
              {clinica ? 'Onde são as consultas?' : 'Onde dás consultas?'}
            </h1>
            <Fichas rotulo="Onde dás consultas" opcoes={ONDE} escolhidas={[respostas.onde]} aoEscolher={(valor) => mudar('onde', valor)} />
            {respostas.onde && respostas.onde !== 'online' && (
              <div className="campos-extra">
                <div className="acrescentar">
                  <label htmlFor="r-cidade">Em que cidade?</label>
                  <input id="r-cidade" type="text" maxLength={60} value={respostas.cidade} onChange={(evento) => mudar('cidade', evento.target.value)} />
                </div>
                <div className="acrescentar">
                  <label htmlFor="r-morada">
                    Morada do consultório <span className="campo__opcional">(opcional, podes juntar depois)</span>
                  </label>
                  <input id="r-morada" type="text" maxLength={200} value={respostas.morada} onChange={(evento) => mudar('morada', evento.target.value)} />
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
                  />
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
              {clinica ? 'Como são as consultas?' : 'Como são as tuas consultas?'}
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
                  onChange={(evento) => mudar('duracao', evento.target.value.replace(/\D/g, ''))}
                />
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
                    onChange={(evento) => mudar('preco', evento.target.value.replace(/[^\d.,]/g, ''))}
                  />
                  <span aria-hidden="true">€</span>
                </div>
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
              <div className="acrescentar">
                <label htmlFor="r-telefone">Telefone</label>
                <CampoTelefone id="r-telefone" principal valorInicial={respostas.telefone} aoMudar={(valor) => mudar('telefone', valor)} />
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
                <div className="acrescentar">
                  <label htmlFor="r-whatsapp">Número do WhatsApp</label>
                  <CampoTelefone id="r-whatsapp" valorInicial={respostas.whatsapp} aoMudar={(valor) => mudar('whatsapp', valor)} />
                </div>
              )}
              <div className="acrescentar">
                <label htmlFor="r-email">Email</label>
                <input id="r-email" type="email" autoComplete="email" maxLength={120} value={respostas.email} onChange={(evento) => mudar('email', evento.target.value)} />
              </div>
            </div>
          </>
        )}

        {passo === 'vagas' && (
          <>
            <h1 ref={titulo} tabIndex={-1}>
              {clinica ? 'Neste momento aceitam novos pacientes?' : 'Neste momento aceitas novos pacientes?'}
            </h1>
            <p className="passo__ajuda">O teu site mostra isto. Depois mudas num toque, na tua app, sempre que quiseres.</p>
            <Fichas rotulo="Aceitas novos pacientes" opcoes={VAGAS} escolhidas={[respostas.vagas]} aoEscolher={(valor) => mudar('vagas', valor)} />
            <h2 className="passo__subtitulo">Queres fazer parte da rede de colegas?</h2>
            <p className="passo__ajuda">
              Quando estiveres cheio, o teu site sugere colegas com vagas e ninguém fica sem resposta. Quando tiveres vagas, apareces nos sites de colegas cheios.
              Ninguém paga nem recebe por isso.
            </p>
            <Fichas rotulo="Rede de colegas" opcoes={REDE} escolhidas={[respostas.rede]} aoEscolher={(valor) => mudar('rede', valor)} />
          </>
        )}

        {passo === 'sobre' && (
          <>
            <h1 ref={titulo} tabIndex={-1}>
              {clinica ? 'Queres contar um pouco sobre a clínica?' : 'Queres contar um pouco sobre ti?'}
            </h1>
            <p className="passo__ajuda">
              Formação, experiência e como são as tuas consultas. Se preferires, escrevemos uma primeira versão e mudas depois.
            </p>
            <label className="escondido" htmlFor="r-sobre">
              Sobre ti
            </label>
            <textarea
              id="r-sobre"
              data-principal
              rows={6}
              maxLength={1200}
              value={respostas.sobre}
              onChange={(evento) => mudar('sobre', evento.target.value)}
            />
          </>
        )}

        {passo === 'fotografia' && (
          <>
            <h1 ref={titulo} tabIndex={-1}>
              {clinica ? 'E fotografias?' : 'E uma fotografia?'}
            </h1>
            <p className="passo__ajuda">
              {clinica
                ? 'Uma fotografia da equipa, o logótipo e fotografias do espaço. As de cada pessoa juntam-se depois, na app. Tudo opcional: também podes enviar depois.'
                : 'Vertical, com boa luz. Uma fotografia tua dá confiança a quem procura ajuda. Também a podes enviar depois.'}
            </p>
            <ZonaDeLargar aoLargar={escolherFotografia}>
              <div className="fotografia">
                {fotografia && <img src={fotografia.url} alt="A fotografia que escolheste" />}
                <div className="fotografia__acoes">
                  <label className="botao botao--tinta" htmlFor="r-fotografia">
                    {fotografia ? 'Escolher outra' : 'Escolher fotografia'}
                  </label>
                  <input id="r-fotografia" className="escondido" type="file" accept="image/jpeg,image/png,image/webp" onChange={escolherFotografia} />
                  {fotografia && (
                    <button type="button" className="botao botao--contorno botao--pequeno" onClick={tirarFotografia}>
                      Tirar
                    </button>
                  )}
                </div>
              </div>
            </ZonaDeLargar>

            <h2 className="passo__subtitulo">
              Logótipo <span className="campo__opcional">(opcional)</span>
            </h2>
            <p className="passo__ajuda">Se tiveres, de preferência em PNG com fundo transparente. Fica no lugar do nome, no cabeçalho.</p>
            <ZonaDeLargar aoLargar={escolherLogotipo}>
              <div className="fotografia fotografia--logotipo">
                {logotipo && <img src={logotipo.url} alt="O logótipo que escolheste" />}
                <div className="fotografia__acoes">
                  <label className="botao botao--contorno" htmlFor="r-logotipo">
                    {logotipo ? 'Escolher outro' : 'Escolher logótipo'}
                  </label>
                  <input id="r-logotipo" className="escondido" type="file" accept="image/jpeg,image/png,image/webp" onChange={escolherLogotipo} />
                  {logotipo && (
                    <button type="button" className="botao botao--contorno botao--pequeno" onClick={tirarLogotipo}>
                      Tirar
                    </button>
                  )}
                </div>
              </div>
            </ZonaDeLargar>

            <h2 className="passo__subtitulo">
              Fotografias {clinica ? 'da clínica' : 'do consultório'} <span className="campo__opcional">(até {MAXIMO_GALERIA})</span>
            </h2>
            <p className="passo__ajuda">O espaço, com boa luz e sem pessoas. No estilo «Fotografia», a primeira fica em grande no topo do site.</p>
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
                  <label className="botao botao--contorno" htmlFor="r-galeria">
                    {galeria.length ? 'Juntar mais' : 'Juntar fotografias'}
                  </label>
                  <input id="r-galeria" className="escondido" type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={juntarAGaleria} />
                </div>
              </ZonaDeLargar>
            )}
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
              Revê as tuas respostas. Depois de enviares, preparamos o teu site e mostramos-te o resultado em 48 horas. O percurso, a abordagem e o horário juntam-se depois.
            </p>
            {piloto ? (
              <p className="passo__ajuda">
                É o piloto: não pagas nada {piloto.ate}. Depois, se quiseres ficar com o site, passas a fundador; se não, enviamos-te os teus textos e
                fotografias e não pagas nada.
              </p>
            ) : (
              <p className="passo__ajuda">
                Quando o site for publicado, apareces também no diretório do Consultório Aberto, onde os pacientes procuram por cidade. Podes sair quando quiseres, na tua app.
              </p>
            )}
            {verEmGrande}
            {listaDoResumo}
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
