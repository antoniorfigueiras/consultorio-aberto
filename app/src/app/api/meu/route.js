import { FORMAS_DE_MARCAR, formaDeMarcar, normalizarAgenda, pessoasDaAgenda } from '@/lib/agenda/agenda';
import { atualizarCliente } from '@/lib/base/bd';
import { normalizarAviso, normalizarHorarios } from '@/lib/agenda/disponibilidade';
import { republicarSePublicado } from '@/lib/sites/publicar';
import { clienteDaSessao, naoAutorizado } from '@/lib/acesso/sessao';

const VAGAS = ['sim', 'poucas', 'nao', 'oculto'];
const REDE = ['sim', 'nao'];

const invalido = (erro) => Response.json({ ok: false, erro }, { status: 400 });

// O que a app mostra depois de guardar
const estadoDaApp = (dados) => ({
  vagas: dados.vagas,
  rede: dados.rede,
  diretorio: dados.diretorio ?? 'sim',
  vagasAtualizadoEm: dados.vagasAtualizadoEm ?? '',
  horariosLivres: dados.horariosLivres ?? [],
  aviso: dados.aviso ?? null,
  formaDeMarcar: formaDeMarcar(dados),
  marcacaoOnline: dados.marcacaoOnline ?? '',
  agenda: dados.agenda ?? null,
});

// O cliente muda na app "O meu consultório" as vagas, a rede, o diretório, os horários livres, a agenda ou o aviso no site
export async function PATCH(pedido) {
  const cliente = await clienteDaSessao();
  if (!cliente) return naoAutorizado();

  const corpo = await pedido.json().catch(() => ({}));
  const dados = { ...cliente.dados };

  if (corpo.vagas !== undefined) {
    if (!VAGAS.includes(corpo.vagas)) return invalido('Opção de vagas inválida.');
    if (corpo.vagas !== dados.vagas) dados.vagas = corpo.vagas;
    // Mudar, ou confirmar que continua igual: o diretório e os lembretes sabem que as vagas estão em dia
    dados.vagasAtualizadoEm = new Date().toISOString();
  }
  if (corpo.rede !== undefined) {
    if (!REDE.includes(corpo.rede)) return invalido('Opção de rede inválida.');
    dados.rede = corpo.rede;
  }
  if (corpo.diretorio !== undefined) {
    if (!REDE.includes(corpo.diretorio)) return invalido('Opção de diretório inválida.');
    dados.diretorio = corpo.diretorio;
  }
  if (corpo.horariosLivres !== undefined) {
    const { horarios, erro } = normalizarHorarios(corpo.horariosLivres);
    if (erro) return invalido(erro);
    dados.horariosLivres = horarios;
  }
  // A agenda (lib/agenda/agenda.js): o link da agenda online, a forma de marcar e o horário de cada um
  if (corpo.marcacaoOnline !== undefined) {
    const link = String(corpo.marcacaoOnline ?? '').trim();
    if (link && (link.length > 500 || !/^https?:\/\/\S+\.\S+$/.test(link))) return invalido('O link da agenda online tem de começar por https://.');
    dados.marcacaoOnline = link;
  }
  if (corpo.formaDeMarcar !== undefined) {
    if (!FORMAS_DE_MARCAR.includes(corpo.formaDeMarcar)) return invalido('Forma de marcar inválida.');
    if (corpo.formaDeMarcar === 'link' && !dados.marcacaoOnline) return invalido('Escreve o link da tua agenda online.');
    dados.formaDeMarcar = corpo.formaDeMarcar;
  }
  if (corpo.agenda !== undefined) {
    const { agenda, erro } = normalizarAgenda(corpo.agenda, pessoasDaAgenda(dados));
    if (erro) return invalido(erro);
    dados.agenda = agenda;
  }
  // null tira o aviso
  if (corpo.aviso !== undefined) {
    if (corpo.aviso === null) {
      delete dados.aviso;
    } else {
      const { aviso, erro } = normalizarAviso(corpo.aviso);
      if (erro) return invalido(erro);
      dados.aviso = aviso;
    }
  }

  let atualizado = atualizarCliente(cliente.id, { slug: cliente.slug, dados });

  try {
    atualizado = await republicarSePublicado(atualizado);
  } catch {
    return Response.json({ ok: false, erro: 'Ficou guardado, mas o site não foi atualizado. Avisa-nos.' }, { status: 500 });
  }

  return Response.json({ ok: true, ...estadoDaApp(atualizado.dados) });
}
