// "O meu consultório" é a app instalável do cliente: todas as páginas de /meu ligam ao manifesto
export const metadata = {
  manifest: '/meu/manifest.webmanifest',
  appleWebApp: { capable: true, title: 'O meu consultório', statusBarStyle: 'default' },
  robots: { index: false },
};

export const viewport = { themeColor: '#14352D' };

export default function LayoutMeu({ children }) {
  return children;
}
