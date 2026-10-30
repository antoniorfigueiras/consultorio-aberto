// Cria o .env.local para experimentar a app fora deste computador (por exemplo, no GitHub Codespaces): uma palavra-passe
// do painel e um segredo da sessão novos, e chaves das notificações. Sem emails (não há SMTP). Nunca para produção.
// Uso: node scripts/env-de-teste.cjs (não mexe num .env.local que já exista)
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const webPush = require('web-push');

const destino = path.join(__dirname, '..', '.env.local');
if (fs.existsSync(destino)) {
  console.log('Já há um .env.local: fica como está.');
  process.exit(0);
}

const palavraPasse = crypto.randomBytes(9).toString('base64url');
const { publicKey, privateKey } = webPush.generateVAPIDKeys();
fs.writeFileSync(
  destino,
  [
    '# Feito por scripts/env-de-teste.cjs: só para experimentar, nunca para produção',
    `ADMIN_PALAVRA_PASSE=${palavraPasse}`,
    `SESSAO_SEGREDO=${crypto.randomBytes(36).toString('base64url')}`,
    `VAPID_PUBLICA=${publicKey}`,
    `VAPID_PRIVADA=${privateKey}`,
    'VAPID_CONTACTO=mailto:consultorioaberto.pt@gmail.com',
    '',
  ].join('\n'),
);
console.log(`\nPalavra-passe do painel (/painel): ${palavraPasse}\nFica guardada em app/.env.local.\n`);
