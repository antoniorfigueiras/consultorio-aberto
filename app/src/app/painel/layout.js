// O painel é uma app instalável no teu telemóvel, com notificações de pedidos novos
export const metadata = {
  manifest: '/painel/manifest.webmanifest',
  appleWebApp: { capable: true, title: 'Painel', statusBarStyle: 'default' },
};

export const viewport = { themeColor: '#14352D' };

export default function LayoutPainel({ children }) {
  return children;
}
