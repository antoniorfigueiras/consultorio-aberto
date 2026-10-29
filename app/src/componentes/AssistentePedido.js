'use client';

import { useEffect, useRef, useState } from 'react';
import {
  AREAS,
  DURACOES,
  MAXIMO_EQUIPA,
  ONDE,
  PARA_QUEM,
  PASSOS_OPCIONAIS,
  REDE,
  RESPOSTAS_INICIAIS,
  TITULOS,
  TITULOS_CLINICA,
  VAGAS,
  erroDoPasso,
  errosDasRespostas,
  passosDe,
} from '@/lib/assistente';
import { CORES, ESTILOS, LETRAS } from '@/lib/aspeto';

const CHAVE_GUARDADA = 'consultorio-aberto:pedido';
const MAXIMO_FOTOGRAFIA = 10 * 1024 * 1024;
const MAXIMO_GALERIA = 4;
const FORMATOS_IMAGEM = ['image/jpeg', 'image/png', 'image/webp'];
const TIPOS = [
  { valor: 'individual', nome: 'Para mim' },
  { valor: 'clinica', nome: 'Para a minha clínica' },
];

// Secção do site que a pré-visualização mostra em cada passo
const SECCAO_DO_PASSO = { equipa: 'equipa', onde: 'consultas', paraQuem: 'para-quem', areas: 'ajuda', consulta: 'consultas', contactos: 'contactos', sobre: 'sobre', fotografia: 'espaco' };

// As respostas ficam guardadas neste browser, para não se perderem se a página fechar a meio
function lerGuardadas() {
  try {
    const texto = window.localStorage.getItem(CHAVE_GUARDADA);
    return texto ? { ...RESPOSTAS_INICIAIS, ...JSON.parse(texto) } : null;
  } catch {
    return null;
  }
}

function guardar(respostas) {
  try {
    window.localStorage.setItem(CHAVE_GUARDADA, JSON.stringify(respostas));
  } catch {}
}

function esquecer() {
  try {
    window.localStorage.removeItem(CHAVE_GUARDADA);
  } catch {}
}

const CERTO = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

function Fichas({ rotulo, opcoes, escolhidas, aoEscolher }) {
  return (
    <div className="fichas" role="group" aria-label={rotulo}>
      {opcoes.map((opcao) => {
        const valor = typeof opcao === 'string' ? opcao : opcao.valor;
        const nome = typeof opcao === 'string' ? opcao : opcao.nome;
        const ativa = escolhidas.includes(valor);
        return (
          <button key={valor} type="button" className="ficha" aria-pressed={ativa} onClick={() => aoEscolher(valor)}>
            {ativa && CERTO}
            {nome}
          </button>
        );
      })}
    </div>
  );
}

function Acrescentar({ id, rotulo, aoAcrescentar }) {
  const [valor, setValor] = useState('');
  const juntar = () => {
    const limpo = valor.trim().replace(/\s+/g, ' ');
    if (limpo) aoAcrescentar(limpo.charAt(0).toUpperCase() + limpo.slice(1));
    setValor('');
  };
  return (
    <div className="acrescentar">
      <label htmlFor={id}>{rotulo}</label>
      <div className="acrescentar__linha">
        <input
          id={id}
          type="text"
          value={valor}
          maxLength={40}
          onChange={(evento) => setValor(evento.target.value)}
          onKeyDown={(evento) => {
            if (evento.key === 'Enter') {
              evento.preventDefault();
              juntar();
            }
          }}
        />
        <button type="button" className="botao botao--contorno botao--pequeno" onClick={juntar}>
          Juntar
        </button>
      </div>
    </div>
  );
}

// origem: de onde veio quem está a responder (lib/origens.js); convite: { codigo, nome, desconto } de quem o convidou, ou null.
// Antes de abrir (preLancamento), dá para experimentar tudo, mas o último passo inscreve na lista de lançamento em vez de
// enviar o pedido: as respostas ficam neste browser para o dia em que abrirmos. colega: o código da ligação de um colega
// da lista que convidou (lib/lancamento.js).
// para: 'clinica' quando se chega pelo botão das clínicas (/comecar?para=clinica)
export default function AssistentePedido({ origem = '', convite = null, preLancamento = false, colega = '', para = '' }) {
  const [respostas, setRespostas] = useState(RESPOSTAS_INICIAIS);
  const [indice, setIndice] = useState(0);
  const [erro, setErro] = useState('');
  const [fotografia, setFotografia] = useState(null);
  // O logótipo e as fotografias do consultório: { ficheiro, url } escolhidos neste browser, enviados com o pedido
  const [logotipo, setLogotipo] = useState(null);
  const [galeria, setGaleria] = useState([]);
  const [consentimento, setConsentimento] = useState(false);
  // O email para a lista de lançamento: o das respostas, até ser mudado
  const [emailLista, setEmailLista] = useState(null);
  const [aEnviar, setAEnviar] = useState(false);
  const [html, setHtml] = useState('');
  const [previaAberta, setPreviaAberta] = useState(false);
  const [largura, setLargura] = useState('telemovel');
  const carregadas = useRef(false);
  const quadro = useRef(null);
  const posicao = useRef(0);
  const titulo = useRef(null);

  const PASSOS = passosDe(respostas);
  const clinica = respostas.tipo === 'clinica';
  const passo = PASSOS[indice];
  const total = PASSOS.length;
  const opcional = PASSOS_OPCIONAIS.includes(passo);
  const primeiroNome = respostas.nome.trim().split(/\s+/)[0];

  useEffect(() => {
    const guardadas = lerGuardadas();
    if (guardadas || para === 'clinica') setRespostas({ ...(guardadas ?? RESPOSTAS_INICIAIS), ...(para === 'clinica' ? { tipo: 'clinica' } : {}) });
    carregadas.current = true;
  }, []);

  useEffect(() => {
    if (carregadas.current) guardar(respostas);
  }, [respostas]);

  // Pede ao servidor o site com as respostas, pouco depois da última mudança
  useEffect(() => {
    const controlo = new AbortController();
    const espera = setTimeout(async () => {
      try {
        const resposta = await fetch('/api/pre-visualizar-pedido', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ respostas, fotografiaPrevia: fotografia?.url ?? '', logotipoPrevia: logotipo?.url ?? '', galeriaPrevia: galeria.map((foto) => foto.url) }),
          signal: controlo.signal,
        });
        if (!resposta.ok) return;
        const novo = await resposta.text();
        posicao.current = quadro.current?.contentWindow?.scrollY ?? 0;
        setHtml(novo);
      } catch {}
    }, 350);
    return () => {
      clearTimeout(espera);
      controlo.abort();
    };
  }, [respostas, fotografia, logotipo, galeria]);

  // Na equipa de uma clínica, a primeira linha aparece já aberta
  useEffect(() => {
    if (passo === 'equipa' && !respostas.equipa.length) setRespostas((atuais) => ({ ...atuais, equipa: [{ nome: '', titulo: '', cedula: '' }] }));
  }, [passo]);

  // Em cada passo: foco na resposta (ou no título) e a pré-visualização mostra a secção certa
  useEffect(() => {
    const principal = document.querySelector('[data-principal]');
    if (principal) principal.focus();
    else titulo.current?.focus();

    const documento = quadro.current?.contentDocument;
    const seccao = SECCAO_DO_PASSO[passo] && documento?.getElementById(SECCAO_DO_PASSO[passo]);
    if (seccao) seccao.scrollIntoView({ behavior: 'smooth', block: 'start' });
    else if (['nome', 'titulo', 'cedula', 'registo', 'vagas', 'aspeto'].includes(passo)) quadro.current?.contentWindow?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [indice]);

  const mudar = (campo, valor) => {
    setRespostas((atuais) => ({ ...atuais, [campo]: valor }));
    setErro('');
  };

  const alternar = (campo, valor) => {
    setRespostas((atuais) => {
      const lista = atuais[campo];
      return { ...atuais, [campo]: lista.includes(valor) ? lista.filter((item) => item !== valor) : [...lista, valor] };
    });
    setErro('');
  };

  const irPara = (nomePasso) => {
    setErro('');
    setIndice(PASSOS.indexOf(nomePasso));
  };

  function avancar(evento) {
    evento.preventDefault();
    const encontrado = erroDoPasso(passo, respostas);
    if (encontrado) {
      setErro(encontrado);
      return;
    }
    setErro('');
    setIndice((atual) => Math.min(atual + 1, total - 1));
  }

  function saltar() {
    if (passo === 'sobre') mudar('sobre', '');
    setErro('');
    setIndice((atual) => Math.min(atual + 1, total - 1));
  }

  function escolherFotografia(evento) {
    const ficheiro = evento.target.files?.[0];
    evento.target.value = '';
    if (!ficheiro) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(ficheiro.type)) {
      setErro('Usa uma fotografia em JPG, PNG ou WEBP.');
      return;
    }
    if (ficheiro.size > MAXIMO_FOTOGRAFIA) {
      setErro('A fotografia pode ter até 10 MB.');
      return;
    }
    if (fotografia) URL.revokeObjectURL(fotografia.url);
    setFotografia({ ficheiro, url: URL.createObjectURL(ficheiro) });
    setErro('');
  }

  function tirarFotografia() {
    if (fotografia) URL.revokeObjectURL(fotografia.url);
    setFotografia(null);
  }

  // Uma imagem escolhida neste browser, já validada, ou null (e o erro no ecrã)
  function imagemValida(evento) {
    const ficheiro = evento.target.files?.[0];
    evento.target.value = '';
    if (!ficheiro) return null;
    if (!FORMATOS_IMAGEM.includes(ficheiro.type)) {
      setErro('Usa uma imagem em JPG, PNG ou WEBP.');
      return null;
    }
    if (ficheiro.size > MAXIMO_FOTOGRAFIA) {
      setErro('A imagem pode ter até 10 MB.');
      return null;
    }
    setErro('');
    return { ficheiro, url: URL.createObjectURL(ficheiro) };
  }

  function escolherLogotipo(evento) {
    const escolhido = imagemValida(evento);
    if (!escolhido) return;
    if (logotipo) URL.revokeObjectURL(logotipo.url);
    setLogotipo(escolhido);
  }

  function tirarLogotipo() {
    if (logotipo) URL.revokeObjectURL(logotipo.url);
    setLogotipo(null);
  }

  function juntarAGaleria(evento) {
    const escolhida = imagemValida(evento);
    if (escolhida) setGaleria((atual) => [...atual, escolhida].slice(0, MAXIMO_GALERIA));
  }

  function tirarDaGaleria(url) {
    URL.revokeObjectURL(url);
    setGaleria((atual) => atual.filter((foto) => foto.url !== url));
  }

  // A equipa de uma clínica: cada linha é um profissional
  const mudarMembro = (i, campo, valor) => {
    setRespostas((atuais) => ({ ...atuais, equipa: atuais.equipa.map((membro, j) => (j === i ? { ...membro, [campo]: valor } : membro)) }));
    setErro('');
  };
  const juntarMembro = () => setRespostas((atuais) => ({ ...atuais, equipa: [...atuais.equipa, { nome: '', titulo: '', cedula: '' }].slice(0, MAXIMO_EQUIPA) }));
  const tirarMembro = (i) => setRespostas((atuais) => ({ ...atuais, equipa: atuais.equipa.filter((_, j) => j !== i) }));

  // Antes de abrir: inscreve na lista de lançamento (as respostas ficam guardadas neste browser)
  async function inscrever(evento) {
    evento.preventDefault();
    if (!consentimento) {
      setErro('Para te avisarmos, marca a caixa a aceitar o email do lançamento.');
      return;
    }
    setAEnviar(true);
    setErro('');
    try {
      const resposta = await fetch('/api/lancamento', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: emailLista ?? respostas.email, profissao: 'psicologia', consentimento: true, origem, colega }),
      });
      const resultado = await resposta.json().catch(() => ({}));
      if (resultado.ok) {
        window.location.href = '/lancamento/obrigado';
        return;
      }
      setErro(resultado.erro ?? 'Não foi possível inscrever-te. Tenta outra vez.');
    } catch {
      setErro('Sem ligação à internet. Tenta outra vez.');
    }
    setAEnviar(false);
  }

  function apagarRespostas() {
    esquecer();
    tirarFotografia();
    tirarLogotipo();
    for (const foto of galeria) URL.revokeObjectURL(foto.url);
    setGaleria([]);
    setRespostas(RESPOSTAS_INICIAIS);
    setEmailLista(null);
    setIndice(0);
  }

  async function enviar(evento) {
    evento.preventDefault();
    const erros = errosDasRespostas(respostas);
    const primeiroErro = PASSOS.find((nome) => erros[nome]);
    if (primeiroErro) {
      irPara(primeiroErro);
      setErro(erros[primeiroErro]);
      return;
    }
    if (!consentimento) {
      setErro('Para continuar, confirma que leste os termos do serviço e o aviso de privacidade.');
      return;
    }

    setAEnviar(true);
    setErro('');
    const corpo = new FormData();
    corpo.append('respostas', JSON.stringify(respostas));
    corpo.append('consentimento', 'sim');
    corpo.append('origem', origem);
    if (convite) corpo.append('convite', convite.codigo);
    if (fotografia) corpo.append('fotografia', fotografia.ficheiro);
    if (logotipo) corpo.append('logotipo', logotipo.ficheiro);
    for (const foto of galeria) corpo.append('galeria', foto.ficheiro);

    try {
      const resposta = await fetch('/api/pedidos', { method: 'POST', body: corpo });
      const resultado = await resposta.json();
      if (resultado.ok) {
        esquecer();
        window.location.href = '/comecar/obrigado';
        return;
      }
      const passoComErro = PASSOS.find((nome) => resultado.erros?.[nome]);
      if (passoComErro && passoComErro !== 'enviar') irPara(passoComErro);
      setErro(resultado.erros?.[passoComErro] ?? resultado.erro ?? 'Não foi possível enviar.');
    } catch {
      setErro('Não foi possível enviar. Verifica a ligação à internet e tenta outra vez.');
    }
    setAEnviar(false);
  }

  const onde = ONDE.find((opcao) => opcao.valor === respostas.onde);
  const extras = (lista, base) => [...base, ...lista.filter((item) => !base.includes(item))];

  const resumo = [
    { passo: 'nome', rotulo: clinica ? 'Clínica' : 'Nome', valor: respostas.nome },
    { passo: 'titulo', rotulo: clinica ? 'Como se apresenta' : 'Como te apresentas', valor: respostas.titulo },
    ...(clinica
      ? [
          {
            passo: 'equipa',
            rotulo: 'Equipa',
            valor: respostas.equipa.map((membro) => membro.nome.trim()).filter(Boolean).join(', '),
          },
          {
            passo: 'registo',
            rotulo: 'Empresa, ERS e NIF',
            valor: [respostas.entidade, respostas.ers && `ERS ${respostas.ers}`, respostas.nif && `NIF ${respostas.nif}`].filter(Boolean).join(' · '),
          },
        ]
      : [
          {
            passo: 'cedula',
            rotulo: 'Cédula, ERS e NIF',
            valor: [respostas.cedula, respostas.ers && `ERS ${respostas.ers}`, respostas.nif && `NIF ${respostas.nif}`].filter(Boolean).join(' · '),
          },
        ]),
    { passo: 'onde', rotulo: 'Onde', valor: [onde?.nome, respostas.onde !== 'online' && respostas.cidade].filter(Boolean).join(', ') },
    { passo: 'paraQuem', rotulo: 'Com quem trabalhas', valor: respostas.paraQuem.join(', ') },
    { passo: 'areas', rotulo: 'Áreas', valor: respostas.areas.join(', ') },
    { passo: 'consulta', rotulo: 'Consultas', valor: `${respostas.duracao} minutos · ${respostas.preco} €` },
    { passo: 'contactos', rotulo: 'Contactos', valor: [respostas.telefone, respostas.email].filter(Boolean).join(' · ') },
    {
      passo: 'vagas',
      rotulo: 'Vagas e rede',
      valor: [VAGAS.find((opcao) => opcao.valor === respostas.vagas)?.nome, respostas.rede === 'sim' ? 'Na rede' : respostas.rede === 'nao' ? 'Fora da rede' : '']
        .filter(Boolean)
        .join(' · '),
    },
    {
      passo: 'aspeto',
      rotulo: 'Aspeto',
      valor: [
        ESTILOS.find((opcao) => opcao.valor === respostas.estilo)?.nome,
        CORES.find((opcao) => opcao.valor === (respostas.cor || 'violeta'))?.nome,
        `letra ${LETRAS.find((opcao) => opcao.valor === respostas.letra)?.nome.toLowerCase()}`,
      ]
        .filter(Boolean)
        .join(' · '),
    },
    { passo: 'sobre', rotulo: clinica ? 'Sobre a clínica' : 'Sobre ti', valor: respostas.sobre.trim() ? 'Escrito por ti' : 'Escrevemos uma primeira versão' },
    {
      passo: 'fotografia',
      rotulo: 'Fotografias',
      valor: [fotografia && 'fotografia', logotipo && 'logótipo', galeria.length && `${galeria.length} do espaço`].filter(Boolean).join(', ') || 'Envias depois',
    },
  ];

  return (
    <div className="assistente">
      <div className="assistente__perguntas">
        <header className="assistente__topo">
          <a href="/">
            <img src="/recursos/partilhado/marca/logotipo-claro.svg" alt="Consultório Aberto" />
          </a>
          <button type="button" className="ver-site" onClick={() => setPreviaAberta(true)}>
            Ver o meu site
          </button>
        </header>
        {convite && (
          <p className="assistente__convite">
            <strong>Convite de {convite.nome}.</strong> Se fizeres o teu site connosco, tens {convite.desconto} € de desconto na primeira anuidade.
          </p>
        )}
        {preLancamento && (
          <p className="assistente__convite">
            <strong>Ainda não abrimos.</strong> Experimenta à vontade: vês o teu site a nascer e, no fim, deixas o email para te avisarmos no dia.
          </p>
        )}

        <div
          className="progresso"
          role="progressbar"
          aria-label="Progresso"
          aria-valuemin={1}
          aria-valuemax={total}
          aria-valuenow={indice + 1}
          aria-valuetext={`Passo ${indice + 1} de ${total}`}
        >
          <span style={{ width: `${((indice + 1) / total) * 100}%` }} />
        </div>
        <p className="progresso__texto">
          Passo {indice + 1} de {total}
        </p>

        <form className="passo" key={passo} onSubmit={passo !== 'enviar' ? avancar : preLancamento ? inscrever : enviar} noValidate>
          {passo === 'nome' && (
            <>
              <Fichas rotulo="Para quem é o site" opcoes={TIPOS} escolhidas={[respostas.tipo]} aoEscolher={(valor) => mudar('tipo', valor)} />
              <h1 ref={titulo} tabIndex={-1}>
                {clinica ? 'Como se chama a clínica?' : 'Olá! Como te chamas?'}
              </h1>
              <p className="passo__ajuda">{clinica ? 'É assim que a clínica vai aparecer no site. A equipa vem a seguir.' : 'É assim que vais aparecer no teu site.'}</p>
              <label className="escondido" htmlFor="r-nome">
                {clinica ? 'Nome da clínica' : 'Nome'}
              </label>
              <input
                id="r-nome"
                data-principal
                className="entrada-grande"
                type="text"
                autoComplete={clinica ? 'organization' : 'name'}
                maxLength={80}
                placeholder={clinica ? 'Por exemplo, Clínica Mente Serena' : 'Por exemplo, Joana Silva'}
                value={respostas.nome}
                onChange={(evento) => mudar('nome', evento.target.value)}
              />
            </>
          )}

          {passo === 'titulo' && (
            <>
              <h1 ref={titulo} tabIndex={-1}>
                {clinica ? 'Como se apresenta a clínica?' : primeiroNome ? `Prazer, ${primeiroNome}. Como te apresentas?` : 'Como te apresentas?'}
              </h1>
              <p className="passo__ajuda">Escolhe uma opção ou escreve a tua.</p>
              <Fichas rotulo="Como te apresentas" opcoes={clinica ? TITULOS_CLINICA : TITULOS} escolhidas={[respostas.titulo]} aoEscolher={(valor) => mudar('titulo', valor)} />
              <div className="acrescentar">
                <label htmlFor="r-titulo">Ou escreve como preferes</label>
                <input
                  id="r-titulo"
                  type="text"
                  maxLength={80}
                  placeholder={clinica ? 'Por exemplo, Clínica de psicologia e terapia familiar' : 'Por exemplo, Psicóloga educacional'}
                  value={(clinica ? TITULOS_CLINICA : TITULOS).includes(respostas.titulo) ? '' : respostas.titulo}
                  onChange={(evento) => mudar('titulo', evento.target.value)}
                />
              </div>
            </>
          )}

          {passo === 'cedula' && (
            <>
              <h1 ref={titulo} tabIndex={-1}>
                Qual é o número da tua cédula profissional?
              </h1>
              <p className="passo__ajuda">Aparece no site, junto ao nome da Ordem. Dá confiança a quem te procura.</p>
              <label className="escondido" htmlFor="r-cedula">
                Número da cédula
              </label>
              <input
                id="r-cedula"
                data-principal
                className="entrada-grande"
                type="text"
                inputMode="numeric"
                maxLength={20}
                value={respostas.cedula}
                onChange={(evento) => mudar('cedula', evento.target.value)}
              />
              <div className="campos-extra">
                <p className="passo__ajuda">
                  A lei pede que os sites de saúde mostrem também o registo na Entidade Reguladora da Saúde (está na certidão, por exemplo E123456) e o NIF. Ficam
                  no fundo do site.
                </p>
                <div className="acrescentar">
                  <label htmlFor="r-ers">
                    Número de registo na ERS <span className="campo__opcional">(opcional, podes juntar depois)</span>
                  </label>
                  <input id="r-ers" type="text" maxLength={20} value={respostas.ers ?? ''} onChange={(evento) => mudar('ers', evento.target.value)} />
                </div>
                <div className="acrescentar">
                  <label htmlFor="r-nif">
                    NIF <span className="campo__opcional">(opcional, podes juntar depois)</span>
                  </label>
                  <input
                    id="r-nif"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={11}
                    value={respostas.nif ?? ''}
                    onChange={(evento) => mudar('nif', evento.target.value)}
                  />
                </div>
              </div>
            </>
          )}

          {passo === 'equipa' && (
            <>
              <h1 ref={titulo} tabIndex={-1}>
                Quem faz parte da equipa?
              </h1>
              <p className="passo__ajuda">
                O nome, o título e a cédula de cada psicólogo: a lei pede a cédula de cada um no site. As fotografias e as áreas de cada um juntam-se depois, na
                app. O preço inclui até 5 profissionais.
              </p>
              <ol className="equipa-pedido">
                {respostas.equipa.map((membro, i) => (
                  <li key={i} className="equipa-pedido__membro">
                    <div className="acrescentar">
                      <label htmlFor={`r-equipa-${i}-nome`}>Nome</label>
                      <input id={`r-equipa-${i}-nome`} type="text" maxLength={80} value={membro.nome} onChange={(evento) => mudarMembro(i, 'nome', evento.target.value)} />
                    </div>
                    <div className="acrescentar">
                      <label htmlFor={`r-equipa-${i}-titulo`}>Título</label>
                      <input
                        id={`r-equipa-${i}-titulo`}
                        type="text"
                        maxLength={80}
                        list="titulos-equipa"
                        placeholder="Por exemplo, Psicóloga clínica"
                        value={membro.titulo}
                        onChange={(evento) => mudarMembro(i, 'titulo', evento.target.value)}
                      />
                    </div>
                    <div className="acrescentar">
                      <label htmlFor={`r-equipa-${i}-cedula`}>Cédula profissional n.º</label>
                      <input
                        id={`r-equipa-${i}-cedula`}
                        type="text"
                        inputMode="numeric"
                        maxLength={20}
                        value={membro.cedula}
                        onChange={(evento) => mudarMembro(i, 'cedula', evento.target.value)}
                      />
                    </div>
                    {respostas.equipa.length > 1 && (
                      <button type="button" className="botao botao--texto" onClick={() => tirarMembro(i)}>
                        Tirar<span className="escondido"> {membro.nome || `o psicólogo ${i + 1}`}</span>
                      </button>
                    )}
                  </li>
                ))}
              </ol>
              <datalist id="titulos-equipa">
                {TITULOS.map((opcao) => (
                  <option key={opcao} value={opcao} />
                ))}
              </datalist>
              {respostas.equipa.length < MAXIMO_EQUIPA && (
                <button type="button" className="botao botao--contorno" onClick={juntarMembro}>
                  Juntar outro psicólogo
                </button>
              )}
            </>
          )}

          {passo === 'registo' && (
            <>
              <h1 ref={titulo} tabIndex={-1}>
                Os dados da clínica
              </h1>
              <p className="passo__ajuda">A lei pede que os sites de saúde mostrem quem presta os cuidados. Ficam no fundo do site. Tudo opcional agora: podes juntar depois.</p>
              <div className="campos-extra">
                <div className="acrescentar">
                  <label htmlFor="r-entidade">
                    Denominação social <span className="campo__opcional">(por exemplo, Mente Serena, Lda.)</span>
                  </label>
                  <input id="r-entidade" type="text" maxLength={120} autoComplete="organization" value={respostas.entidade ?? ''} onChange={(evento) => mudar('entidade', evento.target.value)} />
                </div>
                <div className="acrescentar">
                  <label htmlFor="r-nif-clinica">NIF da empresa</label>
                  <input id="r-nif-clinica" type="text" inputMode="numeric" autoComplete="off" maxLength={11} value={respostas.nif ?? ''} onChange={(evento) => mudar('nif', evento.target.value)} />
                </div>
                <div className="acrescentar">
                  <label htmlFor="r-ers-clinica">
                    Número de registo na ERS <span className="campo__opcional">(está na certidão, por exemplo E123456)</span>
                  </label>
                  <input id="r-ers-clinica" type="text" maxLength={20} value={respostas.ers ?? ''} onChange={(evento) => mudar('ers', evento.target.value)} />
                </div>
                <div className="acrescentar">
                  <label htmlFor="r-licenca">
                    Licença de funcionamento <span className="campo__opcional">(só se a clínica tiver uma)</span>
                  </label>
                  <input id="r-licenca" type="text" maxLength={40} value={respostas.licenca ?? ''} onChange={(evento) => mudar('licenca', evento.target.value)} />
                </div>
              </div>
            </>
          )}

          {passo === 'aspeto' && (
            <>
              <h1 ref={titulo} tabIndex={-1}>
                Que cara queres dar ao site?
              </h1>
              <p className="passo__ajuda">Vês a mudança logo, ao lado. Mudas quando quiseres, na app.</p>
              <h2 className="passo__subtitulo">Estilo</h2>
              <div className="opcoes-aspeto" role="group" aria-label="Estilo do site">
                {ESTILOS.map((estilo) => (
                  <button key={estilo.valor} type="button" className="opcao-aspeto" aria-pressed={respostas.estilo === estilo.valor} onClick={() => mudar('estilo', estilo.valor)}>
                    <strong>{estilo.nome}</strong>
                    <span>{estilo.descricao}</span>
                  </button>
                ))}
              </div>
              {respostas.estilo === 'fotografia' && !galeria.length && (
                <p className="passo__ajuda">Junta as fotografias {clinica ? 'da clínica' : 'do consultório'} no último passo. Sem elas, o site fica no estilo claro.</p>
              )}
              <h2 className="passo__subtitulo">Cor</h2>
              <div className="cores" role="group" aria-label="Cor">
                {CORES.map((cor) => (
                  <button
                    key={cor.valor}
                    type="button"
                    className="cor"
                    style={{ '--amostra': cor.cor }}
                    aria-pressed={(respostas.cor || 'violeta') === cor.valor}
                    onClick={() => mudar('cor', cor.valor)}
                  >
                    <span className="cor__amostra" aria-hidden="true" />
                    {cor.nome}
                  </button>
                ))}
              </div>
              <h2 className="passo__subtitulo">Letra dos títulos</h2>
              <div className="opcoes-aspeto" role="group" aria-label="Letra dos títulos">
                {LETRAS.map((letra) => (
                  <button
                    key={letra.valor}
                    type="button"
                    className={`opcao-aspeto opcao-aspeto--${letra.valor}`}
                    aria-pressed={respostas.letra === letra.valor}
                    onClick={() => mudar('letra', letra.valor)}
                  >
                    <strong>{letra.nome}</strong>
                    <span>{letra.descricao}</span>
                  </button>
                ))}
              </div>
            </>
          )}

          {passo === 'onde' && (
            <>
              <h1 ref={titulo} tabIndex={-1}>
                {clinica ? 'Onde são as consultas?' : 'Onde dás consultas?'}
              </h1>
              <Fichas rotulo="Onde dás consultas" opcoes={ONDE} escolhidas={[respostas.onde]} aoEscolher={(valor) => mudar('onde', valor)} />
              {respostas.onde && respostas.onde !== 'online' && (
                <div className="campos-extra">
                  <div className="acrescentar">
                    <label htmlFor="r-cidade">Em que cidade?</label>
                    <input id="r-cidade" type="text" maxLength={60} value={respostas.cidade} onChange={(evento) => mudar('cidade', evento.target.value)} />
                  </div>
                  <div className="acrescentar">
                    <label htmlFor="r-morada">
                      Morada do consultório <span className="campo__opcional">(opcional, podes juntar depois)</span>
                    </label>
                    <input id="r-morada" type="text" maxLength={200} value={respostas.morada} onChange={(evento) => mudar('morada', evento.target.value)} />
                  </div>
                </div>
              )}
              {respostas.onde === 'online' && (
                <div className="campos-extra">
                  <p className="passo__ajuda">
                    Mesmo só com consultas online, a lei pede a morada onde estás estabelecido (pode ser a do registo na ERS). Fica só no fundo do site, não nos contactos.
                  </p>
                  <div className="acrescentar">
                    <label htmlFor="r-morada-profissional">
                      Morada profissional <span className="campo__opcional">(opcional, podes juntar depois)</span>
                    </label>
                    <input
                      id="r-morada-profissional"
                      type="text"
                      maxLength={200}
                      value={respostas.moradaProfissional ?? ''}
                      onChange={(evento) => mudar('moradaProfissional', evento.target.value)}
                    />
                  </div>
                </div>
              )}
            </>
          )}

          {passo === 'paraQuem' && (
            <>
              <h1 ref={titulo} tabIndex={-1}>
                {clinica ? 'Com quem trabalham?' : 'Com quem trabalhas?'}
              </h1>
              <p className="passo__ajuda">Escolhe todas as que se aplicam.</p>
              <Fichas
                rotulo="Com quem trabalhas"
                opcoes={extras(respostas.paraQuem, PARA_QUEM)}
                escolhidas={respostas.paraQuem}
                aoEscolher={(valor) => alternar('paraQuem', valor)}
              />
              <Acrescentar id="r-para-quem" rotulo="Outro grupo" aoAcrescentar={(valor) => !respostas.paraQuem.includes(valor) && alternar('paraQuem', valor)} />
            </>
          )}

          {passo === 'areas' && (
            <>
              <h1 ref={titulo} tabIndex={-1}>
                {clinica ? 'Em que áreas trabalham?' : 'Em que áreas trabalhas?'}
              </h1>
              <p className="passo__ajuda">Escolhe até 8. No site aparecem em «Como posso ajudar».</p>
              <Fichas rotulo="Áreas" opcoes={extras(respostas.areas, AREAS)} escolhidas={respostas.areas} aoEscolher={(valor) => alternar('areas', valor)} />
              <Acrescentar id="r-areas" rotulo="Outra área" aoAcrescentar={(valor) => !respostas.areas.includes(valor) && alternar('areas', valor)} />
            </>
          )}

          {passo === 'consulta' && (
            <>
              <h1 ref={titulo} tabIndex={-1}>
                {clinica ? 'Como são as consultas?' : 'Como são as tuas consultas?'}
              </h1>
              <p className="rotulo-grupo" id="r-duracao-rotulo">
                Duração
              </p>
              <Fichas
                rotulo="Duração"
                opcoes={DURACOES.map((minutos) => ({ valor: minutos, nome: `${minutos} minutos` }))}
                escolhidas={[respostas.duracao]}
                aoEscolher={(valor) => mudar('duracao', valor)}
              />
              <div className="campos-extra">
                <div className="acrescentar">
                  <label htmlFor="r-duracao">Outra duração, em minutos</label>
                  <input
                    id="r-duracao"
                    type="text"
                    inputMode="numeric"
                    maxLength={3}
                    value={DURACOES.includes(respostas.duracao) ? '' : respostas.duracao}
                    onChange={(evento) => mudar('duracao', evento.target.value.replace(/\D/g, ''))}
                  />
                </div>
                <div className="acrescentar">
                  <label htmlFor="r-preco">Preço por consulta</label>
                  <div className="com-unidade">
                    <input
                      id="r-preco"
                      data-principal
                      type="text"
                      inputMode="decimal"
                      maxLength={6}
                      value={respostas.preco}
                      onChange={(evento) => mudar('preco', evento.target.value.replace(/[^\d.,]/g, ''))}
                    />
                    <span aria-hidden="true">€</span>
                  </div>
                  <a className="passo__ligacao" href="/quanto-cobrar" target="_blank" rel="noopener">
                    Não sabes quanto cobrar? Calcula aqui
                  </a>
                </div>
              </div>
            </>
          )}

          {passo === 'contactos' && (
            <>
              <h1 ref={titulo} tabIndex={-1}>
                {clinica ? 'Como vos podem contactar?' : 'Como te podem contactar?'}
              </h1>
              <p className="passo__ajuda">Os pacientes marcam por WhatsApp ou por telefone.</p>
              <div className="campos-extra">
                <div className="acrescentar">
                  <label htmlFor="r-telefone">Telefone</label>
                  <input
                    id="r-telefone"
                    data-principal
                    type="tel"
                    autoComplete="tel"
                    maxLength={30}
                    value={respostas.telefone}
                    onChange={(evento) => mudar('telefone', evento.target.value)}
                  />
                </div>
                <div className="caixa-verificacao">
                  <input
                    id="r-mesmo-whatsapp"
                    type="checkbox"
                    checked={respostas.mesmoWhatsapp}
                    onChange={(evento) => mudar('mesmoWhatsapp', evento.target.checked)}
                  />
                  <label htmlFor="r-mesmo-whatsapp">Uso este número no WhatsApp</label>
                </div>
                {!respostas.mesmoWhatsapp && (
                  <div className="acrescentar">
                    <label htmlFor="r-whatsapp">Número do WhatsApp</label>
                    <input id="r-whatsapp" type="tel" maxLength={30} value={respostas.whatsapp} onChange={(evento) => mudar('whatsapp', evento.target.value)} />
                  </div>
                )}
                <div className="acrescentar">
                  <label htmlFor="r-email">Email</label>
                  <input id="r-email" type="email" autoComplete="email" maxLength={120} value={respostas.email} onChange={(evento) => mudar('email', evento.target.value)} />
                </div>
              </div>
            </>
          )}

          {passo === 'vagas' && (
            <>
              <h1 ref={titulo} tabIndex={-1}>
                {clinica ? 'Neste momento aceitam novos pacientes?' : 'Neste momento aceitas novos pacientes?'}
              </h1>
              <p className="passo__ajuda">O teu site mostra isto. Depois mudas num toque, na tua app, sempre que quiseres.</p>
              <Fichas rotulo="Aceitas novos pacientes" opcoes={VAGAS} escolhidas={[respostas.vagas]} aoEscolher={(valor) => mudar('vagas', valor)} />
              <h2 className="passo__subtitulo">Queres fazer parte da rede de colegas?</h2>
              <p className="passo__ajuda">
                Quando estiveres cheio, o teu site sugere colegas com vagas e ninguém fica sem resposta. Quando tiveres vagas, apareces nos sites de colegas cheios.
                Ninguém paga nem recebe por isso.
              </p>
              <Fichas rotulo="Rede de colegas" opcoes={REDE} escolhidas={[respostas.rede]} aoEscolher={(valor) => mudar('rede', valor)} />
            </>
          )}

          {passo === 'sobre' && (
            <>
              <h1 ref={titulo} tabIndex={-1}>
                {clinica ? 'Queres contar um pouco sobre a clínica?' : 'Queres contar um pouco sobre ti?'}
              </h1>
              <p className="passo__ajuda">
                Formação, experiência e como são as tuas consultas. Se preferires, escrevemos uma primeira versão e mudas depois.
              </p>
              <label className="escondido" htmlFor="r-sobre">
                Sobre ti
              </label>
              <textarea
                id="r-sobre"
                data-principal
                rows={6}
                maxLength={1200}
                value={respostas.sobre}
                onChange={(evento) => mudar('sobre', evento.target.value)}
              />
            </>
          )}

          {passo === 'fotografia' && (
            <>
              <h1 ref={titulo} tabIndex={-1}>
                {clinica ? 'E fotografias?' : 'E uma fotografia?'}
              </h1>
              <p className="passo__ajuda">
                {clinica
                  ? 'Uma fotografia da equipa, o logótipo e fotografias do espaço. As de cada psicólogo juntam-se depois, na app. Tudo opcional: também podes enviar depois.'
                  : 'Vertical, com boa luz. Uma fotografia tua dá confiança a quem procura ajuda. Também a podes enviar depois.'}
              </p>
              <div className="fotografia">
                {fotografia && <img src={fotografia.url} alt="A fotografia que escolheste" />}
                <div className="fotografia__acoes">
                  <label className="botao botao--tinta" htmlFor="r-fotografia">
                    {fotografia ? 'Escolher outra' : 'Escolher fotografia'}
                  </label>
                  <input id="r-fotografia" className="escondido" type="file" accept="image/jpeg,image/png,image/webp" onChange={escolherFotografia} />
                  {fotografia && (
                    <button type="button" className="botao botao--contorno botao--pequeno" onClick={tirarFotografia}>
                      Tirar
                    </button>
                  )}
                </div>
              </div>

              <h2 className="passo__subtitulo">Logótipo <span className="campo__opcional">(opcional)</span></h2>
              <p className="passo__ajuda">Se tiveres, de preferência em PNG com fundo transparente. Fica no lugar do nome, no cabeçalho.</p>
              <div className="fotografia fotografia--logotipo">
                {logotipo && <img src={logotipo.url} alt="O logótipo que escolheste" />}
                <div className="fotografia__acoes">
                  <label className="botao botao--contorno" htmlFor="r-logotipo">
                    {logotipo ? 'Escolher outro' : 'Escolher logótipo'}
                  </label>
                  <input id="r-logotipo" className="escondido" type="file" accept="image/jpeg,image/png,image/webp" onChange={escolherLogotipo} />
                  {logotipo && (
                    <button type="button" className="botao botao--contorno botao--pequeno" onClick={tirarLogotipo}>
                      Tirar
                    </button>
                  )}
                </div>
              </div>

              <h2 className="passo__subtitulo">
                Fotografias {clinica ? 'da clínica' : 'do consultório'} <span className="campo__opcional">(até {MAXIMO_GALERIA})</span>
              </h2>
              <p className="passo__ajuda">O espaço, com boa luz e sem pessoas. No estilo «Fotografia», a primeira fica em grande no topo do site.</p>
              {galeria.length > 0 && (
                <ul className="galeria-editor">
                  {galeria.map((foto, i) => (
                    <li key={foto.url}>
                      <img src={foto.url} alt={`Fotografia ${i + 1}`} />
                      <button type="button" className="botao botao--contorno botao--pequeno" onClick={() => tirarDaGaleria(foto.url)}>
                        Tirar<span className="escondido"> a fotografia {i + 1}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {galeria.length < MAXIMO_GALERIA && (
                <div className="fotografia__acoes">
                  <label className="botao botao--contorno" htmlFor="r-galeria">
                    Juntar uma fotografia
                  </label>
                  <input id="r-galeria" className="escondido" type="file" accept="image/jpeg,image/png,image/webp" onChange={juntarAGaleria} />
                </div>
              )}
            </>
          )}

          {passo === 'enviar' && preLancamento && (
            <>
              <h1 ref={titulo} tabIndex={-1}>
                Gostas do que vês?
              </h1>
              <p className="passo__ajuda">
                Ainda não abrimos. As tuas respostas ficam guardadas neste browser: no dia em que abrirmos, voltas aqui e envias o pedido, sem responder outra vez.
              </p>
              <dl className="resumo">
                {resumo.map((linha) => (
                  <div key={linha.passo}>
                    <dt>{linha.rotulo}</dt>
                    <dd>{linha.valor || '—'}</dd>
                    <button type="button" className="resumo__mudar" onClick={() => irPara(linha.passo)}>
                      Mudar<span className="escondido"> {linha.rotulo}</span>
                    </button>
                  </div>
                ))}
              </dl>
              <p className="passo__ajuda">Deixa o teu email e avisamos-te no dia em que abrirmos. É só esse email: nada de newsletters.</p>
              <div className="acrescentar">
                <label htmlFor="r-email-lista">O teu email</label>
                <input
                  id="r-email-lista"
                  type="email"
                  autoComplete="email"
                  maxLength={200}
                  value={emailLista ?? respostas.email}
                  onChange={(evento) => {
                    setEmailLista(evento.target.value);
                    setErro('');
                  }}
                />
              </div>
              <div className="caixa-verificacao">
                <input id="r-lista" type="checkbox" checked={consentimento} onChange={(evento) => setConsentimento(evento.target.checked)} />
                <label htmlFor="r-lista">
                  Aceito receber um email quando o Consultório Aberto abrir. Posso sair da lista quando quiser (
                  <a href="/privacidade" target="_blank" rel="noopener">
                    aviso de privacidade
                  </a>
                  ).
                </label>
              </div>
              <button type="button" className="botao botao--texto passo__apagar" onClick={apagarRespostas}>
                Apagar as minhas respostas deste browser
              </button>
            </>
          )}

          {passo === 'enviar' && !preLancamento && (
            <>
              <h1 ref={titulo} tabIndex={-1}>
                Está quase!
              </h1>
              <p className="passo__ajuda">
                Revê as tuas respostas. Depois de enviares, preparamos o teu site e mostramos-te o resultado em 48 horas. O percurso, a abordagem e o horário juntam-se depois.
              </p>
              <p className="passo__ajuda">
                Quando o site for publicado, apareces também no <a href="/psicologos" target="_blank" rel="noopener">diretório de psicólogos</a>. Podes sair quando quiseres, na tua app.
              </p>
              <dl className="resumo">
                {resumo.map((linha) => (
                  <div key={linha.passo}>
                    <dt>{linha.rotulo}</dt>
                    <dd>{linha.valor || '—'}</dd>
                    <button type="button" className="resumo__mudar" onClick={() => irPara(linha.passo)}>
                      Mudar<span className="escondido"> {linha.rotulo}</span>
                    </button>
                  </div>
                ))}
              </dl>
              <div className="caixa-verificacao">
                <input id="r-consentimento" type="checkbox" checked={consentimento} onChange={(evento) => setConsentimento(evento.target.checked)} />
                <label htmlFor="r-consentimento">
                  Li e aceito os{' '}
                  <a href="/termos" target="_blank" rel="noopener">
                    termos do serviço
                  </a>
                  , e li o{' '}
                  <a href="/privacidade" target="_blank" rel="noopener">
                    aviso de privacidade
                  </a>
                  .
                </label>
              </div>
            </>
          )}

          {erro && (
            <p className="campo__erro passo__erro" role="alert">
              {erro}
            </p>
          )}

          <div className="navegacao">
            {indice > 0 && (
              <button type="button" className="botao botao--contorno" onClick={() => irPara(PASSOS[indice - 1])}>
                Voltar
              </button>
            )}
            {opcional && (
              <button type="button" className="botao botao--texto" onClick={saltar}>
                Fica para depois
              </button>
            )}
            <button type="submit" className="botao botao--luz navegacao__seguinte" disabled={aEnviar}>
              {passo !== 'enviar' ? 'Continuar' : aEnviar ? 'A enviar…' : preLancamento ? 'Avisa-me no lançamento' : 'Enviar'}
            </button>
          </div>
        </form>
      </div>

      <aside className={`assistente__previa${previaAberta ? ' assistente__previa--aberta' : ''}`} aria-label="Pré-visualização do teu site">
        <div className="previa__barra">
          <p className="previa__titulo">O teu site, a nascer</p>
          <div className="previa__larguras" role="group" aria-label="Ver como">
            <button type="button" aria-pressed={largura === 'telemovel'} onClick={() => setLargura('telemovel')}>
              Telemóvel
            </button>
            <button type="button" aria-pressed={largura === 'computador'} onClick={() => setLargura('computador')}>
              Computador
            </button>
          </div>
          <button type="button" className="botao botao--tinta botao--pequeno previa__fechar" onClick={() => setPreviaAberta(false)}>
            Voltar às perguntas
          </button>
        </div>
        <div className={`moldura moldura--${largura}`}>
          <iframe
            ref={quadro}
            title="Pré-visualização do teu site"
            srcDoc={html}
            sandbox="allow-same-origin"
            onLoad={() => quadro.current?.contentWindow?.scrollTo(0, posicao.current)}
          />
        </div>
      </aside>
    </div>
  );
}
