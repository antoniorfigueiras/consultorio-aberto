// A diferença entre uma clínica e um consultório nas fotografias e na abertura: numa clínica não há retrato (a abertura
// com pessoas são as caras da equipa, em cada família: lib/sites/familias/comuns.js, carasDaEquipa), a fotografia de
// grupo vai com as do espaço, e a de antes passa para lá ao abrir a base de dados (lib/base/bd.js). Num consultório, tudo
// como antes.
const fs = require('node:fs');
const path = require('node:path');
const { abrirBaseDeDados, arrancarApp, entrarComoCliente, entrarNoPainel, executar, fazerPedido, fotografia, guardarNoPainel, obter, publicar, texto, verificar } = require('./ajudas.cjs');

const FAMILIAS = { editorial: 'capa__equipa', atelier: 'arcos', mosaico: 'foto foto--equipa', essencial: 'perfil__caras', caderno: 'colagem__caras', sala: 'porta__caras', lado: 'ficha__fotografia ficha__caras', tarde: 'abertura__foto abertura__caras', indice: 'topo__fotografia topo__caras' };

executar(async () => {
  let app = await arrancarApp();
  const pasta = app.pasta;
  try {
    const admin = await entrarNoPainel();
    const galeria = new Blob([await fotografia({ largura: 1600, altura: 1000, cor: '#9DB0A0' })], { type: 'image/jpeg' });

    // ---------- O pedido: numa clínica, a fotografia de grupo vai para a frente das do espaço ----------
    const equipa = [
      { nome: 'Ana Primeira', titulo: 'Psicóloga clínica', cedula: '22222' },
      { nome: 'Bruno Segundo', titulo: 'Psicólogo', cedula: '33333' },
    ];
    let r = await fazerPedido(
      { tipo: 'clinica', nome: 'Clínica Caras', titulo: 'Clínica de psicologia', cedula: '', equipa, entidade: 'Caras, Lda.' },
      { foto: await fotografia({ cor: '#7A6A5A' }), campos: { galeria } },
    );
    verificar('o pedido da clínica entra', r.status === 200 && r.corpo.ok, JSON.stringify(r.corpo));
    let base = abrirBaseDeDados(app);
    let clinica = base.cliente('Clínica Caras');
    verificar('numa clínica, a fotografia de grupo fica à frente das do espaço, e não há retrato', !clinica.dados.fotografia && clinica.dados.galeria?.length === 2);
    r = await fazerPedido({ nome: 'Rita Sozinha' }, { foto: await fotografia({ cor: '#7A6A5A' }) });
    const sozinha = base.cliente('Rita Sozinha');
    verificar('num consultório, o retrato fica como sempre', r.status === 200 && Boolean(sozinha.dados.fotografia));

    // ---------- O retrato não se junta a uma clínica (nem pelo painel, nem pela app) ----------
    const retrato = () => {
      const formulario = new FormData();
      formulario.append('fotografia', new Blob([fs.readFileSync(path.join(app.dados, 'fotografias', sozinha.dados.fotografia))], { type: 'image/jpeg' }), 'f.jpg');
      return formulario;
    };
    r = await obter(`/api/clientes/${clinica.id}/fotografia`, { method: 'POST', headers: { cookie: admin }, body: retrato() });
    verificar('o painel não junta um retrato a uma clínica', r.status === 400 && (await r.json()).erro.includes('equipa'));
    const sessaoClinica = await entrarComoCliente(admin, clinica.id);
    r = await obter('/api/meu/fotografia', { method: 'POST', headers: { cookie: sessaoClinica }, body: retrato() });
    verificar('nem a app', r.status === 400);
    r = await obter(`/api/clientes/${sozinha.id}/fotografia`, { method: 'POST', headers: { cookie: admin }, body: retrato() });
    verificar('a um consultório, sim', r.status === 200);

    // ---------- O painel e a app: numa clínica, sem a secção do retrato, e a abertura "A equipa" ----------
    let html = await texto(`/painel/${clinica.id}`, admin);
    verificar('no painel da clínica: sem a secção do retrato, com a abertura "A equipa"', !html.includes('id="grupo-fotografia"') && html.includes('>A equipa</button>') && !html.includes('>O retrato</button>'));
    html = await texto(`/painel/${sozinha.id}`, admin);
    verificar('no do consultório: o retrato e a abertura "O retrato"', html.includes('id="grupo-fotografia"') && html.includes('>O retrato</button>') && !html.includes('>A equipa</button>'));
    html = await texto('/meu/site/fotografias', sessaoClinica);
    verificar('na app da clínica: sem a secção do retrato', !html.includes('id="meu-fotografia"'));
    html = await texto('/meu/site/aspeto', sessaoClinica);
    verificar('e na abertura, «A equipa»', html.includes('>A equipa</button>'));
    html = await texto('/meu/site', sessaoClinica);
    verificar('na clínica, «O meu site» tem a parte da equipa, com os nomes', html.includes('href="/meu/site/equipa"') && html.includes('O site da clínica'));

    // ---------- A abertura "A equipa": as caras dos profissionais com fotografia, em cada família ----------
    for (const membro of clinica.dados.equipa) {
      const formulario = new FormData();
      formulario.append('tipo', 'equipa');
      formulario.append('membro', membro.id);
      formulario.append('ficheiro', new Blob([await fotografia({ largura: 800, altura: 1000, cor: '#C29A7A' })], { type: 'image/jpeg' }), 'cara.jpg');
      await obter(`/api/clientes/${clinica.id}/imagens`, { method: 'POST', headers: { cookie: admin }, body: formulario });
    }
    clinica = base.cliente('Clínica Caras');
    const site = (slug) => fs.readFileSync(path.join(app.publicar, slug, 'index.html'), 'utf8');
    // Do princípio da página (na Lado e na Índice, as caras estão no cabeçalho) ao fim da abertura
    const abertura = (slug) => site(slug).slice(site(slug).indexOf('<body'), site(slug).indexOf('</section>', site(slug).indexOf('id="inicio"')));
    for (const [familia, classe] of Object.entries(FAMILIAS)) {
      r = await guardarNoPainel(admin, base, 'Clínica Caras', { identidade: { ...base.cliente('Clínica Caras').dados.identidade, familia, variantes: { inicio: 'retrato' } } });
      await publicar(admin, clinica.id);
      const topo = abertura(clinica.slug);
      verificar(
        `${familia}: a abertura com as duas caras da equipa`,
        r.status === 200 && new RegExp(`class="${classe}(?: [a-z_-]+--2)?"`).test(topo) && (topo.match(/alt="Fotografia de /g) ?? []).length === 2 && topo.includes('alt="Fotografia de Ana Primeira"') && topo.includes('alt="Fotografia de Bruno Segundo"'),
      );
    }
    // ---------- O exemplo da clínica: as horas dizem com quem são, e cada pessoa tem a ligação para as dela ----------
    for (const exemplo of ['clinica-psicologia', 'nutricao']) {
      const pagina = await texto(`/exemplos/${exemplo}`);
      const pessoas = [...new Set([...pagina.matchAll(/<li[^>]* data-quem="([^"]+)"/g)].map((par) => par[1]))];
      verificar(
        `exemplo ${exemplo}: «Com quem?» com a equipa toda, «Ver horas livres» em cada um e «Na clínica»`,
        pessoas.length === 3 && pagina.includes('data-com-quem hidden') && pessoas.every((id) => pagina.includes(`data-quem-escolha="${id}"`) && pagina.includes(`href="#horarios" data-ver-horas="${id}"`)) && !/no consultório/i.test(pagina),
        JSON.stringify(pessoas),
      );
    }
    const doExemplo = await texto('/exemplos/clinica-psicologia');
    verificar('no exemplo, as caras da equipa no mesmo tom', /<html[^>]* data-equipa="mesmo-tom"/.test(doExemplo));
    const daClinica = base.cliente('Clínica Caras').dados.identidade;
    r = await guardarNoPainel(admin, base, 'Clínica Caras', { identidade: { ...daClinica, variantes: { ...daClinica.variantes, equipa: 'mesmo-tom' } } });
    await publicar(admin, clinica.id);
    const noMesmoTom = r.status === 200 && site(clinica.slug).includes(' data-equipa="mesmo-tom"');
    r = await guardarNoPainel(admin, base, 'Clínica Caras', { identidade: daClinica });
    await publicar(admin, clinica.id);
    verificar('a clínica põe as caras no mesmo tom e volta ao natural (sem a variante guardada)', noMesmoTom && r.status === 200 && !site(clinica.slug).includes('data-equipa') && !('equipa' in base.cliente('Clínica Caras').dados.identidade.variantes));
    html = await texto(`/painel/${clinica.id}`, admin);
    const cartoes = [...html.matchAll(/class="proposta__titulo"><strong>([^<]+)<\/strong>/g)].map((par) => par[1]);
    verificar('no painel da clínica, só as famílias de uma clínica (e a que o site tem) e a opção da equipa', ['Lado', 'Índice', 'Sala', 'Essencial'].every((nome) => cartoes.includes(nome)) && !cartoes.includes('Caderno') && html.includes('>A preto e branco</button>'), cartoes.join());
    html = await texto(`/painel/${sozinha.id}`, admin);
    verificar('no do consultório, as nove e sem a opção da equipa', html.includes('<strong>Caderno</strong>') && html.includes('<strong>Tarde</strong>') && !html.includes('>A preto e branco</button>'));
    verificar('sem horas livres no site, a equipa não tem a ligação para elas', !site(clinica.slug).includes('class="ver-horas"'));

    r = await guardarNoPainel(admin, base, 'Rita Sozinha', { identidade: { ...base.cliente('Rita Sozinha').dados.identidade, familia: 'editorial', variantes: { inicio: 'retrato' } } });
    await publicar(admin, sozinha.id);
    verificar('num consultório, a abertura continua com o retrato', abertura(sozinha.slug).includes('class="capa__retrato"') && !abertura(sozinha.slug).includes('capa__equipa'));

    // Sem fotografias na equipa, "A equipa" dá lugar à sala
    r = await guardarNoPainel(admin, base, 'Clínica Caras', { equipa: base.cliente('Clínica Caras').dados.equipa.map(({ fotografia: _, ...membro }) => membro) });
    const semCaras = base.cliente('Clínica Caras');
    base.bd.prepare('UPDATE clientes SET dados = ? WHERE id = ?').run(JSON.stringify({ ...semCaras.dados, equipa: semCaras.dados.equipa.map((membro) => ({ ...membro, fotografia: '' })) }), semCaras.id);
    await publicar(admin, clinica.id);
    verificar('sem caras na equipa, a abertura fica com a sala', /<(section|header) class="[^"]*--sala"/.test(abertura(clinica.slug)) && !abertura(clinica.slug).includes('alt="Fotografia de '));
    verificar('o cartão de contacto da clínica não leva retrato', !fs.readFileSync(path.join(app.publicar, clinica.slug, 'contacto.vcf'), 'utf8').includes('PHOTO'));

    // ---------- A migração: a fotografia que uma clínica tinha como retrato passa para as do espaço ----------
    const antiga = base.cliente('Clínica Caras');
    const deGrupo = antiga.dados.galeria[0];
    base.bd.prepare('UPDATE clientes SET dados = ? WHERE id = ?').run(JSON.stringify({ ...antiga.dados, fotografia: deGrupo, galeria: antiga.dados.galeria.slice(1) }), antiga.id);
    base.fechar();
    await app.parar();
    app = await arrancarApp({ pasta });
    await obter('/');
    base = abrirBaseDeDados(app);
    const migrada = base.cliente('Clínica Caras');
    verificar('ao abrir a base de dados, a fotografia passa para a frente das do espaço', !migrada.dados.fotografia && migrada.dados.galeria[0] === deGrupo && migrada.dados.galeria.length === 2, JSON.stringify(migrada.dados.galeria));
    verificar('e o consultório fica com o retrato', Boolean(base.cliente('Rita Sozinha').dados.fotografia));
    base.fechar();
  } finally {
    await app.parar();
  }
});
