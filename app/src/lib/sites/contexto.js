// O que o site de um cliente diz, já decidido e organizado, para cada família de desenho só se ocupar da forma: os
// textos, os botões (com as regras das vagas), os horários, o aviso, as imagens, os serviços, a parte legal, os
// metadados e o script. As regras e as peças partilhadas vêm de lib/sites/modelo.js.
import { MAXIMO_NO_SITE, formaDeMarcar, horasLivresDe } from '../agenda/agenda';
import { avisoVisivel, comMaiuscula, diaPorExtenso, mensagemHorario, ondeDaHora } from '../agenda/disponibilidade';
import { infoDaFotografia, nomeWebp, versoesWebp } from '../imagens/fotografias';
import {
  LINGUAS,
  TEXTO_VAGAS,
  comPredefinicoes,
  dataPorExtenso,
  linguasDe,
  linkWhatsapp,
  nomeDaLingua,
  numeroInternacional,
  pedidoDeMarcacaoHtml,
  perguntasDeSempre,
  cedulasDaEquipa,
  ordemDoMembro,
  porExtenso,
  profissoes,
  profissoesDoSite,
  regrasDoSite,
  scriptHtml,
  seloDaEquipa,
  simboloDecorativo,
  soOnline,
  tipoDoJsonLd,
} from './modelo';
import { perguntasDoSite } from '../pedido/perguntas';
import { daProfissao } from '../pedido/profissao';
import { servicosDe } from '../pedido/servicos';
import { resumo, textosOrdenados } from '../textos/textos';
import { escapar } from './html.js';
import { identidadeDoSite } from './identidade/index.js';
import { iniciaisDe } from './identidade/monograma.js';

// Os passos de quem só dá consultas online e não escreveu como são. Quem também dá consultas no consultório tem-nas numa
// pergunta frequente (lib/sites/modelo.js, perguntasDeSempre).
const passosOnline = (voz) => [
  { titulo: 'Marque por mensagem', texto: 'Combinamos o dia e a hora.' },
  { titulo: 'Receba o link', texto: `Antes da ${voz.sessao}, ${voz.envio} o link da videochamada.` },
  { titulo: 'Escolha um sítio calmo', texto: 'Com boa ligação à internet e, se possível, auriculares.' },
];

/**
 * O contexto do site de um cliente. ligacoes: os caminhos (ver lib/base/vistas.js e lib/sites/publicar.js), com raizSites para os
 * ficheiros do novo desenho (CSS, letras), raizFotografia, links das páginas, urlSite, urlRede, urlEstatisticas,
 * comWebp, semScripts e imagemDePartilha (o ficheiro da imagem da partilha do link, lib/sites/partilha.js).
 */
export function contextoDoSite(cliente, ligacoes) {
  const dados = comPredefinicoes(cliente.dados);
  const profissao = profissoes()[dados.profissao];
  if (!profissao) throw new Error(`Profissão desconhecida: "${dados.profissao}"`);
  const identidade = identidadeDoSite(dados);
  if (!identidade) throw new Error('Este site não tem uma identidade do novo desenho');

  const clinica = dados.tipo === 'clinica';
  const whatsapp = dados.whatsapp || dados.telefone;
  const online = dados.online !== 'nao';
  // "Consulta" ou "sessão", como cada profissão diz (lib/pedido/profissao.js): na fisioterapia e na terapia da fala, sessões
  const { sessao, sessoes } = daProfissao(dados.profissao);
  const palavras = {
    sessao,
    sessoes,
    primeira: `A primeira ${sessao}`,
    online: `${sessoes} online`,
    introOnline: `As ${sessoes.toLowerCase()} online são feitas por videochamada, no computador ou no telemóvel.`,
  };
  const formacao = Array.isArray(dados.formacao) ? dados.formacao : [];
  const desde = clinica ? '' : String(dados.desde ?? '').trim();
  palavras.formacao = !desde ? 'Formação' : formacao.length ? 'Experiência e formação' : 'Experiência';
  const voz = clinica
    ? {
        ...palavras,
        semVagas: 'Neste momento não temos vagas. Deixe o seu contacto e avisamos quando abrir uma vaga.',
        confirmo: 'Confirmamos assim que pudermos.',
        ajuda: 'Como podemos ajudar',
        sobre: 'Sobre nós',
        comoTrabalho: 'Como trabalhamos',
        vagasSim: 'Aceitamos novos pacientes',
        envio: 'enviamos-lhe',
        quandoNao: 'Quando não somos a resposta certa',
        espaco: 'A clínica',
      }
    : {
        ...palavras,
        semVagas: 'Neste momento não tenho vagas. Deixe o seu contacto e aviso quando abrir uma vaga.',
        confirmo: 'Confirmo assim que puder.',
        ajuda: 'Como posso ajudar',
        sobre: 'Sobre mim',
        comoTrabalho: 'Como trabalho',
        vagasSim: TEXTO_VAGAS.sim,
        envio: 'envio-lhe',
        quandoNao: 'Quando não sou a pessoa certa',
        espaco: 'O consultório',
      };

  // ---------- Imagens: a JPG e, no site publicado, também WebP nas larguras que a fotografia tem ----------
  // foco: o ponto mais importante da fotografia (a cara, num retrato), em percentagem (lib/imagens/fotografias.js); os cortes de
  // cada família centram-se nele (comuns.js, imagemHtml)
  // e a proporção (a largura a dividir pela altura), para os recortes que a precisam de saber (o retrato no vão da porta,
  // na Sala)
  const srcDe = (nome) => ligacoes.raizFotografia + nome;
  const imagem = (nome, alt) => {
    if (!nome) return null;
    const info = infoDaFotografia(nome, cliente.pastaImagens);
    return {
      src: srcDe(nome),
      alt,
      srcset: ligacoes.comWebp ? versoesWebp(nome).map(({ largura, real }) => `${srcDe(nomeWebp(nome, largura))} ${real}w`).join(', ') : '',
      foco: info?.foco ?? null,
      proporcao: info?.largura && info?.altura ? info.largura / info.altura : null,
    };
  };
  // Numa clínica não há retrato: a abertura com pessoas é a das caras da equipa (familias/comuns.js, carasDaEquipa); uma
  // fotografia de grupo vai com as do espaço
  const retrato = clinica ? null : imagem(dados.fotografia, `Fotografia de ${dados.nome}`);
  // O texto alternativo das fotografias do espaço diz de quem é o espaço (e, com várias, qual é)
  const doEspaco = clinica ? dados.nome : `${voz.espaco} de ${dados.nome}`;
  const galeria = (dados.galeria ?? []).slice(0, 4).map((nome, i, lista) => imagem(nome, lista.length > 1 ? `${doEspaco}, fotografia ${i + 1} de ${lista.length}` : doEspaco));
  const logotipo = dados.logotipo ? { src: srcDe(dados.logotipo), alt: dados.nome, tom: ['escuro', 'claro'].includes(dados.logotipoTom) ? dados.logotipoTom : '' } : null;
  // A equipa de uma clínica: cada um com a fotografia (ou as iniciais), a cédula e quem a emite, a ordem da sua profissão
  // ou a ACSS (a ERS pede-a para cada profissional que aparece na publicidade)
  const equipa = clinica
    ? (dados.equipa ?? []).map((membro) => ({
        ...membro,
        ordem: ordemDoMembro(membro, dados),
        imagem: imagem(membro.fotografia, `Fotografia de ${membro.nome}`),
        iniciais: iniciaisDe(membro.nome),
      }))
    : [];

  // ---------- Vagas e botões ----------
  // 'oculto' («Não mostrar»): o site não diz nada sobre as vagas, e os botões ficam como com vagas
  const vagas = TEXTO_VAGAS[dados.vagas] || dados.vagas === 'oculto' ? dados.vagas : 'sim';
  const semVagas = vagas === 'nao';
  const naRede = dados.rede === 'sim';
  // O botão «Marcar online» só com a forma «Na minha agenda online» (lib/agenda/agenda.js)
  const marcacao = semVagas || formaDeMarcar(dados) !== 'link' ? '' : dados.marcacaoOnline || '';
  const whatsappLink = linkWhatsapp(whatsapp, `Olá, gostaria de marcar uma ${sessao}.`);
  const telLink = `tel:+${numeroInternacional(dados.telefone)}`;
  const principal = semVagas
    ? { texto: 'Lista de espera', link: linkWhatsapp(whatsapp, 'Olá, gostava de ficar na sua lista de espera.'), contacto: 'lista' }
    : marcacao
      ? { texto: 'Marcar online', link: marcacao, contacto: 'marcacao' }
      : { texto: `Marcar ${sessao}`, link: whatsappLink, contacto: 'whatsapp' };
  const mensagem = { texto: 'Enviar mensagem', link: whatsappLink, contacto: 'whatsapp' };
  const ligar = { texto: 'Ligar', link: telLink, contacto: 'telefone' };
  const colegas = { texto: 'Colegas com vagas', link: `${ligacoes.urlRede ?? '/rede/'}${encodeURIComponent(cliente.slug ?? '')}`, contacto: 'rede' };
  const secundario = semVagas && naRede ? colegas : marcacao ? mensagem : ligar;
  const contactos = semVagas ? [principal, naRede ? colegas : ligar] : marcacao ? [principal, mensagem] : [mensagem, ligar];

  // ---------- Aviso (férias) e horários livres ----------
  const aviso = dados.aviso ? { texto: dados.aviso.texto, de: dados.aviso.de, ate: dados.aviso.ate, visivel: avisoVisivel(dados.aviso) } : null;
  // As horas livres da agenda (o horário da semana, menos as ocupadas, as pedidas e os dias fechados), ou os
  // horários soltos antigos. Numa clínica, cada hora diz com quem é.
  const nomesDaEquipa = Object.fromEntries((dados.equipa ?? []).map((membro) => [membro.id, membro.nome]));
  // Numa clínica, até MAXIMO_NO_SITE horas de cada pessoa, para o «Com quem?» (comuns.js, escolhaDeQuem): à partida vêem-se
  // as primeiras de todas («O mais cedo possível»), e as outras ficam escondidas até se escolher a pessoa (site.js)
  const livres = semVagas ? [] : horasLivresDe(dados);
  const porPessoa = {};
  const escolhidas = clinica ? livres.filter((horario) => (porPessoa[horario.quem] = (porPessoa[horario.quem] ?? 0) + 1) <= MAXIMO_NO_SITE) : livres.slice(0, MAXIMO_NO_SITE);
  const horarios = escolhidas.map((horario, i) => {
    const com = clinica ? (nomesDaEquipa[horario.quem] ?? '') : '';
    const dia = comMaiuscula(diaPorExtenso(horario.dia));
    const onde = ondeDaHora(horario.onde, clinica);
    return {
      quando: `${horario.dia}T${horario.hora}`,
      quem: horario.quem ?? 'eu',
      dia,
      hora: horario.hora,
      onde: com ? `${com} · ${onde}` : onde,
      // Para o pedido em 3 toques, quando se toca na hora (site.js): «Terça-feira, 4 de março, às 15:00, com Ana, na clínica»
      resumo: `${dia}, às ${horario.hora}${com ? `, com ${com}` : ''}, ${onde.toLowerCase()}`,
      escondida: i >= MAXIMO_NO_SITE,
      link: linkWhatsapp(whatsapp, mensagemHorario({ ...horario, com, sessao, clinica })),
    };
  });
  // As pessoas com horas, pela ordem da equipa: o «Com quem?» só aparece com duas ou mais
  const escolhasDeQuem = clinica ? (dados.equipa ?? []).filter((membro) => porPessoa[membro.id]).map((membro) => ({ id: membro.id, nome: membro.nome })) : [];

  // ---------- Línguas ----------
  const linguas = linguasDe(dados);
  const outrasLinguas = linguas.filter((nome) => nome !== 'Português');
  const frasesDasLinguas = outrasLinguas.filter((nome) => LINGUAS[nome]?.frase).map((nome) => ({ codigo: LINGUAS[nome].codigo, frase: LINGUAS[nome].frase }));

  // ---------- Serviços: os que houver, ou um só feito da duração e do preço (lib/pedido/servicos.js) ----------
  // marcar: o pedido de cada um (a Índice mostra-o em cada consulta), com o nome do serviço na mensagem; com a lista de
  // espera ou a agenda online, é o do botão principal
  const servicos = servicosDe(dados).map((servico) => ({
    ...servico,
    marcar:
      principal.contacto === 'whatsapp'
        ? { texto: `Marcar esta ${sessao}`, link: linkWhatsapp(whatsapp, `Olá, gostaria de marcar: ${servico.nome}.`), contacto: 'whatsapp' }
        : principal,
  }));

  // ---------- Selos (o resumo de confiança junto à abertura) ----------
  const selos = [
    clinica ? seloDaEquipa(dados) : `Cédula profissional n.º ${dados.cedula}`,
    online ? `${sessoes} online` : null,
    `${sessoes} de ${dados.duracao}`,
    outrasLinguas.length ? `${sessoes} em ${porExtenso(linguas.map(nomeDaLingua))}` : null,
  ].filter(Boolean);

  // ---------- Textos (artigos) e perguntas ----------
  const textos = textosOrdenados(dados.textos).map((texto) => ({
    slug: texto.slug,
    titulo: texto.titulo,
    data: dataPorExtenso(texto.criadoEm),
    resumo: resumo(texto.corpo),
    link: `${ligacoes.raizTextos ?? ''}${texto.slug}.html`,
    corpo: texto.corpo,
    criadoEm: texto.criadoEm,
    atualizadoEm: texto.atualizadoEm,
  }));
  // As próprias e as de sempre, menos as tiradas, pela ordem escolhida no editor (lib/pedido/perguntas.js)
  const perguntas = perguntasDoSite(dados, perguntasDeSempre(cliente.dados), dados.desmarcacao).map(({ pergunta, resposta }) => ({ pergunta, resposta }));
  // Os textos de sempre que a pessoa tirou do site (lib/pedido/campos.js, TEXTOS_OCULTAVEIS)
  const tirados = Array.isArray(dados.textosOcultos) ? dados.textosOcultos : [];

  // ---------- A parte legal (nenhuma família a muda): a identificação que a lei pede num site de saúde ----------
  // Decreto-Lei n.º 7/2004, artigo 10.º, e Regulamento da ERS n.º 1058/2016 (ver pesquisa/06-revisao-juridica.md)
  // Em ficha: quem é e, em cada linha, um rótulo e o valor (o rodapé desenha-a; ver pagina.js, rodapeHtml)
  const regras = regrasDoSite(dados);
  const titular = clinica
    ? `${dados.entidade || dados.nome}${dados.entidade && dados.entidade !== dados.nome ? ` (${dados.nome})` : ''} · ${dados.titulo}`
    : `${dados.nome} · ${dados.titulo}`;
  const identificacao = [
    clinica
      ? { rotulo: 'Profissionais', valor: escapar(cedulasDaEquipa(dados)) }
      : { rotulo: 'Cédula profissional', valor: escapar(`N.º ${dados.cedula}, emitida pela ${profissao.ordem} (Portugal)`) },
    dados.ers && { rotulo: 'Registo na Entidade Reguladora da Saúde', valor: escapar(`N.º ${dados.ers}`) },
    // A licença das clínicas e, na fisioterapia e na terapia da fala, de quem tem espaço próprio (Portaria 88/2024/1)
    dados.licenca && { rotulo: 'Licença de funcionamento', valor: escapar(`N.º ${dados.licenca}`) },
    dados.nif && { rotulo: 'NIF', valor: escapar(dados.nif) },
    (dados.morada || dados.moradaProfissional) && { rotulo: 'Morada', valor: escapar(dados.morada || dados.moradaProfissional) },
    // As regras de cada profissão do site; sem ordem (a terapia da fala), a lei que a regula (lib/sites/modelo.js, regrasDoSite)
    regras.length > 0 && { rotulo: regras.length > 1 ? 'Regras das profissões' : 'Regras da profissão', valor: regras.join('<br>') },
  ].filter(Boolean);

  // ---------- Metadados, partilha e o pedido de marcação ----------
  // A imagem da partilha do link: a desenhada ao publicar (lib/sites/partilha.js, 1200 × 630, com o desenho do site)
  const imagemDaPartilha = ligacoes.imagemDePartilha ?? '';
  const partilhaHtml = ligacoes.urlSite
    ? [
        `<meta property="og:url" content="${escapar(ligacoes.urlSite)}">`,
        `<link rel="canonical" href="${escapar(ligacoes.urlSite)}">`,
        ...(imagemDaPartilha
          ? [
              `<meta property="og:image" content="${escapar(ligacoes.urlSite + imagemDaPartilha)}">`,
              '<meta property="og:image:width" content="1200">',
              '<meta property="og:image:height" content="630">',
              `<meta property="og:image:alt" content="${escapar(`${dados.nome}, ${dados.titulo}`)}">`,
              '<meta name="twitter:card" content="summary_large_image">',
            ]
          : []),
      ]
        .filter(Boolean)
        .join('\n')
    : '';
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    ...tipoDoJsonLd(dados),
    name: `${dados.nome} · ${dados.titulo}`,
    description: dados.apresentacao,
    telephone: `+${numeroInternacional(dados.telefone)}`,
    email: dados.email,
    ...(ligacoes.urlSite ? { url: ligacoes.urlSite } : {}),
    ...(dados.morada ? { address: { '@type': 'PostalAddress', streetAddress: dados.morada, addressCountry: 'PT' } } : {}),
    ...(outrasLinguas.length
      ? { contactPoint: { '@type': 'ContactPoint', telephone: `+${numeroInternacional(dados.telefone)}`, availableLanguage: linguas.map((nome) => LINGUAS[nome].codigo) } }
      : {}),
  }).replace(/</g, '\\u003c');
  const pedidoHtml =
    principal.contacto === 'whatsapp' && dados.pedidoGuiado !== 'nao' && numeroInternacional(whatsapp)
      ? pedidoDeMarcacaoHtml({ dados, clinica, equipa, online, whatsapp, linkGenerico: whatsappLink })
      : '';
  const comDatas = Boolean(aviso) || horarios.length > 0;

  return {
    cliente,
    dados,
    profissao,
    clinica,
    equipa,
    // A caixa de crise (112 e SNS 24) só nos sites com psicologia (decidido a 3/11/2026; pesquisa/11-quatro-profissoes.md)
    urgencias: profissoesDoSite(dados).includes('psicologia'),
    voz,
    identidade,
    ligacoes,
    nome: dados.nome,
    titulo: dados.titulo,
    frase: dados.frase,
    apresentacao: dados.apresentacao,
    descricao: `${dados.titulo}. ${dados.apresentacao}`,
    cidade: dados.cidade || '',
    imagens: { retrato, galeria, logotipo },
    vagas: { estado: vagas, texto: vagas === 'oculto' ? '' : vagas === 'sim' ? voz.vagasSim : TEXTO_VAGAS[vagas] },
    botoes: {
      principal,
      secundario,
      contactos,
      tituloContactos: semVagas ? 'Lista de espera' : `Marque a sua primeira ${sessao}`,
      notaContactos: semVagas
        ? voz.semVagas
        : (dados.notaContacto ?? ''),
    },
    aviso,
    horarios,
    escolhasDeQuem,
    linguas: { todas: linguas, outras: outrasLinguas, frases: frasesDasLinguas, texto: comMaiuscula(porExtenso(linguas.map(nomeDaLingua))) },
    selos,
    areas: dados.areas ?? [],
    // O texto de cada área, se o tiver (da biblioteca, lib/textos/textosDoSite.js, ou escrito no painel e na app). Com algum, as
    // famílias mostram as áreas com o texto por baixo do nome.
    textosDasAreas: Object.fromEntries((dados.areas ?? []).map((area) => [area, String(dados.textosDasAreas?.[area] ?? '').trim()]).filter(([, texto]) => texto)),
    paraQuem: dados.paraQuem ?? [],
    servicos,
    consultasOnde: dados.consultasOnde,
    horario: dados.horario ?? [],
    comoTrabalho: dados.comoTrabalho ?? [],
    // Só a que a pessoa contou: o texto de sempre vai nas perguntas frequentes
    primeiraConsulta: tirados.includes('primeiraConsulta') ? '' : (cliente.dados.primeiraConsulta ?? ''),
    sobre: dados.sobre ?? [],
    // Desde quando dá consultas e a formação, num cartão só (voz.formacao é o título dele)
    formacao: [desde && `${sessoes} desde ${desde}`, ...formacao].filter(Boolean),
    // O caminho até à consulta, escrito pela pessoa: como chegar ao consultório (com ou sem fotografias) e, nas consultas
    // online, o texto dela em vez dos 3 passos iguais em todos os sites
    comoChegar: Array.isArray(dados.comoChegar) ? dados.comoChegar : [],
    comoOnline: online && Array.isArray(dados.comoOnline) ? dados.comoOnline : [],
    online,
    // A secção das consultas online: só com o texto da pessoa, ou para quem só as dá online
    passosOnline: online && (soOnline(dados) || dados.comoOnline?.length) ? passosOnline(voz) : [],
    quandoNao: Array.isArray(dados.naoAcompanho) ? dados.naoAcompanho : [],
    textos,
    perguntas,
    contactos: { telefone: dados.telefone, telLink, email: dados.email, morada: dados.morada, mapa: dados.mapa },
    legal: { titular, identificacao, linkPrivacidade: ligacoes.linkPrivacidade ?? '#', simboloSvg: simboloDecorativo() },
    partilhaHtml,
    jsonLd,
    pedidoHtml,
    script: (texto = '') => scriptHtml({ urlEstatisticas: ligacoes.urlEstatisticas, site: cliente.slug, texto, comDatas, comPedido: Boolean(pedidoHtml), semScripts: ligacoes.semScripts }),
    ano: new Date().getFullYear(),
  };
}
