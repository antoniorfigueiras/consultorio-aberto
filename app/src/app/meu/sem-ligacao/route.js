import { respostaSemLigacao } from '@/lib/pwa';

export function GET() {
  return respostaSemLigacao({ app: 'O meu consultório', texto: 'Para mudares as tuas vagas, precisas de rede.', voltar: '/meu/' });
}
