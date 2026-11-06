'use client';

import { useEffect } from 'react';
import { erroDoCampo } from '@/lib/pedido/assistente';

/**
 * Verificação ao vivo de um formulário feito no servidor, com as regras de erroDoCampo (lib/pedido/assistente.js), as mesmas do
 * servidor. Sem JavaScript, o formulário continua a funcionar e o servidor diz o que falta.
 *
 * Verifica os campos que têm, no HTML, o lugar da mensagem: <p class="campo__erro" id="<id do campo>-erro" hidden>. Não
 * ralha enquanto se escreve pela primeira vez: o erro aparece ao sair do campo e, a partir daí, atualiza-se a cada tecla
 * e desaparece logo que o campo fica certo. Um campo certo ganha um visto (data-certo). Ao enviar com erros, não envia:
 * mostra-os todos e leva ao primeiro.
 */
export default function VerificarFormulario({ formulario }) {
  useEffect(() => {
    const elemento = document.getElementById(formulario);
    if (!elemento) return undefined;
    // As mensagens passam a ser estas, em vez das do browser
    elemento.noValidate = true;

    const verificados = () => [...elemento.querySelectorAll('input[name][id], select[name][id]')].filter((campo) => document.getElementById(`${campo.id}-erro`));
    const valores = () => Object.fromEntries(new FormData(elemento));
    // Os campos de onde já se saiu (ou que já mostraram um erro): esses verificam-se a cada tecla
    const visitados = new Set();

    // Todos os campos: os visitados com o erro, se houver; o visto em todos os que estão certos e escritos.
    // Também serve para os campos que dependem de outros (a cidade só é obrigatória com consultório).
    const atualizar = () => {
      const agora = valores();
      for (const campo of verificados()) {
        const erro = erroDoCampo(campo.name, agora);
        const visivel = visitados.has(campo.name) ? erro : '';
        const mensagem = document.getElementById(`${campo.id}-erro`);
        mensagem.textContent = visivel;
        mensagem.hidden = !visivel;
        if (visivel) campo.setAttribute('aria-invalid', 'true');
        else campo.removeAttribute('aria-invalid');
        campo.toggleAttribute('data-certo', !erro && campo.value.trim() !== '');
      }
    };

    const aoSair = (evento) => {
      const campo = evento.target;
      if (!verificados().includes(campo)) return;
      // Um campo obrigatório por onde só se passou fica para o fim: só conta depois de se escrever nele
      if (campo.value.trim() === '' && !visitados.has(campo.name)) return;
      visitados.add(campo.name);
      atualizar();
    };

    const aoEnviar = (evento) => {
      const agora = valores();
      const comErro = verificados().filter((campo) => erroDoCampo(campo.name, agora));
      if (!comErro.length) return;
      evento.preventDefault();
      for (const campo of verificados()) visitados.add(campo.name);
      atualizar();
      comErro[0].focus();
    };

    // O que já vem escrito (o que o browser lembrou, componentes/publico/LembrarDados.js) já foi escrito antes: verifica-se logo.
    // Quando outro código mexe no formulário todo (repor ou Esquecer), o aviso vem do próprio formulário.
    const comoVisitados = () => {
      visitados.clear();
      for (const campo of verificados()) if (campo.value.trim()) visitados.add(campo.name);
    };
    const aoMudar = (evento) => {
      if (evento.target === elemento) comoVisitados();
      atualizar();
    };

    comoVisitados();
    atualizar();
    elemento.addEventListener('input', aoMudar);
    elemento.addEventListener('change', aoMudar);
    elemento.addEventListener('focusout', aoSair);
    elemento.addEventListener('submit', aoEnviar);
    return () => {
      elemento.removeEventListener('input', aoMudar);
      elemento.removeEventListener('change', aoMudar);
      elemento.removeEventListener('focusout', aoSair);
      elemento.removeEventListener('submit', aoEnviar);
    };
  }, [formulario]);

  return null;
}
