'use client';

import { useState } from 'react';

// Quando um cliente sai: descarregar o site (para lho enviar, como prometido) e apagar tudo
export default function CancelarCliente({ clienteId, nome, slug }) {
  const [mensagem, setMensagem] = useState(null);
  const [ocupado, setOcupado] = useState(false);

  async function apagar() {
    if (!window.confirm(`Apagar ${nome}? O site sai do ar e apagam-se os dados, a fotografia, as estatísticas e os pagamentos. Não dá para desfazer.`)) return;
    setOcupado(true);
    setMensagem(null);
    try {
      const resposta = await fetch(`/api/clientes/${clienteId}`, { method: 'DELETE' });
      if (resposta.status === 401) {
        window.location.href = '/painel/entrar';
        return;
      }
      const resultado = await resposta.json();
      if (resultado.ok) {
        window.location.href = '/painel/clientes';
        return;
      }
      setMensagem(resultado.erro ?? 'Não foi possível apagar.');
    } catch {
      setMensagem('Sem ligação ao servidor.');
    }
    setOcupado(false);
  }

  return (
    <section className="grupo zona-perigo" aria-labelledby="t-cancelar">
      <h2 id="t-cancelar">Cancelar o serviço</h2>
      <p className="campo__ajuda">
        Quando um cliente sai, descarrega primeiro o conteúdo e envia-lho: os textos, os artigos, as fotografias e os dados. O desenho e o código
        do site são nossos e não vão. Depois, apaga. As cópias de segurança ainda guardam os dados durante 14 dias.
      </p>
      <div className="acoes">
        <a className="botao botao--contorno botao--pequeno" href={`/api/clientes/${clienteId}/zip`} download={`conteudo-${slug}.zip`}>
          Descarregar o conteúdo (zip)
        </a>
        <button className="botao botao--perigo botao--pequeno" type="button" onClick={apagar} disabled={ocupado}>
          {ocupado ? 'A apagar…' : 'Apagar o cliente'}
        </button>
      </div>
      {mensagem && (
        <p className="aviso aviso--erro" role="alert">
          {mensagem}
        </p>
      )}
    </section>
  );
}
