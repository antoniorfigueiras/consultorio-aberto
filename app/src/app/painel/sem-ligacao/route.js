import { respostaSemLigacao } from '@/lib/base/pwa';

export function GET() {
  return respostaSemLigacao({ app: 'Painel', texto: 'Para veres os pedidos, precisas de rede.', voltar: '/painel/' });
}
