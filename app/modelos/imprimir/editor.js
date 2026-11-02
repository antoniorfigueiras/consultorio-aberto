// A barra de formatação dos documentos para imprimir (lib/imprimir.js, barraDeFormatacao): negrito, itálico, sublinhado,
// título e texto, listas, desfazer e refazer, com os comandos de edição do próprio browser.
// Na app dos clientes (data-guardar), as mudanças guardam-se sozinhas na conta do cliente, um segundo depois de se
// parar de escrever, e o "Repor o texto original" apaga a versão guardada. Na ferramenta grátis não se guarda nada:
// o browser avisa antes de sair com mudanças que ainda não se imprimiram, e o "Repor" volta ao texto do início.
(() => {
  const barra = document.querySelector('[data-editor]');
  const folhas = document.querySelector('.folhas[contenteditable]');
  if (!barra || !folhas) return;
  const estado = barra.querySelector('.editor__estado');
  const repor = barra.querySelector('[data-repor]');
  const guardar = barra.dataset.guardar;
  const inicial = folhas.innerHTML;
  let porImprimir = false;
  let espera = null;

  // Etiquetas (<b>, <i>...) em vez de estilos soltos: é o que a limpeza do servidor deixa passar
  document.execCommand('styleWithCSS', false, false);
  if (barra.hasAttribute('data-editado')) repor.hidden = false;

  // Os botões mostram se o texto onde está o cursor já está a negrito, numa lista...
  const atualizar = () => {
    for (const botao of barra.querySelectorAll('[aria-pressed]')) {
      let ligado = false;
      try {
        ligado = document.queryCommandState(botao.dataset.comando);
      } catch {}
      botao.setAttribute('aria-pressed', String(ligado));
    }
  };
  document.addEventListener('selectionchange', () => {
    if (folhas.contains(document.getSelection()?.anchorNode ?? null)) atualizar();
  });

  async function enviar(metodo, corpo) {
    const resposta = await fetch(guardar, { method: metodo, headers: { 'content-type': 'application/json' }, body: corpo && JSON.stringify(corpo) });
    if (!resposta.ok) throw new Error(String(resposta.status));
  }

  async function guardarAgora() {
    espera = null;
    estado.textContent = 'A guardar…';
    try {
      await enviar('PUT', { html: folhas.innerHTML, membro: barra.dataset.membro ?? '' });
      estado.textContent = 'Guardado';
    } catch {
      estado.textContent = 'Não foi possível guardar. Volta a tentar daqui a pouco.';
    }
  }

  const mudou = () => {
    repor.hidden = false;
    if (guardar) {
      estado.textContent = '';
      clearTimeout(espera);
      espera = setTimeout(guardarAgora, 1000);
    } else {
      porImprimir = true;
    }
  };
  folhas.addEventListener('input', mudou);

  // Os botões não tiram o cursor do texto (mousedown), e o comando aplica-se ao que está escolhido
  barra.addEventListener('mousedown', (evento) => {
    if (evento.target.closest('.editor__botao')) evento.preventDefault();
  });
  barra.addEventListener('click', async (evento) => {
    const botao = evento.target.closest('.editor__botao');
    if (botao) {
      if (!folhas.contains(document.getSelection()?.anchorNode ?? null)) folhas.focus();
      const valor = botao.dataset.valor;
      document.execCommand(botao.dataset.comando, false, valor ? `<${valor}>` : null);
      atualizar();
      mudou();
      return;
    }
    if (!evento.target.closest('[data-repor]')) return;
    if (!window.confirm('Voltar ao texto original? Perdes as mudanças que fizeste neste documento.')) return;
    if (guardar) {
      clearTimeout(espera);
      try {
        await enviar('DELETE', { membro: barra.dataset.membro ?? '' });
        window.location.reload();
      } catch {
        estado.textContent = 'Não foi possível repor. Volta a tentar daqui a pouco.';
      }
      return;
    }
    folhas.innerHTML = inicial;
    porImprimir = false;
    repor.hidden = true;
  });

  // Na app: o que ficou por guardar segue antes de sair. Na versão grátis: aviso, se houver mudanças por imprimir.
  window.addEventListener('beforeunload', (evento) => {
    if (guardar && espera) {
      clearTimeout(espera);
      navigator.sendBeacon?.(guardar, new Blob([JSON.stringify({ html: folhas.innerHTML, membro: barra.dataset.membro ?? '' })], { type: 'application/json' }));
    } else if (!guardar && porImprimir) {
      evento.preventDefault();
      evento.returnValue = '';
    }
  });
  window.addEventListener('afterprint', () => {
    porImprimir = false;
  });
})();
