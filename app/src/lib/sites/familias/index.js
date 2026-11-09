// As famílias de desenho que já existem. Cada uma: { nome, preload, letras, licencas, ritmo,
// cabecalho(ctx, opcoes), renderizar(ctx) }. Como se apresentam nas propostas: identidade/propostas.js (APRESENTACAO).
import atelier from './atelier.js';
import caderno from './caderno.js';
import editorial from './editorial.js';
import essencial from './essencial.js';
import mosaico from './mosaico.js';
import sala from './sala.js';

// A Sala é exclusiva da psicologia (identidade/propostas.js, EXCLUSIVAS; noutra profissão, o site passa para a família
// que a substitui: identidade/index.js, comFamiliaQueServe)
export const FAMILIAS_DE_DESENHO = { editorial, atelier, mosaico, essencial, caderno, sala };

export const familiaDe = (nome) => FAMILIAS_DE_DESENHO[nome] ?? null;
