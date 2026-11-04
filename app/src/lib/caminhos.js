import path from 'node:path';

// O Next corre sempre a partir da pasta do projeto
export const RAIZ = process.cwd();
export const MODELOS = path.join(RAIZ, 'modelos');
// As pastas de dados podem vir de fora (por exemplo, para testes que não podem tocar nos dados reais)
export const DADOS = process.env.CONSULTORIO_DADOS || path.join(RAIZ, 'dados');
export const FOTOGRAFIAS = path.join(DADOS, 'fotografias');
// As versões WebP das fotografias, feitas uma vez e reaproveitadas a cada publicação. Ficam fora das fotografias (as
// cópias de segurança não as levam: refazem-se a partir dos originais)
export const DERIVADAS = path.join(DADOS, 'derivadas');
export const PUBLICAR = process.env.CONSULTORIO_PUBLICAR || path.join(RAIZ, 'publicar', 'clientes');
// Uma cópia de cada site com domínio próprio, numa pasta com o nome do domínio: o Caddy serve-a sem passar pela app
// (ver producao/Caddyfile). Fica ao lado da pasta dos clientes.
export const PUBLICAR_DOMINIOS = process.env.CONSULTORIO_DOMINIOS || path.join(path.dirname(PUBLICAR), 'dominios');
// Cópias de segurança feitas por producao/copia-de-seguranca.mjs
export const COPIAS = process.env.CONSULTORIO_COPIAS || path.join(RAIZ, 'copias');

// Endereço público da app em produção (por exemplo, https://consultorioaberto.pt), definido no .env do servidor.
// Sem ele, as ligações ficam relativas ou usam o endereço onde a app está a correr.
export const urlPublico = () => (process.env.URL_PUBLICO ?? '').replace(/\/+$/, '');

// Resolve um caminho dentro de uma pasta e recusa tudo o que tente sair dela
export function dentroDe(base, ...partes) {
  const destino = path.resolve(base, ...partes);
  const prefixo = path.resolve(base) + path.sep;
  return destino.startsWith(prefixo) ? destino : null;
}

export const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.vcf': 'text/vcard; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};
