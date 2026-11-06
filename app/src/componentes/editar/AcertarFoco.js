'use client';

import { useEffect, useRef, useState } from 'react';

const PASSO = 5;

/**
 * O ponto de foco de uma fotografia, no painel (/api/clientes/<id>/foco): toca-se no mais importante (a cara, num
 * retrato; o sofá ou as cadeiras, numa sala) e os cortes do site passam a seguir esse ponto. Ao lado, o corte num
 * círculo e num retângulo alto, para se ver logo como fica. Com o teclado, as setas mexem o ponto.
 * nome: o ficheiro da fotografia; descricao: o texto alternativo da fotografia aqui.
 */
export default function AcertarFoco({ api, nome, descricao }) {
  const [foco, setFoco] = useState(null);
  const [manual, setManual] = useState(false);
  const [mensagem, setMensagem] = useState(null);
  const espera = useRef(null);
  const src = `/api/fotografias/${nome}`;

  // O foco de agora (o automático, ou o marcado à mão)
  useEffect(() => {
    let ativo = true;
    fetch(`${api}?nome=${encodeURIComponent(nome)}`)
      .then((resposta) => resposta.json())
      .then((resultado) => {
        if (ativo && resultado.ok) {
          setFoco(resultado.foco);
          setManual(resultado.manual);
        }
      })
      .catch(() => {});
    return () => {
      ativo = false;
    };
  }, [api, nome]);

  async function guardar(novo) {
    setMensagem(null);
    try {
      const resposta = await fetch(api, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ nome, foco: novo }) });
      const resultado = await resposta.json();
      if (!resultado.ok) throw new Error(resultado.erro);
      setFoco(resultado.foco);
      setManual(resultado.manual);
      setMensagem({ tipo: 'ok', texto: novo ? 'Guardado. O site corta assim quando o publicares.' : 'De volta ao automático. O site muda quando o publicares.' });
    } catch (erro) {
      setMensagem({ tipo: 'erro', texto: erro.message || 'Não foi possível guardar.' });
    }
  }

  function marcar(evento) {
    const caixa = evento.currentTarget.getBoundingClientRect();
    const novo = [((evento.clientX - caixa.left) / caixa.width) * 100, ((evento.clientY - caixa.top) / caixa.height) * 100].map((valor) =>
      Math.round(Math.min(100, Math.max(0, valor))),
    );
    setFoco(novo);
    guardar(novo);
  }

  // As setas mexem o ponto; guarda-se um pouco depois da última
  function teclas(evento) {
    const passos = { ArrowLeft: [-PASSO, 0], ArrowRight: [PASSO, 0], ArrowUp: [0, -PASSO], ArrowDown: [0, PASSO] }[evento.key];
    if (!passos || !foco) return;
    evento.preventDefault();
    const novo = foco.map((valor, i) => Math.min(100, Math.max(0, valor + passos[i])));
    setFoco(novo);
    clearTimeout(espera.current);
    espera.current = setTimeout(() => guardar(novo), 500);
  }

  const posicao = foco ? `${foco[0]}% ${foco[1]}%` : '50% 50%';

  return (
    <div className="acertar-foco">
      <button
        type="button"
        className="acertar-foco__fotografia"
        onClick={marcar}
        onKeyDown={teclas}
        aria-label={`${descricao}. Toca no mais importante da fotografia, ou usa as setas, para os cortes do site o seguirem.`}
      >
        <img src={src} alt="" />
        {foco && <span className="acertar-foco__ponto" style={{ left: `${foco[0]}%`, top: `${foco[1]}%` }} aria-hidden="true" />}
      </button>
      <div className="acertar-foco__lado">
        <p className="campo__ajuda">
          Toca no mais importante: a cara, num retrato; o sofá ou as cadeiras, numa sala. Os cortes do site seguem esse ponto.{' '}
          {manual ? 'Marcado à mão.' : 'Agora: o ponto automático.'}
        </p>
        <div className="acertar-foco__cortes" aria-hidden="true">
          <img className="acertar-foco__circulo" src={src} alt="" style={{ objectPosition: posicao }} />
          <img className="acertar-foco__alto" src={src} alt="" style={{ objectPosition: posicao }} />
        </div>
        {manual && (
          <button className="botao botao--contorno botao--pequeno" type="button" onClick={() => guardar(null)}>
            Voltar ao automático
          </button>
        )}
        {mensagem && (
          <p className={`aviso aviso--${mensagem.tipo}`} role="status">
            {mensagem.texto}
          </p>
        )}
      </div>
    </div>
  );
}
