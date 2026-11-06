'use client';

import { useEffect, useRef, useState } from 'react';
import Bandeira from '@/componentes/comuns/Bandeira';
import { INDICATIVOS, INDICATIVO_PREDEFINIDO, juntarTelefone, regraDoIndicativo, separarTelefone } from '@/lib/pedido/telefone';

const SETA = (
  <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" focusable="false">
    <path d="m3 4.5 3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const CERTO = (
  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
    <path d="M3 8.5 6.5 12 13 4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// Os de Portugal em grupos de três, como se escrevem: 912 345 678
const emGrupos = (indicativo, numero) => (indicativo === '+351' && /^\d{9}$/.test(numero) ? numero.replace(/(\d{3})(\d{3})(\d{3})/, '$1 $2 $3') : numero);

/**
 * Um telefone com o indicativo do país ao lado, na mesma caixa (lib/pedido/telefone.js). Não deixa escrever mais algarismos do
 * que um número desse país tem (9 em Portugal), só algarismos e espaços, e um número colado com indicativo (+351 912...)
 * escolhe o indicativo sozinho. Ao sair, os de Portugal ficam em grupos de três.
 *
 * Os campos não são controlados pelo React: noutros sítios mexe-se neles diretamente (LembrarDados repõe-nos). Num
 * formulário, vão o indicativo (nomeIndicativo) e o número (nome), que o servidor junta (juntarTelefone); no /comecar,
 * aoMudar recebe o telefone já junto, como se guarda.
 */
// principal: no /comecar, o campo que recebe o foco quando o passo abre (data-principal). invalido e certo: no /comecar,
// a verificação ao vivo (no consentimento, quem marca o campo é o componentes/publico/VerificarFormulario.js)
export default function CampoTelefone({ id, nome, nomeIndicativo, valorInicial = '', aoMudar, required, describedBy, autoComplete = 'tel-national', principal, invalido, certo }) {
  const lista = useRef(null);
  const numero = useRef(null);
  const inicial = separarTelefone(valorInicial);
  const indicativoInicial = inicial.indicativo || INDICATIVO_PREDEFINIDO;
  const [mostrado, setMostrado] = useState(indicativoInicial);
  // O aoMudar mais recente, sem voltar a ligar os eventos a cada render do /comecar
  const avisarPai = useRef(aoMudar);
  useEffect(() => {
    avisarPai.current = aoMudar;
  }, [aoMudar]);

  useEffect(() => {
    const select = lista.current;
    const campo = numero.current;
    const avisar = () => avisarPai.current?.(juntarTelefone(select.value, campo.value));

    // Só algarismos e espaços, até ao máximo do país (mais um, se o país escreve um 0 à frente)
    const limpar = () => {
      let texto = campo.value;
      if (/^\s*(\+|00)/.test(texto)) {
        const separado = separarTelefone(texto, select.value);
        const regra = regraDoIndicativo(separado.indicativo);
        if (regra) {
          select.value = separado.indicativo;
          setMostrado(separado.indicativo);
          // O número como foi colado (com os espaços), sem o indicativo nem o 0 da frente
          texto = texto.replace(new RegExp(`^\\s*(\\+|00)\\s*${separado.indicativo.slice(1)}\\s*`), '');
          if (regra.zero) texto = texto.replace(/^0\s*/, '');
        }
      }
      const regra = regraDoIndicativo(select.value) ?? { max: 15 };
      const maximo = regra.max + (regra.zero && /^\s*0/.test(texto) ? 1 : 0);
      let quantos = 0;
      let limpo = '';
      for (const letra of texto) {
        if (/\d/.test(letra) && quantos < maximo) {
          limpo += letra;
          quantos += 1;
        } else if (letra === ' ' && limpo && !limpo.endsWith(' ')) limpo += ' ';
      }
      if (limpo !== campo.value) {
        // O cursor fica onde estava, menos o que saiu antes dele
        const posicao = Math.max(0, (campo.selectionStart ?? limpo.length) - (campo.value.length - limpo.length));
        campo.value = limpo;
        campo.setSelectionRange(posicao, posicao);
      }
      avisar();
    };
    const arrumar = () => {
      const agrupado = emGrupos(select.value, campo.value.replace(/\s+/g, ''));
      if (/^\d{3} \d{3} \d{3}$/.test(agrupado) && agrupado !== campo.value) {
        campo.value = agrupado;
        campo.dispatchEvent(new Event('input', { bubbles: true }));
      }
    };
    const mudarIndicativo = () => {
      setMostrado(select.value);
      limpar();
    };
    // Quando outro código mexe no formulário (repor o que o browser lembra, ou Esquecer), o indicativo à vista acompanha
    const acompanhar = () => setMostrado(select.value);

    campo.addEventListener('input', limpar);
    campo.addEventListener('blur', arrumar);
    select.addEventListener('change', mudarIndicativo);
    select.form?.addEventListener('input', acompanhar);
    select.form?.addEventListener('reset', acompanhar);
    acompanhar();
    return () => {
      campo.removeEventListener('input', limpar);
      campo.removeEventListener('blur', arrumar);
      select.removeEventListener('change', mudarIndicativo);
      select.form?.removeEventListener('input', acompanhar);
      select.form?.removeEventListener('reset', acompanhar);
    };
  }, []);

  // ---------- A lista dos países, desenhada por nós (a do sistema não segue a marca) ----------
  // Sem JavaScript, fica a lista do sistema, invisível por cima do "+351". Com ele, essa fica escondida a guardar o valor
  // (vai no formulário e o browser repõe-na) e esta mexe nela.
  const [pronto, setPronto] = useState(false);
  const [aberta, setAberta] = useState(false);
  const [ativo, setAtivo] = useState(0);
  const caixa = useRef(null);
  const botao = useRef(null);
  const paises = useRef(null);
  useEffect(() => setPronto(true), []);

  const abrir = () => {
    setAtivo(Math.max(0, INDICATIVOS.findIndex((regra) => regra.indicativo === lista.current.value)));
    setAberta(true);
  };
  const fechar = (devolverFoco = true) => {
    setAberta(false);
    if (devolverFoco) botao.current?.focus();
  };
  const escolher = (indicativo) => {
    const select = lista.current;
    if (select.value !== indicativo) {
      select.value = indicativo;
      select.dispatchEvent(new Event('change', { bubbles: true }));
    }
    setAberta(false);
    // A seguir escreve-se o número
    numero.current?.focus();
  };

  // Aberta: o foco vai para a lista, a opção ativa fica à vista, e um clique fora fecha-a
  useEffect(() => {
    if (!aberta) return undefined;
    paises.current?.focus();
    const fora = (evento) => {
      if (!caixa.current?.contains(evento.target)) setAberta(false);
    };
    document.addEventListener('pointerdown', fora);
    return () => document.removeEventListener('pointerdown', fora);
  }, [aberta]);
  // A opção ativa fica à vista, deslocando só a lista (o scrollIntoView também mexia na página e deixava linhas a meio)
  useEffect(() => {
    const caixaDaLista = paises.current;
    const opcao = document.getElementById(`${id}-pais-${ativo}`);
    if (!aberta || !caixaDaLista || !opcao) return;
    const margem = 6;
    if (opcao.offsetTop - margem < caixaDaLista.scrollTop) caixaDaLista.scrollTop = ativo === 0 ? 0 : opcao.offsetTop - margem;
    else if (opcao.offsetTop + opcao.offsetHeight + margem > caixaDaLista.scrollTop + caixaDaLista.clientHeight)
      caixaDaLista.scrollTop = opcao.offsetTop + opcao.offsetHeight + margem - caixaDaLista.clientHeight;
  }, [aberta, ativo, id]);

  const teclaNoBotao = (evento) => {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(evento.key)) {
      evento.preventDefault();
      abrir();
    }
  };
  const teclaNaLista = (evento) => {
    const ultimo = INDICATIVOS.length - 1;
    const mover = { ArrowDown: Math.min(ativo + 1, ultimo), ArrowUp: Math.max(ativo - 1, 0), Home: 0, End: ultimo, PageDown: Math.min(ativo + 5, ultimo), PageUp: Math.max(ativo - 5, 0) };
    if (evento.key in mover) {
      evento.preventDefault();
      setAtivo(mover[evento.key]);
    } else if (evento.key === 'Enter' || evento.key === ' ') {
      evento.preventDefault();
      escolher(INDICATIVOS[ativo].indicativo);
    } else if (evento.key === 'Escape') {
      evento.preventDefault();
      fechar();
    } else if (evento.key === 'Tab') {
      fechar(false);
    } else if (/^\p{L}$/u.test(evento.key)) {
      // A primeira letra salta para o país seguinte que começa por ela
      const letra = evento.key.toLocaleLowerCase('pt-PT');
      const comeca = (i) => INDICATIVOS[i].pais.normalize('NFD').charAt(0).toLocaleLowerCase('pt-PT') === letra;
      const seguinte = [...INDICATIVOS.keys()].map((i) => (ativo + 1 + i) % INDICATIVOS.length).find(comeca);
      if (seguinte !== undefined) setAtivo(seguinte);
    }
  };
  const paisMostrado = regraDoIndicativo(mostrado)?.pais ?? '';

  return (
    <div className="telefone" ref={caixa}>
      <span className="telefone__indicativo">
        {pronto ? (
          <button
            ref={botao}
            type="button"
            className="telefone__escolher"
            aria-haspopup="listbox"
            aria-expanded={aberta}
            aria-controls={aberta ? `${id}-paises` : undefined}
            aria-label={`Indicativo do país: ${paisMostrado} (${mostrado})`}
            onClick={() => (aberta ? fechar() : abrir())}
            onKeyDown={teclaNoBotao}
          >
            <Bandeira indicativo={mostrado} />
            {mostrado}
            {SETA}
          </button>
        ) : (
          <>
            <Bandeira indicativo={mostrado} />
            <span aria-hidden="true">{mostrado}</span>
            {SETA}
          </>
        )}
        <select ref={lista} id={`${id}-indicativo`} name={nomeIndicativo} aria-label="Indicativo do país" defaultValue={indicativoInicial} hidden={pronto}>
          {INDICATIVOS.map((regra) => (
            <option key={regra.indicativo} value={regra.indicativo}>
              {regra.pais} ({regra.indicativo})
            </option>
          ))}
        </select>
      </span>
      {aberta && (
        <ul
          ref={paises}
          id={`${id}-paises`}
          className="telefone__paises"
          role="listbox"
          aria-label="Indicativo do país"
          aria-activedescendant={`${id}-pais-${ativo}`}
          tabIndex={-1}
          onKeyDown={teclaNaLista}
        >
          {INDICATIVOS.map((regra, indice) => {
            const escolhido = regra.indicativo === mostrado;
            return (
              <li
                key={regra.indicativo}
                id={`${id}-pais-${indice}`}
                role="option"
                aria-selected={escolhido}
                className={indice === ativo ? 'telefone__pais telefone__pais--ativo' : 'telefone__pais'}
                onPointerEnter={() => setAtivo(indice)}
                onClick={() => escolher(regra.indicativo)}
              >
                <Bandeira indicativo={regra.indicativo} />
                <span>{regra.pais}</span>
                <span className="telefone__codigo">{regra.indicativo}</span>
                <span className="telefone__visto">{escolhido && CERTO}</span>
              </li>
            );
          })}
        </ul>
      )}
      <input
        ref={numero}
        id={id}
        name={nome}
        className="telefone__numero"
        type="tel"
        inputMode="tel"
        autoComplete={autoComplete}
        maxLength={20}
        defaultValue={emGrupos(indicativoInicial, inicial.numero)}
        required={required}
        aria-describedby={describedBy}
        aria-invalid={invalido ? 'true' : undefined}
        data-certo={certo ? '' : undefined}
        data-principal={principal ? '' : undefined}
      />
    </div>
  );
}
