// A passagem do desenho antigo (o estilo, a cor e a letra que os sites tinham até 3/11/2026) para uma identidade do novo
// desenho: a família vem do estilo e da letra, e o tom e o croma da cor, para o site mudar o menos possível. Corre ao abrir
// a base de dados (lib/base/bd.js, migrarIdentidades) e nos pedidos sem proposta (lib/pedido/assistente.js). O desenho antigo foi
// apagado: as cores dele ficam só aqui. Corre no browser e no servidor.
import { hexParaRgb, rgbParaOklch } from './cor.js';

// As 8 cores do desenho antigo
const CORES_ANTIGAS = {
  violeta: '#6E5BA8',
  pinho: '#2F6B57',
  azul: '#2C6E9E',
  petroleo: '#1D7373',
  terracota: '#B0503A',
  framboesa: '#B2456E',
  oliva: '#5A7329',
  noite: '#3D4A6B',
};

// O estilo antigo dá a família mais parecida; a letra "suave" (a serifa redonda) é a do Atelier
const FAMILIA_DO_ESTILO = { claro: 'atelier', fotografia: 'editorial', minimal: 'essencial', escuro: 'editorial' };

/**
 * A identidade de um site do desenho antigo. corDaProfissao: a cor (hexadecimal) que o site usava sem cor escolhida
 * (a da profissão, em profissoes.json). A abertura é a que as fotografias permitem.
 */
export function identidadeDoAspetoAntigo(dados = {}, { semente = '', corDaProfissao = '' } = {}) {
  const familia = dados.letra === 'suave' ? 'atelier' : (FAMILIA_DO_ESTILO[dados.estilo] ?? 'atelier');
  const hex = CORES_ANTIGAS[dados.cor] || corDaProfissao || CORES_ANTIGAS.violeta;
  const [, croma, matiz] = rgbParaOklch(hexParaRgb(hex));
  const inicio = dados.estilo === 'fotografia' && dados.galeria?.length ? 'sala' : dados.fotografia ? 'retrato' : dados.galeria?.length ? 'sala' : 'tipografico';
  return {
    familia,
    semente: String(semente || dados.nome || 'site').normalize('NFD').replace(/[^\w-]/g, '').slice(0, 40) || 'site',
    matiz: Math.round(matiz),
    croma: Math.round(croma * 1000) / 1000,
    estrategia: 'analoga',
    intensidade: 'suave',
    variantes: { inicio },
  };
}
