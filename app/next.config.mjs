/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  // Os sites publicados usam caminhos relativos e precisam da barra no fim (/sites/joana-silva/)
  skipTrailingSlashRedirect: true,
};

export default nextConfig;
