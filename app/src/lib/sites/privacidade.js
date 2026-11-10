// O aviso de privacidade do site de cada cliente, com a voz certa numa clínica, também nos títulos.
import { formaDeMarcar } from '../agenda/agenda';
import { conservacaoDoSite, dataPorExtenso } from './modelo';
import { html, cru } from './html.js';

export function avisoDePrivacidade(ctx) {
  const { dados, clinica, profissao } = ctx;
  const nos = clinica;
  const contacto = html`Contacto: <a href="mailto:${dados.email}">${dados.email}</a>.`;
  const responsavel = clinica
    ? html`${dados.entidade || dados.nome}${dados.nif ? `, NIF ${dados.nif}` : ''}. ${contacto}`
    : html`${dados.nome}, ${dados.titulo}, com cédula profissional n.º ${dados.cedula} (${profissao.ordem}). ${contacto}`;
  const conservacao = conservacaoDoSite(dados);
  // Com horas livres no site (lib/agenda/pedidas.js): tocar numa hora avisa o servidor, que a tira do site até o profissional responder
  const comHoras = formaDeMarcar(dados) === 'horas';
  return html`<section class="seccao seccao--legal" aria-labelledby="t-privacidade"><div class="contentor estreito legal">
    <h1 id="t-privacidade">Aviso de privacidade</h1>
    <p class="legal__data">Última atualização: ${dataPorExtenso(ctx.cliente.atualizadoEm ?? new Date().toISOString())}</p>
    <h2>Quem trata os seus dados</h2>
    <p>${responsavel}</p>
    <h2>${nos ? 'Que dados recolhemos' : 'Que dados recolho'}</h2>
    <p>Os dados que ${nos ? 'nos' : 'me'} envia por mensagem, telefone ou email para marcar uma consulta: o nome, o contacto e o que decidir contar.</p>
    <h2>Para quê</h2>
    <p>Para responder ao seu contacto e marcar consultas. Os dados de saúde só são tratados no âmbito do acompanhamento, com sigilo profissional.</p>
    <h2>Com que fundamento</h2>
    <p>O seu pedido de marcação e o acompanhamento que combinarmos (artigo 6.º, n.º 1, alínea b) do RGPD). Os dados de saúde são tratados para a prestação de cuidados de saúde, por profissional sujeito a sigilo (artigo 9.º, n.º 2, alínea h), e n.º 3 do RGPD, e artigo 29.º da Lei n.º 58/2019).</p>
    <p>${comHoras ? 'A contagem das visitas a este site e as horas pedidas, descritas' : 'A contagem das visitas a este site, descrita'} mais abaixo: ${nos ? 'o nosso interesse legítimo em saber como nos encontram' : 'o meu interesse legítimo em saber como me encontram'} (artigo 6.º, n.º 1, alínea f) do RGPD).</p>
    <h2>Durante quanto tempo</h2>
    <p>Os contactos sem consulta marcada são apagados ao fim de ${dados.prazoContactos}. Os registos das consultas são guardados ${conservacao}.</p>
    <h2>Com quem são partilhados</h2>
    <p>Com ninguém, salvo obrigação legal. As mensagens enviadas por WhatsApp passam pelos servidores desse serviço, segundo as regras dele, e podem ser tratadas fora da União Europeia, com as garantias que o RGPD exige.</p>
    <h2>Este site</h2>
    <p>Este site não usa cookies e não carrega conteúdos de outros sites. As ligações para o WhatsApp, para o mapa e para a marcação online só abrem esses serviços se carregar nelas. Quando o botão de marcar faz umas perguntas antes de abrir o WhatsApp, a mensagem é escrita no seu telemóvel: as respostas não são enviadas a este site.</p>
    <p>${nos ? 'Para sabermos' : 'Para eu saber'} quantas pessoas visitam o site e de onde vêm (por exemplo, de uma pesquisa no Google), cada visita e cada toque nos botões de contacto são contados no servidor do Consultório Aberto, que faz e aloja este site e trata estes dados só por ${nos ? 'nossa' : 'minha'} conta. Só ficam os totais de cada dia: o seu endereço IP e o que possa identificá-lo não são guardados.</p>
    ${comHoras ? cru(`<p>Quando toca numa hora livre, o site avisa o mesmo servidor de que essa hora foi pedida, para a tirar do site enquanto se confirma a marcação (no máximo, até essa hora passar). Só envia a hora (e, se for o caso, com quem é a consulta): o seu nome e o seu contacto não são enviados. Se receber a ligação para a página «A sua consulta», ela é montada no seu telemóvel: o dia, a hora e o local não são enviados a nenhum servidor.</p>`) : ''}
    <h2>Os seus direitos</h2>
    <p>Pode pedir o acesso, a correção, o apagamento ou a portabilidade dos seus dados, a limitação do tratamento, ou opor-se a ele, através de <a href="mailto:${dados.email}">${dados.email}</a>.</p>
    <p>Pode também apresentar queixa à Comissão Nacional de Proteção de Dados, em <a href="https://www.cnpd.pt" rel="noopener">cnpd.pt</a>.</p>
  </div></section>${cru('')}`;
}
