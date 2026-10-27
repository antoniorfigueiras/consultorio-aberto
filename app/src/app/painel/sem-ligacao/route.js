import { respostaSemLigacao } from '@/lib/pwa';

export function GET() {
  return respostaSemLigacao({ app: 'Painel', texto: 'Para veres os pedidos, precisas de rede.', voltar: '/painel/' });
}
