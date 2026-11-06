import { crc32, deflateRawSync } from 'node:zlib';

// Um ficheiro ZIP simples, comprimido com deflate, sem dependências. ficheiros: [{ nome: 'pasta/ficheiro.html', dados: Buffer }]
// Os nomes vão em UTF-8 (sinalizado no cabeçalho), para os acentos chegarem certos a qualquer programa.
export function criarZip(ficheiros, data = new Date()) {
  const hora = (data.getHours() << 11) | (data.getMinutes() << 5) | Math.floor(data.getSeconds() / 2);
  const dia = ((data.getFullYear() - 1980) << 9) | ((data.getMonth() + 1) << 5) | data.getDate();
  const UTF8 = 0x0800;
  const DEFLATE = 8;

  const partes = [];
  const indice = [];
  let posicao = 0;

  for (const { nome, dados } of ficheiros) {
    const nomeBytes = Buffer.from(nome, 'utf8');
    const comprimido = deflateRawSync(dados);
    const soma = crc32(dados);

    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(UTF8, 6);
    local.writeUInt16LE(DEFLATE, 8);
    local.writeUInt16LE(hora, 10);
    local.writeUInt16LE(dia, 12);
    local.writeUInt32LE(soma, 14);
    local.writeUInt32LE(comprimido.length, 18);
    local.writeUInt32LE(dados.length, 22);
    local.writeUInt16LE(nomeBytes.length, 26);
    partes.push(local, nomeBytes, comprimido);

    const entrada = Buffer.alloc(46);
    entrada.writeUInt32LE(0x02014b50, 0);
    entrada.writeUInt16LE(20, 4);
    entrada.writeUInt16LE(20, 6);
    entrada.writeUInt16LE(UTF8, 8);
    entrada.writeUInt16LE(DEFLATE, 10);
    entrada.writeUInt16LE(hora, 12);
    entrada.writeUInt16LE(dia, 14);
    entrada.writeUInt32LE(soma, 16);
    entrada.writeUInt32LE(comprimido.length, 20);
    entrada.writeUInt32LE(dados.length, 24);
    entrada.writeUInt16LE(nomeBytes.length, 28);
    entrada.writeUInt32LE(posicao, 42);
    indice.push(entrada, nomeBytes);

    posicao += local.length + nomeBytes.length + comprimido.length;
  }

  const tamanhoIndice = indice.reduce((total, parte) => total + parte.length, 0);
  const fim = Buffer.alloc(22);
  fim.writeUInt32LE(0x06054b50, 0);
  fim.writeUInt16LE(ficheiros.length, 8);
  fim.writeUInt16LE(ficheiros.length, 10);
  fim.writeUInt32LE(tamanhoIndice, 12);
  fim.writeUInt32LE(posicao, 16);

  return Buffer.concat([...partes, ...indice, fim]);
}
