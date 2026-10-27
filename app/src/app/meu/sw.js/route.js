import { respostaServiceWorker } from '@/lib/pwa';

// Service worker da app "O meu consultório". Mudar as vagas precisa sempre de ligação, por isso só guarda a página sem ligação.
export function GET() {
  return respostaServiceWorker({ cache: 'meu-consultorio-v1', semLigacao: '/meu/sem-ligacao', inicio: '/meu/' });
}
