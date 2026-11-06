'use client';

import { useState } from 'react';
import DadosParaCopiar from '../comuns/DadosParaCopiar';
import { daProfissao } from '@/lib/pedido/profissao';

/**
 * O Google Maps na app do cliente. Na vez dele: os passos que só ele pode dar (criar o perfil, confirmar que o consultório
 * é dele e juntar-nos como gestores), com os dados para copiar. Depois: em que ponto está, e a ligação quando estiver pronto.
 */
export default function GoogleMapsMeu({ inicial, dados, emailGoogle, linkAjuda }) {
  const [estado, setEstado] = useState(inicial.estado);
  const [erro, setErro] = useState('');
  const [ocupado, setOcupado] = useState(false);

  async function jaFiz() {
    setOcupado(true);
    setErro('');
    try {
      const resposta = await fetch('/api/meu/google', { method: 'POST' });
      if (resposta.status === 401) {
        setErro('A tua sessão terminou. Abre outra vez o link que te enviámos.');
      } else {
        const resultado = await resposta.json();
        if (resultado.ok) setEstado(resultado.google.estado);
        else setErro(resultado.erro ?? 'Não foi possível guardar.');
      }
    } catch {
      setErro('Sem ligação. Tenta outra vez.');
    }
    setOcupado(false);
  }

  return (
    <section className="grupo" id="google-maps" aria-labelledby="t-google">
      <h2 id="t-google">Google Maps</h2>
      {estado === 'cliente' && (
        <>
          <p className="campo__ajuda">
            Para apareceres no Google Maps quando alguém procura um {daProfissao(dados?.profissao).profissional.masculino} perto, a Google precisa que confirmes que o consultório é teu. Só tu o podes
            fazer. Depois, tratamos nós do resto.
          </p>
          <ol className="passos-app">
            <li>
              <strong>Cria o perfil.</strong> Entra em{' '}
              <a href="https://business.google.com/" target="_blank" rel="noopener">
                business.google.com
              </a>{' '}
              com a tua conta Google e usa os dados abaixo. Se já existir um perfil do teu consultório, pede acesso a esse em vez de criares outro.
            </li>
            <li>
              <strong>Confirma que o consultório é teu.</strong> A Google escolhe como. Muitas vezes pede um vídeo curto, sem cortes, gravado no consultório: a
              rua ou a placa, a sala e tu a abrir a porta com a chave. Não filmes papéis nem nada de pacientes.
            </li>
            <li>
              <strong>Junta-nos como gestores.</strong> Depois de confirmado, no perfil, em «Pessoas e acesso», adiciona {emailGoogle} com a função de gestor.
            </li>
          </ol>
          <DadosParaCopiar dados={dados} />
          <div className="acoes">
            <button type="button" className="botao botao--tinta" disabled={ocupado} onClick={jaFiz}>
              Já fiz os três passos
            </button>
            <a className="botao botao--contorno" href={linkAjuda}>
              Pedir ajuda
            </a>
          </div>
          {erro && (
            <p className="aviso aviso--erro" role="status">
              {erro}
            </p>
          )}
        </>
      )}
      {estado === 'a_completar' && (
        <p className="aviso aviso--ok" role="status">
          Obrigado! Estamos a completar o teu perfil: a descrição, o horário, a fotografia e a ligação para o site. Avisamos-te quando estiver pronto.
        </p>
      )}
      {estado === 'feito' && (
        <>
          <p className="campo__ajuda">O teu consultório está no Google Maps. As visitas que chegam de lá ao teu site aparecem nas estatísticas como «Google Maps».</p>
          {inicial.ligacao && (
            <div className="acoes">
              <a className="botao botao--contorno botao--pequeno" href={inicial.ligacao} target="_blank" rel="noopener">
                Ver no Google Maps
              </a>
            </div>
          )}
        </>
      )}
    </section>
  );
}
