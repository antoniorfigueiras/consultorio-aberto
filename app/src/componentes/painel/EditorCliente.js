'use client';

import { Fragment, useState } from 'react';
import AcertarFoco from '../editar/AcertarFoco';
import { AvisoDaAbertura, EVENTO_ASPETO_GUARDADO } from '../editar/AspetoDoSite';
import Campo, { textosOcultosDoFormulario } from '../editar/Campo';
import EditarEquipa from '../editar/EditarEquipa';
import EditarPerguntas from '../editar/EditarPerguntas';
import EditarServicos from '../editar/EditarServicos';
import EditarTextosDasAreas from '../editar/EditarTextosDasAreas';
import ImagensDoSite from '../editar/ImagensDoSite';
import { mensagemDoLink } from '@/lib/acesso/boasVindas';
import { GRUPOS_EDITOR, TEXTOS_OCULTAVEIS, paraTexto, valoresDoFormulario } from '@/lib/pedido/campos';
import { reduzirFotografia } from '@/lib/imagens/reduzirFotografia';
import { servicosDe } from '@/lib/pedido/servicos';
import { NOMES_DAS_ETAPAS, etapaDoPedido } from '@/lib/pagamentos/etapas';

const NOMES = GRUPOS_EDITOR.flatMap((grupo) => grupo.campos);

const dataCurta = (iso) =>
  new Intl.DateTimeFormat('pt-PT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));

// precos: { profissionaisIncluidos, anuidadeExtra } das clínicas (config.json), para a ajuda da equipa
// textos: as versões da biblioteca para este site (lib/textos/textosDoSite.js): { frase: [...], areas: { área: { tom: texto } }, tom }
// deSempre: o que o site mostra quando está em branco: { primeiraConsulta, notaContacto, desmarcacao, perguntas } (as da profissão)
export default function EditorCliente({ cliente: inicial, profissoes, precos, textos = { frase: [], areas: {}, tom: 'sereno' }, deSempre = {} }) {
  const [cliente, setCliente] = useState(inicial);
  const [erros, setErros] = useState({});
  const [mensagem, setMensagem] = useState(null);
  const [ocupado, setOcupado] = useState(false);

  async function pedir(url, opcoes) {
    try {
      const resposta = await fetch(url, opcoes);
      if (resposta.status === 401) {
        window.location.href = '/painel/entrar';
        return null;
      }
      return await resposta.json();
    } catch {
      return { ok: false, erro: 'Sem ligação ao servidor.' };
    }
  }

  async function guardar() {
    const formulario = document.getElementById('editor-cliente');
    const corpo = valoresDoFormulario(new FormData(formulario), [...NOMES, 'slug', 'profissao']);
    // A equipa (só nas clínicas) vai num campo escondido, em JSON (componentes/editar/EditarEquipa.js)
    const equipa = new FormData(formulario).get('equipa');
    if (equipa !== null) corpo.equipa = equipa;
    // Os serviços, também num campo escondido, em JSON (componentes/editar/EditarServicos.js)
    const servicos = new FormData(formulario).get('servicos');
    if (servicos !== null) corpo.servicos = servicos;
    // E as perguntas próprias (componentes/editar/EditarPerguntas.js)
    const perguntas = new FormData(formulario).get('perguntas');
    if (perguntas !== null) corpo.perguntas = perguntas;
    // A ordem de todas e as da profissão tiradas; e os textos de sempre tirados do site («Mostrar no site»)
    for (const nome of ['ordemDasPerguntas', 'perguntasOcultas']) {
      const valor = new FormData(formulario).get(nome);
      if (valor !== null) corpo[nome] = valor;
    }
    const textosOcultos = textosOcultosDoFormulario(new FormData(formulario));
    if (textosOcultos) corpo.textosOcultos = textosOcultos;
    // E o texto de cada área (componentes/editar/EditarTextosDasAreas.js)
    const textosDasAreas = new FormData(formulario).get('textosDasAreas');
    if (textosDasAreas !== null) corpo.textosDasAreas = textosDasAreas;
    // O aspeto escolhido e ainda não guardado, também num campo escondido (componentes/editar/AspetoDoSite.js)
    const identidade = new FormData(formulario).get('identidade');
    if (identidade) corpo.identidade = JSON.parse(identidade);
    const resultado = await pedir(`/api/clientes/${cliente.id}`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(corpo),
    });
    if (!resultado) return null;
    if (!resultado.ok) {
      setErros(resultado.erros ?? {});
      setMensagem({ tipo: 'erro', texto: resultado.erro ?? 'Não foi possível guardar.' });
      const primeiro = Object.keys(resultado.erros ?? {})[0];
      // O campo pode estar num grupo fechado ou noutra aba (componentes/painel/AbasDoPedido.js): abre-se e muda-se para lá
      const campo = primeiro ? formulario.querySelector(`[name="${primeiro}"]`) : null;
      if (campo) {
        campo.closest('details')?.setAttribute('open', '');
        const parte = campo.closest('[data-painel]')?.dataset.painel;
        if (parte) window.location.hash = parte;
        setTimeout(() => campo.focus(), 60);
      }
      return null;
    }
    setErros({});
    setCliente(resultado.cliente);
    if (identidade) {
      const { identidade: guardada, identidadesAnteriores } = resultado.cliente.dados;
      window.dispatchEvent(new CustomEvent(EVENTO_ASPETO_GUARDADO, { detail: { identidade: guardada, anteriores: identidadesAnteriores } }));
    }
    return resultado.cliente;
  }

  async function aoGuardar(evento) {
    evento.preventDefault();
    setOcupado(true);
    if (await guardar()) setMensagem({ tipo: 'ok', texto: 'Guardado.' });
    setOcupado(false);
  }

  async function aoPublicar() {
    setOcupado(true);
    const guardado = await guardar();
    if (guardado) {
      const resultado = await pedir(`/api/clientes/${guardado.id}/publicar`, { method: 'POST' });
      if (resultado?.ok) {
        setCliente(resultado.cliente);
        // Da primeira vez, as boas-vindas (api/clientes/[id]/publicar): o link novo e a mensagem ficam em «Acesso do cliente»
        const { boasVindas: novas } = resultado;
        if (novas) {
          setLinkAcesso(novas.link);
          setBoasVindas(novas);
        }
        const sobreAsBoasVindas = novas
          ? ` A mensagem de boas-vindas${novas.porEmail ? ` foi por email para ${novas.email} e` : ''} está em «Acesso do cliente», para enviares por WhatsApp.`
          : '';
        // Publicado, mas sem o que a lei pede no site (o registo na ERS ou o NIF): a mensagem fica de aviso
        const texto = `Publicado em publicar/clientes/${resultado.cliente.slug}.${sobreAsBoasVindas}${resultado.aviso ? ` ${resultado.aviso}` : ''}`;
        setMensagem({ tipo: resultado.aviso ? 'erro' : 'ok', texto, ligacao: resultado.endereco });
      } else if (resultado) {
        setMensagem({ tipo: 'erro', texto: resultado.erro ?? 'Não foi possível publicar.' });
      }
    }
    setOcupado(false);
  }

  async function mudarFotografia(evento) {
    const ficheiro = evento.target.files?.[0];
    if (!ficheiro) return;
    const corpo = new FormData();
    corpo.append('fotografia', await reduzirFotografia(ficheiro));
    setOcupado(true);
    const resultado = await pedir(`/api/clientes/${cliente.id}/fotografia`, { method: 'POST', body: corpo });
    if (resultado?.ok) {
      setCliente(resultado.cliente);
      setMensagem({ tipo: 'ok', texto: 'Fotografia atualizada.' });
    } else if (resultado) {
      setMensagem({ tipo: 'erro', texto: resultado.erro });
    }
    evento.target.value = '';
    setOcupado(false);
  }

  const [linkAcesso, setLinkAcesso] = useState('');
  const [boasVindas, setBoasVindas] = useState(null);

  async function criarLink() {
    setOcupado(true);
    const resultado = await pedir(`/api/clientes/${cliente.id}/link`, { method: 'POST' });
    if (resultado?.ok) {
      setLinkAcesso(resultado.link);
      setBoasVindas(null);
      setMensagem({ tipo: 'ok', texto: 'Link criado. Envia-o ao cliente. O link anterior deixou de funcionar.' });
    } else if (resultado) {
      setMensagem({ tipo: 'erro', texto: resultado.erro ?? 'Não foi possível criar o link.' });
    }
    setOcupado(false);
  }

  async function copiarLink() {
    try {
      await navigator.clipboard.writeText(boasVindas ? boasVindas.texto : linkAcesso);
      setMensagem({ tipo: 'ok', texto: boasVindas ? 'Mensagem copiada.' : 'Link copiado.' });
    } catch {
      setMensagem({ tipo: 'erro', texto: 'Não foi possível copiar. Seleciona o link e copia à mão.' });
    }
  }

  const contactoCliente = String(cliente.dados.whatsapp || cliente.dados.telefone || '').replace(/\D/g, '');
  const whatsappCliente = linkAcesso
    ? `https://wa.me/${contactoCliente.length === 9 ? `351${contactoCliente}` : contactoCliente}?text=${encodeURIComponent(
        boasVindas
          ? boasVindas.texto
          : mensagemDoLink({ nome: cliente.dados.nome, clinica: cliente.dados.tipo === 'clinica', link: linkAcesso, app: `${new URL(linkAcesso).origin}/meu/` }),
      )}`
    : '';

  async function tirarFotografia() {
    setOcupado(true);
    const resultado = await pedir(`/api/clientes/${cliente.id}/fotografia`, { method: 'DELETE' });
    if (resultado?.ok) {
      setCliente(resultado.cliente);
      setMensagem({ tipo: 'ok', texto: 'Fotografia retirada. O site mostra as iniciais.' });
    }
    setOcupado(false);
  }

  return (
    <form id="editor-cliente" onSubmit={aoGuardar} noValidate>
      <p className="linha-estado" data-painel="dados">
        <span className={`estado estado--${etapaDoPedido(cliente)}`}>{NOMES_DAS_ETAPAS[etapaDoPedido(cliente)] ?? cliente.estado}</span>
        <span>Guardado a {dataCurta(cliente.atualizadoEm)}</span>
        {cliente.publicadoEm && <span>Publicado a {dataCurta(cliente.publicadoEm)}</span>}
        {/* A prova da aceitação dos termos, guardada no pedido (api/pedidos) */}
        {cliente.dados.termosAceites && (
          <span>
            Aceitou os termos a {dataCurta(cliente.dados.termosAceites.em)} (versão de {cliente.dados.termosAceites.versao})
          </span>
        )}
      </p>

      {/* Cada grupo abre e fecha (os campos dos fechados vão na mesma no «Guardar»); só «Sobre ti» vem aberto */}
      <details className="grupo grupo--dobravel" aria-labelledby="grupo-site" data-painel="dados">
        <summary>
          <h2 id="grupo-site">Site</h2>
        </summary>
        <div className="grupo__campos">
          <div className="campo">
            <label htmlFor="campo-profissao">Profissão</label>
            <select id="campo-profissao" name="profissao" defaultValue={cliente.dados.profissao} aria-invalid={erros.profissao ? true : undefined}>
              {profissoes.map((profissao) => (
                <option key={profissao.valor} value={profissao.valor}>
                  {profissao.nome}
                </option>
              ))}
            </select>
            {erros.profissao && <p className="campo__erro">{erros.profissao}</p>}
          </div>
          <div className="campo">
            <label htmlFor="campo-slug">Endereço</label>
            <p className="campo__ajuda" id="campo-slug-ajuda">
              Nome da pasta publicada. Só letras minúsculas sem acentos, algarismos e hífenes.
            </p>
            <input
              id="campo-slug"
              name="slug"
              type="text"
              key={`slug-${cliente.atualizadoEm}`}
              defaultValue={cliente.slug}
              aria-describedby={erros.slug ? 'campo-slug-ajuda campo-slug-erro' : 'campo-slug-ajuda'}
              aria-invalid={erros.slug ? true : undefined}
            />
            {erros.slug && (
              <p className="campo__erro" id="campo-slug-erro">
                {erros.slug}
              </p>
            )}
          </div>
        </div>
      </details>

      {GRUPOS_EDITOR.map((grupo) => (
        <details className="grupo grupo--dobravel" key={grupo.titulo} aria-labelledby={`grupo-${grupo.campos[0]}`} data-painel="dados" open={grupo.titulo === 'Sobre ti'}>
          <summary>
            <h2 id={`grupo-${grupo.campos[0]}`}>{grupo.titulo}</h2>
          </summary>
          <div className="grupo__campos">
            {grupo.campos.map((nome) => (
              <Fragment key={`${nome}-${cliente.atualizadoEm}`}>
                <Campo
                  nome={nome}
                  valorInicial={paraTexto(nome, cliente.dados[nome])}
                  erro={erros[nome]}
                  versoes={nome === 'frase' ? textos.frase : undefined}
                  marcador={deSempre[nome] ?? ''}
                  ocultavel={TEXTOS_OCULTAVEIS.includes(nome)}
                  oculto={(cliente.dados.textosOcultos ?? []).includes(nome)}
                />
                {nome === 'areas' && (
                  <EditarTextosDasAreas inicial={cliente.dados.textosDasAreas ?? {}} areas={cliente.dados.areas ?? []} biblioteca={textos.areas} tom={textos.tom} erro={erros.textosDasAreas} />
                )}
              </Fragment>
            ))}
            {grupo.servicos && (
              <EditarServicos key={`servicos-${cliente.atualizadoEm}`} inicial={servicosDe(cliente.dados)} erro={erros.servicos} clinica={cliente.dados.tipo === 'clinica'} />
            )}
            {grupo.perguntas && (
              <EditarPerguntas
                key={`perguntas-${cliente.atualizadoEm}`}
                inicial={cliente.dados.perguntas ?? []}
                erro={erros.perguntas}
                daProfissao={deSempre.perguntas ?? []}
                desmarcacao={cliente.dados.desmarcacao || deSempre.desmarcacao}
                ocultas={cliente.dados.perguntasOcultas ?? []}
                ordem={cliente.dados.ordemDasPerguntas ?? []}
                clinica={cliente.dados.tipo === 'clinica'}
              />
            )}
          </div>
        </details>
      ))}

      {/* O retrato: só num consultório (numa clínica, as fotografias são as de cada pessoa da equipa e as do espaço) */}
      {cliente.dados.tipo !== 'clinica' && (
        <section className="grupo" aria-labelledby="grupo-fotografia" data-painel="aspeto">
          <h2 id="grupo-fotografia">Fotografia</h2>
          <div className="grupo__campos">
            {cliente.dados.fotografia ? (
              // O ponto mais importante (a cara), que os cortes do site seguem: automático, ou marcado aqui à mão
              <>
                <AcertarFoco key={cliente.dados.fotografia} api={`/api/clientes/${cliente.id}/foco`} nome={cliente.dados.fotografia} descricao={`Fotografia de ${cliente.dados.nome}`} />
                <AvisoDaAbertura inicial={cliente.dados.identidade?.variantes?.inicio ?? 'retrato'} />
              </>
            ) : (
              <p className="campo__ajuda">Sem fotografia. O site mostra as iniciais.</p>
            )}
            <div className="campo">
              <label htmlFor="campo-nova-fotografia">{cliente.dados.fotografia ? 'Trocar a fotografia' : 'Juntar uma fotografia'}</label>
              <input id="campo-nova-fotografia" type="file" accept="image/jpeg,image/png,image/webp" onChange={mudarFotografia} disabled={ocupado} />
            </div>
            {cliente.dados.fotografia && (
              <div>
                <button className="botao botao--contorno botao--pequeno" type="button" onClick={tirarFotografia} disabled={ocupado}>
                  Tirar fotografia
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {cliente.dados.tipo === 'clinica' && (
        <div data-painel="dados">
          <EditarEquipa
            key={`equipa-${cliente.atualizadoEm}`}
            inicial={cliente.dados.equipa ?? []}
            api={`/api/clientes/${cliente.id}/imagens`}
            apiDoFoco={`/api/clientes/${cliente.id}/foco`}
            erro={erros.equipa}
            profissionaisIncluidos={precos?.profissionaisIncluidos}
            anuidadeExtra={precos?.anuidadeExtra}
            profissao={cliente.dados.profissao}
          />
        </div>
      )}

      <div data-painel="aspeto">
        <ImagensDoSite
          key={cliente.id}
          api={`/api/clientes/${cliente.id}/imagens`}
          apiDoFoco={`/api/clientes/${cliente.id}/foco`}
          inicial={{ logotipo: cliente.dados.logotipo, galeria: cliente.dados.galeria }}
          clinica={cliente.dados.tipo === 'clinica'}
          aoMudar={setCliente}
        />
      </div>

      <section className="grupo" aria-labelledby="grupo-acesso" data-painel="pedido">
        <h2 id="grupo-acesso">Acesso do cliente</h2>
        <p className="campo__ajuda">
          Na app O meu consultório, o cliente muda no telemóvel as vagas, a rede, os textos, os contactos e a fotografia. Não muda o nome, o título, a
          cédula, o registo na ERS nem o NIF. Quando muda alguma coisa, recebes uma notificação. Entra com um link, sem palavra-passe. Por segurança, o link serve uma vez e vale 7 dias; depois, o cliente pede um link novo por email no ecrã de entrada. Criar um link novo desativa o anterior e termina as sessões abertas. Quando o site vai para o ar pela primeira
          vez, o link vai sozinho, com as boas-vindas.
        </p>
        {boasVindas && (
          <p className="aviso aviso--ok acesso__boas-vindas" role="status">
            O site está no ar pela primeira vez.{' '}
            {boasVindas.porEmail ? `A mensagem de boas-vindas foi por email para ${boasVindas.email}.` : 'O envio de emails não está ligado.'} Envia-a também por
            WhatsApp: leva o link de entrada e os passos para pôr a app pronta no telemóvel.
          </p>
        )}
        {linkAcesso && (
          <div className="campo">
            <label htmlFor="campo-link-acesso">Link de acesso</label>
            <input id="campo-link-acesso" type="text" readOnly value={linkAcesso} onFocus={(evento) => evento.target.select()} />
          </div>
        )}
        <div className="acoes">
          <button className="botao botao--contorno botao--pequeno" type="button" onClick={criarLink} disabled={ocupado}>
            {linkAcesso ? 'Criar outro link' : 'Criar link de acesso'}
          </button>
          {linkAcesso && (
            <>
              <button className="botao botao--contorno botao--pequeno" type="button" onClick={copiarLink}>
                {boasVindas ? 'Copiar a mensagem' : 'Copiar'}
              </button>
              <a className="botao botao--luz botao--pequeno" href={whatsappCliente} target="_blank" rel="noopener">
                {boasVindas ? 'Enviar as boas-vindas por WhatsApp' : 'Enviar por WhatsApp'}
              </a>
            </>
          )}
        </div>
      </section>

      <div className="barra-acoes">
        {mensagem && (
          <p className={`aviso aviso--${mensagem.tipo}`} role="status">
            {mensagem.texto}
            {mensagem.ligacao && (
              <a href={mensagem.ligacao} target="_blank" rel="noopener">
                Ver o site
              </a>
            )}
          </p>
        )}
        <div className="acoes">
          <button className="botao botao--tinta" type="submit" disabled={ocupado}>
            Guardar
          </button>
          <a className="botao botao--contorno" href={`/pre-visualizar/${cliente.id}`} target="_blank" rel="noopener">
            Pré-visualizar
          </a>
          <button className="botao botao--luz" type="button" onClick={aoPublicar} disabled={ocupado}>
            Publicar
          </button>
        </div>
      </div>
    </form>
  );
}
