/** @type {import('next').NextConfig} */
const nextConfig = {
  // Os testes (npm test) compilam para outra pasta, para não estragarem a .next do npm run dev que esteja a correr
  distDir: process.env.CONSULTORIO_DIST || '.next',
  poweredByHeader: false,
  // Os sites publicados usam caminhos relativos e precisam da barra no fim (/sites/joana-silva/)
  skipTrailingSlashRedirect: true,
  // Só em desenvolvimento: o Next só aceita a ligação de atualização automática vinda de localhost.
  // Ao abrir a app pelo IP da rede (no telemóvel) ou por 127.0.0.1, a ligação falha e as páginas React
  // recarregam sem parar. Os túneis (trycloudflare.com) ficam de fora de propósito: qualquer pessoa cria um,
  // e um site lá alojado podia ler o código do servidor de desenvolvimento. Para o túnel, usa npm start (ver README).
  allowedDevOrigins: ['127.0.0.1', '192.168.*.*', '10.*.*.*'],
};

export default nextConfig;
