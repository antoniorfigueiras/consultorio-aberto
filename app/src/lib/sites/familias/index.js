// As famílias de desenho que já existem. Cada uma: { nome, titulo, palavras, preload, letras, licencas, ritmo,
// cabecalho(ctx, opcoes), renderizar(ctx) }. As que faltam (Atelier, Mosaico) entram aqui quando estiverem prontas.
import editorial from './editorial.js';

export const FAMILIAS_DE_DESENHO = { editorial };

export const familiaDe = (nome) => FAMILIAS_DE_DESENHO[nome] ?? null;
