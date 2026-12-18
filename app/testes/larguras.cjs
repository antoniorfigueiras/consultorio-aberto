// npm run test:larguras: abre cada página em 10 larguras (do telemóvel ao computador) num browser sem janela
// e diz se alguma fica mais larga do que o ecrã, e porquê, e se algum texto fica cortado ou fora do sítio: a opção
// escolhida de uma lista, uma data ou uma hora, um botão partido em duas linhas, um campo sem o estilo dos outros, ou um
// texto a sair da caixa onde está. Precisa do Edge ou do Chrome (ou NAVEGADOR=<caminho>).
//
//   npm run test:larguras                       usa a última compilação de npm test (corre antes npm test, ou npm test -- pwa)
//   npm run test:larguras -- --capturas <pasta>  guarda também capturas de página inteira (375, 768 e 1280 px)
//
// Com os ecrãs novos (6/11/2026): a agenda e «Com quem?» numa clínica, os pedidos de marcação abertos, a aprovação, a
// entrada na app sem sessão e o painel com dois passos.
const { spawn } = require('node:child_process');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {
  BASE, PALAVRA_PASSE, abrirBaseDeDados, arrancarApp, diaLisboa, entrarComoCliente, entrarNoPainel, entrarPeloLink, esperar, executar, fazerPedido, fotografia,
  json, obter, publicar, verificar,
} = require('./ajudas.cjs');

// O código da app autenticadora (TOTP), para ligar os dois passos do painel (como no teste dois-passos)
const BASE32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
function codigoDaApp(segredo) {
  const bits = [...segredo.replace(/\s/g, '')].map((letra) => BASE32.indexOf(letra).toString(2).padStart(5, '0')).join('');
  const chave = Buffer.from(bits.match(/.{8}/g).map((byte) => parseInt(byte, 2)));
  const contador = Buffer.alloc(8);
  contador.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30_000)));
  const hmac = crypto.createHmac('sha1', chave).update(contador).digest();
  const inicio = hmac[hmac.length - 1] & 0xf;
  return String((hmac.readUInt32BE(inicio) & 0x7fffffff) % 1_000_000).padStart(6, '0');
}
const diaDaSemana = (dia) => new Date(`${dia}T12:00:00Z`).getUTCDay();

// 360 e 390 são os telemóveis mais comuns (Android e iPhone)
const LARGURAS = [280, 320, 360, 375, 390, 414, 768, 1024, 1280, 1440];
const PORTA_DEPURACAO = 9334;

const NAVEGADOR = [
  process.env.NAVEGADOR,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
]
  .filter(Boolean)
  .find((caminho) => fs.existsSync(caminho));

const indiceCapturas = process.argv.indexOf('--capturas');
const CAPTURAS = indiceCapturas > -1 ? path.resolve(process.argv[indiceCapturas + 1]) : '';

// Os elementos mais de fora que passam da margem direita (os de dentro vêm com eles)
const DETETAR = `(() => {
  const largura = document.documentElement.clientWidth;
  const total = document.documentElement.scrollWidth;
  if (total <= largura) return { total, culpados: [] };
  const passa = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.right > largura + 0.5; };
  const culpados = [];
  for (const el of document.querySelectorAll('body *')) {
    if (!passa(el) || (el.parentElement && el.parentElement !== document.body && passa(el.parentElement))) continue;
    const r = el.getBoundingClientRect();
    const classe = typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\\s+/).join('.') : '';
    culpados.push(el.tagName.toLowerCase() + classe + ' (até ' + Math.round(r.right) + 'px) "' + (el.textContent || '').trim().replace(/\\s+/g, ' ').slice(0, 30) + '"');
  }
  return { total, culpados: culpados.slice(0, 5) };
})()`;

// Os textos que não cabem no sítio deles, mesmo sem passar do ecrã: a opção escolhida de uma lista (com a seta), uma data
// ou uma hora (com o ícone), ou um botão que parte o texto em linhas quando, inteiro, cabia na linha onde está
const CORTADOS = `(() => {
  const medidor = document.createElement('span');
  medidor.style.cssText = 'position: absolute; left: -9999px; top: 0; white-space: pre; visibility: hidden';
  document.body.append(medidor);
  const larguraDoTexto = (elemento, texto) => {
    const estilo = getComputedStyle(elemento);
    for (const propriedade of ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'fontStretch', 'letterSpacing']) medidor.style[propriedade] = estilo[propriedade];
    medidor.textContent = texto;
    return medidor.getBoundingClientRect().width;
  };
  const espaco = (elemento) => {
    const estilo = getComputedStyle(elemento);
    return elemento.clientWidth - parseFloat(estilo.paddingLeft) - parseFloat(estilo.paddingRight);
  };
  // Transparente também não se vê: por exemplo, a lista do indicativo do telefone, por cima do "+351" (CampoTelefone.js)
  const visivel = (elemento) => elemento.getClientRects().length > 0 && getComputedStyle(elemento).visibility !== 'hidden' && getComputedStyle(elemento).opacity !== '0';
  const nome = (elemento) => elemento.tagName.toLowerCase() + (elemento.id ? '#' + elemento.id : '') + (typeof elemento.className === 'string' && elemento.className.trim() ? '.' + elemento.className.trim().split(/\\s+/).join('.') : '');
  const cortados = [];
  for (const lista of document.querySelectorAll('select:not([multiple])')) {
    if (!visivel(lista)) continue;
    const texto = lista.selectedOptions[0]?.text.trim() ?? '';
    const seta = getComputedStyle(lista).appearance === 'none' ? 0 : 22;
    const falta = larguraDoTexto(lista, texto) + seta - espaco(lista);
    if (falta > 1) cortados.push(nome(lista) + ' «' + texto + '» (faltam ' + Math.ceil(falta) + ' px)');
  }
  for (const campo of document.querySelectorAll('input[type="date"], input[type="time"]')) {
    if (!visivel(campo)) continue;
    const exemplos = campo.type === 'date' ? ['dd/mm/aaaa', '00/00/0000'] : ['--:--', '00:00'];
    const falta = Math.max(...exemplos.map((exemplo) => larguraDoTexto(campo, exemplo))) + 24 - espaco(campo);
    if (falta > 1) cortados.push(nome(campo) + ' (faltam ' + Math.ceil(falta) + ' px)');
  }
  // Os campos de escrever com o estilo dos outros: um type que o CSS não conhece (como type="nif") deixava-o fininho
  for (const campo of document.querySelectorAll('.campo input:not([type="checkbox"], [type="radio"], [type="file"], [type="hidden"], [type="range"])')) {
    if (visivel(campo) && campo.getBoundingClientRect().height < 44) cortados.push(nome(campo) + ' (sem o estilo dos campos: ' + Math.round(campo.getBoundingClientRect().height) + ' px de altura)');
  }
  // A largura da linha onde o botão está: o conteúdo do primeiro bloco por fora dele
  const larguraDaLinha = (elemento) => {
    for (let pai = elemento.parentElement; pai; pai = pai.parentElement) {
      const estilo = getComputedStyle(pai);
      if (estilo.display === 'contents' || estilo.display.startsWith('inline')) continue;
      return espaco(pai);
    }
    return document.documentElement.clientWidth;
  };
  // Os botões com o texto numa linha só (os que têm blocos lá dentro, como os cartões de escolha, são de várias de propósito)
  for (const botao of document.querySelectorAll('button, .botao, input[type="submit"]')) {
    if (!visivel(botao) || [...botao.children].some((filho) => !getComputedStyle(filho).display.startsWith('inline') && getComputedStyle(filho).display !== 'none')) continue;
    const intervalo = document.createRange();
    intervalo.selectNodeContents(botao);
    const linhas = new Set([...intervalo.getClientRects()].filter((caixa) => caixa.width > 0).map((caixa) => Math.round(caixa.bottom))).size;
    if (linhas < 2) continue;
    const estiloAntes = botao.getAttribute('style');
    Object.assign(botao.style, { whiteSpace: 'nowrap', width: 'max-content', maxWidth: 'none' });
    const inteiro = botao.getBoundingClientRect().width;
    if (estiloAntes === null) botao.removeAttribute('style');
    else botao.setAttribute('style', estiloAntes);
    if (inteiro <= larguraDaLinha(botao) + 0.5) cortados.push(nome(botao) + ' «' + botao.textContent.trim().replace(/\\s+/g, ' ').slice(0, 40) + '» em ' + linhas + ' linhas');
  }
  // O texto que sai da caixa onde está, sem a página ficar mais larga (por exemplo, um número maior do que o cartão)
  for (const caixa of document.querySelectorAll('body *')) {
    const estilo = getComputedStyle(caixa);
    if (estilo.overflowX !== 'visible' || estilo.display.startsWith('inline') || estilo.display === 'contents' || caixa.closest('svg, pre, table') || !visivel(caixa)) continue;
    if (![...caixa.childNodes].some((no) => no.nodeType === 3 && no.textContent.trim())) continue;
    const sobra = caixa.scrollWidth - caixa.clientWidth;
    if (sobra > 1) cortados.push(nome(caixa) + ' «' + caixa.textContent.trim().replace(/\\s+/g, ' ').slice(0, 40) + '» sai ' + sobra + ' px da caixa');
  }
  medidor.remove();
  return cortados;
})()`;

// Dados com textos compridos de propósito, e todas as funcionalidades ligadas: é aí que as páginas costumam transbordar
async function prepararDados(app) {
  const foto = await fotografia();
  const comuns = { cedula: '24680', morada: 'Avenida da República, 1234, 4430-000 Vila Nova de Gaia', paraQuem: ['Adultos', 'Adolescentes'], telefone: '+351 912 345 678', rede: 'sim' };
  await fazerPedido(
    { ...comuns, nome: 'Maria Albertina Conceição Vasconcelos', titulo: 'Psicóloga clínica e da saúde', onde: 'ambos', cidade: 'Vila Nova de Gaia', areas: ['Ansiedade', 'Perturbações alimentares', 'Dificuldades de aprendizagem'], email: 'maria.albertina.vasconcelos@consultorio-exemplo.pt' },
    { foto },
  );
  await fazerPedido({ ...comuns, nome: 'Bruno Porto', titulo: 'Psicólogo clínico', onde: 'consultorio', cidade: 'Porto', vagas: 'nao', areas: ['Depressão'] });
  await fazerPedido({ ...comuns, nome: 'Carla Online', titulo: 'Psicóloga', onde: 'online', cidade: '', vagas: 'poucas', areas: ['Ansiedade', 'Sono'] });

  const admin = await entrarNoPainel();
  const base = abrirBaseDeDados(app);
  const maria = base.cliente('Maria Albertina Conceição Vasconcelos');
  for (const nome of ['Maria Albertina Conceição Vasconcelos', 'Bruno Porto', 'Carla Online']) await publicar(admin, base.cliente(nome).id);
  const cliente = await entrarComoCliente(admin, maria.id);

  await obter('/api/meu', {
    method: 'PATCH',
    ...json(
      {
        horariosLivres: [1, 2, 3, 6].map((dias, i) => ({ dia: diaLisboa(dias), hora: ['18:30', '09:00', '14:15', '10:00'][i], onde: i % 2 ? 'consultorio' : 'online' })),
        aviso: { texto: 'Estou de férias até 3 de novembro. Respondo às mensagens a partir de 4 de novembro, por ordem de chegada. Obrigada pela compreensão!', ate: diaLisboa(5) },
      },
      cliente,
    ),
  });
  const texto = await (
    await obter('/api/meu/textos', {
      method: 'POST',
      ...json(
        {
          titulo: 'Perturbações alimentares na adolescência: sinais a que os pais devem estar atentos',
          corpo: 'Muitas famílias só percebem que alguma coisa não está bem quando o problema já se instalou.\n\n## Sinais de alerta\n\n- Saltar refeições com frequência\n- Preocupação constante com o peso e com a forma do corpo, mesmo quando os outros não veem motivo\n\nSe reconhece alguns destes sinais, procure ajuda.',
        },
        cliente,
      ),
    })
  ).json();
  base.bd
    .prepare("UPDATE clientes SET dados = json_set(dados, '$.linguas', json(?), '$.marcacaoOnline', ?) WHERE id = ?")
    .run(JSON.stringify(['Português', 'Inglês', 'Língua Gestual Portuguesa']), 'https://calendly.com/maria-vasconcelos', maria.id);
  const inserir = base.bd.prepare('INSERT INTO estatisticas (cliente_id, dia, tipo, total) VALUES (?, ?, ?, ?)');
  for (let n = 0; n < 30; n++) inserir.run(maria.id, diaLisboa(-n), 'visita', 4 + ((n * 7) % 11));
  for (const [tipo, total] of [['whatsapp', 9], ['marcacao', 5], ['de:google', 120], ['de:diretorio', 22]]) inserir.run(maria.id, diaLisboa(0), tipo, total);
  await obter(`/api/clientes/${maria.id}/pagamentos`, { method: 'POST', ...json({ dia: diaLisboa(-350), tipo: 'entrada', valor: '149', nota: 'MB Way, fatura FT 2026/14' }, admin) });
  // Um valor grande desde a abertura, para os números do Início do painel ocuparem o cartão todo
  await obter(`/api/clientes/${maria.id}/pagamentos`, { method: 'POST', ...json({ dia: diaLisboa(-5), tipo: 'anuidade', valor: '11234' }, admin) });
  await publicar(admin, maria.id);
  // O Google Maps na vez do cliente (os passos e os dados para copiar, na app) e a fundadora na página principal
  await obter(`/api/clientes/${maria.id}/google`, { method: 'PUT', ...json({ estado: 'cliente', ligacao: '' }, admin) });
  const frase = 'Em dois dias tinha o site no ar, com a cédula à vista. Mudo as vagas no telemóvel entre consultas e os pacientes chegam-me já pelo Google.';
  await obter(`/api/clientes/${maria.id}/fundador`, { method: 'PUT', ...json({ fundador: true, entrada: '99', anuidade: '79', frase, autorizado: true }, admin) });
  await obter(`/api/clientes/${base.cliente('Bruno Porto').id}/fundador`, { method: 'PUT', ...json({ fundador: true, frase: 'Simples.', autorizado: true }, admin) });
  // Visitas e pedidos de várias origens, com nomes de campanha compridos, para a tabela do painel
  const inserirVisita = base.bd.prepare('INSERT INTO visitas_principal (dia, pagina, origem, total) VALUES (?, ?, ?, ?)');
  for (const [pagina, origem, total] of [['inicio', 'instagram', 1234], ['calculadora', 'instagram', 310], ['comecar', 'instagram', 95], ['inicio', 'sessao-universidade-do-minho-psicologia', 48], ['inicio', 'direto', 12]]) {
    inserirVisita.run(diaLisboa(0), pagina, origem, total);
  }
  base.bd.prepare("UPDATE clientes SET origem = 'instagram' WHERE id = ?").run(maria.id);
  base.fechar();
  // A app cria o link de convite da Maria na primeira vez que abre
  const codigo = (await (await obter('/meu/', { headers: { cookie: cliente } })).text()).match(/\?convite=([a-z0-9]{8})/)?.[1];

  // Uma clínica com horas livres de três pessoas, de nomes compridos («Com quem?», a agenda na app, o pedido de uma hora)
  const equipa = [
    { nome: 'Maria Albertina Conceição Vasconcelos', titulo: 'Psicóloga clínica e da saúde', cedula: '22222' },
    { nome: 'Rui Alexandre Costa Figueiredo', titulo: 'Psicólogo clínico', cedula: '33333' },
    { nome: 'Joana Mendes', titulo: 'Psicóloga', cedula: '44444' },
  ];
  await fazerPedido({
    ...comuns, tipo: 'clinica', nome: 'Clínica de Psicologia e Bem-Estar do Largo da Póvoa de Varzim', titulo: 'Clínica de psicologia', cedula: '', equipa,
    entidade: 'Bem-Estar do Largo, Lda.', onde: 'ambos', cidade: 'Póvoa de Varzim', areas: ['Ansiedade', 'Perturbações alimentares'],
  });
  const bdClinica = abrirBaseDeDados(app);
  const clinica = bdClinica.cliente('Clínica de Psicologia e Bem-Estar do Largo da Póvoa de Varzim');
  bdClinica.fechar();
  await publicar(admin, clinica.id);
  const sessaoClinica = await entrarComoCliente(admin, clinica.id);
  const ids = clinica.dados.equipa.map((membro) => membro.id);
  const ds = String(diaDaSemana(diaLisboa(2)));
  const horario = (de, ate, onde) => ({ duracao: 45, intervalo: 15, horario: { [ds]: [{ de, ate, onde }] } });
  await obter('/api/meu', {
    method: 'PATCH',
    ...json({ formaDeMarcar: 'horas', agenda: { semanas: 2, profissionais: { [ids[0]]: horario('09:00', '13:00', 'consultorio'), [ids[1]]: horario('14:00', '17:00', 'online'), [ids[2]]: horario('18:00', '20:00', 'consultorio') } } }, sessaoClinica),
  });

  // Um pedido enviado para aprovar, aberto no telemóvel do cliente
  await fazerPedido({ ...comuns, nome: 'Joana Aprovação Ferreira da Silva', titulo: 'Psicóloga clínica', onde: 'online', cidade: '', areas: ['Ansiedade'] });
  const bdAprovacao = abrirBaseDeDados(app);
  const paraAprovar = bdAprovacao.cliente('Joana Aprovação Ferreira da Silva');
  bdAprovacao.fechar();
  const { link } = await (await obter(`/api/clientes/${paraAprovar.id}/aprovacao`, { method: 'POST', headers: { cookie: admin } })).json();
  const sessaoAprovacao = (await entrarPeloLink(link)).sessao;

  return { admin, cliente, maria, slugTexto: texto.texto.slug, codigo, clinica, sessaoClinica, sessaoAprovacao };
}

executar(async () => {
  if (!NAVEGADOR) {
    console.log('Não encontrei o Edge nem o Chrome. Indica o caminho com NAVEGADOR=<caminho do executável>.');
    process.exitCode = 1;
    return;
  }
  // Aberto há 60 dias, para o Início do painel mostrar os números da faturação (sem a data, só mostra um aviso)
  let app = await arrancarApp({ env: { CONSULTORIO_DATA_DO_LANCAMENTO: diaLisboa(-60) } });
  const perfil = fs.mkdtempSync(path.join(os.tmpdir(), 'consultorio-navegador-'));
  let navegador;
  try {
    const { admin, cliente, maria, slugTexto, codigo, clinica, sessaoClinica, sessaoAprovacao } = await prepararDados(app);
    const PAGINAS = [
      '/', `/?convite=${codigo}`, '/privacidade', '/termos', '/acordo-dados', '/comecar', `/comecar?convite=${codigo}`, '/comecar/obrigado', '/quanto-cobrar', '/exemplo', '/exemplo/privacidade',
      '/exemplos/ines', '/exemplos/rita', '/exemplos/nutricao', '/exemplos/teresa', '/exemplos/marta', '/exemplos/ines-sala', '/exemplos/sofia', '/exemplos/duarte', '/exemplos/carolina', '/exemplos/beatriz', '/exemplos/ines-sala/privacidade', '/exemplos/marta/privacidade', '/exemplos/nutricao/privacidade', '/exemplos/duarte/privacidade', '/exemplos/sofia/privacidade', '/exemplos/beatriz/privacidade',
      `/${maria.slug}/`, `/${maria.slug}/textos/${slugTexto}.html`, `/rede/${maria.slug}`, '/psicologos',
      '/psicologos/vila-nova-de-gaia', '/meu/', '/meu/#horario', '/meu/#site', '/meu/#divulgar', '/meu/#mais', '/meu/site', ...['aspeto', 'fotografias', 'contactos', 'onde', 'consultas', 'textos', 'perguntas'].map((parte) => `/meu/site/${parte}`), '/meu/textos', '/meu/textos/novo', '/meu/imprimir/consentimento', '/meu/imprimir/registo-tratamentos', '/painel/',
      '/painel/clientes', '/painel/metas', '/painel/definicoes', `/painel/${maria.id}`, `/painel/${maria.id}#aspeto`, `/painel/${maria.id}#mais`, { pagina: `/painel/${maria.id}#dados`, nome: `/painel/${maria.id}#dados, com os grupos abertos`, depois: `document.querySelectorAll('details.grupo--dobravel').forEach((grupo) => { grupo.open = true; }), true` }, '/painel/origens', '/painel/lancamento', '/lancamento/obrigado', '/consentimento-informado', '/guias',
      '/guias/quanto-cobrar-por-consulta-de-psicologia',
    ];

    navegador = spawn(NAVEGADOR, ['--headless=new', '--disable-gpu', '--no-first-run', '--hide-scrollbars', `--remote-debugging-port=${PORTA_DEPURACAO}`, `--user-data-dir=${perfil}`, 'about:blank'], { stdio: 'ignore' });
    let separadores;
    for (let i = 0; i < 100 && !separadores; i++) {
      await esperar(200);
      separadores = await fetch(`http://127.0.0.1:${PORTA_DEPURACAO}/json/list`).then((r) => r.json()).catch(() => null);
    }
    const ws = new WebSocket(separadores.find((separador) => separador.type === 'page').webSocketDebuggerUrl);
    await new Promise((resolver) => ws.addEventListener('open', resolver, { once: true }));
    let n = 0;
    const pedir = (method, params = {}) =>
      new Promise((resolver) => {
        const id = ++n;
        const ouvir = (evento) => {
          const mensagem = JSON.parse(evento.data);
          if (mensagem.id !== id) return;
          ws.removeEventListener('message', ouvir);
          resolver(mensagem.result);
        };
        ws.addEventListener('message', ouvir);
        ws.send(JSON.stringify({ id, method, params }));
      });
    const avaliar = async (expressao) => (await pedir('Runtime.evaluate', { expression: expressao, awaitPromise: true, returnByValue: true })).result?.value;

    await pedir('Network.enable');
    for (const cookie of [admin, cliente]) {
      const [nome, valor] = cookie.split('=');
      await pedir('Network.setCookie', { name: nome, value: valor, domain: '127.0.0.1', path: '/' });
    }
    if (CAPTURAS) fs.mkdirSync(CAPTURAS, { recursive: true });

    // Abre cada página nas 8 larguras. modo: um nome para juntar ao das páginas e das capturas (por exemplo, pré-lançamento).
    // Cada página é o caminho ou { pagina, nome, depois, larguras }: depois corre no browser antes de medir (abrir uma caixa,
    // escolher uma pessoa, entrar com a palavra-passe), e larguras troca as 10 por outras
    const verificarPaginas = async (paginas, modo = '') => {
      for (const entrada of paginas) {
        const { pagina, nome: nomeDaPagina = pagina, depois = '', larguras = LARGURAS } = typeof entrada === 'string' ? { pagina: entrada } : entrada;
        let cabe = true;
        const cortados = new Map();
        for (const largura of larguras) {
          await pedir('Emulation.setDeviceMetricsOverride', { width: largura, height: 900, deviceScaleFactor: 1, mobile: largura < 800 });
          await pedir('Page.navigate', { url: BASE + pagina });
          for (let i = 0; i < 50 && (await avaliar('document.readyState')) !== 'complete'; i++) await esperar(100);
          await avaliar('document.fonts.ready.then(() => true)');
          await esperar(300);
          if (depois) {
            await avaliar(depois);
            await esperar(300);
          }
          const resultado = await avaliar(DETETAR);
          const culpados = resultado?.culpados ?? [];
          if (culpados.length) {
            cabe = false;
            verificar(`${nomeDaPagina}${modo} a ${largura} px`, false, `a página tem ${resultado.total} px: ${culpados.join('; ')}`);
          }
          for (const cortado of (await avaliar(CORTADOS)) ?? []) cortados.set(cortado, new Set([...(cortados.get(cortado) ?? []), largura]));
          if (CAPTURAS && [375, 768, 1280].includes(largura)) {
            // Nota: as imagens com loading="lazy" longe do topo saem em branco nestas capturas, mesmo carregadas no browser
            const altura = await avaliar('document.documentElement.scrollHeight');
            const { data } = await pedir('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: largura, height: altura, scale: 1 } });
            const nome = `${modo ? modo.replace(/[^a-z0-9]+/gi, '_') : ''}${nomeDaPagina.replace(/[^a-z0-9]+/gi, '_')}`.slice(0, 80);
            fs.writeFileSync(path.join(CAPTURAS, `${nome}-${largura}.png`), Buffer.from(data, 'base64'));
          }
        }
        if (cortados.size) {
          verificar(`${nomeDaPagina}${modo}: o que fica cortado ou sem estilo`, false, [...cortados].map(([cortado, larguras]) => `${cortado} a ${[...larguras].join(', ')} px`).join('; '));
        }
        if (cabe && !cortados.size) verificar(`${nomeDaPagina}${modo}: cabe no ecrã e nada fica cortado nas ${larguras.length} larguras`, true);
      }
    };
    await verificarPaginas(PAGINAS);

    // ---------- O menu do painel desliza quando não cabe: com a roda do rato, arrastando e com as setas ----------
    const abrirNaLargura = async (pagina, largura) => {
      await pedir('Emulation.setDeviceMetricsOverride', { width: largura, height: 800, deviceScaleFactor: 1, mobile: false });
      await pedir('Page.navigate', { url: BASE + pagina });
      for (let i = 0; i < 50 && (await avaliar('document.readyState')) !== 'complete'; i++) await esperar(100);
      await avaliar('document.fonts.ready.then(() => true)');
      await esperar(400);
    };
    const menu = () =>
      avaliar(`(() => {
        const linha = document.querySelector('.menu-painel__linha');
        const atual = document.querySelector('.menu-painel a[aria-current="page"]').getBoundingClientRect();
        return { deslizado: Math.round(linha.scrollLeft), direita: Boolean(document.querySelector('.menu-painel__seta--direita')), esquerda: Boolean(document.querySelector('.menu-painel__seta--esquerda')), atualAVista: atual.left >= 0 && atual.right <= innerWidth };
      })()`);
    await abrirNaLargura('/painel/', 480);
    let estado = await menu();
    verificar('numa janela de 480 px, o menu do painel não cabe e mostra a seta para a direita', estado.direita && !estado.esquerda && estado.deslizado === 0, JSON.stringify(estado));
    const centro = await avaliar(`(() => { const caixa = document.querySelector('.menu-painel__linha').getBoundingClientRect(); return { x: caixa.x + caixa.width / 2, y: caixa.y + caixa.height / 2 }; })()`);
    await pedir('Input.dispatchMouseEvent', { type: 'mouseWheel', x: centro.x, y: centro.y, deltaX: 0, deltaY: 120 });
    await esperar(400);
    estado = await menu();
    verificar('a roda do rato desliza o menu, e aparece a seta para a esquerda', estado.deslizado > 0 && estado.esquerda, JSON.stringify(estado));
    const pagina = await avaliar('location.pathname');
    await pedir('Input.dispatchMouseEvent', { type: 'mousePressed', x: centro.x - 80, y: centro.y, button: 'left', buttons: 1, clickCount: 1 });
    for (const passo of [10, 40, 90, 150, 220]) await pedir('Input.dispatchMouseEvent', { type: 'mouseMoved', x: centro.x - 80 + passo, y: centro.y, button: 'left', buttons: 1 });
    await pedir('Input.dispatchMouseEvent', { type: 'mouseReleased', x: centro.x + 140, y: centro.y, button: 'left', buttons: 0, clickCount: 1 });
    await esperar(600);
    estado = await menu();
    verificar('arrastar com o rato desliza o menu, sem abrir a ligação onde se larga', estado.deslizado === 0 && (await avaliar('location.pathname')) === pagina, JSON.stringify(estado));
    await avaliar(`document.querySelector('.menu-painel__seta--direita').click(), true`);
    await esperar(800);
    verificar('a seta da direita desliza o menu', (await menu()).deslizado > 0);
    await abrirNaLargura('/painel/definicoes', 480);
    estado = await menu();
    verificar('a página de agora fica à vista: em Definições, a última, o menu abre já deslizado', estado.deslizado > 0 && estado.atualAVista, JSON.stringify(estado));
    await abrirNaLargura('/painel/', 1280);
    estado = await menu();
    verificar('no computador, o menu cabe todo: sem setas', !estado.direita && !estado.esquerda, JSON.stringify(estado));

    // ---------- Mudar de página no painel não a recarrega: uma marca posta na janela sobrevive à mudança ----------
    const esperarPelo = async (condicao) => {
      for (let i = 0; i < 50 && !(await avaliar(condicao)); i++) await esperar(100);
      await esperar(300);
    };
    await avaliar('(window.semRecarregar = true)');
    const ligacao = await avaliar(`(() => { const caixa = document.querySelector('.menu-painel a[href="/painel/clientes"]').getBoundingClientRect(); return { x: caixa.x + caixa.width / 2, y: caixa.y + caixa.height / 2 }; })()`);
    await pedir('Input.dispatchMouseEvent', { type: 'mousePressed', x: ligacao.x, y: ligacao.y, button: 'left', buttons: 1, clickCount: 1 });
    await pedir('Input.dispatchMouseEvent', { type: 'mouseReleased', x: ligacao.x, y: ligacao.y, button: 'left', buttons: 0, clickCount: 1 });
    await esperarPelo(`location.pathname === '/painel/clientes'`);
    verificar(
      'o menu muda de página sem a recarregar, e marca a página nova',
      (await avaliar(`location.pathname === '/painel/clientes' && window.semRecarregar === true && document.querySelector('.menu-painel a[aria-current="page"]').getAttribute('href') === '/painel/clientes'`)),
    );
    await avaliar(`(() => { document.getElementById('procurar-cliente').value = 'albertina'; document.querySelector('.painel-procura').requestSubmit(); return true; })()`);
    await esperarPelo(`location.search === '?q=albertina'`);
    verificar(
      'e a pesquisa dos clientes também',
      await avaliar(`location.search === '?q=albertina' && window.semRecarregar === true && [...document.querySelectorAll('.cartao-cliente__nome')].map((nome) => nome.textContent).join() === 'Maria Albertina Conceição Vasconcelos'`),
    );

    // ---------- Os ecrãs novos: a clínica com a agenda, a aprovação, a entrada sem sessão e os dois passos do painel ----------
    const comCookie = async (cookie) => {
      const [nome, valor] = cookie.split('=');
      await pedir('Network.setCookie', { name: nome, value: valor, domain: '127.0.0.1', path: '/' });
    };
    const ABRIR_HORA = `document.querySelector('[data-quando]:not([hidden]) a').click(), true`;
    const ULTIMA_PESSOA = `[...document.querySelectorAll('[data-quem-escolha]')].at(-1).click(), true`;
    await comCookie(sessaoClinica);
    await verificarPaginas(
      [
        '/meu/',
        '/meu/site/equipa',
        { pagina: `/${clinica.slug}/`, nome: `/${clinica.slug}/ com «Com quem?» numa pessoa`, depois: ULTIMA_PESSOA },
        { pagina: `/${clinica.slug}/`, nome: `/${clinica.slug}/ com o pedido de uma hora aberto`, depois: ABRIR_HORA },
        { pagina: `/${maria.slug}/`, nome: `/${maria.slug}/ com o pedido de marcação aberto`, depois: `document.querySelector('a[data-contacto="whatsapp"]').click(), true` },
      ],
      ' (clínica com agenda)',
    );
    await comCookie(sessaoAprovacao);
    await verificarPaginas(['/meu/', '/meu/aprovar'], ' (por aprovar)');
    await pedir('Network.deleteCookies', { name: 'ca_cliente', domain: '127.0.0.1' });
    await verificarPaginas(['/meu/', '/meu/entrar/confirmar?t=um-link-que-ja-nao-serve'], ' (sem sessão)');
    // Os dois passos do painel: ligados com a app autenticadora; Definições com tudo, e o segundo passo depois da palavra-passe
    const { segredo } = await (await obter('/api/painel/dois-passos', { method: 'POST', ...json({ acao: 'app-comecar' }, admin) })).json();
    await obter('/api/painel/dois-passos', { method: 'POST', ...json({ acao: 'app-confirmar', codigo: codigoDaApp(segredo) }, admin) });
    await verificarPaginas(['/painel/definicoes'], ' (com dois passos)');
    await pedir('Network.deleteCookies', { name: admin.split('=')[0], domain: '127.0.0.1' });
    // O limite de 10 entradas por 15 minutos: o segundo passo mede-se em 4 larguras
    const ENTRAR = `(async () => {
      const campo = document.getElementById('palavra-passe');
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(campo, ${JSON.stringify(PALAVRA_PASSE)});
      campo.dispatchEvent(new Event('input', { bubbles: true }));
      campo.form.requestSubmit();
      for (let i = 0; i < 30 && !document.querySelector('.segundo-passo'); i++) await new Promise((r) => setTimeout(r, 100));
      return true;
    })()`;
    await verificarPaginas([{ pagina: '/painel/entrar', nome: '/painel/entrar, no segundo passo', depois: ENTRAR, larguras: [320, 360, 390, 1280] }], ' (com dois passos)');

    // Antes de abrir: a página principal com a lista de lançamento, a calculadora a levar a ela e o Início do painel
    // com a lista. A app nova tem outro segredo das sessões: entra-se outra vez no painel.
    await app.parar();
    app = await arrancarApp({ pasta: app.pasta, env: { CONSULTORIO_PRE_LANCAMENTO: 'sim', CONSULTORIO_SEM_DOIS_PASSOS: 'sim' } });
    const [nomeDaSessao, valorDaSessao] = (await entrarNoPainel()).split('=');
    await pedir('Network.setCookie', { name: nomeDaSessao, value: valorDaSessao, domain: '127.0.0.1', path: '/' });
    await verificarPaginas(['/', '/quanto-cobrar', '/site-em-ordem', '/site-em-ordem?cedula=nao&ers=sim&identificacao=sim&livro=nao&privacidade=sim&testemunhos=sim&contacto=sim&preco=nao&atual=sim&dominio=nao-sei', '/lancamento/obrigado', '/comecar', '/painel/'], ' (pré-lançamento)');

    // ---------- O movimento da página principal antes de abrir (pagina.js, 18/12/2026) ----------
    // A montra dos exemplos: tocar numa pessoa troca o site do telemóvel e a ligação; as setas passam à seguinte
    for (const largura of [390, 1280]) {
      await pedir('Emulation.setDeviceMetricsOverride', { width: largura, height: 900, deviceScaleFactor: 1, mobile: largura < 800 });
      await pedir('Page.navigate', { url: BASE + '/' });
      for (let i = 0; i < 50 && (await avaliar('document.readyState')) !== 'complete'; i++) await esperar(100);
      await esperar(300);
      const montra = await avaliar(`(async () => {
        document.querySelector('[data-montra-exemplo="marta"]').click();
        await new Promise((r) => setTimeout(r, 400));
        const depoisDoToque = { imagem: document.querySelector('.montra__imagem--ativa').dataset.montraImagem, ligacao: document.querySelector('.montra__abrir').getAttribute('href'), texto: document.querySelector('.montra__abrir').textContent.trim(), escolhidas: document.querySelectorAll('[data-montra-exemplo][aria-pressed="true"]').length };
        const marta = document.querySelector('[data-montra-exemplo="marta"]');
        marta.focus();
        marta.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
        await new Promise((r) => setTimeout(r, 400));
        return { ...depoisDoToque, depoisDaSeta: document.activeElement.dataset.montraExemplo, imagemDaSeta: document.querySelector('.montra__imagem--ativa').dataset.montraImagem };
      })()`);
      verificar(
        `a ${largura} px, tocar num exemplo da montra mostra o site dessa pessoa, e as setas passam à seguinte`,
        montra.imagem === 'marta' && montra.ligacao === '/exemplos/marta' && montra.texto === 'Abrir o site da Marta' && montra.escolhidas === 1 && montra.depoisDaSeta === 'carolina' && montra.imagemDaSeta === 'carolina',
        JSON.stringify(montra),
      );
    }
    // O percurso dos oito passos: a meio da descida, a linha chegou a uns passos e não a todos; com «reduzir movimento»,
    // está toda pintada desde o início
    const percurso = await avaliar(`(async () => {
      const lista = document.querySelector('[data-percurso]');
      // Sem o deslizar suave da página (scroll-behavior), para medir logo
      scrollTo({ top: lista.getBoundingClientRect().top + scrollY - innerHeight * 0.62 + lista.offsetHeight * 0.45, behavior: 'instant' });
      await new Promise((r) => setTimeout(r, 400));
      return { viva: lista.classList.contains('ordem--viva'), feitos: document.querySelectorAll('.ordem__passo--feito').length };
    })()`);
    verificar('a meio dos oito passos, a linha chegou a uns e não a todos', percurso.viva && percurso.feitos > 1 && percurso.feitos < 8, JSON.stringify(percurso));
    await pedir('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await pedir('Page.navigate', { url: BASE + '/' });
    for (let i = 0; i < 50 && (await avaliar('document.readyState')) !== 'complete'; i++) await esperar(100);
    await esperar(300);
    verificar('com «reduzir movimento», os oito passos estão todos pintados', await avaliar(`!document.querySelector('.ordem--viva')`));
    await pedir('Emulation.setEmulatedMedia', { features: [] });
  } finally {
    // Fechar pelo protocolo fecha também os processos filhos (matar só o processo deixava-os abertos, a segurar o perfil)
    try {
      const versao = await fetch(`http://127.0.0.1:${PORTA_DEPURACAO}/json/version`).then((r) => r.json());
      const ligacao = new WebSocket(versao.webSocketDebuggerUrl);
      await new Promise((resolver) => ligacao.addEventListener('open', resolver, { once: true }));
      ligacao.send(JSON.stringify({ id: 1, method: 'Browser.close' }));
      await esperar(2000);
      ligacao.close();
    } catch {}
    navegador?.kill();
    await app.parar();
    // O browser deixa processos filhos a segurar o perfil durante uns segundos depois de fechar
    for (let tentativa = 0; fs.existsSync(perfil) && tentativa < 20; tentativa++) {
      await esperar(500);
      try {
        fs.rmSync(perfil, { recursive: true, force: true });
      } catch {}
    }
    if (fs.existsSync(perfil)) console.log(`\n(Não consegui apagar o perfil do browser em ${perfil}.)`);
  }
});
