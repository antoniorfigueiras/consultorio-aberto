'use client';

export default function BotaoSair() {
  async function sair() {
    await fetch('/api/sessao', { method: 'DELETE' }).catch(() => {});
    window.location.href = '/painel/entrar';
  }

  return (
    <button className="botao botao--contorno botao--pequeno" type="button" onClick={sair}>
      Sair
    </button>
  );
}
