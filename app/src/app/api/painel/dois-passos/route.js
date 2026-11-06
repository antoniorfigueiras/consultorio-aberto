import { cookies } from 'next/headers';
import QRCode from 'qrcode';
import {
  comecarApp,
  confirmarApp,
  desligarApp,
  estadoDosDoisPassos,
  guardarChaveDoPainelVerificada,
  novosCodigosDeRecuperacao,
  opcoesDeChaveDoPainel,
} from '@/lib/acesso/doisPassos';
import { COOKIE_DESAFIO, guardarDesafio, tirarDesafio } from '@/lib/acesso/passkeys';
import { eAdmin, naoAutorizado } from '@/lib/acesso/sessao';
import { apagarChaveDoPainel, chavesDoPainel } from '@/lib/base/bd';

// As definições do painel com dois passos (componentes/painel/DoisPassos.js, lib/acesso/doisPassos.js)
const estado = () => ({
  ...estadoDosDoisPassos(),
  lista: chavesDoPainel().map(({ id, descricao, criadaEm, usadaEm }) => ({ id, descricao, criadaEm, usadaEm })),
});

// Os códigos de recuperação nascem com a primeira forma ativa, e só se mostram essa vez
const comCodigos = (antes) => (antes.chaves === 0 && !antes.app ? { codigos: novosCodigosDeRecuperacao() } : {});

export async function GET() {
  if (!(await eAdmin())) return naoAutorizado();
  return Response.json({ ok: true, estado: estado() });
}

export async function POST(pedido) {
  if (!(await eAdmin())) return naoAutorizado();
  const corpo = await pedido.json().catch(() => ({}));
  const antes = estadoDosDoisPassos();

  switch (corpo.acao) {
    case 'chave-opcoes': {
      const opcoes = await opcoesDeChaveDoPainel();
      const resposta = Response.json({ ok: true, opcoes });
      resposta.headers.append('set-cookie', `${COOKIE_DESAFIO}=${guardarDesafio(opcoes.challenge)}; Path=/api/painel; HttpOnly; SameSite=Strict; Max-Age=300${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`);
      return resposta;
    }
    case 'chave-guardar': {
      const desafio = tirarDesafio((await cookies()).get(COOKIE_DESAFIO)?.value);
      if (!desafio || !(await guardarChaveDoPainelVerificada(corpo.resposta, desafio.desafio, pedido.headers.get('user-agent')))) {
        return Response.json({ ok: false, erro: 'Não foi possível ativar. Tenta outra vez.' }, { status: 400 });
      }
      return Response.json({ ok: true, ...comCodigos(antes), estado: estado() });
    }
    case 'chave-apagar':
      apagarChaveDoPainel(corpo.id);
      return Response.json({ ok: true, estado: estado() });
    case 'app-comecar': {
      const { segredo, endereco } = comecarApp();
      const qr = await QRCode.toString(endereco, { type: 'svg', margin: 1, errorCorrectionLevel: 'M' });
      return Response.json({ ok: true, segredo: segredo.match(/.{1,4}/g).join(' '), qr });
    }
    case 'app-confirmar':
      if (!confirmarApp(corpo.codigo)) return Response.json({ ok: false, erro: 'O código não está certo. Escreve o que a app mostra agora.' }, { status: 400 });
      return Response.json({ ok: true, ...comCodigos(antes), estado: estado() });
    case 'app-desligar':
      desligarApp();
      return Response.json({ ok: true, estado: estado() });
    case 'recuperacao-novos':
      return Response.json({ ok: true, codigos: novosCodigosDeRecuperacao(), estado: estado() });
    default:
      return Response.json({ ok: false, erro: 'Ação desconhecida.' }, { status: 400 });
  }
}
