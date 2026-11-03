// As famílias de desenho que já existem. Cada uma: { nome, titulo, palavras, preload, letras, licencas, ritmo,
// cabecalho(ctx, opcoes), renderizar(ctx) }.
import atelier from './atelier.js';
import editorial from './editorial.js';
import mosaico from './mosaico.js';

export const FAMILIAS_DE_DESENHO = { editorial, atelier, mosaico };

export const familiaDe = (nome) => FAMILIAS_DE_DESENHO[nome] ?? null;
