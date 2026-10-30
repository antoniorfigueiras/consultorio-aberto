import { listarClientes } from '@/lib/bd';

const ITENS = [
  { chave: 'inicio', nome: 'Início', ligacao: '/painel/' },
  { chave: 'clientes', nome: 'Clientes', ligacao: '/painel/clientes' },
  { chave: 'metas', nome: 'Metas', ligacao: '/painel/metas' },
  { chave: 'lancamento', nome: 'Lista de lançamento', ligacao: '/painel/lancamento' },
  { chave: 'origens', nome: 'Origens', ligacao: '/painel/origens' },
  { chave: 'definicoes', nome: 'Definições', ligacao: '/painel/definicoes' },
];

// O menu do painel, por baixo do cabeçalho de todas as páginas. Os pedidos por rever aparecem junto a "Clientes".
// No telemóvel, desliza para o lado.
export default function MenuPainel({ atual }) {
  const porRever = listarClientes().filter((cliente) => cliente.estado === 'por_rever').length;
  return (
    <nav className="menu-painel" aria-label="Painel">
      <div className="menu-painel__linha">
        {ITENS.map((item) => (
          <a key={item.chave} href={item.ligacao} aria-current={atual === item.chave ? 'page' : undefined}>
            {item.nome}
            {item.chave === 'clientes' && porRever > 0 && (
              <span className="menu-painel__conta">
                {porRever}
                <span className="escondido"> por rever</span>
              </span>
            )}
          </a>
        ))}
      </div>
    </nav>
  );
}
