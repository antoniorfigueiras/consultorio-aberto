// O quadro onde o site aparece enquanto se responde (o /comecar: componentes/pedido/AssistentePedido.js, e as miniaturas
// das propostas: componentes/pedido/MiniaturaDoSite.js): o site novo entra por cima do que lá está, sem o recarregar.
// Como na secção "Experimenta" da página principal (modelos/principal/experimenta.js), que não pode importar isto.

// O brilho no que acabou de mudar no site. O site não tem scripts: é esta página que o muda e o faz brilhar.
export const ESTILO_DO_QUADRO = `
.previa-mudou { outline: 3px solid rgba(242, 166, 90, 0); outline-offset: 4px; animation: previa-mudou 1.6s ease-out; }
@keyframes previa-mudou { from { outline-color: rgba(242, 166, 90, 0.95); } to { outline-color: rgba(242, 166, 90, 0); } }
@media (prefers-reduced-motion: reduce) { .previa-mudou { animation: none; } }
`;

// Passa o que está em "antigo" a ser igual a "novo", mexendo só no que mudou, e junta a "mudados" o que mudou à vista.
// Os elementos com id (as secções) encontram-se pelo id, para uma secção nova não desarrumar as que vêm a seguir.
export function morfar(antigo, novo, mudados) {
  if (antigo.nodeType !== 1) {
    if (antigo.nodeValue !== novo.nodeValue) {
      antigo.nodeValue = novo.nodeValue;
      if (antigo.nodeType === 3 && novo.nodeValue.trim()) mudados.add(antigo.parentElement);
    }
    return;
  }
  for (const { name } of [...antigo.attributes]) if (!novo.hasAttribute(name)) antigo.removeAttribute(name);
  for (const { name, value } of [...novo.attributes]) {
    if (antigo.getAttribute(name) === value) continue;
    antigo.setAttribute(name, value);
    if (name === 'src' || name === 'srcset') mudados.add(antigo);
  }
  const porId = new Map();
  for (const filho of antigo.children) if (filho.id) porId.set(filho.id, filho);
  let cursor = antigo.firstChild;
  for (const filhoNovo of [...novo.childNodes]) {
    let par = null;
    if (filhoNovo.nodeType === 1 && filhoNovo.id) par = porId.get(filhoNovo.id) ?? null;
    else if (cursor && cursor.nodeName === filhoNovo.nodeName && !(cursor.nodeType === 1 && cursor.id)) par = cursor;
    if (par) {
      if (par === cursor) cursor = cursor.nextSibling;
      else antigo.insertBefore(par, cursor);
      morfar(par, filhoNovo, mudados);
    } else {
      const importado = antigo.ownerDocument.importNode(filhoNovo, true);
      antigo.insertBefore(importado, cursor);
      if (importado.nodeType === 1) mudados.add(importado);
      else if (importado.nodeType === 3 && importado.nodeValue.trim()) mudados.add(antigo);
    }
  }
  while (cursor) {
    const seguinte = cursor.nextSibling;
    cursor.remove();
    cursor = seguinte;
  }
}

// Põe o site novo no quadro sem o recarregar: não pisca, fica no mesmo sítio, e o que mudou brilha um instante.
// Devolve false se o quadro ainda não tem um site carregado (aí, carrega-se do zero). Sem brilhar, só muda (nas
// miniaturas das propostas).
export function atualizarQuadro(quadro, html, { brilhar = true } = {}) {
  const documento = quadro?.contentDocument;
  if (!documento?.body || quadro.dataset.pronto !== 'sim') return false;
  const novo = new DOMParser().parseFromString(html, 'text/html');
  // Outra família do novo desenho (outras folhas de estilo e letras): carrega-se do zero. As cores de uma proposta
  // (o <style id="identidade">) trocam-se aqui, sem recarregar.
  const folhas = (doc) => [...doc.querySelectorAll('link[rel="stylesheet"]')].map((ligacao) => ligacao.getAttribute('href')).join('|');
  if (folhas(documento) !== folhas(novo)) return false;
  const coresAgora = documento.getElementById('identidade');
  const coresNovas = novo.getElementById('identidade');
  if (coresAgora && coresNovas && coresAgora.textContent !== coresNovas.textContent) coresAgora.textContent = coresNovas.textContent;
  // O <html> leva o estilo, a letra e as cores
  const raiz = documento.documentElement;
  for (const { name } of [...raiz.attributes]) if (!novo.documentElement.hasAttribute(name)) raiz.removeAttribute(name);
  for (const { name, value } of [...novo.documentElement.attributes]) if (raiz.getAttribute(name) !== value) raiz.setAttribute(name, value);
  documento.title = novo.title;
  const mudados = new Set();
  morfar(documento.body, novo.body, mudados);
  // Uma mudança em muitos sítios (o estilo, por exemplo) já salta à vista: o brilho é para as pequenas
  if (brilhar && mudados.size <= 8) {
    for (const elemento of mudados) {
      if (!elemento?.classList || elemento === documento.body) continue;
      elemento.classList.remove('previa-mudou');
      void elemento.offsetWidth;
      elemento.classList.add('previa-mudou');
      elemento.addEventListener('animationend', () => elemento.classList.remove('previa-mudou'), { once: true });
    }
  }
  return true;
}
