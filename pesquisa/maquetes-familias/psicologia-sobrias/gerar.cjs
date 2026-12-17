// Gera as três maquetes sóbrias para psicologia (lado.html, tarde.html e indice.html) com os textos dos exemplos.
// Correr: node pesquisa/maquetes-familias/psicologia-sobrias/gerar.cjs
const fs = require('fs');
const path = require('path');

const RAIZ = path.join(__dirname, '../../..');
const dados = (nome) => JSON.parse(fs.readFileSync(path.join(RAIZ, 'app/modelos/exemplos', `${nome}.json`), 'utf8')).dados;
const foto = (pasta, ficheiro) => `../../../app/modelos/${pasta}/${ficheiro}`;
const e = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ps = (lista) => lista.map((t) => `<p>${e(t)}</p>`).join('');
const marcar = (texto = 'Olá, gostaria de marcar uma consulta.') => `https://wa.me/351900000000?text=${encodeURIComponent(texto)}`;
const daHora = (h) => marcar(`Olá, vi no seu site o horário livre de ${h.dia.toLowerCase()}, ${h.data}, às ${h.hora}${h.online ? ' (consulta online)' : ''}. Gostava de o marcar.`);

const PERGUNTAS_COMUNS = [
  ['O que conto nas consultas fica entre nós?', 'Sim. Os psicólogos estão obrigados ao sigilo profissional. As exceções são raras e estão previstas na lei, como um perigo sério para a sua vida ou a de outra pessoa.'],
  ['Preciso de encaminhamento do médico?', 'Não. Pode marcar diretamente, por mensagem ou por telefone, sem passar pelo médico de família.'],
  ['Há fatura? Posso pedir reembolso ao seguro?', 'Todas as consultas têm fatura com o seu número de contribuinte. Se o seu seguro de saúde cobrir consultas de psicologia, pode usá-la para pedir o reembolso.'],
];
const perguntas = (d) => [...d.perguntas.map((p) => [p.pergunta, p.resposta]), ...PERGUNTAS_COMUNS, ['E se precisar de desmarcar?', d.desmarcacao]]
  .map(([q, r]) => `<details${/^Do you/.test(q) ? ' lang="en"' : ''}><summary>${e(q)}</summary><p>${e(r)}</p></details>`).join('');

const crise = `<p class="crise">As mensagens não são lidas a toda a hora. Em situação de crise ou de urgência, ligue <a href="tel:112">112</a> ou o SNS 24 (<a href="tel:+351808242424">808 24 24 24</a>).</p>`;
const contactos = (d) => `<dl class="contactos-lista">
<div><dt>Telefone e WhatsApp</dt><dd><a href="tel:+351900000000">900 000 000</a></dd></div>
<div><dt>Email</dt><dd><a href="mailto:${d.email}">${d.email}</a></dd></div>
<div><dt>Morada</dt><dd>${e(d.morada)}</dd></div>
<div><dt>Horário</dt><dd>${d.horario.map(e).join('<br>')}</dd></div></dl>`;
const rodape = (d) => `<footer class="rodape"><div class="dentro"><dl>
<div><dt>${e(d.titulo)}</dt><dd>${e(d.nome)}</dd></div>
<div><dt>Cédula profissional</dt><dd>N.º ${d.cedula}, Ordem dos Psicólogos Portugueses</dd></div>
<div><dt>Registo na ERS</dt><dd>N.º ${d.ers}</dd></div>
<div><dt>NIF</dt><dd>${d.nif}</dd></div>
<div><dt>Morada</dt><dd>${e(d.morada)}</dd></div>
<div><dt>Regras da profissão</dt><dd>Estatuto da Ordem (Lei n.º 57/2008) e <a href="https://www.ordemdospsicologos.pt/pt/cod_deontologico">Código Deontológico</a></dd></div></dl>
<p class="rodape__fim"><span>© 2026 ${e(d.nome)}</span><a href="#rodape">Aviso de privacidade</a><a href="https://www.livroreclamacoes.pt">Livro de Reclamações Eletrónico</a><span>Site feito por Consultório Aberto</span></p></div></footer>`;

const BASE = `*,*::before,*::after{box-sizing:border-box}html{-webkit-text-size-adjust:100%;scroll-padding-top:24px}
body,h1,h2,h3,p,ul,ol,dl,dd,figure{margin:0}ul,ol{padding:0;list-style:none}img{display:block;max-width:100%;height:auto}
a{color:inherit;text-underline-offset:.2em;text-decoration-thickness:1px}h1,h2,h3{text-wrap:balance}p{text-wrap:pretty}
summary{cursor:pointer;list-style:none}summary::-webkit-details-marker{display:none}
:focus-visible{outline:3px solid currentColor;outline-offset:3px}
a[href^="tel"]{white-space:nowrap}.barra[hidden]{display:none!important}
.saltar{position:absolute;left:-9999px}.saltar:focus{left:12px;top:12px;z-index:9;background:#fff;color:#000;padding:10px 14px}
.rodape dl{display:grid;gap:20px 32px;grid-template-columns:repeat(auto-fit,minmax(200px,1fr))}.rodape dt{opacity:.8}
.rodape__fim{display:flex;flex-wrap:wrap;gap:8px 24px;margin-top:36px}`;

const pagina = ({ titulo, letras, css, corpo, barra = '' }) => `<!doctype html>
<html lang="pt-PT"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${e(titulo)}</title><meta name="robots" content="noindex">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=${letras}&display=swap" rel="stylesheet">
<style>${BASE}
${css}</style></head><body data-barra="${barra}"><a class="saltar" href="#conteudo">Saltar para o conteúdo</a>
${corpo}
<script>(()=>{const b=document.querySelector('.barra'),v=new Set();if(!b||!document.body.dataset.barra)return;const o=new IntersectionObserver(l=>{l.forEach(x=>x.isIntersecting?v.add(x.target):v.delete(x.target));b.hidden=v.size>0});document.querySelectorAll(document.body.dataset.barra+',#contactos').forEach(x=>o.observe(x))})()</script>
</body></html>
`;

/* ------------------------------------------------ LADO: o psicólogo sempre ao lado do que se lê */
function lado() {
  const d = dados('duarte');
  const dias = [
    { dia: 'Terça', data: '5 de janeiro', horas: [{ hora: '12:00' }, { hora: '19:00' }] },
    { dia: 'Quarta', data: '6 de janeiro', horas: [{ hora: '18:00', online: true }] },
    { dia: 'Quinta', data: '7 de janeiro', horas: [{ hora: '13:00' }, { hora: '20:00' }] },
    { dia: 'Sexta', data: '8 de janeiro', horas: [] },
    { dia: 'Sábado', data: '9 de janeiro', horas: [{ hora: '10:00', online: true }] },
  ];
  const css = `:root{--tinta:#1b2438;--papel:#f3f4f6;--claro:#fff;--azul:#202c4a;--frio:#dfe4ec;--lados:24px}
body{font:400 18px/1.6 "Familjen Grotesk",system-ui,sans-serif;color:var(--tinta);background:var(--papel)}
h1{font-size:clamp(2.5rem,5.2vw,4.5rem);line-height:1.02;letter-spacing:-.025em;font-weight:500}
h2{font-size:clamp(1.75rem,2.6vw,2.25rem);line-height:1.12;letter-spacing:-.015em;font-weight:600}
h3{font-size:1.1875rem;line-height:1.3;font-weight:600}
.ficha{background:var(--azul);color:#fff}.ficha img{width:100%;height:46svh;min-height:320px;object-fit:cover;object-position:50% 18%}
.ficha__dados{padding:22px 24px 26px}.ficha__nome{font-size:1.75rem;line-height:1.15;font-weight:600;letter-spacing:-.015em}
.ficha__titulo{color:#cfd6e6}.ficha__marcar{display:none}
main{padding:0 var(--lados)}section{padding:52px 0}#inicio{padding-top:36px}
.lead{font-size:1.25rem;line-height:1.5;margin-top:22px;max-width:34em}.menor{color:#48526a}
h2+p,h2+ul,h2+div,h2+dl,h2+ol{margin-top:22px}section p+p{margin-top:14px}section p{max-width:36em}
.semana{margin-top:22px}.dia{display:grid;grid-template-columns:8.5rem 1fr;align-items:center;padding:9px 0}
.dia b{font-weight:600;display:block;line-height:1.25}.dia small{font-size:.9375rem;color:#48526a}.dia ul{display:flex;flex-wrap:wrap;gap:8px}
.hora{display:block;background:var(--claro);padding:10px 14px;text-decoration:none;font-weight:600;font-variant-numeric:tabular-nums;border-radius:4px;min-width:5rem}
.hora:hover{background:var(--azul);color:#fff}.hora span{font-weight:400;font-size:.9375rem}.vazio{color:#5b6479;font-size:1rem}
.areas{display:grid;gap:28px}.areas p{margin-top:4px}
.servico{display:grid;grid-template-columns:1fr auto;gap:2px 24px;padding:18px 0}.servico+.servico{border-top:1px solid #c6ccd8}
.servico strong{font-size:1.75rem;font-weight:500;line-height:1.1;font-variant-numeric:tabular-nums}.servico p{grid-column:1}
.larga{background:var(--frio);margin:0 calc(-1*var(--lados));padding:56px var(--lados)}.larga p{font-size:1.375rem;line-height:1.45}
.sala{display:grid;gap:24px}.sala img{width:100%;aspect-ratio:4/3;object-fit:cover;object-position:50% 70%}
.lista li{padding-left:1.2em;position:relative;margin-top:8px}.lista li::before{content:"";position:absolute;left:0;top:.75em;width:8px;height:2px;background:currentColor}
h3.formacao{margin-top:30px}
details{border-bottom:1px solid #c6ccd8}summary{padding:16px 40px 16px 0;font-weight:600;position:relative}
summary::after{content:"+";position:absolute;right:6px;top:11px;font-size:1.5rem;font-weight:400}details[open] summary::after{content:"–"}details p{padding:0 0 20px}
.botao{display:inline-block;background:var(--azul);color:#fff;padding:15px 24px;border-radius:4px;font-weight:600;text-decoration:none}.botao:hover{background:#111a30}
.contactos-lista{display:grid;gap:18px}.contactos-lista dt{color:#48526a;font-size:1rem}.contactos-lista dd{font-size:1.125rem;font-weight:600}
.acoes{margin-top:24px;display:flex;flex-wrap:wrap;gap:12px 24px;align-items:center}.crise{margin-top:28px;padding:16px 18px;background:#fff}
.rodape{padding:40px var(--lados) 110px;font-size:1rem;line-height:1.5}.rodape dd{font-weight:500}
.barra{position:fixed;inset:auto 0 0;background:var(--claro);display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px 12px 10px 24px;box-shadow:0 -1px 0 #c6ccd8}
.barra p{font-size:1rem;line-height:1.25}.barra b{display:block;font-weight:600}
@media(min-width:960px){:root{--lados:clamp(48px,6vw,104px)}body{display:grid;grid-template-columns:minmax(360px,36vw) minmax(0,1fr)}
.ficha{position:sticky;top:0;height:100vh;display:flex;flex-direction:column}.ficha img{flex:1;min-height:0;height:auto}
.ficha__dados{padding:28px 36px 34px}.ficha__marcar{display:flex;align-items:center;justify-content:space-between;gap:20px;margin-top:20px}
.ficha__marcar .botao{background:#fff;color:var(--azul)}.ficha__marcar .botao:hover{background:var(--frio)}.ficha__marcar p{line-height:1.3}.ficha__marcar b{font-weight:600}
main>section:not(.larga){max-width:820px}section{padding:64px 0}#inicio{padding-top:clamp(56px,10vh,110px);padding-bottom:40px}
.semana{display:grid;grid-template-columns:repeat(5,1fr);gap:12px}.dia{display:block;padding:0}.dia ul{display:grid;margin-top:12px}.vazio{margin-top:20px}
.areas{grid-template-columns:1fr 1fr;gap:36px 48px}.larga{padding-block:72px}
.sala{grid-template-columns:1fr 1fr;align-items:end}.sala img{aspect-ratio:4/5}.contactos-lista{grid-template-columns:1fr 1fr}
.barra{display:none}.rodape{padding-block:48px 56px}}`;
  const grelha = dias.map((x) => `<li class="dia"><p><b>${x.dia}</b><small>${x.data.replace(' de janeiro', ' jan.')}</small></p>${x.horas.length
    ? `<ul>${x.horas.map((h) => `<li><a class="hora" href="${daHora({ ...x, ...h })}">${h.hora}${h.online ? ' <span>online</span>' : ''}</a></li>`).join('')}</ul>` : '<p class="vazio">Sem horas livres</p>'}</li>`).join('');
  const corpo = `<aside class="ficha" aria-label="${e(d.nome)}"><img src="${foto('exemplo-duarte', 'duarte-exemplo-retrato.jpg')}" alt="${e(d.nome)}" width="1200" height="1500">
<div class="ficha__dados"><p class="ficha__nome">${e(d.nome)}</p><p class="ficha__titulo">${e(d.titulo)}, Porto e online</p>
<div class="ficha__marcar"><p>Próxima hora livre<br><b>Terça, 5 jan., 12:00</b></p><a class="botao" href="${marcar()}">Marcar consulta</a></div></div></aside>
<div class="direita"><main id="conteudo">
<section id="inicio" aria-labelledby="t-inicio"><h1 id="t-inicio">${e(d.frase)}</h1><p class="lead">${e(d.apresentacao)}</p></section>
<section id="horarios" aria-labelledby="t-horarios"><h2 id="t-horarios">Horários livres</h2><p class="menor">Aceito novos pacientes. Escolha uma hora para a pedir por mensagem, e eu confirmo.</p><ul class="semana">${grelha}</ul></section>
<section id="ajuda" aria-labelledby="t-ajuda"><h2 id="t-ajuda">Como posso ajudar</h2><ul class="areas">${d.areas.map((a) => `<li><h3>${e(a)}</h3><p>${e(d.textosDasAreas[a])}</p></li>`).join('')}</ul></section>
<section id="consultas" aria-labelledby="t-consultas"><h2 id="t-consultas">Consultas e preços</h2><div>${d.servicos.map((s) => `<div class="servico"><h3>${e(s.nome)}</h3><strong>${e(s.preco)}</strong><p class="menor">${e(s.duracao)}. ${e(s.modo || s.nota)}.</p></div>`).join('')}</div></section>
<section class="larga" id="primeira-consulta" aria-labelledby="t-primeira-consulta"><h2 id="t-primeira-consulta">A primeira consulta</h2><p>${e(d.primeiraConsulta)}</p></section>
<section id="como-trabalho" aria-labelledby="t-como-trabalho"><h2 id="t-como-trabalho">Como trabalho</h2>${ps(d.comoTrabalho)}</section>
<section id="caminho" aria-labelledby="t-caminho"><h2 id="t-caminho">O consultório</h2><div class="sala"><img src="${foto('exemplo-duarte', 'duarte-exemplo-2.jpg')}" alt="A sala de consulta: um cadeirão cinzento junto a uma janela grande, com quadros na parede" width="1125" height="1500" loading="lazy"><div>${ps(d.comoChegar)}</div></div></section>
<section id="online" aria-labelledby="t-online"><h2 id="t-online">Consultas online</h2>${ps(d.comoOnline)}</section>
<section id="sobre" aria-labelledby="t-sobre"><h2 id="t-sobre">Sobre mim</h2>${ps(d.sobre)}<h3 class="formacao">Formação</h3><ul class="lista">${d.formacao.map((f) => `<li>${e(f)}</li>`).join('')}</ul></section>
<section id="quando-nao" aria-labelledby="t-quando-nao"><h2 id="t-quando-nao">Quando não sou a pessoa certa</h2><ul class="lista">${d.naoAcompanho.map((f) => `<li>${e(f)}</li>`).join('')}</ul></section>
<section id="perguntas" aria-labelledby="t-perguntas"><h2 id="t-perguntas">Perguntas frequentes</h2><div>${perguntas(d)}</div></section>
<section id="contactos" aria-labelledby="t-contactos"><h2 id="t-contactos">Marcar consulta</h2>${contactos(d)}<div class="acoes"><a class="botao" href="${marcar()}">Marcar por WhatsApp</a><a href="tel:+351900000000">Ligar</a></div>${crise}</section>
</main><div id="rodape">${rodape(d)}</div></div>
<div class="barra"><p>Próxima hora livre<b>Terça, 5 jan., 12:00</b></p><a class="botao" href="${marcar()}">Marcar</a></div>`;
  return pagina({ titulo: `${d.nome}, psicólogo clínico no Porto`, letras: 'Familjen+Grotesk:wght@400;500;600', css, corpo, barra: '#contactos' });
}

/* ------------------------------------------------ TARDE: a página tem a cor da parede da fotografia */
function tarde() {
  const d = dados('sofia');
  const horas = [
    { dia: 'Segunda', data: '4 de janeiro', hora: '11:00' }, { dia: 'Terça', data: '5 de janeiro', hora: '17:00' },
    { dia: 'Quarta', data: '6 de janeiro', hora: '10:00' }, { dia: 'Sexta', data: '8 de janeiro', hora: '9:00' },
  ];
  const css = `:root{--parede:#bca595;--sol:#e6dad0;--tinta:#2a1c15;--cortina:#33270f;--folha:#263527}
body{font:400 1.1875rem/1.6 "Brygada 1918",Georgia,serif;color:var(--tinta);background:var(--parede)}
h1{font-size:clamp(2.75rem,6vw,5.25rem);line-height:1;letter-spacing:-.025em;font-weight:500}
h2{font-size:clamp(2rem,3.4vw,3rem);line-height:1.08;letter-spacing:-.015em;font-weight:500}h3{font-size:1.375rem;line-height:1.25;font-weight:600}
.dentro{width:min(100% - 48px,1120px);margin-inline:auto}
.topo{padding:22px 0 0;position:relative;z-index:2}.topo .dentro{display:flex;justify-content:space-between;gap:24px;align-items:baseline}.topo b{font-weight:600;font-size:1.25rem}.topo nav{display:none}
.abertura{position:relative}.abertura__texto{padding:40px 0 0;position:relative;z-index:2}.abertura__texto p{margin-top:20px;max-width:27em}
.abertura__foto{height:430px;margin-top:-6px;-webkit-mask:linear-gradient(to bottom,transparent,#000 34%);mask:linear-gradient(to bottom,transparent,#000 34%)}
.abertura__foto img{width:100%;height:100%;object-fit:cover;object-position:50% 88%}
.botao{display:inline-block;background:var(--folha);color:#fff;padding:14px 26px 15px;text-decoration:none;font-weight:600}.botao:hover{background:#16211a}
.acoes{display:flex;flex-wrap:wrap;gap:14px 26px;align-items:center;margin-top:26px}
section{padding:72px 0}section p+p{margin-top:16px}.texto{max-width:34em}.texto h2+p{margin-top:22px}
.sol{background:var(--sol)}.cortina{background:var(--cortina);color:#f0e6d6}.folha{background:var(--folha);color:#eef2ea}
.horas{margin-top:26px}.horas a{display:block;text-decoration:none;font-size:clamp(1.375rem,2.4vw,1.875rem);line-height:1.25;padding:9px 0}.horas a:hover{text-decoration:underline}.horas b{font-weight:600;font-variant-numeric:lining-nums tabular-nums}
.areas{margin-top:20px}.areas summary{font-size:clamp(1.75rem,3.2vw,2.75rem);line-height:1.15;letter-spacing:-.015em;padding:9px 1.2em 9px 0;position:relative}.areas summary::after{content:"+";position:absolute;right:0;top:9px;font-weight:400}.areas [open] summary::after{content:"–"}.areas summary:hover{text-decoration:underline;text-decoration-thickness:1px}
.areas p{max-width:32em;padding:2px 0 18px}
.primeira{padding:0}.primeira .meia{padding:64px 24px}.primeira .meia p{font-size:1.375rem;line-height:1.5;margin-top:22px;max-width:27em}.primeira img{width:100%;height:340px;object-fit:cover;object-position:50% 78%}
.precos{display:grid;gap:30px;margin-top:28px}.precos strong{display:block;font-size:2.75rem;line-height:1;font-weight:500;font-variant-numeric:lining-nums;margin-bottom:8px}
.duas{display:grid;gap:56px}.sala{display:grid;gap:32px}.sala img{width:100%;aspect-ratio:1;object-fit:cover;object-position:50% 100%}
.lista{margin-top:20px}.lista li{margin-top:10px}h3.formacao{margin-top:34px}.formacao+.lista{margin-top:8px}.formacao+.lista li{margin-top:4px}
.faq details summary{font-weight:600;font-size:1.25rem;line-height:1.35;padding:11px 0 11px 1.4em;text-indent:-1.4em}.faq summary::before{content:"+";display:inline-block;width:1.4em;text-indent:0;font-weight:400}.faq [open] summary::before{content:"–"}.faq details p{padding:0 0 14px 1.75rem;max-width:34em}
.contactos-lista{display:grid;gap:18px;margin-top:26px}.contactos-lista dt{opacity:.82}.contactos-lista dd{font-size:1.3125rem;line-height:1.35}
.folha .botao{background:#eef2ea;color:var(--folha)}.folha .botao:hover{background:#fff}.crise{margin-top:32px;max-width:34em}
.rodape{background:var(--folha);color:#dfe6da;padding:8px 0 100px;font-size:1.0625rem;line-height:1.45}
.barra{position:fixed;inset:auto 0 0;display:grid;z-index:5}.barra a{text-align:center;background:var(--folha);color:#fff;padding:15px;font-weight:600;text-decoration:none;border-top:1px solid #53654f}
@media(min-width:900px){.topo{padding-top:32px}.topo nav{display:flex;gap:26px}.topo nav a{text-decoration:none}.topo nav a:hover{text-decoration:underline}.topo__lugar{display:none}
.abertura{min-height:min(96vh,860px);margin-top:-66px;display:flex;align-items:center}.abertura__texto{padding:110px 0 60px}.abertura__texto>div{max-width:36rem}
.abertura__foto{position:absolute;inset:0 0 0 46%;height:auto;margin:0;-webkit-mask:linear-gradient(to right,transparent,#000 46%),linear-gradient(to bottom,transparent 8%,#000 44%);-webkit-mask-composite:source-in;mask:linear-gradient(to right,transparent,#000 46%),linear-gradient(to bottom,transparent 8%,#000 44%);mask-composite:intersect}
.abertura__foto img{object-position:60% 92%}section{padding:112px 0}.recuo{margin-left:33.33%}
.primeira{display:grid;grid-template-columns:1fr 1fr;align-items:stretch;padding:0}.primeira img{height:680px;object-position:50% 80%}.primeira .meia{padding:112px clamp(48px,6vw,96px);align-self:center}
.precos,.duas{grid-template-columns:1fr 1fr}.duas{gap:88px}.sala{grid-template-columns:5fr 6fr;gap:80px;align-items:center}.barra{display:none}.rodape{padding-bottom:56px}.contactos-lista{grid-template-columns:1fr 1fr}}`;
  const corpo = `<header class="topo"><div class="dentro"><b>${e(d.nome)}</b><span class="topo__lugar">Lisboa</span><nav aria-label="Secções do site"><a href="#ajuda">Como posso ajudar</a><a href="#consultas">Preços</a><a href="#caminho">O consultório</a><a href="#sobre">Sobre mim</a><a href="#contactos">Contactos</a></nav></div></header>
<main id="conteudo">
<div class="abertura" id="inicio"><div class="dentro abertura__texto"><div><h1 id="t-inicio">${e(d.frase)}</h1><p>Sou psicóloga clínica. ${e(d.apresentacao)}</p><div class="acoes"><a class="botao" href="${marcar()}">Marcar consulta</a><a href="#horarios">Ver horários livres</a></div></div></div>
<div class="abertura__foto"><img src="${foto('exemplo-sofia', 'sofia-exemplo-2.jpg')}" alt="A sala de consulta ao fim da tarde: dois cadeirões antigos, uma planta alta e o sol na parede" width="1125" height="1500"></div></div>
<section class="sol" id="ajuda" aria-labelledby="t-ajuda"><div class="dentro"><div class="recuo"><h2 id="t-ajuda">Como posso ajudar</h2><div class="areas">${d.areas.map((a, i) => `<details${i ? '' : ' open'}><summary>${e(a)}</summary><p>${e(d.textosDasAreas[a])}</p></details>`).join('')}</div></div></div></section>
<section class="primeira cortina" id="primeira-consulta" aria-labelledby="t-primeira-consulta"><img src="${foto('exemplo-sofia', 'sofia-exemplo-3.jpg')}" alt="Um cadeirão claro em frente a uma cortina grossa, com luz de lado" width="844" height="1500" loading="lazy"><div class="meia"><h2 id="t-primeira-consulta">A primeira consulta</h2><p>${e(d.primeiraConsulta)}</p></div></section>
<section id="horarios" aria-labelledby="t-horarios"><div class="dentro duas"><div><h2 id="t-horarios">Horários livres</h2><p style="margin-top:18px">Aceito novos pacientes. Escolha uma hora para a pedir por mensagem.</p><ul class="horas">${horas.map((h) => `<li><a href="${daHora(h)}">${h.dia}, ${h.data}, às <b>${h.hora}</b></a></li>`).join('')}</ul></div>
<div id="consultas"><h2 id="t-consultas">Consultas e preços</h2><div class="precos">${d.servicos.map((s) => `<div><strong>${e(s.preco)}</strong><h3>${e(s.nome)}</h3><p>${e(s.duracao)}. ${e(s.nota || s.modo)}.</p></div>`).join('')}</div></div></div></section>
<section class="sol" id="como-trabalho" aria-labelledby="t-como-trabalho"><div class="dentro"><div class="recuo texto"><h2 id="t-como-trabalho">Como trabalho</h2>${ps(d.comoTrabalho)}</div></div></section>
<section id="caminho" aria-labelledby="t-caminho"><div class="dentro sala"><img src="${foto('exemplo-sofia', 'sofia-exemplo-1.jpg')}" alt="A sala vista de cima: um cadeirão claro, um sofá escuro e plantas" width="1000" height="1500" loading="lazy"><div class="texto"><h2 id="t-caminho">O consultório</h2>${ps(d.comoChegar)}</div></div></section>
<section class="sol" id="sobre" aria-labelledby="t-sobre"><div class="dentro duas"><div class="texto"><h2 id="t-sobre">Sobre mim</h2>${ps(d.sobre)}<h3 class="formacao">Formação</h3><ul class="lista">${d.formacao.map((f) => `<li>${e(f)}</li>`).join('')}</ul></div>
<div class="texto" id="quando-nao"><h2 id="t-quando-nao">Quando não sou a pessoa certa</h2><ul class="lista">${d.naoAcompanho.map((f) => `<li>${e(f)}.</li>`).join('')}</ul></div></div></section>
<section id="perguntas" aria-labelledby="t-perguntas"><div class="dentro"><div class="recuo faq"><h2 id="t-perguntas" style="margin-bottom:20px">Perguntas frequentes</h2>${perguntas(d)}</div></div></section>
<section class="folha" id="contactos" aria-labelledby="t-contactos"><div class="dentro"><h2 id="t-contactos">Marcar consulta</h2>${contactos(d)}<div class="acoes"><a class="botao" href="${marcar()}">Marcar por WhatsApp</a><a href="tel:+351900000000">Ligar</a></div>${crise}</div></section>
</main><div id="rodape">${rodape(d)}</div><div class="barra"><a href="${marcar()}">Marcar consulta</a></div>`;
  return pagina({ titulo: `${d.nome}, psicóloga clínica em Lisboa`, letras: 'Brygada+1918:wght@400;500;600', css, corpo, barra: '.abertura__texto .botao' });
}

/* ------------------------------------------------ ÍNDICE: primeiro escolhe-se a consulta */
function indice() {
  const d = dados('beatriz');
  const horas = [
    { dia: 'Segunda', data: '4 de janeiro', hora: '9:00' }, { dia: 'Terça', data: '5 de janeiro', hora: '18:00', online: true },
    { dia: 'Quarta', data: '6 de janeiro', hora: '15:00' }, { dia: 'Sexta', data: '8 de janeiro', hora: '11:00' },
  ];
  const css = `:root{--petroleo:#1f4557;--fundo:#173645;--agua:#dde7e8;--tinta:#16272f;--tijolo:#9c3f27}
body{font:400 1.0625rem/1.6 "Libre Franklin",system-ui,sans-serif;color:var(--tinta);background:#fff}
h1{font-size:clamp(2.125rem,4.1vw,3.625rem);line-height:1.08;letter-spacing:-.025em;font-weight:500}
h2{font-size:clamp(1.5rem,2.2vw,2rem);line-height:1.15;letter-spacing:-.015em;font-weight:600}h3{font-size:1.125rem;line-height:1.35;font-weight:600}
.dentro{width:min(100% - 40px,1200px);margin-inline:auto}
.cabeca{background:var(--petroleo);color:#fff;display:grid;grid-template-columns:1fr 42%;grid-template-areas:"quem foto" "texto texto"}
.cabeca__quem{grid-area:quem;padding:24px 12px 20px 20px;align-self:end}.cabeca__quem b{display:block;font-size:1.375rem;line-height:1.15;font-weight:600;letter-spacing:-.01em}.cabeca__quem span{display:block;margin-top:6px;line-height:1.4;color:#d3e1e6}
.cabeca__foto{grid-area:foto;height:208px;width:100%;object-fit:cover;object-position:52% 12%}.cabeca nav{display:none}
.cabeca__texto{grid-area:texto;padding:26px 20px 30px}.cabeca__texto p{margin-top:16px;color:#e4edf0;max-width:33em}
.escolha{background:var(--agua)}.escolha ul{display:grid}.opcao{display:grid;grid-template-columns:1fr auto;gap:0 16px;padding:17px 20px;text-decoration:none;align-items:baseline}
li+li .opcao{border-top:1px solid #b4c7ca}.opcao b{font-size:1.1875rem;font-weight:600}.opcao strong{font-size:1.1875rem;font-weight:600;font-variant-numeric:tabular-nums}.opcao span{color:#3a525c;grid-column:1}.opcao i{font-style:normal;text-decoration:underline;text-underline-offset:.2em}.opcao:hover{background:#cbdadc}
section.linha{padding:52px 0}section.linha+section.linha{padding-top:0}.linha h2{margin-bottom:18px}.linha p+p{margin-top:14px}.linha p{max-width:38em}
.cinza{background:var(--agua)}section.linha+section.cinza.linha,section.cinza+section.linha{padding-top:52px}
table{width:100%;border-collapse:collapse}th,td{text-align:left;vertical-align:top;padding:14px 0;border-bottom:1px solid #c5d2d5;font-weight:400}th{font-weight:600;font-size:1.125rem}
.areas th,.areas td{display:block}.areas th{border:0;padding-bottom:2px}.areas td{padding-top:0}
.horas{margin-top:18px}.horas td:last-child{text-align:right}.horas a{font-weight:600;color:var(--tijolo)}.horas th{font-size:1.0625rem}
.pares{display:grid;gap:28px}.pares h3{margin-bottom:6px}.foto-larga{width:100%;height:260px;object-fit:cover;object-position:50% 70%}.foto-larga+section.linha{padding-top:52px}
.lista li{margin-top:9px;padding-left:18px;position:relative}.lista li::before{content:"";position:absolute;left:0;top:.72em;width:7px;height:2px;background:var(--petroleo)}
details{border-bottom:1px solid #c5d2d5}summary{font-weight:600;padding:15px 34px 15px 0;position:relative}summary::after{content:"";position:absolute;right:6px;top:21px;width:9px;height:9px;border:solid var(--petroleo);border-width:0 2px 2px 0;rotate:45deg}details[open] summary::after{rotate:225deg;top:26px}details p{padding-bottom:18px}
.botao{display:inline-block;background:var(--tijolo);color:#fff;font-weight:600;text-decoration:none;padding:14px 22px;border-radius:3px}.botao:hover{background:#7e301c}
.acoes{display:flex;flex-wrap:wrap;gap:12px 22px;align-items:center;margin-top:26px}
.fim{background:var(--petroleo);color:#fff}section.linha+section.fim.linha{padding:56px 0}.contactos-lista{display:grid;gap:16px}.contactos-lista dt{color:#c9dbe1}.contactos-lista dd{font-size:1.125rem;font-weight:500}.fim .crise{margin-top:28px}
.rodape{background:var(--fundo);color:#d5e2e7;padding:40px 0 96px;font-size:.9375rem;line-height:1.5}
.barra{position:fixed;inset:auto 0 0;background:#fff;border-top:1px solid #b4c7ca;display:grid;grid-template-columns:1fr auto;gap:10px;padding:10px 20px}.barra .botao{text-align:center}.barra a:last-child{align-self:center;font-weight:600;padding:8px}
@media(min-width:900px){.cabeca{grid-template-columns:minmax(0,1fr) 36%;grid-template-rows:auto 1fr;grid-template-areas:"quem foto" "texto foto"}
.cabeca__quem{align-self:start;display:flex;justify-content:space-between;gap:32px;padding:28px 48px 0 max(20px,calc((100vw - 1200px)/2))}.cabeca nav{display:flex;gap:24px;padding-top:3px}.cabeca nav a{text-decoration:none}.cabeca nav a:hover{text-decoration:underline}
.cabeca__texto{align-self:end;padding:40px 48px 44px max(20px,calc((100vw - 1200px)/2))}.cabeca__texto p{font-size:1.1875rem}.cabeca__foto{height:clamp(480px,66vh,620px);object-position:50% 15%}
.escolha ul{grid-template-columns:repeat(3,1fr);width:min(100% - 40px,1200px);margin-inline:auto}.opcao{height:100%;padding:26px 28px 28px;align-content:start}li:first-child .opcao{padding-left:0}li+li .opcao{border:0;border-left:1px solid #b4c7ca}.opcao:hover{background:none}.opcao:hover i{text-decoration-thickness:2px}.opcao i{display:block;margin-top:12px;color:var(--tinta);font-weight:600}
section.linha{padding:80px 0}section.linha+section.cinza.linha,section.cinza+section.linha,.foto-larga+section.linha{padding-top:80px}.linha>.dentro{display:grid;grid-template-columns:4fr 8fr;gap:48px}.linha h2{margin:0}
.areas th,.areas td{display:table-cell;padding:18px 0;border-bottom:1px solid #c5d2d5}.areas th{width:34%;padding-right:24px}.areas tr:first-child>*{padding-top:0}
.pares{grid-template-columns:1fr 1fr;gap:40px}.foto-larga{height:460px}.contactos-lista{grid-template-columns:1fr 1fr}section.linha+section.fim.linha{padding:80px 0}.barra{display:none}.rodape{padding:48px 0 56px}}`;
  const sufixo = ['', '', ' lang="en"'];
  const pedir = ['Marcar individual', 'Marcar de casal', 'Book a session'];
  const nota = ['50 minutos, no consultório ou online', '75 minutos, no consultório', '50 minutes, in person or online'];
  const textoDoPedido = ['Olá, gostaria de marcar uma consulta individual.', 'Olá, gostaríamos de marcar uma consulta de casal.', 'Hello, I would like to book a consultation in English.'];
  const corpo = `<header class="cabeca" id="inicio"><div class="cabeca__quem"><p><b>${e(d.nome)}</b><span>${e(d.titulo)}</span></p><nav aria-label="Secções do site"><a href="#ajuda">Áreas</a><a href="#horarios">Horários</a><a href="#sobre">Sobre mim</a><a href="#contactos">Contactos</a></nav></div>
<img class="cabeca__foto" src="${foto('exemplo-beatriz', 'beatriz-exemplo-retrato.jpg')}" alt="${e(d.nome)}" width="1200" height="1500">
<div class="cabeca__texto"><h1 id="t-inicio">${e(d.frase)}</h1><p>${e(d.apresentacao)}</p></div></header>
<main id="conteudo">
<section class="escolha" id="consultas" aria-label="Consultas e preços"><ul>${d.servicos.map((s, i) => `<li${sufixo[i]}><a class="opcao" href="${marcar(textoDoPedido[i])}"><b>${e(s.nome)}</b><strong>${e(s.preco)}</strong><span>${nota[i]}</span><span><i>${pedir[i]}</i></span></a></li>`).join('')}</ul></section>
<section class="linha" id="ajuda" aria-labelledby="t-ajuda"><div class="dentro"><h2 id="t-ajuda">Como posso ajudar</h2><table class="areas"><tbody>${d.areas.map((a) => `<tr><th scope="row">${e(a)}</th><td${/^Support/.test(d.textosDasAreas[a]) ? ' lang="en"' : ''}>${e(d.textosDasAreas[a])}</td></tr>`).join('')}</tbody></table></div></section>
<section class="linha cinza" id="como-trabalho" aria-labelledby="t-como-trabalho"><div class="dentro"><h2 id="t-como-trabalho">Como trabalho</h2><div class="pares"><div><h3>Em casal</h3><p>${e(d.comoTrabalho[0])}</p></div><div><h3>Em consulta individual</h3><p>${e(d.comoTrabalho[1])}</p></div></div></div></section>
<section class="linha" id="horarios" aria-labelledby="t-horarios"><div class="dentro"><h2 id="t-horarios">Horários livres</h2><div><p>Aceito novos pacientes. Escolha uma hora para a pedir por mensagem.</p><table class="horas"><tbody>${horas.map((h) => `<tr><th scope="row">${h.dia}, ${h.data}</th><td>${h.hora}${h.online ? ', online' : ''}</td><td><a href="${daHora(h)}" aria-label="Pedir ${h.dia}, às ${h.hora}">Pedir</a></td></tr>`).join('')}</tbody></table></div></div></section>
<section class="linha" id="primeira-consulta" aria-labelledby="t-primeira-consulta"><div class="dentro"><h2 id="t-primeira-consulta">A primeira consulta</h2><p>${e(d.primeiraConsulta)}</p></div></section>
<img class="foto-larga" src="${foto('exemplo-beatriz', 'beatriz-exemplo-2.jpg')}" alt="A sala de consulta: um sofá e dois cadeirões cinzentos, plantas e um armário de madeira" width="1500" height="1000" loading="lazy">
<section class="linha" id="caminho" aria-labelledby="t-caminho"><div class="dentro"><h2 id="t-caminho">O consultório e o online</h2><div class="pares"><div><h3>Na Baixa de Coimbra</h3>${ps(d.comoChegar)}</div><div id="online"><h3>Por videochamada</h3>${ps(d.comoOnline)}</div></div></div></section>
<section class="linha cinza" id="sobre" aria-labelledby="t-sobre"><div class="dentro"><h2 id="t-sobre">Sobre mim</h2><div>${ps(d.sobre)}<h3 style="margin-top:26px">Formação</h3><ul class="lista">${d.formacao.map((f) => `<li>${e(f)}</li>`).join('')}</ul></div></div></section>
<section class="linha" id="quando-nao" aria-labelledby="t-quando-nao"><div class="dentro"><h2 id="t-quando-nao">Quando não sou a pessoa certa</h2><ul class="lista">${d.naoAcompanho.map((f) => `<li>${e(f)}</li>`).join('')}</ul></div></section>
<section class="linha" id="perguntas" aria-labelledby="t-perguntas"><div class="dentro"><h2 id="t-perguntas">Perguntas frequentes</h2><div>${perguntas(d)}</div></div></section>
<section class="linha fim" id="contactos" aria-labelledby="t-contactos"><div class="dentro"><h2 id="t-contactos">Marcar consulta</h2><div>${contactos(d)}<div class="acoes"><a class="botao" href="${marcar()}">Marcar por WhatsApp</a><a href="tel:+351900000000">Ligar</a></div>${crise}</div></div></section>
</main><div id="rodape">${rodape(d)}</div><div class="barra"><a class="botao" href="${marcar()}">Marcar consulta</a><a href="tel:+351900000000">Ligar</a></div>`;
  return pagina({ titulo: `${d.nome}, psicóloga clínica em Coimbra`, letras: 'Libre+Franklin:wght@400;500;600', css, corpo, barra: '#consultas' });
}

for (const [nome, f] of Object.entries({ lado, tarde, indice })) fs.writeFileSync(path.join(__dirname, `${nome}.html`), f());
