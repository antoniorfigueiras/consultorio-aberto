import { respostaManifesto } from '@/lib/base/pwa';

// Manifesto da PWA "O meu consultório": a app do profissional para mudar as vagas
export function GET() {
  return respostaManifesto({
    nome: 'O meu consultório',
    nomeCurto: 'Consultório',
    descricao: 'Muda as tuas vagas e gere o teu site do Consultório Aberto.',
    pasta: '/meu/',
  });
}
