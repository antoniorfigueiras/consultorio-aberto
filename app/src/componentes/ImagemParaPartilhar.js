'use client';

import { useEffect, useState } from 'react';

// fundo: o espaço livre em baixo. Nas stories, a caixa de resposta do Instagram tapa os últimos 250 px.
const FORMATOS = {
  publicacao: { nome: 'Publicação', largura: 1080, altura: 1350, fotoAltura: 560, fundo: 80 },
  story: { nome: 'Story', largura: 1080, altura: 1920, fotoAltura: 900, fundo: 270 },
};

const MENSAGENS = {
  sim: 'Tenho vagas para novos pacientes',
  poucas: 'Tenho as últimas vagas para novos pacientes',
  nao: 'Agenda cheia. A lista de espera está aberta.',
};
// Numa clínica, no plural, como no site
const MENSAGENS_CLINICA = { ...MENSAGENS, sim: 'Temos vagas para novos pacientes', poucas: 'Temos as últimas vagas para novos pacientes' };

// As cores e as letras dos sites dos clientes (modelos/partilhado/base.css)
const CORES = { tinta: '#1F2A44', areia: '#FAF7F2', grafite: '#5B6170' };

// Parte o texto em linhas que caibam na largura
function linhas(contexto, texto, largura) {
  const resultado = [];
  let linha = '';
  for (const palavra of texto.split(' ')) {
    const tentativa = linha ? `${linha} ${palavra}` : palavra;
    if (contexto.measureText(tentativa).width > largura && linha) {
      resultado.push(linha);
      linha = palavra;
    } else {
      linha = tentativa;
    }
  }
  return [...resultado, linha];
}

function retanguloRedondo(contexto, x, y, largura, altura, raio) {
  contexto.beginPath();
  contexto.roundRect(x, y, largura, altura, raio);
}

// Desenha a fotografia a cobrir a área, com o recorte puxado para cima (onde costuma estar a cara)
function fotografiaACobrir(contexto, imagem, x, y, largura, altura) {
  const escala = Math.max(largura / imagem.width, altura / imagem.height);
  const w = imagem.width * escala;
  const h = imagem.height * escala;
  contexto.drawImage(imagem, x + (largura - w) / 2, y + (altura - h) * 0.25, w, h);
}

async function desenhar(formato, { nome, titulo, fotografia, vagas, cor, corClara, corTexto, identificacao, endereco, clinica }) {
  const { largura, altura, fotoAltura, fundo } = FORMATOS[formato];
  const margem = 80;
  const util = largura - margem * 2;

  await Promise.all([
    document.fonts.load('400 80px "Instrument Serif"'),
    document.fonts.load('italic 400 80px "Instrument Serif"'),
    document.fonts.load('400 34px "Instrument Sans"'),
    document.fonts.load('600 34px "Instrument Sans"'),
  ]);

  const tela = document.createElement('canvas');
  tela.width = largura;
  tela.height = altura;
  const c = tela.getContext('2d');
  c.fillStyle = CORES.areia;
  c.fillRect(0, 0, largura, altura);

  // Fotografia, ou as iniciais na cor clara da profissão, num arco (como no site)
  retanguloRedondo(c, margem, margem, util, fotoAltura, [util / 2, util / 2, 48, 48]);
  c.save();
  c.clip();
  if (fotografia) {
    const imagem = new Image();
    imagem.src = `/api/fotografias/${fotografia}`;
    await imagem.decode();
    fotografiaACobrir(c, imagem, margem, margem, util, fotoAltura);
  } else {
    const partes = nome.trim().split(/\s+/);
    c.fillStyle = corClara;
    c.fillRect(margem, margem, util, fotoAltura);
    c.fillStyle = corTexto;
    c.font = 'italic 400 260px "Instrument Serif"';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText((partes[0][0] + (partes.length > 1 ? partes[partes.length - 1][0] : '')).toUpperCase(), largura / 2, margem + fotoAltura / 2);
    c.textAlign = 'start';
  }
  c.restore();

  // A mensagem, com um traço na cor da profissão
  let y = margem + fotoAltura + 90;
  c.fillStyle = cor;
  c.fillRect(margem, y - 50, 90, 10);
  c.fillStyle = CORES.tinta;
  c.font = '400 92px "Instrument Serif"';
  c.textBaseline = 'alphabetic';
  const mensagens = clinica ? MENSAGENS_CLINICA : MENSAGENS;
  for (const linha of linhas(c, mensagens[vagas] ?? mensagens.sim, util)) {
    y += 92;
    c.fillText(linha, margem, y);
  }

  // Nome e título
  y += 92;
  c.fillStyle = corTexto;
  c.font = '400 60px "Instrument Serif"';
  c.fillText(nome, margem, y);
  y += 54;
  c.fillStyle = CORES.grafite;
  c.font = '400 34px "Instrument Sans"';
  c.fillText(titulo, margem, y);

  // Endereço do site, no fundo
  c.fillStyle = CORES.tinta;
  c.font = '600 34px "Instrument Sans"';
  c.fillText(endereco, margem, altura - fundo);

  // Por cima, a cédula, quem a emite e o registo na ERS, que a publicidade em saúde pede em cada publicação.
  // Com 34 px numa imagem de 1080, a letra fica com uns 12 px no ecrã do telemóvel (os 9 pontos que a ERS pede).
  if (identificacao?.length) {
    c.fillStyle = CORES.grafite;
    c.font = '400 34px "Instrument Sans"';
    const partes = identificacao.flatMap((texto) => linhas(c, texto, util));
    partes.forEach((linha, i) => c.fillText(linha, margem, altura - fundo - 58 - (partes.length - 1 - i) * 44));
  }

  return new Promise((resolver) => tela.toBlob(resolver, 'image/png'));
}

// Imagem para o Instagram ou o WhatsApp, com as vagas de agora. É desenhada no telemóvel, com as letras da marca.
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
      const blob = await desenhar(formato, { ...dados, vagas });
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
        Uma imagem com as tuas vagas, para o Instagram ou o WhatsApp. Usa a tua fotografia e o endereço do teu site, e leva a cédula e o registo na ERS, como a
        lei pede na publicidade em saúde.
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
