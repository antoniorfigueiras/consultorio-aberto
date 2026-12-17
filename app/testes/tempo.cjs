// npm run test:tempo: o caminho essencial do /comecar (sem fotografias nem extras) faz-se em 3 minutos ou menos? Percorre
// o /comecar num browser sem janela, a 390 px, como uma pessoa ao telemóvel: escreve os campos, toca nas opções, salta o
// opcional e envia (com o serviço aberto). O tempo de cada passo é o de uma pessoa, pelo modelo de interação usado em
// ergonomia (o KLM, adaptado ao telemóvel: ler a pergunta, pensar antes de cada escolha, apontar e tocar, escrever letra
// a letra), mais o tempo real que a página demorou a responder. Se alguém juntar um passo ou um campo obrigatório, o
// tempo sobe e o teste avisa. Precisa do Edge ou do Chrome e da última compilação do npm test.
const path = require('node:path');
const { APP, BASE, arrancarApp, esperar, executar, verificar } = require('./ajudas.cjs');
const { abrirNavegador } = require(path.join(APP, '..', 'marketing', 'fonte', 'navegador.cjs'));

const LIMITE = 180;
// O modelo (segundos): ler a 240 palavras por minuto; pensar antes de cada escolha ou campo; apontar e tocar; escrever
// no telemóvel a uns 40 por minuto (5 letras por palavra)
const HUMANO = { porPalavra: 0.25, pensar: 1.2, tocar: 0.9, porLetra: 0.3 };

// O que uma pessoa faz em cada passo: escrever (o campo e o texto) e tocar (as opções, pelo grupo e pela ordem)
const PLANO = {
  profissao: [{ tocar: '.opcao-profissao', indice: 0 }],
  nome: [{ escrever: '#r-nome', texto: 'Marta Silva' }],
  titulo: [{ tocar: '[aria-label="Como te apresentas"] .ficha', indice: 0 }],
  cedula: [{ escrever: '#r-cedula', texto: '12345' }],
  percurso: [
    { escrever: '#r-desde', texto: '2018' },
    { escrever: '#r-formacao', texto: 'Mestrado em Psicologia Clínica' },
  ],
  onde: [{ tocar: '[aria-label="Onde dás consultas"] .ficha', indice: 2 }, { escrever: '#r-cidade', texto: 'Braga' }],
  paraQuem: [
    { tocar: '[aria-label="Com quem trabalhas"] .ficha', indice: 0 },
    { tocar: '[aria-label="Com quem trabalhas"] .ficha', indice: 1 },
  ],
  areas: [
    { tocar: '[aria-label="Áreas"] .ficha', indice: 0 },
    { tocar: '[aria-label="Áreas"] .ficha', indice: 1 },
    { tocar: '[aria-label="Áreas"] .ficha', indice: 2 },
  ],
  consulta: [{ escrever: '#r-preco', texto: '55' }],
  contactos: [
    { escrever: '#r-telefone', texto: '912345678' },
    { escrever: '#r-email', texto: 'marta.silva@gmail.com' },
  ],
  vagas: [
    { tocar: '[aria-label="Aceitas novos pacientes"] .ficha', indice: 0 },
    { tocar: '[aria-label="Rede de colegas"] .ficha', indice: 0 },
  ],
  gosto: [
    { tocar: '[aria-label="Como se sentem as pessoas"] .ficha', indice: 0 },
    { tocar: '[aria-label="Que cores"] .ficha', indice: 1 },
    { tocar: '[aria-label="Suaves ou vivas"] .ficha', indice: 0 },
  ],
  // As fotografias ficam para depois (não fazem parte do caminho essencial)
  fotografia: [{ saltar: true }],
  propostas: [{ tocarTexto: 'Escolher esta' }],
  enviar: [{ tocar: '#r-consentimento', indice: 0 }],
};

executar(async () => {
  const app = await arrancarApp({ env: { CONSULTORIO_PRE_LANCAMENTO: 'nao' } });
  let navegador;
  try {
    navegador = await abrirNavegador({ porta: 9343 });
    await navegador.abrir(`${BASE}/comecar`, { largura: 390, altura: 844, escala: 2, movel: true });
    await navegador.avaliar('(localStorage.clear(), true)');
    await navegador.abrir(`${BASE}/comecar`, { largura: 390, altura: 844, escala: 2, movel: true });
    const passoAtual = () => navegador.avaliar(`document.querySelector('form.passo')?.dataset.passo ?? ''`);
    // Espera pelo passo seguinte (o tempo real que a página demorou a responder)
    const esperarMudanca = async (antes) => {
      const inicio = Date.now();
      for (let i = 0; i < 100 && (await passoAtual()) === antes; i++) await esperar(50);
      return (Date.now() - inicio) / 1000;
    };

    const linhas = [];
    let total = 0;
    const vistos = [];
    for (let volta = 0; volta < 25; volta++) {
      const passo = await passoAtual();
      if (!passo) break;
      vistos.push(passo);
      const plano = PLANO[passo];
      if (!plano) throw new Error(`O /comecar tem um passo novo, «${passo}»: junta-o ao plano deste teste (com o que uma pessoa faz nele).`);
      // Ler: a pergunta, os subtítulos e as ajudas do passo que estão à vista (o que está num bloco fechado não se lê)
      const palavras = await navegador.avaliar(`(() => {
        const f = document.querySelector('form.passo');
        const visivel = (e) => e && e.getClientRects().length > 0 && !e.closest('details:not([open]) > :not(summary)');
        return [f.querySelector('h1'), ...f.querySelectorAll('.passo__subtitulo, .passo__ajuda')].filter(visivel).map((e) => e.textContent).join(' ').split(/\\s+/).filter(Boolean).length;
      })()`);
      let humano = palavras * HUMANO.porPalavra;
      let sistema = 0;
      let saltou = false;
      for (const acao of plano) {
        const antesDeAgir = Date.now();
        if (acao.escrever) {
          await navegador.avaliar(`(document.querySelector(${JSON.stringify(acao.escrever)}).focus(), true)`);
          await navegador.pedir('Input.insertText', { text: acao.texto });
          humano += HUMANO.pensar + HUMANO.tocar + acao.texto.length * HUMANO.porLetra;
        } else if (acao.tocar) {
          const tocou = await navegador.avaliar(`(() => { const e = document.querySelectorAll(${JSON.stringify(acao.tocar)})[${acao.indice}]; if (!e) return false; e.click(); return true; })()`);
          if (!tocou) throw new Error(`No passo «${passo}», não encontrei ${acao.tocar}.`);
          humano += HUMANO.pensar + HUMANO.tocar;
        } else if (acao.tocarTexto) {
          await navegador.avaliar(`(() => { const e = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === ${JSON.stringify(acao.tocarTexto)}); e?.click(); return true; })()`);
          humano += HUMANO.pensar + HUMANO.tocar;
        } else if (acao.saltar) {
          await navegador.avaliar(`([...document.querySelectorAll('.navegacao button')].find((b) => b.textContent.trim() === 'Fica para depois').click(), true)`);
          humano += HUMANO.tocar;
          saltou = true;
        }
        await esperar(80);
        sistema += (Date.now() - antesDeAgir) / 1000 - 0.08;
      }
      if (!saltou) {
        // Continuar (ou Enviar, no fim)
        const antes = await passoAtual();
        await navegador.avaliar(`(document.querySelector('.navegacao__seguinte').click(), true)`);
        humano += HUMANO.tocar;
        if (passo === 'enviar') {
          const inicio = Date.now();
          for (let i = 0; i < 200 && !(await navegador.avaliar('location.pathname')).startsWith('/comecar/obrigado'); i++) await esperar(50);
          sistema += (Date.now() - inicio) / 1000;
        } else {
          sistema += await esperarMudanca(antes);
          if ((await passoAtual()) === antes) {
            const erro = await navegador.avaliar(`document.querySelector('.passo .campo__erro, .passo [role="alert"]')?.textContent ?? ''`);
            throw new Error(`O passo «${passo}» não avançou: ${erro || 'sem mensagem de erro'}`);
          }
        }
      } else {
        sistema += await esperarMudanca(passo);
      }
      total += humano + sistema;
      linhas.push(`${passo.padEnd(11)} ${humano.toFixed(1).padStart(5)} s a ler, pensar, tocar e escrever + ${sistema.toFixed(1)} s da página`);
      if (passo === 'enviar') break;
    }
    const chegou = (await navegador.avaliar('location.pathname')).startsWith('/comecar/obrigado');
    console.log(`\n${linhas.join('\n')}\n`);
    verificar('o caminho essencial chega ao fim (o pedido enviado)', chegou, vistos.join(' → '));
    const minutos = `${Math.floor(total / 60)} min ${Math.round(total % 60)} s`;
    verificar(`o caminho essencial faz-se em 3 minutos ou menos (${minutos})`, chegou && total <= LIMITE, `${Math.round(total)} s de ${LIMITE}`);
  } finally {
    await navegador?.fechar();
    await app.parar();
  }
});
