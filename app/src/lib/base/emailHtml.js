// O aspeto de todos os emails da app (lib/base/email.js): o símbolo e o nome em cima, o texto num cartão branco, um botão
// claro para o que se tem de fazer e o rodapé. Feito para os programas de email (o Gmail, o Outlook, o Mail do iPhone):
// tabelas, os estilos no próprio HTML, as letras do sistema e nenhuma imagem além do símbolo, que só vai com o endereço
// público. A versão em texto continua a ser escrita por quem envia. Corre no browser e no servidor (sem nada do Node).

const CORES = { tinta: '#14352D', areia: '#FAF7F2', borda: '#E5DFD4', grafite: '#4D5A54', branco: '#FFFFFF' };
const LETRA = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
const LETRA_DO_NOME = "Georgia, 'Times New Roman', serif";

const escapar = (texto) => String(texto ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Um parágrafo, com as ligações clicáveis e as quebras de linha
const comLigacoes = (texto, cor = CORES.tinta) =>
  escapar(texto)
    .replace(/https?:\/\/[^\s<]+/g, (url) => `<a href="${url}" style="color:${cor};text-decoration:underline;word-break:break-all">${url}</a>`)
    .replace(/\n/g, '<br>');

// Um botão que funciona em todos os programas de email (uma célula de tabela com a cor, e a ligação lá dentro)
const botaoHtml = (texto, url) => `
          <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 22px">
            <tr><td style="border-radius:999px;background:${CORES.tinta}">
              <a href="${escapar(url)}" style="display:inline-block;padding:14px 26px;border-radius:999px;font-family:${LETRA};font-size:16px;font-weight:700;line-height:1.2;color:${CORES.branco};text-decoration:none">${escapar(texto)}</a>
            </td></tr>
          </table>`;

function blocoHtml(bloco) {
  if (typeof bloco === 'string') return `<p style="margin:0 0 16px">${comLigacoes(bloco)}</p>`;
  // Por baixo do botão, o endereço, para quem o vê mal (ou o quer copiar)
  if (bloco.botao)
    return `${botaoHtml(bloco.botao, bloco.url)}
          <p style="margin:-10px 0 18px;font-size:13px;line-height:1.5;color:${CORES.grafite}">Se o botão não abrir, copia este endereço: ${comLigacoes(bloco.url, CORES.grafite)}</p>`;
  if (bloco.codigo)
    return `<p style="margin:4px 0 20px;font-family:${LETRA};font-size:30px;font-weight:700;letter-spacing:6px;color:${CORES.tinta}">${escapar(bloco.codigo)}</p>`;
  if (bloco.nota) return `<p style="margin:0 0 16px;font-size:14px;line-height:1.5;color:${CORES.grafite}">${comLigacoes(bloco.nota, CORES.grafite)}</p>`;
  return '';
}

/**
 * O HTML de um email com o aspeto da marca.
 * blocos: parágrafos (texto, com as ligações clicáveis) ou { botao: 'Texto', url }, { codigo: '123 456' } e { nota: 'texto pequeno' }.
 * resumo: a linha que os programas de email mostram ao lado do assunto (escondida no email).
 * rodape: texto pequeno, por baixo do cartão; sair: { texto, url }, a ligação para sair de uma lista.
 * origem: o endereço público da app (para o símbolo); sem ele, só o nome.
 */
export function emailComMarca({ assunto = '', resumo = '', blocos = [], rodape = '', sair = null, origem = '' }) {
  const simbolo = /^https?:\/\//.test(origem)
    ? `<img src="${escapar(origem.replace(/\/$/, ''))}/icon-192.png" width="36" height="36" alt="" style="display:block;width:36px;height:36px;border:0;border-radius:9px">`
    : '';
  const fundo = [
    rodape && comLigacoes(rodape, CORES.grafite),
    sair && `<a href="${escapar(sair.url)}" style="color:${CORES.grafite};text-decoration:underline">${escapar(sair.texto)}</a>`,
  ]
    .filter(Boolean)
    .join(' ');
  return `<!doctype html>
<html lang="pt-PT">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${escapar(assunto)}</title>
</head>
<body style="margin:0;padding:0;background:${CORES.areia}">
${resumo ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0">${escapar(resumo)}</div>` : ''}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${CORES.areia}">
  <tr><td align="center" style="padding:24px 12px 32px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px">
      <tr><td style="padding:0 6px 16px">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
          ${simbolo ? `<td style="padding-right:10px;vertical-align:middle">${simbolo}</td>` : ''}
          <td style="vertical-align:middle;font-family:${LETRA_DO_NOME};font-size:22px;line-height:1;color:${CORES.tinta}">Consultório <em>Aberto</em></td>
        </tr></table>
      </td></tr>
      <tr><td style="padding:28px 24px 12px;background:${CORES.branco};border:1px solid ${CORES.borda};border-radius:18px;font-family:${LETRA};font-size:16px;line-height:1.6;color:${CORES.tinta}">
          ${blocos.map(blocoHtml).join('\n          ')}
      </td></tr>
      ${fundo ? `<tr><td style="padding:16px 6px 0;font-family:${LETRA};font-size:13px;line-height:1.5;color:${CORES.grafite}">${fundo}</td></tr>` : ''}
    </table>
  </td></tr>
</table>
</body>
</html>`;
}
