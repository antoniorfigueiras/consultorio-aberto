'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { movimentoReduzido } from './animar';

// As partes do site (os ids e as classes são os mesmos em todas as famílias, lib/sites/familias) e o que cada uma abre:
// uma parte do editor (lib/pedido/partesDoSite.js), o horário, os textos, o aviso ou o pedido de mudança dos dados. A
// última da lista fica por cima (o aviso pode estar dentro da abertura).
const ALVOS = [
  { seletor: '#inicio', nome: 'A abertura', acao: { parte: 'textos' } },
  { seletor: '#horarios', nome: 'As horas livres', acao: { horas: true } },
  { seletor: '#para-quem', nome: 'Para quem', acao: { parte: 'textos' } },
  { seletor: '#ajuda', nome: 'Como posso ajudar', acao: { parte: 'textos' } },
  { seletor: '#equipa', nome: 'A equipa', acao: { parte: 'equipa' } },
  { seletor: '#consultas', nome: 'Consultas e preços', acao: { parte: 'consultas' } },
  { seletor: '#primeira-consulta', nome: 'A primeira consulta', acao: { parte: 'consultas' } },
  { seletor: '#caminho', nome: 'O caminho até lá', acao: { parte: 'onde' } },
  { seletor: '#online', nome: 'As consultas online', acao: { parte: 'onde' } },
  { seletor: '#como-trabalho', nome: 'Como trabalho', acao: { parte: 'textos' } },
  { seletor: '#sobre', nome: 'Sobre', acao: { parte: 'textos' } },
  { seletor: '#quando-nao', nome: 'Quando não acompanho', acao: { parte: 'textos' } },
  { seletor: '#textos', nome: 'Os textos', acao: { textos: true } },
  { seletor: '#perguntas', nome: 'Perguntas frequentes', acao: { parte: 'perguntas' } },
  { seletor: '#contactos', nome: 'Contactos', acao: { parte: 'contactos' } },
  { seletor: '.rodape', nome: 'O nome, a cédula e os registos', acao: { pedir: true } },
  { seletor: '.aviso-site', nome: 'O aviso', acao: { aviso: true } },
];
// A janela fechada mostra o cimo do site; «Ver o site todo» abre-a até ao fim
const FECHADA = 620;

const LAPIS = (
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z" />
    <path d="m13.5 6.5 4 4" />
  </svg>
);

/**
 * O site, como está agora (app/meu/aprovar/site, sem scripts), numa janela na aba «O site»: cada parte tem um lápis, e
 * tocar nela abre o que a muda. O site desenha-se à largura da janela e com a altura toda (não tem scroll dentro); os
 * botões das partes ficam por cima, na app (o site fica só para ver). ativa: a aba já se abriu (só então se carrega).
 * versao: muda depois de se guardar, e o site volta a carregar. mudou: a parte que acabou de mudar (pisca).
 * aoEscolher(acao): { parte } | { horas } | { textos } | { aviso } | { pedir }. aoAspeto: o botão «Aspeto» da barra.
 */
export default function JanelaDoSite({ ativa, endereco, linkSite, partes, versao, mudou, aoEscolher, aoAspeto, clinica }) {
  const moldura = useRef(null);
  const corpo = useRef(null);
  const [altura, setAltura] = useState(0);
  const [zonas, setZonas] = useState([]);
  const [aberta, setAberta] = useState(false);
  const [carregado, setCarregado] = useState(false);
  // As partes que este site tem (sem a equipa, num consultório): numa ref, para medir não mudar a cada desenho
  const temParte = useRef(partes);
  temParte.current = partes;

  // Onde está cada parte, dentro do site
  const medir = useCallback(() => {
    const iframe = moldura.current;
    const documento = iframe?.contentDocument;
    if (!documento?.body || !iframe.clientWidth) return;
    const lista = [];
    const vistos = new Set();
    for (const alvo of ALVOS) {
      if (alvo.acao.parte && !temParte.current.includes(alvo.acao.parte)) continue;
      for (const elemento of documento.querySelectorAll(alvo.seletor)) {
        if (vistos.has(elemento)) continue;
        vistos.add(elemento);
        const caixa = elemento.getBoundingClientRect();
        if (caixa.height < 12 || caixa.width < 12) continue;
        lista.push({ chave: `${alvo.seletor}-${lista.length}`, nome: alvo.nome, acao: alvo.acao, topo: Math.max(0, Math.round(caixa.top)), alto: Math.round(caixa.height) });
      }
    }
    setAltura(Math.ceil(documento.documentElement.scrollHeight));
    setZonas(lista);
  }, []);

  // Ao carregar: mede logo, e outra vez quando as letras e as fotografias chegam (mudam as alturas)
  function aoCarregar() {
    const documento = moldura.current?.contentDocument;
    if (!documento) return;
    setCarregado(true);
    medir();
    documento.fonts?.ready.then(medir, () => {});
    for (const imagem of documento.images) if (!imagem.complete) imagem.addEventListener('load', medir, { once: true });
    setTimeout(medir, 600);
    setTimeout(medir, 1800);
  }

  // A janela muda de largura (o telemóvel roda, a aba volta a abrir): o site também
  useEffect(() => {
    const iframe = moldura.current;
    if (!iframe || typeof ResizeObserver === 'undefined') return undefined;
    let largura = iframe.clientWidth;
    const observador = new ResizeObserver(() => {
      if (iframe.clientWidth === largura) return;
      largura = iframe.clientWidth;
      medir();
    });
    observador.observe(iframe);
    return () => observador.disconnect();
  }, [ativa, medir]);

  // Depois de guardar, o site volta a carregar (com o que mudou)
  const versaoAntes = useRef(versao);
  useEffect(() => {
    if (versaoAntes.current === versao) return;
    versaoAntes.current = versao;
    try {
      moldura.current?.contentWindow?.location.reload();
    } catch {
      // Sem a janela: carrega quando a aba abrir
    }
  }, [versao]);

  function encolher() {
    setAberta(false);
    corpo.current?.scrollIntoView({ behavior: movimentoReduzido() ? 'auto' : 'smooth', block: 'start' });
  }

  const enderecoVisivel = endereco || (clinica ? 'O site' : 'O teu site');
  const fechada = !aberta && altura > FECHADA;

  return (
    <div className={`m-janela${aberta ? ' m-janela--aberta' : ''}`}>
      <div className="m-janela__barra">
        {linkSite ? (
          <a className="m-janela__endereco" href={linkSite} target="_blank" rel="noopener">
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <rect x="5" y="11" width="14" height="10" rx="2" />
              <path d="M8 11V8a4 4 0 0 1 8 0v3" />
            </svg>
            <span>{enderecoVisivel}</span>
          </a>
        ) : (
          <span className="m-janela__endereco">
            <span>{enderecoVisivel}</span>
          </span>
        )}
        <button type="button" className="m-janela__aspeto" onClick={aoAspeto}>
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.8-.8 1.8-1.8 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-1 .8-1.8 1.8-1.8H17a4 4 0 0 0 4-4c0-4.4-4-8-9-8z" />
            <circle cx="7.5" cy="11.5" r="1" />
            <circle cx="10.5" cy="7.5" r="1" />
            <circle cx="15" cy="7.5" r="1" />
          </svg>
          Aspeto
        </button>
      </div>
      <div className="m-janela__corpo" ref={corpo} style={{ maxHeight: aberta ? altura || undefined : FECHADA }}>
        {ativa ? (
          <iframe
            ref={moldura}
            className="m-janela__site"
            src="/meu/aprovar/site"
            title={clinica ? 'O site, como está agora' : 'O teu site, como está agora'}
            sandbox="allow-same-origin"
            tabIndex={-1}
            style={{ height: altura || FECHADA }}
            onLoad={aoCarregar}
          />
        ) : (
          <div className="m-janela__espera" style={{ height: FECHADA }} />
        )}
        {!carregado && <div className="m-janela__carregar" aria-hidden="true" />}
        <div className="m-janela__zonas">
          {zonas.map((zona) => (
            <button
              key={zona.chave}
              type="button"
              className={`m-janela__zona${mudou && zona.acao.parte === mudou ? ' m-janela__zona--mudou' : ''}`}
              style={{ top: zona.topo, height: zona.alto }}
              aria-label={`Mudar: ${zona.nome}`}
              // Com a janela fechada, o teclado também chega às partes de baixo: a janela abre
              onFocus={() => {
                if (!aberta && zona.topo + 40 > FECHADA) setAberta(true);
              }}
              onClick={() => aoEscolher(zona.acao)}
            >
              <span className="m-lapis">{LAPIS}</span>
            </button>
          ))}
        </div>
        {fechada && (
          <div className="m-janela__mais">
            <button type="button" className="botao botao--tinta botao--pequeno" onClick={() => setAberta(true)}>
              Ver o site todo
            </button>
          </div>
        )}
      </div>
      {aberta && (
        <div className="m-janela__fim">
          <button type="button" className="m-texto-botao" onClick={encolher}>
            Ver menos
          </button>
        </div>
      )}
    </div>
  );
}
