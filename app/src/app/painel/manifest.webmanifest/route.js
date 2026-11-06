import { respostaManifesto } from '@/lib/base/pwa';

// Manifesto do painel: a tua app no telemóvel para veres os pedidos e receberes notificações
export function GET() {
  return respostaManifesto({
    nome: 'Consultório Aberto · Painel',
    nomeCurto: 'Painel',
    descricao: 'Pedidos e sites dos clientes do Consultório Aberto.',
    pasta: '/painel/',
  });
}
