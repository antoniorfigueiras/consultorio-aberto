import './globals.css';

export const metadata = {
  title: 'Consultório Aberto',
  icons: { icon: '/favicon.ico', apple: '/apple-touch-icon.png' },
};

export default function Layout({ children }) {
  return (
    <html lang="pt-PT">
      <body>{children}</body>
    </html>
  );
}
