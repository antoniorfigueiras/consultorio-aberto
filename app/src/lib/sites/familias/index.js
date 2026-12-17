// As famílias de desenho que já existem. Cada uma: { nome, preload, letras, licencas, ritmo,
// cabecalho(ctx, opcoes), renderizar(ctx) }. Como se apresentam nas propostas: identidade/propostas.js (APRESENTACAO).
import atelier from './atelier.js';
import caderno from './caderno.js';
import editorial from './editorial.js';
import essencial from './essencial.js';
import indice from './indice.js';
import lado from './lado.js';
import mosaico from './mosaico.js';
import sala from './sala.js';
import tarde from './tarde.js';

// A Lado, a Tarde, a Índice e a Sala são exclusivas da psicologia (identidade/propostas.js, EXCLUSIVAS; noutra profissão, o site passa para a família
// que a substitui: identidade/index.js, comFamiliaQueServe)
export const FAMILIAS_DE_DESENHO = { editorial, atelier, mosaico, essencial, caderno, lado, tarde, indice, sala };

export const familiaDe = (nome) => FAMILIAS_DE_DESENHO[nome] ?? null;
