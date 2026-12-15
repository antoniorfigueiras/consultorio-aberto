'use client';

import { Fragment, useState } from 'react';
import { AvisoDaAbertura, EVENTO_ASPETO_GUARDADO } from '../editar/AspetoDoSite';
import Campo, { textosOcultosDoFormulario } from '../editar/Campo';
import EditarTextosDasAreas from '../editar/EditarTextosDasAreas';
import EditarEquipa from '../editar/EditarEquipa';
import EditarPerguntas from '../editar/EditarPerguntas';
import EditarServicos from '../editar/EditarServicos';
import ImagensDoSite from '../editar/ImagensDoSite';
import { TEXTOS_OCULTAVEIS, paraTexto, valoresDoFormulario } from '@/lib/pedido/campos';
import { comAPalavraDaProfissao } from '@/lib/pedido/partesDoSite';
import { reduzirFotografia } from '@/lib/imagens/reduzirFotografia';

// O cliente muda o site na app "O meu consultório", uma parte de cada vez (/meu/site/<parte>, lib/pedido/partesDoSite.js):
// só os campos da parte, e o «Guardar» manda só esses (a API deixa os outros como estão). sessao: «consulta» ou «sessão»,
// para os rótulos dos campos; linkSite: o site publicado, para o ver depois de guardar. servicos: os do site (lib/pedido/servicos.js, servicosDe);
// perguntas: as perguntas frequentes próprias (lib/pedido/perguntas.js). inicio: a abertura guardada (para o aviso do retrato).
// textosDasAreas: o texto de cada área (dados.textosDasAreas); textos: as versões da biblioteca para este site
// (lib/textos/textosDoSite.js, textosParaOEditor)
// deSempre: o que o site mostra quando está em branco: { primeiraConsulta, notaContacto, desmarcacao, perguntas } (as da profissão)
export default function EditarSite({
  parte,
  deSempre = {},
  // A ordem das perguntas, as da profissão tiradas e os textos de sempre tirados (fora de dados, que só tem os campos)
  extras: extrasIniciais = {},
  sessao = 'consulta',
  linkSite = '',
  dados: iniciais,
  servicos: servicosIniciais = [],
  perguntas: perguntasIniciais = [],
  textosDasAreas: textosIniciais = {},
  textos = { frase: [], areas: {}, tom: 'sereno' },
  inicio = 'retrato',
  fotografia: fotografiaInicial,
  imagens,
  clinica = false,
  equipa = [],
  precos,
  publicado,
  // Na gaveta da app (componentes/app/SiteMeu.js): guardou, e a gaveta fecha
  aoGuardar,
}) {
  const [textosDasAreas, setTextosDasAreas] = useState(textosIniciais);
  const [dados, setDados] = useState(iniciais);
  const [extras, setExtras] = useState(extrasIniciais);
  const [servicos, setServicos] = useState(servicosIniciais);
  const [perguntas, setPerguntas] = useState(perguntasIniciais);
  const [fotografia, setFotografia] = useState(fotografiaInicial);
  const [erros, setErros] = useState({});
  const [mensagem, setMensagem] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  // Muda a cada gravação, para os campos mostrarem o que ficou guardado (listas limpas, espaços tirados)
  const [versao, setVersao] = useState(0);

  const textoGuardado = publicado ? 'Guardado. O teu site já mostra isto.' : 'Guardado. Vai aparecer quando o teu site for publicado.';

  async function pedir(url, opcoes) {
    try {
      const resposta = await fetch(url, opcoes);
      if (resposta.status === 401) return { ok: false, erro: 'A tua sessão terminou. Abre outra vez o link que te enviámos.' };
      return await resposta.json();
    } catch {
      return { ok: false, erro: 'Sem ligação. Tenta outra vez.' };
    }
  }

  async function guardar(evento) {
    evento.preventDefault();
    const formulario = evento.currentTarget;
    setOcupado(true);
    setMensagem(null);
    // O aspeto escolhido e ainda não guardado, num campo escondido (componentes/editar/AspetoDoSite.js)
    const identidade = new FormData(formulario).get('identidade');
    const resultado = await pedir('/api/meu/site', {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        ...valoresDoFormulario(new FormData(formulario), parte.campos ?? []),
        // A equipa (só nas clínicas) vai num campo escondido, em JSON (componentes/editar/EditarEquipa.js)
        equipa: new FormData(formulario).get('equipa') ?? undefined,
        // Os serviços, num campo escondido, em JSON (componentes/editar/EditarServicos.js)
        servicos: new FormData(formulario).get('servicos') ?? undefined,
        // E as perguntas próprias, a ordem de todas e as da profissão tiradas (componentes/editar/EditarPerguntas.js)
        perguntas: new FormData(formulario).get('perguntas') ?? undefined,
        ordemDasPerguntas: new FormData(formulario).get('ordemDasPerguntas') ?? undefined,
        perguntasOcultas: new FormData(formulario).get('perguntasOcultas') ?? undefined,
        // Os textos de sempre tirados do site («Mostrar no site», componentes/editar/Campo.js)
        textosOcultos: textosOcultosDoFormulario(new FormData(formulario)),
        // E o texto de cada área (componentes/editar/EditarTextosDasAreas.js)
        textosDasAreas: new FormData(formulario).get('textosDasAreas') ?? undefined,
        ...(identidade ? { identidade: JSON.parse(identidade) } : {}),
      }),
    });
    if (resultado.ok) {
      setErros({});
      setDados(resultado.dados);
      if (resultado.servicos) setServicos(resultado.servicos);
      if (resultado.perguntas) setPerguntas(resultado.perguntas);
      if (resultado.textosDasAreas) setTextosDasAreas(resultado.textosDasAreas);
      if (resultado.extras) setExtras(resultado.extras);
      setVersao((atual) => atual + 1);
      setMensagem({ tipo: 'ok', texto: textoGuardado, ligacao: linkSite });
      if (resultado.aspeto) window.dispatchEvent(new CustomEvent(EVENTO_ASPETO_GUARDADO, { detail: resultado.aspeto }));
      aoGuardar?.(resultado);
    } else {
      setErros(resultado.erros ?? {});
      setMensagem({ tipo: 'erro', texto: resultado.erro ?? 'Não foi possível guardar.' });
      const primeiro = Object.keys(resultado.erros ?? {})[0];
      if (primeiro) formulario.querySelector(`[name="${primeiro}"]`)?.focus();
    }
    setOcupado(false);
  }

  async function mudarFotografia(evento) {
    const ficheiro = evento.target.files?.[0];
    evento.target.value = '';
    if (!ficheiro) return;
    const corpo = new FormData();
    // Reduzida no telemóvel, sem a localização (lib/imagens/reduzirFotografia.js)
    corpo.append('fotografia', await reduzirFotografia(ficheiro));
    setOcupado(true);
    setMensagem(null);
    const resultado = await pedir('/api/meu/fotografia', { method: 'POST', body: corpo });
    if (resultado.ok) {
      setFotografia(resultado.fotografia);
      setMensagem({ tipo: 'ok', texto: textoGuardado });
    } else {
      setMensagem({ tipo: 'erro', texto: resultado.erro ?? 'Não foi possível trocar a fotografia.' });
    }
    setOcupado(false);
  }

  // Os rótulos e as ajudas dos campos com a palavra da profissão («sessões» na fisioterapia e na terapia da fala)
  const palavras = (texto) => comAPalavraDaProfissao(texto, sessao);

  return (
    <form id="editar-site" onSubmit={guardar} noValidate>
      {/* O retrato: só num consultório (numa clínica, as fotografias são as de cada pessoa da equipa e as do espaço) */}
      {parte.id === 'fotografias' && !clinica && (
        <section className="grupo" aria-labelledby="grupo-fotografia">
          <h2 id="grupo-fotografia">A tua fotografia</h2>
          <div className="grupo__campos">
            {fotografia ? (
              <>
                <img className="fotografia-atual" src={`/api/fotografias/${fotografia}`} alt="A tua fotografia" />
                <AvisoDaAbertura inicial={inicio} />
              </>
            ) : (
              <p className="campo__ajuda">Sem fotografia. O teu site mostra as tuas iniciais.</p>
            )}
            <div className="campo">
              <p className="campo__ajuda" id="meu-fotografia-ajuda">
                Vertical, com boa luz. Em JPG, PNG ou WEBP, até 10 MB. Muda logo, sem precisares de guardar.
              </p>
              <input
                id="meu-fotografia"
                className="ficheiro-escondido"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                aria-describedby="meu-fotografia-ajuda"
                onChange={mudarFotografia}
                disabled={ocupado}
              />
              <label className="botao botao--contorno botao-ficheiro" htmlFor="meu-fotografia">
                {fotografia ? 'Trocar a fotografia' : 'Juntar uma fotografia'}
              </label>
            </div>
          </div>
        </section>
      )}

      {parte.id === 'fotografias' && <ImagensDoSite api="/api/meu/imagens" inicial={imagens} clinica={clinica} />}

      {parte.id === 'equipa' && clinica && (
        <EditarEquipa
          key={`equipa-${versao}`}
          inicial={dados.equipa ?? equipa}
          api="/api/meu/imagens"
          erro={erros.equipa}
          profissionaisIncluidos={precos?.profissionaisIncluidos}
          anuidadeExtra={precos?.anuidadeExtra}
          profissao={dados.profissao}
        />
      )}

      {(parte.campos || parte.servicos || parte.perguntas) && (
        <section className="grupo" aria-label={parte.titulo}>
          <div className="grupo__campos">
            {parte.servicos && <EditarServicos key={`servicos-${versao}`} inicial={servicos} erro={erros.servicos} clinica={clinica} semTitulo palavras={palavras} />}
            {(parte.campos ?? []).map((nome) => (
              <Fragment key={`${nome}-${versao}`}>
                <Campo
                  nome={nome}
                  valorInicial={paraTexto(nome, dados[nome])}
                  erro={erros[nome]}
                  versoes={nome === 'frase' ? textos.frase : undefined}
                  palavras={palavras}
                  marcador={deSempre[nome] ?? ''}
                  ocultavel={TEXTOS_OCULTAVEIS.includes(nome)}
                  oculto={(extras.textosOcultos ?? []).includes(nome)}
                />
                {nome === 'areas' && <EditarTextosDasAreas inicial={textosDasAreas} areas={dados.areas ?? []} biblioteca={textos.areas} tom={textos.tom} erro={erros.textosDasAreas} />}
              </Fragment>
            ))}
            {parte.perguntas && (
              <EditarPerguntas
                key={`perguntas-${versao}`}
                inicial={perguntas}
                erro={erros.perguntas}
                daProfissao={deSempre.perguntas ?? []}
                desmarcacao={dados.desmarcacao || deSempre.desmarcacao}
                ocultas={extras.perguntasOcultas ?? []}
                ordem={extras.ordemDasPerguntas ?? []}
                semTitulo
                clinica={clinica}
              />
            )}
          </div>
        </section>
      )}

      {/* As fotografias mudam logo: sem «Guardar», fica só a mensagem */}
      {(parte.guardar || mensagem) && (
        <div className={parte.guardar ? 'barra-acoes' : ''}>
          {mensagem && (
            <p className={`aviso aviso--${mensagem.tipo}`} role="status">
              {mensagem.texto}
              {mensagem.ligacao && (
                <>
                  {' '}
                  <a href={mensagem.ligacao} target="_blank" rel="noopener">
                    Ver o site
                  </a>
                </>
              )}
            </p>
          )}
          {parte.guardar && (
            <div className="acoes">
              <button className="botao botao--tinta" type="submit" disabled={ocupado}>
                {ocupado ? 'A guardar…' : 'Guardar'}
              </button>
            </div>
          )}
        </div>
      )}
    </form>
  );
}
