// O tom do logótipo de cada cliente. O estilo, a cor e a letra do desenho antigo saíram a 3/11/2026: o aspeto dos sites é
// a identidade do novo desenho (lib/sites/identidade/). Corre no browser e no servidor: não pode importar módulos do Node.

// O tom de um logótipo, a partir dos pixéis (RGBA, quatro valores por pixel): 'escuro' se boa parte do desenho (30%)
// mal se vê no cabeçalho do estilo escuro (abaixo de 3:1), 'claro' se é branco ou quase (abaixo de 1,5:1 no cabeçalho
// dos estilos claros), e '' se se vê nos dois, ou se não tem transparência (traz o fundo dele). Quando o fundo é do mesmo
// tom, o site põe o logótipo numa placa da cor do texto (modelos/sites/base.css; os cabeçalhos das famílias são todos
// claros, por isso hoje só o 'claro' a leva). Mede-se ao guardar o logótipo (lib/imagens/fotografias.js) e, na pré-visualização
// do /comecar, no browser.
const LUZ_DO_TOPO_ESCURO = 0.012; // #151C2E
const LUZ_DO_TOPO_CLARO = 0.93; // #FAF7F2

export function tomDoLogotipo(pixeis) {
  const linear = (valor) => (valor <= 10 ? valor / 255 / 12.92 : ((valor / 255 + 0.055) / 1.055) ** 2.4);
  const contraste = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  let desenhados = 0;
  let transparentes = 0;
  let escuros = 0;
  let claros = 0;
  for (let i = 0; i < pixeis.length; i += 4) {
    if (pixeis[i + 3] < 242) transparentes++;
    if (pixeis[i + 3] < 128) continue;
    desenhados++;
    const luz = 0.2126 * linear(pixeis[i]) + 0.7152 * linear(pixeis[i + 1]) + 0.0722 * linear(pixeis[i + 2]);
    if (contraste(luz, LUZ_DO_TOPO_ESCURO) < 3) escuros++;
    if (contraste(luz, LUZ_DO_TOPO_CLARO) < 1.5) claros++;
  }
  if (!desenhados || transparentes < pixeis.length / 4 / 20) return '';
  if (escuros >= desenhados * 0.3) return 'escuro';
  if (claros >= desenhados * 0.3) return 'claro';
  return '';
}
