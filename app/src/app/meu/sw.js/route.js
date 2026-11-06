import { respostaServiceWorker } from '@/lib/base/pwa';

// Service worker da app "O meu consultório": a página sem ligação e as notificações (o resumo da semana e os lembretes)
export function GET() {
  return respostaServiceWorker({ cache: 'meu-consultorio-v1', semLigacao: '/meu/sem-ligacao', inicio: '/meu/', notificacoes: true });
}
