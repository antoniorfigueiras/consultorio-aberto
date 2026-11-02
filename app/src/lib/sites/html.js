// HTML seguro por defeito para as famílias de desenho: o que entra num html`…` é escapado, a não ser que venha marcado
// como cru() (HTML já preparado, por exemplo outro html`…`). Listas juntam-se sozinhas; null, undefined e false somem.
// Corre no browser e no servidor.

export class Cru {
  constructor(valor) {
    this.valor = valor;
  }
  toString() {
    return this.valor;
  }
}

export const cru = (valor) => (valor instanceof Cru ? valor : new Cru(valor == null ? '' : String(valor)));

export const escapar = (valor) =>
  String(valor).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const emTexto = (valor) => {
  if (valor == null || valor === false) return '';
  if (valor instanceof Cru) return valor.valor;
  if (Array.isArray(valor)) return valor.map(emTexto).join('');
  return escapar(valor);
};

export function html(partes, ...valores) {
  let saida = partes[0];
  for (let i = 0; i < valores.length; i++) saida += emTexto(valores[i]) + partes[i + 1];
  return new Cru(saida);
}

/** Atributos opcionais: { hidden: true, 'data-de': '2026-11-01' } → ' hidden data-de="2026-11-01"' */
export const atributos = (lista) =>
  cru(
    Object.entries(lista)
      .filter(([, valor]) => valor !== false && valor != null && valor !== '')
      .map(([nome, valor]) => (valor === true ? ` ${nome}` : ` ${nome}="${escapar(valor)}"`))
      .join(''),
  );
