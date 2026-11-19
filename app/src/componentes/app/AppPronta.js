'use client';

import { useEffect, useState } from 'react';
import { EVENTO_NOTIFICACOES, ativarNotificacoes, eAppInstalada, eIphone, notificacoesAtivas, suportaNotificacoes } from '../comuns/notificacoesNoBrowser';
import { aparelhoAtivado, ativarPasskey, temPasskeys } from '../entrar/passkeysNoBrowser';

const FECHADO = 'consultorio-aberto:app-pronta-fechada';

/**
 * No início da app, com o site publicado: «Põe a app pronta», os 3 passos da mensagem de boas-vindas
 * (lib/acesso/boasVindas.js) neste aparelho, cada um com o seu botão e marcado quando está feito: entrar com a
 * impressão digital ou o rosto, instalar no ecrã principal e ligar as notificações. É uma linha, com quantos faltam,
 * que abre ao tocar (abertos, os passos empurravam as vagas para fora do primeiro ecrã). Some quando está tudo feito,
 * ou com «Fechar» (só neste aparelho; os mesmos botões estão em «Mais», em «Notificações» e «Segurança»).
 * instalar: o pedido do browser para instalar (Android e computador), que a app guarda; instalarApp: mostra-o.
 */
export default function AppPronta({ chavePublica, instalar, instalarApp }) {
  const [aparelho, setAparelho] = useState(null);
  const [mensagem, setMensagem] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  // Depois de um passo feito aqui, o cartão fica até ao «Fechar», para se ver o «Está tudo pronto»
  const [mexeu, setMexeu] = useState(false);

  useEffect(() => {
    let fechado = false;
    try {
      fechado = localStorage.getItem(FECHADO) === 'sim';
    } catch {}
    const movel = /Android|iPhone|iPad|iPod/.test(navigator.userAgent) || eIphone();
    setAparelho({
      fechado,
      movel,
      iphone: eIphone(),
      instalada: eAppInstalada(),
      chave: temPasskeys() ? aparelhoAtivado() : null,
      notificacoes: suportaNotificacoes() || eIphone() ? null : undefined,
      permissao: 'Notification' in window ? Notification.permission : 'default',
      // Até se saber se este aparelho já tem as notificações, o cartão espera (para não piscar)
      aVerNotificacoes: suportaNotificacoes(),
    });
    if (suportaNotificacoes()) {
      notificacoesAtivas('meu').then((ativas) => setAparelho((atual) => ({ ...atual, notificacoes: ativas, aVerNotificacoes: false })));
    }
    const ligadasNoutroSitio = (evento) => evento.detail?.app === 'meu' && setAparelho((atual) => ({ ...atual, notificacoes: true }));
    // Instalada pelo pedido do browser (Android, computador), a página continua aberta no browser
    const instalada = () => setAparelho((atual) => ({ ...atual, instalada: true }));
    window.addEventListener(EVENTO_NOTIFICACOES, ligadasNoutroSitio);
    window.addEventListener('appinstalled', instalada);
    return () => {
      window.removeEventListener(EVENTO_NOTIFICACOES, ligadasNoutroSitio);
      window.removeEventListener('appinstalled', instalada);
    };
  }, []);

  if (!aparelho || aparelho.fechado || aparelho.aVerNotificacoes) return null;

  // Os passos que fazem sentido neste aparelho: num computador, instalar fica de fora (a não ser que o browser o ofereça)
  const passos = [
    aparelho.chave !== null && { id: 'chave', feito: aparelho.chave },
    (aparelho.movel || instalar) && { id: 'instalar', feito: aparelho.instalada },
    aparelho.notificacoes !== undefined && chavePublica && { id: 'notificacoes', feito: aparelho.notificacoes === true },
  ].filter(Boolean);
  const porFazer = passos.filter((passo) => !passo.feito);
  // Tudo feito antes de abrir: não há nada a mostrar
  if (!porFazer.length && !mexeu) return null;

  async function ativarChave() {
    setMexeu(true);
    setOcupado(true);
    setMensagem(null);
    const resultado = await ativarPasskey();
    setOcupado(false);
    if (resultado.ok || resultado.jaAtivado) setAparelho((atual) => ({ ...atual, chave: true }));
    else setMensagem({ tipo: 'erro', texto: resultado.erro });
  }

  async function ligarNotificacoes() {
    setMexeu(true);
    setOcupado(true);
    setMensagem(null);
    try {
      const resultado = await ativarNotificacoes('meu', chavePublica);
      setAparelho((atual) => ({ ...atual, permissao: resultado.permissao }));
      if (resultado.sair) window.location.href = '/meu/';
      else if (resultado.ok) setAparelho((atual) => ({ ...atual, notificacoes: true }));
      else if (resultado.permissao === 'granted') setMensagem({ tipo: 'erro', texto: resultado.erro ?? 'Não foi possível ligar. Tenta outra vez.' });
    } catch {
      setMensagem({ tipo: 'erro', texto: 'Não foi possível ligar as notificações neste aparelho.' });
    } finally {
      setOcupado(false);
    }
  }

  async function instalarAgora() {
    setMexeu(true);
    if ((await instalarApp()) === 'accepted') setAparelho((atual) => ({ ...atual, instalada: true }));
  }

  function fechar() {
    try {
      localStorage.setItem(FECHADO, 'sim');
    } catch {}
    setAparelho((atual) => ({ ...atual, fechado: true }));
  }

  const conteudo = {
    chave: {
      nome: 'Entrar com a impressão digital ou o rosto',
      ajuda: 'Da próxima vez, entras sem link nem código. Também serve o PIN do telemóvel.',
      acao: (
        <button type="button" className="botao botao--tinta botao--pequeno" disabled={ocupado} onClick={ativarChave}>
          Ativar
        </button>
      ),
    },
    instalar: {
      nome: 'Instalar no ecrã principal',
      ajuda: instalar
        ? 'Fica com um ícone, como as outras apps.'
        : aparelho.iphone
          ? 'No Safari, toca em Partilhar e depois em «Adicionar ao ecrã principal». Depois, abre a app pelo ícone.'
          : 'No menu do browser, toca em «Instalar app» ou «Adicionar ao ecrã principal».',
      acao: instalar && (
        <button type="button" className="botao botao--tinta botao--pequeno" disabled={ocupado} onClick={instalarAgora}>
          Instalar
        </button>
      ),
    },
    notificacoes: {
      nome: 'Ligar as notificações',
      ajuda:
        aparelho.iphone && !aparelho.instalada
          ? 'No iPhone, as notificações só funcionam na app instalada: abre-a pelo ícone e liga-as lá.'
          : aparelho.permissao === 'denied'
            ? 'Bloqueaste as notificações neste aparelho. Para as ligares, muda nas definições do browser.'
            : 'À segunda-feira, o resumo da semana do site, e um aviso quando for preciso.',
      acao: !(aparelho.iphone && !aparelho.instalada) && aparelho.permissao !== 'denied' && (
        <button type="button" className="botao botao--tinta botao--pequeno" disabled={ocupado} onClick={ligarNotificacoes}>
          Ligar
        </button>
      ),
    },
  };

  const feitos = passos.length - porFazer.length;
  const faltam = porFazer.length === 1 ? 'Falta 1 passo neste aparelho' : `Faltam ${porFazer.length} passos neste aparelho`;
  return (
    <details className="app-pronta">
      <summary>
        <span className="app-pronta__conta" aria-hidden="true">
          {feitos}/{passos.length}
        </span>
        <span className="app-pronta__titulo">
          <strong id="t-app-pronta">Põe a app pronta</strong>
          <span>{porFazer.length ? faltam : 'Está tudo pronto neste aparelho'}</span>
        </span>
      </summary>
      <ol className="app-pronta__passos">
        {passos.map((passo, i) => (
          <li key={passo.id} className={passo.feito ? 'app-pronta__passo app-pronta__passo--feito' : 'app-pronta__passo'}>
            <span className="app-pronta__marca" aria-hidden="true">
              {passo.feito ? '✓' : i + 1}
            </span>
            <div>
              <strong>{conteudo[passo.id].nome}</strong>
              {passo.feito ? <span className="app-pronta__feito"> Feito</span> : <p>{conteudo[passo.id].ajuda}</p>}
              {!passo.feito && conteudo[passo.id].acao}
            </div>
          </li>
        ))}
      </ol>
      {mensagem && (
        <p className={`aviso aviso--${mensagem.tipo}`} role="status">
          {mensagem.texto}
        </p>
      )}
      <button type="button" className="agenda-texto app-pronta__fechar" onClick={fechar}>
        {porFazer.length ? 'Fechar' : 'Fechar, está tudo pronto'}
      </button>
    </details>
  );
}
