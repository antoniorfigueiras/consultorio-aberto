'use client';

import { useEffect, useState } from 'react';
import { FORMATOS, desenharImagemDasVagas } from '@/lib/imagens/imagemDasVagas';

// Imagem para o Instagram ou o WhatsApp, com as vagas de agora. É desenhada no telemóvel, com o desenho do site
// (lib/imagens/imagemDasVagas.js): a família, as cores, o monograma e as letras dele.
export default function ImagemParaPartilhar({ dados, vagas }) {
  const [imagem, setImagem] = useState(null);
  const [aCriar, setACriar] = useState(false);
  const [erro, setErro] = useState('');

  // Uma imagem antiga não serve depois de mudar as vagas
  useEffect(() => {
    setImagem((atual) => {
      if (atual) URL.revokeObjectURL(atual.url);
      return null;
    });
  }, [vagas]);

  async function criar(formato) {
    setACriar(true);
    setErro('');
    try {
      const blob = await desenharImagemDasVagas(formato, { ...dados, vagas });
      const ficheiro = new File([blob], `vagas-${formato}.png`, { type: 'image/png' });
      setImagem((atual) => {
        if (atual) URL.revokeObjectURL(atual.url);
        return { ficheiro, url: URL.createObjectURL(blob), formato };
      });
    } catch {
      setErro('Não foi possível criar a imagem. Tenta outra vez.');
    }
    setACriar(false);
  }

  // A partilha tem de ser logo a seguir a um toque: por isso a imagem é criada antes, no outro botão
  async function partilhar() {
    if (navigator.canShare?.({ files: [imagem.ficheiro] })) {
      await navigator.share({ files: [imagem.ficheiro] }).catch(() => {});
      return;
    }
    const ligacao = document.createElement('a');
    ligacao.href = imagem.url;
    ligacao.download = imagem.ficheiro.name;
    ligacao.click();
  }

  return (
    <section className="grupo" aria-labelledby="t-partilhar">
      <h2 id="t-partilhar">Partilhar</h2>
      <p className="campo__ajuda">
        Uma imagem com as tuas vagas, para o Instagram ou o WhatsApp, com o desenho e as cores do teu site. Usa a tua fotografia e o endereço do site, e leva
        a cédula e o registo na ERS, como a lei pede na publicidade em saúde.
      </p>
      <div className="acoes">
        {Object.entries(FORMATOS).map(([formato, { nome }]) => (
          <button key={formato} type="button" className="botao botao--contorno botao--pequeno" onClick={() => criar(formato)} disabled={aCriar}>
            {aCriar ? 'A criar…' : `Criar para ${nome.toLowerCase()}`}
          </button>
        ))}
      </div>
      {erro && <p className="campo__erro">{erro}</p>}
      {imagem && (
        <div className="partilha">
          <img className={`partilha__imagem partilha__imagem--${imagem.formato}`} src={imagem.url} alt="A imagem criada, com as tuas vagas" />
          <button type="button" className="botao botao--luz" onClick={partilhar}>
            Partilhar ou guardar
          </button>
        </div>
      )}
    </section>
  );
}
