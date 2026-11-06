import { RESPOSTAS_INICIAIS, dadosDoAssistente, erroDoPasso } from '../pedido/assistente';
import { paginaParaImprimir } from '../documentos/imprimir';
import { juntarTelefone } from '../pedido/telefone';

// A ferramenta grátis do consentimento informado (/consentimento-informado), para atrair profissionais, como a calculadora:
// o consentimento informado e o contrato terapêutico que os clientes têm na app, preenchidos com o que se escreve no
// formulário, com os textos da profissão escolhida. Não guarda nada: o documento monta-se no momento e vai direto para o browser.
export const DOCUMENTOS_GRATIS = { consentimento: 'Consentimento informado', contrato: 'Contrato terapêutico' };

// Os passos do assistente com os dados destes documentos: as regras são as mesmas
const PASSOS = ['profissao', 'nome', 'titulo', 'cedula', 'onde', 'consulta', 'contactos'];
const CAMPOS = ['profissao', 'nome', 'titulo', 'cedula', 'onde', 'cidade', 'morada', 'duracao', 'preco', 'telefone', 'email'];

// O que dizer quando falta um passo (o formulário volta com ?erro=<passo>)
export const ERROS_DO_FORMULARIO = {
  profissao: 'Escolhe a tua profissão.',
  nome: 'Escreve o teu nome.',
  titulo: 'Escreve como te apresentas, por exemplo Psicóloga clínica ou Nutricionista. Na fisioterapia, o título diz sempre «Fisioterapeuta».',
  cedula: 'Escreve o número da tua cédula profissional, como está no cartão da Ordem ou da ACSS: por exemplo, 12345 na psicologia ou 1234N na nutrição.',
  onde: 'Escolhe onde dás consultas e, se tiveres consultório, escreve a cidade.',
  consulta: 'Escreve a duração da consulta em minutos e o preço em euros, só com algarismos (por exemplo, 55 ou 47,50).',
  contactos: 'Escreve um telefone completo (em Portugal, 9 algarismos, a começar por 2, 3 ou 9) e um email válido.',
};

/** Lê o formulário (FormData). Devolve { respostas } ou { passo } do primeiro campo por corrigir. */
export function lerFormulario(formulario) {
  const respostas = { ...RESPOSTAS_INICIAIS, mesmoWhatsapp: true };
  for (const campo of CAMPOS) respostas[campo] = String(formulario.get(campo) ?? '').slice(0, 300);
  // O indicativo vem na lista ao lado do número (componentes/comuns/CampoTelefone.js): fica junto, como se guarda
  respostas.telefone = juntarTelefone(String(formulario.get('indicativo') ?? ''), respostas.telefone);
  const passo = PASSOS.find((nome) => erroDoPasso(nome, respostas));
  return passo ? { passo } : { respostas };
}

/**
 * O documento pronto a imprimir ou a guardar em PDF, como o da app, com o botão Voltar a levar ao formulário. Edita-se
 * e formata-se com a barra, mas não se guarda: guardar as mudanças é para quem tem o serviço.
 */
export const documentoGratis = (peca, respostas, origem) =>
  paginaParaImprimir(peca, { slug: '', dados: dadosDoAssistente(respostas) }, { origem, voltar: '/consentimento-informado', edicao: 'gratis' });
