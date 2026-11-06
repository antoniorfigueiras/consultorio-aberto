'use client';

import { useEffect } from 'react';
import { daProfissao } from '@/lib/pedido/profissao';

/**
 * Os campos que dependem da profissão num formulário feito no servidor (a ferramenta grátis do consentimento): os
 * exemplos do título e da cédula e o teclado da cédula mudam com a profissão escolhida (lib/pedido/profissao.js), como no
 * /comecar. Só algarismos na psicologia e na fisioterapia; com letras na nutrição (1234N) e na terapia da fala
 * (C-123456789). grupo, titulo e cedula: os ids da profissão e dos dois campos.
 */
export default function CamposDaProfissao({ grupo, titulo, cedula }) {
  useEffect(() => {
    const profissao = document.getElementById(grupo);
    const campoTitulo = document.getElementById(titulo);
    const campoCedula = document.getElementById(cedula);
    if (!profissao || !campoTitulo || !campoCedula) return undefined;
    const ajustar = () => {
      const { exemploTitulo, cedula: formato } = daProfissao(profissao.value);
      campoTitulo.placeholder = `Por exemplo, ${exemploTitulo}`;
      campoCedula.placeholder = `Por exemplo, ${formato.exemplo}`;
      campoCedula.inputMode = formato.numerica ? 'numeric' : 'text';
    };
    ajustar();
    profissao.addEventListener('change', ajustar);
    return () => profissao.removeEventListener('change', ajustar);
  }, [grupo, titulo, cedula]);

  return null;
}
