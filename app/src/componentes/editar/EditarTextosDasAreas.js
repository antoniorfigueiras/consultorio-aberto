'use client';

import { useEffect, useState } from 'react';

const MAXIMO = 220;
const TONS = ['proximo', 'sereno', 'sobrio'];

// As áreas escritas no campo "Áreas de intervenção" (uma por linha, como em lib/pedido/campos.js)
const areasDoTexto = (texto) => [...new Set(String(texto ?? '').split('\n').map((linha) => linha.trim()).filter(Boolean))];

/**
 * O texto de cada área, no painel e na app, logo a seguir às áreas: aparece no site por baixo do nome da área. Segue o
 * campo das áreas enquanto se escreve. Nas áreas da biblioteca (lib/textos/textosDoSite.js), "Outra versão" passa pelos textos
 * feitos, primeiro o do tom do site; cada um também se escreve à mão. Vai para o servidor num campo escondido
 * ("textosDasAreas", em JSON), quando se guarda o formulário.
 * inicial: os textos do site (dados.textosDasAreas); areas: as áreas guardadas; biblioteca: { área: { tom: texto } }.
 */
export default function EditarTextosDasAreas({ inicial = {}, areas: areasGuardadas = [], biblioteca = {}, tom = 'sereno', erro }) {
  const [textos, setTextos] = useState(() => ({ ...inicial }));
  const [areas, setAreas] = useState(areasGuardadas);
  // Que versão de cada área está à vista, para o anunciar ("Versão 2 de 3")
  const [anuncio, setAnuncio] = useState({});

  // Acompanha o campo das áreas (componentes/editar/Campo.js, id "campo-areas")
  useEffect(() => {
    const campo = document.getElementById('campo-areas');
    if (!campo) return undefined;
    const acompanhar = () => setAreas(areasDoTexto(campo.value));
    acompanhar();
    campo.addEventListener('input', acompanhar);
    return () => campo.removeEventListener('input', acompanhar);
  }, []);

  const versoesDe = (area) => {
    const daArea = biblioteca[area];
    if (!daArea) return [];
    return [...new Set([tom, ...TONS.filter((outro) => outro !== tom)].map((cada) => daArea[cada]).filter(Boolean))];
  };
  const mudar = (area, texto) => setTextos((atuais) => ({ ...atuais, [area]: texto }));
  const outraVersao = (area) => {
    const versoes = versoesDe(area);
    const seguinte = (versoes.indexOf(String(textos[area] ?? '').trim()) + 1) % versoes.length;
    mudar(area, versoes[seguinte]);
    setAnuncio((atuais) => ({ ...atuais, [area]: `Versão ${seguinte + 1} de ${versoes.length}` }));
  };

  // Só vão os textos das áreas que estão no campo agora
  const aEnviar = Object.fromEntries(areas.map((area) => [area, String(textos[area] ?? '').trim()]).filter(([, texto]) => texto));

  return (
    <div className="servicos-editor textos-areas">
      <h3 className="grupo__subtitulo">O texto de cada área</h3>
      <p className="campo__ajuda">
        Aparece no site por baixo do nome da área: uma ou duas frases sobre o que a pessoa vive, sem prometer resultados. Escreve o teu ou escolhe outra versão.
        Sem texto, fica só o nome.
      </p>
      <input type="hidden" name="textosDasAreas" value={JSON.stringify(aEnviar)} />
      {areas.length === 0 && <p className="campo__ajuda">Escreve as áreas no campo de cima e o texto de cada uma aparece aqui.</p>}
      {areas.map((area, i) => {
        const versoes = versoesDe(area);
        const id = `texto-area-${i}`;
        const texto = textos[area] ?? '';
        return (
          <div className="campo" key={area}>
            <label htmlFor={id}>{area}</label>
            <textarea id={id} rows={2} maxLength={MAXIMO} value={texto} onChange={(evento) => mudar(area, evento.target.value)} />
            {versoes.length > 0 && (
              <div className="campo__versoes">
                <button type="button" className="botao botao--texto botao--pequeno" onClick={() => outraVersao(area)}>
                  {texto.trim() ? 'Outra versão' : 'Usar um texto feito'}
                  <span className="escondido"> para {area}</span>
                </button>
                <span className="campo__versao" aria-live="polite">
                  {anuncio[area] ?? ''}
                </span>
              </div>
            )}
          </div>
        );
      })}
      {erro && <p className="campo__erro">{erro}</p>}
    </div>
  );
}
