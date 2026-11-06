import { listaDeLancamento } from '@/lib/base/bd';
import { colegasConvidados, filaDoLancamento, profissoesDaLista } from '@/lib/publico/lancamento';
import { eAdmin, naoAutorizado } from '@/lib/acesso/sessao';

// Entre aspas, com as aspas de dentro dobradas: abre bem no Excel e no Google Sheets
const celula = (valor) => `"${String(valor ?? '').replace(/"/g, '""')}"`;

// A lista de lançamento em CSV (no painel), por exemplo para a passares para outro serviço de email
export async function GET() {
  if (!(await eAdmin())) return naoAutorizado();
  const nomes = profissoesDaLista();
  const lista = listaDeLancamento();
  const lugares = new Map(filaDoLancamento().map((inscrito) => [inscrito.id, inscrito.lugar]));
  const colegas = colegasConvidados(lista);
  const linhas = [
    ['email', 'profissao', 'clinica', 'origem', 'inscrito_em', 'confirmado_em', 'avisado_em', 'lugar_na_fila', 'colegas_que_trouxe'],
    ...lista.map((inscrito) => [
      inscrito.email, nomes[inscrito.profissao] ?? inscrito.profissao, inscrito.clinica ? 'sim' : '', inscrito.origem, inscrito.criadoEm, inscrito.confirmadoEm, inscrito.avisadoEm,
      lugares.get(inscrito.id) ?? '', colegas.get(inscrito.id) ?? 0,
    ]),
  ];
  // O BOM no início faz o Excel ler os acentos como UTF-8
  return new Response(`﻿${linhas.map((linha) => linha.map(celula).join(',')).join('\r\n')}\r\n`, {
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': 'attachment; filename="lista-de-lancamento.csv"',
      'cache-control': 'no-store',
    },
  });
}
