// As famílias de desenho que já existem. Cada uma: { nome, preload, letras, licencas, ritmo,
// cabecalho(ctx, opcoes), renderizar(ctx) }. Como se apresentam nas propostas: identidade/propostas.js (APRESENTACAO).
import atelier from './atelier.js';
import editorial from './editorial.js';
import essencial from './essencial.js';
import mosaico from './mosaico.js';

export const FAMILIAS_DE_DESENHO = { editorial, atelier, mosaico, essencial };

export const familiaDe = (nome) => FAMILIAS_DE_DESENHO[nome] ?? null;
