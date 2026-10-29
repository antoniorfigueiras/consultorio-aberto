import { listarClientes } from '@/lib/bd';
import { cidades, noDiretorio, online } from '@/lib/diretorio';
import { listaDeGuias } from '@/lib/guias';
import { preLancamento } from '@/lib/lancamento';
import { enderecoDaApp } from '@/lib/rede';

// Gerado a cada pedido: os sites e as cidades novas entram logo
export const dynamic = 'force-dynamic';

// O mapa do site para o Google (consultorioaberto.pt/sitemap.xml): a página principal, o diretório (por cidade)
// e os sites dos clientes que ainda não têm domínio próprio. Os que têm, têm o seu sitemap.xml no domínio deles.
// Antes de abrir (lib/lancamento.js), o diretório está fechado e fica de fora.
export default function sitemap() {
  const base = enderecoDaApp();
  const diretorio = noDiretorio();
  const doDiretorio = preLancamento()
    ? []
    : [
        { url: `${base}/psicologos`, changeFrequency: 'daily', priority: 0.9 },
        ...cidades(diretorio).map((cidade) => ({ url: `${base}/psicologos/${cidade.slug}`, changeFrequency: 'daily', priority: 0.8 })),
        ...(online(diretorio).length ? [{ url: `${base}/psicologos/online`, changeFrequency: 'daily', priority: 0.8 }] : []),
      ];
  const paginas = [
    { url: `${base}/`, changeFrequency: 'weekly', priority: 1 },
    ...doDiretorio,
    { url: `${base}/quanto-cobrar`, changeFrequency: 'yearly', priority: 0.6 },
    { url: `${base}/consentimento-informado`, changeFrequency: 'yearly', priority: 0.6 },
    { url: `${base}/guias`, changeFrequency: 'monthly', priority: 0.6 },
    ...listaDeGuias().map((guia) => ({ url: `${base}/guias/${guia.slug}`, lastModified: guia.atualizado, changeFrequency: 'yearly', priority: 0.6 })),
    { url: `${base}/termos`, changeFrequency: 'yearly', priority: 0.2 },
  ];
  const sites = listarClientes()
    .filter((cliente) => cliente.estado === 'publicado' && !cliente.dados.dominio)
    .map((cliente) => ({ url: `${base}/${cliente.slug}/`, lastModified: cliente.publicadoEm ?? cliente.atualizadoEm, changeFrequency: 'weekly', priority: 0.7 }));
  return [...paginas, ...sites];
}
