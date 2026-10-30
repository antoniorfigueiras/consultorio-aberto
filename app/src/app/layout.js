import './globals.css';

export const metadata = {
  title: 'Consultório Aberto',
  // O SVG (só o símbolo, claro ou escuro como o browser) para os browsers de hoje; o .ico para os outros (scripts/icones.cjs)
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '48x48' },
      { url: '/icone.svg', type: 'image/svg+xml' },
    ],
    apple: '/apple-touch-icon.png',
  },
};

export default function Layout({ children }) {
  return (
    <html lang="pt-PT">
      <body>{children}</body>
    </html>
  );
}
