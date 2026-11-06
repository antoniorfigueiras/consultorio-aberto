import { enderecoDaApp } from '@/lib/publico/rede';

export const dynamic = 'force-dynamic';

// O Google pode ver tudo menos o painel, a app dos clientes, as pré-visualizações e as rotas internas
export default function robots() {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/painel', '/meu', '/api/', '/pre-visualizar', '/comecar/obrigado'] },
    sitemap: `${enderecoDaApp()}/sitemap.xml`,
  };
}
