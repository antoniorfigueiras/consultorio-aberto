import { daProfissao } from '@/lib/pedido/profissao';
import { enderecoDaApp, urlDoSite } from '@/lib/publico/rede';

/**
 * Dados estruturados (schema.org) de uma lista do diretório: o Google percebe que a página é uma lista de profissionais
 * (com o tipo de cada profissão), cada um com o seu site. Não aparece no ecrã.
 */
export default function ListaParaOGoogle({ nome, profissao, profissionais }) {
  const base = enderecoDaApp();
  const dados = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: nome,
    itemListElement: profissionais.map((cliente, i) => {
      const url = urlDoSite(cliente);
      return {
        '@type': 'ListItem',
        position: i + 1,
        item: {
          '@type': daProfissao(profissao).jsonLd.tipo,
          name: `${cliente.dados.nome} · ${cliente.dados.titulo}`,
          url: url.startsWith('http') ? url : `${base}${url}`,
          ...(cliente.dados.cidade ? { areaServed: cliente.dados.cidade } : {}),
        },
      };
    }),
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(dados).replace(/</g, '\\u003c') }} />;
}
