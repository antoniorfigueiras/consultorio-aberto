import { respostaServiceWorker } from '@/lib/base/pwa';

// Service worker do painel: a página sem ligação e as notificações de pedidos novos
export function GET() {
  return respostaServiceWorker({ cache: 'painel-v1', semLigacao: '/painel/sem-ligacao', inicio: '/painel/', notificacoes: true });
}
