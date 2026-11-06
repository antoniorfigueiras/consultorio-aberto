import Link from 'next/link';
import { listarClientes } from '@/lib/base/bd';
import { esperaPorTi } from '@/lib/pagamentos/etapas';
import ACarregar from './ACarregar';
import MenuDeslizante from './MenuDeslizante';

const ITENS = [
  { chave: 'inicio', nome: 'Início', ligacao: '/painel/' },
  { chave: 'clientes', nome: 'Clientes', ligacao: '/painel/clientes' },
  { chave: 'metas', nome: 'Metas', ligacao: '/painel/metas' },
  { chave: 'lancamento', nome: 'Lista de lançamento', ligacao: '/painel/lancamento' },
  { chave: 'origens', nome: 'Origens', ligacao: '/painel/origens' },
  { chave: 'definicoes', nome: 'Definições', ligacao: '/painel/definicoes' },
];

// O menu do painel, por baixo do cabeçalho de todas as páginas. Os pedidos por rever aparecem junto a "Clientes".
// Quando não cabe, desliza (componentes/painel/MenuDeslizante.js). As ligações mudam de página sem a recarregar (cada página
// continua a ser feita no servidor, com os dados do momento).
export default function MenuPainel({ atual }) {
  const porRever = listarClientes().filter(esperaPorTi).length;
  return (
    <nav className="menu-painel" aria-label="Painel">
      <MenuDeslizante>
        {ITENS.map((item) => (
          <Link key={item.chave} href={item.ligacao} aria-current={atual === item.chave ? 'page' : undefined}>
            {item.nome}
            {item.chave === 'clientes' && porRever > 0 && (
              <span className="menu-painel__conta">
                {porRever}
                <span className="escondido"> por rever</span>
              </span>
            )}
            <ACarregar />
          </Link>
        ))}
      </MenuDeslizante>
    </nav>
  );
}
