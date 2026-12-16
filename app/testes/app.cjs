// A app «O meu consultório» num browser a sério, no tamanho de um telemóvel (componentes/app/MeuConsultorio.js): as
// cinco partes na barra de baixo, o endereço (#horario, o nome antigo #vagas e as secções, como #t-seguranca), as vagas
// guardadas sozinhas (também ao sair da app), a confirmação das vagas, o diretório, a gaveta e as larguras.
const path = require('node:path');
const { APP, PORTA, abrirBaseDeDados, arrancarApp, entrarComoCliente, entrarNoPainel, esperar, esperarPor, executar, fazerPedido, publicar, verificar } = require('./ajudas.cjs');
const { abrirNavegador } = require(path.join(APP, '..', 'marketing', 'fonte', 'navegador.cjs'));

const LARGURA = 390;
const ALTURA = 844;

executar(async () => {
  const app = await arrancarApp();
  let base;
  let nav;
  try {
    await fazerPedido({ nome: 'Ana App', email: 'ana@app.test' });
    const admin = await entrarNoPainel();
    base = abrirBaseDeDados(app);
    const ana = base.cliente('Ana App');
    await publicar(admin, ana.id);
    const sessao = await entrarComoCliente(admin, ana.id);
    const dados = () => base.cliente('Ana App').dados;

    nav = await abrirNavegador();
    const LOCAL = `http://localhost:${PORTA}`;
    const [nome, valor] = sessao.split('=');
    await nav.pedir('Network.setCookie', { name: nome, value: valor, domain: 'localhost', path: '/' });
    const abrir = async (caminho) => {
      await nav.abrir(`${LOCAL}${caminho}`, { largura: LARGURA, altura: ALTURA, movel: true });
      await esperar(700);
    };
    const avaliar = (codigo) => nav.avaliar(codigo);
    const tocar = (seletor) => avaliar(`document.querySelector(${JSON.stringify(seletor)}).click()`);
    const tecla = async (key, code, windowsVirtualKeyCode) => {
      await nav.pedir('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode });
      await nav.pedir('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode });
    };
    const abaAberta = () => avaliar(`document.querySelector('.m-barra [role=tab][aria-selected=true]')?.id ?? ''`);
    const partesAVista = () => avaliar(`[...document.querySelectorAll('[role=tabpanel]')].filter((p) => !p.hidden).map((p) => p.id).join(',')`);
    const recado = () => avaliar(`document.querySelector('.m-recado--ve')?.textContent ?? ''`);
    const sobra = () => avaliar(`document.documentElement.scrollWidth - window.innerWidth`);

    // ---------- As cinco partes ----------
    await abrir('/meu/');
    const nomes = await avaliar(`[...document.querySelectorAll('.m-barra [role=tab]')].map((b) => b.textContent.trim()).join('|')`);
    verificar('a barra tem as cinco partes', nomes === 'Hoje|Horário|O site|Divulgar|Mais', nomes);
    const saudacao = await avaliar(`document.querySelector('#t-hoje')?.textContent ?? ''`);
    verificar('abre no «Hoje», com a saudação da hora', (await abaAberta()) === 'aba-hoje' && (await partesAVista()) === 'painel-hoje' && /^(Bom dia|Boa tarde|Boa noite), Ana$/.test(saudacao), saudacao);
    const barra = await avaliar(`(() => { const r = document.querySelector('.m-barra').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right), Math.round(r.bottom)].join(','); })()`);
    verificar('a barra fica no fundo do ecrã, de lado a lado', barra === `0,${LARGURA},${ALTURA}`, barra);

    await tocar('#aba-horario');
    await esperar(300);
    verificar('tocar em «Horário» abre o horário e põe #horario no endereço', (await abaAberta()) === 'aba-horario' && (await partesAVista()) === 'painel-horario' && (await avaliar('location.hash')) === '#horario');
    await avaliar(`document.querySelector('#aba-horario').focus()`);
    await tecla('ArrowRight', 'ArrowRight', 39);
    await esperar(300);
    verificar('a seta para a direita passa a «O site», com o foco na aba', (await abaAberta()) === 'aba-site' && (await avaliar('document.activeElement.id')) === 'aba-site');
    await tecla('ArrowLeft', 'ArrowLeft', 37);
    await tecla('ArrowLeft', 'ArrowLeft', 37);
    await tecla('ArrowLeft', 'ArrowLeft', 37);
    await esperar(300);
    verificar('e a da esquerda dá a volta, do «Hoje» para o «Mais»', (await abaAberta()) === 'aba-mais');
    await tocar('#aba-hoje');
    await esperar(300);
    verificar('voltar ao «Hoje» tira a parte do endereço', (await abaAberta()) === 'aba-hoje' && (await avaliar('location.hash')) === '' && (await avaliar('location.pathname')) === '/meu/');

    // ---------- O endereço ----------
    await abrir('/meu/#divulgar');
    verificar('/meu/#divulgar abre o «Divulgar»', (await abaAberta()) === 'aba-divulgar' && (await partesAVista()) === 'painel-divulgar');
    await abrir('/meu/#vagas');
    verificar('o nome antigo, #vagas, abre o «Hoje»', (await abaAberta()) === 'aba-hoje');
    await abrir('/meu/#t-seguranca');
    await esperar(300);
    // (O «|| 0»: mesmo no topo, o arredondamento dá -0, que o browser não devolve como número)
    const seguranca = await avaliar(`Math.round(document.getElementById('t-seguranca')?.getBoundingClientRect().top ?? -1) || 0`);
    verificar('uma secção (#t-seguranca, das notificações) abre a parte onde está, com ela à vista', (await abaAberta()) === 'aba-mais' && seguranca >= 0 && seguranca < ALTURA / 2, String(seguranca));
    await avaliar(`location.hash = 'horario'`);
    await esperar(300);
    verificar('mudar o endereço com a app aberta também muda de parte', (await abaAberta()) === 'aba-horario');

    // ---------- As larguras ----------
    await abrir('/meu/');
    for (const id of ['hoje', 'horario', 'site', 'divulgar', 'mais']) {
      await tocar(`#aba-${id}`);
      await esperar(500);
      const aMais = await sobra();
      verificar(`«${id}» cabe nos ${LARGURA} px, sem deslizar para o lado`, aMais <= 0, `${aMais} px a mais`);
    }

    // ---------- As vagas ----------
    await abrir('/meu/');
    await tocar('.m-vagas [data-vagas="poucas"]');
    await esperar(150);
    verificar('tocar em «Poucas vagas» muda logo a porta e o que ela diz do site', (await avaliar(`document.querySelector('.m-cena').dataset.vagas`)) === 'poucas' && (await avaliar(`document.querySelector('.m-porta-texto').textContent`)).includes('O site diz «Poucas vagas»'));
    await esperarPor(() => dados().vagas === 'poucas', 4000);
    verificar('e guarda sozinho, sem botão', dados().vagas === 'poucas', dados().vagas);
    await esperarPor(async () => (await recado()).includes('Guardado'), 3000);
    verificar('com o recado «Guardado. O teu site já mostra isto.»', (await recado()) === 'Guardado. O teu site já mostra isto.', await recado());
    // Três toques seguidos: só conta o último, e guarda-se uma vez
    await tocar('.m-vagas [data-vagas="nao"]');
    await tocar('.m-vagas [data-vagas="sim"]');
    await tocar('.m-vagas [data-vagas="nao"]');
    await esperar(1800);
    verificar('três toques seguidos: fica o último', dados().vagas === 'nao' && (await avaliar(`document.querySelector('.m-cena').dataset.vagas`)) === 'nao');
    // Mudar e sair logo da app: guarda na mesma
    await tocar('.m-vagas [data-vagas="sim"]');
    await nav.abrir(`${LOCAL}/meu/entrar`, { largura: LARGURA, altura: ALTURA, movel: true });
    await esperarPor(() => dados().vagas === 'sim', 4000);
    verificar('mudar as vagas e sair logo da app também guarda', dados().vagas === 'sim', dados().vagas);

    // ---------- «Continuam certas?» ----------
    base.bd.prepare("UPDATE clientes SET dados = json_set(dados, '$.vagasAtualizadoEm', '2020-01-01T00:00:00.000Z') WHERE id = ?").run(ana.id);
    await abrir('/meu/');
    verificar('passado muito tempo, o «Hoje» pergunta se as vagas continuam certas, com um ponto na barra', (await avaliar(`Boolean(document.querySelector('.m-confirmar'))`)) && (await avaliar(`Boolean(document.querySelector('#aba-hoje .m-barra__ponto'))`)));
    await avaliar(`[...document.querySelectorAll('.m-confirmar button')].find((b) => b.textContent.includes('Sim, continuam certas')).click()`);
    await esperarPor(() => dados().vagasAtualizadoEm > '2026-01-01', 4000);
    await esperar(900);
    verificar('«Sim, continuam certas» guarda a data de hoje e o cartão sai', dados().vagasAtualizadoEm.slice(0, 4) >= '2026' && !(await avaliar(`Boolean(document.querySelector('.m-confirmar'))`)) && !(await avaliar(`Boolean(document.querySelector('.m-barra__ponto'))`)));

    // ---------- O diretório ----------
    await abrir('/meu/#divulgar');
    const interruptor = 'button[role=switch][aria-labelledby="r-diretorio"]';
    verificar('no «Divulgar», o diretório está ligado e o cartão mostra-se como os pacientes o veem', (await avaliar(`document.querySelector('${interruptor}').getAttribute('aria-checked')`)) === 'true' && (await avaliar(`document.querySelector('.m-anuncio .colega')?.textContent ?? ''`)).includes('Ana App'));
    await tocar(interruptor);
    await esperarPor(() => dados().diretorio === 'nao', 4000);
    await esperar(200);
    verificar('desligar tira-a do diretório, e o cartão fica apagado', dados().diretorio === 'nao' && (await avaliar(`Boolean(document.querySelector('.m-anuncio--fora'))`)));
    await tocar(interruptor);
    await esperarPor(() => dados().diretorio === 'sim', 4000);
    verificar('voltar a ligar põe-na outra vez', dados().diretorio === 'sim');
    const papeis = await avaliar(`[...document.querySelectorAll('.m-papel')].map((a) => a.getAttribute('href')).join(',')`);
    verificar('os cartões e o cartaz levam à página de imprimir', papeis === '/meu/imprimir/cartoes,/meu/imprimir/cartao-grafica,/meu/imprimir/cartaz-qr', papeis);
    const qr = await avaliar(`document.querySelector('.m-cartaz__qr svg')?.outerHTML.length ?? 0`);
    verificar('o cartaz em pequeno leva o código QR verdadeiro', qr > 500, String(qr));

    // ---------- A gaveta ----------
    await abrir('/meu/#site');
    // Uma parte com texto para escrever (o aspeto e as fotografias escolhem-se com toques)
    const parte = await avaliar(`(() => {
      const botao = [...document.querySelectorAll('section[aria-labelledby="t-editar"] button.m-linha')].find((b) => !/aspeto|fotografias/i.test(b.querySelector('strong').textContent));
      botao.focus();
      botao.click();
      return botao.querySelector('strong').textContent;
    })()`);
    await esperar(700);
    const gaveta = await avaliar(`(() => { const d = document.querySelector('.m-gaveta [role=dialog]'); return d ? [d.getAttribute('aria-modal'), d.contains(document.activeElement), document.documentElement.classList.contains('m-com-gaveta'), document.querySelector('.m-app').inert].join(',') : ''; })()`);
    verificar('tocar numa parte do site abre-a numa gaveta, com o foco lá dentro e a app por trás parada', gaveta === 'true,true,true,true', `${parte} | ${gaveta}`);
    const editor = await avaliar(`[document.querySelector('.m-gaveta__titulo')?.textContent, document.querySelectorAll('.m-gaveta input:not([type=hidden]), .m-gaveta textarea').length].join(' | ')`);
    verificar('a gaveta traz o editor dessa parte, com o título dela', editor.startsWith(`${parte} | `) && !editor.endsWith('| 0'), editor);
    await tecla('Escape', 'Escape', 27);
    await esperar(700);
    const fechada = await avaliar(`[Boolean(document.querySelector('.m-gaveta')), document.documentElement.classList.contains('m-com-gaveta'), document.querySelector('.m-app').inert, document.activeElement.classList.contains('m-linha')].join(',')`);
    verificar('Esc fecha a gaveta, e o foco volta ao botão', fechada === 'false,false,false,true', fechada);

    // ---------- Sem movimento ----------
    await nav.pedir('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await abrir('/meu/');
    const duracao = await avaliar(`getComputedStyle(document.querySelector('.m-painel')).animationDuration`);
    verificar('com «reduzir movimento» ligado, as partes aparecem sem animação', parseFloat(duracao) < 0.01, duracao);
  } finally {
    base?.fechar();
    await nav?.fechar();
    await app.parar();
  }
});
