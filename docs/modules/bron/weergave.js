// De code die de modules toont. Geen gegevens van het ontwerp hier.
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const md = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');
const byId = Object.fromEntries(MODULES.map(m => [m.id, m]));
const tableDesc = Object.fromEntries(TABLES.flatMap(t => t.rows.flatMap(r => r[0].split(', ').map(n => [n, r[1]]))));
const owner = Object.fromEntries(MODULES.flatMap(m => m.tables.map(t => [t, m.id])));
const endpointsOf = c => ALL.filter(e => e.g.id === c.g && c.re.test(e.p));
const usedBy = id => MODULES.filter(m => m.uses.some(u => u[0] === id));
const mlink = id => '<a href="#' + id + '"><code>' + id + '</code></a>';

function kotlin(src) {
  return esc(src).split('\n').map(l => {
    const i = l.indexOf('//');
    const code = i < 0 ? l : l.slice(0, i), com = i < 0 ? '' : l.slice(i);
    const doc = /^\s*(\/\*\*|\*)/.test(l);
    if (doc) return '<span class="c">' + l + '</span>';
    return code.replace(/\b(interface|fun|val|data class|enum class|class)\b/g, '<span class="kw">$1</span>') + (com ? '<span class="c">' + com + '</span>' : '');
  }).join('\n');
}

// ---- het diagram van de modules
function moduleDiagram() {
  const col = { top: ['#eef3ee', '#204934'], mid: ['#ffffff', '#59636b'], base: ['#fdf0d5', '#c08a1e'] };
  let s = '<svg viewBox="0 0 1160 850" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system,Segoe UI,Helvetica,Arial,sans-serif" role="img" aria-label="De modules van hkh-server en wie wie aanroept">';
  s += '<defs><marker id="pijl" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#3c4a43"/></marker>' +
       '<marker id="pijl2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#1d5fa8"/></marker></defs>';
  s += '<rect x="20" y="712" width="1120" height="126" rx="10" fill="#faf6ea" stroke="#e3c27a" stroke-dasharray="5 4"/><text x="36" y="731" font-size="12.5" fill="#6d4a00">Onderaan: gebruikt door bijna alle modules; daarom zonder pijlen getekend</text>';
  ARROWS.forEach(a => {
    const ev = a[5];
    s += '<polyline points="' + a[2].map(p => p.join(',')).join(' ') + '" fill="none" stroke="' + (ev ? '#1d5fa8' : '#3c4a43') + '" stroke-width="1.6"' + (ev ? ' stroke-dasharray="6 4"' : '') + ' marker-end="url(#' + (ev ? 'pijl2' : 'pijl') + ')"/>';
  });
  MODULES.forEach(m => {
    const p = POS[m.id], w = p[2] || BOX.w, h = p[3] || BOX.h, c = col[m.layer];
    s += '<a href="#' + m.id + '"><rect x="' + p[0] + '" y="' + p[1] + '" width="' + w + '" height="' + h + '" rx="8" fill="' + c[0] + '" stroke="' + c[1] + '" stroke-width="1.5"/>' +
      '<text x="' + (p[0] + 14) + '" y="' + (p[1] + 26) + '" font-size="16" font-weight="700" font-family="ui-monospace,Menlo,monospace" fill="#204934">' + m.id + '</text>' +
      '<text x="' + (p[0] + 14) + '" y="' + (p[1] + 46) + '" font-size="13" fill="#1d2a24">' + esc(m.title) + '</text>' +
      (m.external ? '<text x="' + (p[0] + 14) + '" y="' + (p[1] + 68) + '" font-size="12" fill="#7a4bb0">↔ buiten: ' + esc(m.external[0]) + '</text>' : '') +
      (m.id === 'overview' ? '<text x="' + (p[0] + 330) + '" y="' + (p[1] + 37) + '" font-size="13" fill="#5d6b64">vraagt tellingen op bij alle modules hieronder; niemand gebruikt deze module</text>' : '') +
      '</a>';
  });
  ARROWS.forEach(a => {
    const t = a[3], p = a[4], w = t.length * 6.3 + 10;
    s += '<rect x="' + (p[0] - w / 2) + '" y="' + (p[1] - 10) + '" width="' + w + '" height="18" rx="4" fill="#fff" stroke="' + (a[5] ? '#b8cfea' : '#dfe4dc') + '"/><text x="' + p[0] + '" y="' + (p[1] + 3) + '" font-size="11.5" text-anchor="middle" fill="' + (a[5] ? '#1d5fa8' : '#3c4a43') + '">' + esc(t) + '</text>';
  });
  return s + '</svg>';
}

// ---- het diagram van de tabellen
function tableDiagram() {
  const cols = [['aisearch'], ['auth', 'collection', 'media', 'content', 'publish'], ['audit', 'hosting', 'mail', 'forms', 'workflowlog', 'environment', 'operations']];
  const X = [20, 410, 800], W = 340, RH = 24, HEAD = 34;
  const row = {}, grp = {};
  let maxY = 0, body = '';
  cols.forEach((ids, ci) => {
    let y = 20;
    ids.forEach(id => {
      const m = byId[id], h = HEAD + m.tables.length * RH + 8, ext = id === 'operations';
      grp[id] = [X[ci], y, W, h];
      body += '<a href="#' + id + '"><rect x="' + X[ci] + '" y="' + y + '" width="' + W + '" height="' + h + '" rx="8" fill="' + (ext ? '#f6f6f6' : '#fff') + '" stroke="#59636b" stroke-width="1.4"' + (ext ? ' stroke-dasharray="5 4"' : '') + '/>' +
        '<rect x="' + X[ci] + '" y="' + y + '" width="' + W + '" height="28" rx="8" fill="#e9efe8"/><text x="' + (X[ci] + 12) + '" y="' + (y + 19) + '" font-size="14" font-weight="700" font-family="ui-monospace,Menlo,monospace" fill="#204934">' + id + '</text>' +
        '<text x="' + (X[ci] + W - 12) + '" y="' + (y + 19) + '" font-size="12" text-anchor="end" fill="#5d6b64">' + esc(ext ? 'bij de bijwerker' : m.title) + '</text></a>';
      m.tables.forEach((t, i) => {
        const ty = y + HEAD + i * RH;
        row[t] = [X[ci], ty + 8, W];
        const inside = RELATIONS.filter(r => r[0] === t && owner[r[1]] === id).map(r => r[1]);
        body += '<text x="' + (X[ci] + 14) + '" y="' + (ty + 13) + '" font-size="13" font-family="ui-monospace,Menlo,monospace" fill="#1d2a24">' + t + '</text>' +
          (inside.length ? '<text x="' + (X[ci] + W - 12) + '" y="' + (ty + 13) + '" font-size="11.5" text-anchor="end" fill="#5d6b64">→ ' + inside.join(', ') + '</text>' : '');
      });
      y += h + 22; maxY = Math.max(maxY, y);
    });
  });
  let lines = '';
  RELATIONS.filter(r => owner[r[0]] !== owner[r[1]]).forEach(r => {
    const a = row[r[0]], b = row[r[1]];
    let pts;
    if (a[0] === b[0]) { const x = a[0] + a[2]; pts = [[x, a[1]], [x + 16, a[1]], [x + 16, b[1]], [x, b[1]]]; }
    else if (a[0] < b[0]) pts = [[a[0] + a[2], a[1]], [b[0], b[1]]];
    else pts = [[a[0], a[1]], [b[0] + b[2], b[1]]];
    lines += '<polyline points="' + pts.map(p => p.join(',')).join(' ') + '" fill="none" stroke="#1d5fa8" stroke-width="1.5" stroke-dasharray="6 4" marker-end="url(#pijl3)"/>';
  });
  return '<svg viewBox="0 0 1160 ' + (maxY + 4) + '" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system,Segoe UI,Helvetica,Arial,sans-serif" role="img" aria-label="De tabellen van de database, per module">' +
    '<defs><marker id="pijl3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#1d5fa8"/></marker></defs>' + body + lines + '</svg>';
}

// ---- de pagina's
function overview() {
  let h = '<h2>De modules van hkh-server</h2><p class="lead">`hkh-server` is één Kotlin-programma, ingedeeld in modules met Spring Modulith. Hier staat per module wat hij doet, welke interfaces hij aanbiedt, welke REST-controllers erin zitten en welke tabellen van hem zijn. De implementatie staat hier niet. Er is nog niets gebouwd.</p>'.replace(/`([^`]+)`/g, '<code>$1</code>');
  h += '<h3>Wie roept wie aan</h3><div class="fig">' + moduleDiagram() + '</div>';
  h += '<div class="legend"><span><svg width="40" height="10"><line x1="0" y1="5" x2="40" y2="5" stroke="#3c4a43" stroke-width="1.6"/></svg> roept aan, via een interface</span><span><svg width="40" height="10"><line x1="0" y1="5" x2="40" y2="5" stroke="#1d5fa8" stroke-width="1.6" stroke-dasharray="6 4"/></svg> gebeurtenis: de ontvanger luistert, de afzender kent hem niet</span><span>Klik op een module voor de uitleg.</span></div>';
  h += '<h3>De regels</h3><ul>' + [
    'Een module biedt een paar interfaces aan. Alleen die mogen andere modules gebruiken; de rest van de module is afgeschermd. Spring Modulith controleert dat bij het bouwen.',
    'Er zijn geen kringen: als A van B afhangt, hangt B niet van A af. Waar twee modules elkaar nodig hebben, luistert de een naar een gebeurtenis van de ander, of vult hij een interface in die de ander heeft vastgelegd.',
    'Een module is eigenaar van zijn tabellen. Een andere module leest of schrijft die nooit rechtstreeks.',
    'Over de grens van een module gaan alleen DTO\'s: eenvoudige gegevens, geen rijen uit de database.',
    'Een controller hoort bij de module die het werk doet, niet bij de API waar het adres in staat. Eén module kan dus adressen in meerdere API\'s hebben.'
  ].map(x => '<li>' + md(x) + '</li>').join('') + '</ul><p>De besluiten hierachter staan bij de <a href="../adr/index.html">ADR\'s</a>.</p>';
  h += '<h3>Alle modules</h3><table><tr><th>Module</th><th>Doet</th><th>Controllers</th><th>Adressen</th><th>Tabellen</th></tr>' + MODULES.map(m =>
    '<tr class="link" onclick="location.hash=\'' + m.id + '\'"><td>' + mlink(m.id) + '<br><span style="font-size:13px;color:var(--sub)">' + esc(m.title) + '</span></td><td>' + md(m.does) + '</td><td>' + m.controllers.length + '</td><td>' + m.controllers.reduce((n, c) => n + endpointsOf(c).length, 0) + '</td><td>' + m.tables.length + '</td></tr>').join('') + '</table>';
  h += '<h3>Elke aanroep, met de reden</h3><table><tr><th>Module</th><th>Gebruikt</th><th>Waarvoor</th></tr>' + MODULES.flatMap(m => m.uses.map((u, i) =>
    '<tr><td>' + (i ? '' : mlink(m.id)) + '</td><td>' + mlink(u[0]) + '</td><td>' + md(u[1]) + '</td></tr>')).join('') + '</table>';
  h += '<h3>Gebeurtenissen</h3><table><tr><th>Van</th><th>Gebeurtenis</th><th>Wie luistert</th><th>Waarvoor</th></tr>' + EVENTS.map(e => '<tr><td>' + mlink(e[0]) + '</td><td><code>' + e[2] + '</code></td><td>' + mlink(e[1]) + '</td><td>' + md(e[3]) + '</td></tr>').join('') + '</table>';
  return h;
}

function database() {
  let h = '<h2>De tabellen van de database</h2><p class="lead">Elke tabel is van één module. Per omgeving is er één PostgreSQL-database met één schema.</p>';
  h += '<div class="fig">' + tableDiagram() + '</div>';
  h += '<div class="legend"><span>→ achter een tabel: verwijst naar een tabel van dezelfde module, met controle door de database</span><span><svg width="40" height="10"><line x1="0" y1="5" x2="40" y2="5" stroke="#1d5fa8" stroke-width="1.6" stroke-dasharray="6 4"/></svg> verwijst naar een tabel van een andere module: alleen het nummer, zonder controle door de database</span></div>';
  h += '<p style="margin-top:16px">De kolommen staan hier nog niet. Ze volgen uit de velden in het <a href="../api/index.html">ontwerp van de API</a> en worden vastgelegd in het schema bij het bouwen.</p>';
  MODULES.filter(m => m.tables.length).forEach(m => {
    h += '<h3>' + mlink(m.id) + ' · ' + esc(m.title) + '</h3>' + (m.tablesNote ? '<p class="note">' + md(m.tablesNote) + '</p>' : '') + '<table><tr><th style="width:240px">Tabel</th><th>Wat erin staat</th><th>Verwijst naar</th></tr>' +
      m.tables.map(t => '<tr><td class="mono">' + t + '</td><td>' + md(tableDesc[t] || '') + '</td><td class="mono" style="font-size:13px">' + RELATIONS.filter(r => r[0] === t).map(r => r[1] + (owner[r[1]] !== m.id ? ' (' + owner[r[1]] + ')' : '')).join('<br>') + '</td></tr>').join('') + '</table>';
  });
  return h;
}

function modulePage(m) {
  let h = '<h2><code style="background:none;padding:0">' + m.id + '</code> · ' + esc(m.title) + '</h2><p class="lead">' + md(m.does) + '</p>';
  h += '<h3>Hoe het werkt</h3>' + m.how.map(p => '<p>' + md(p) + '</p>').join('');
  h += '<h3>Wat erin zit</h3><ul>' + m.contains.map(x => '<li>' + md(x) + '</li>').join('') + '</ul>';
  h += '<h3>De interfaces</h3><p class="note">Dit is wat andere modules van deze module mogen gebruiken. De namen van de DTO\'s volgen het ontwerp van de API.</p><pre><code>' + kotlin(m.kotlin) + '</code></pre>';
  h += '<h3>Gebruikt</h3>' + (m.uses.length ? '<table><tr><th style="width:200px">Module</th><th>Waarvoor</th></tr>' + m.uses.map(u => '<tr><td>' + mlink(u[0]) + '</td><td>' + md(u[1]) + '</td></tr>').join('') + '</table>' : '<p>Geen enkele andere module.</p>');
  if (m.external) h += '<p class="note">Buiten de server: <b>' + esc(m.external[0]) + '</b>, ' + md(m.external[1]) + '.</p>';
  const ub = usedBy(m.id), ev = EVENTS.filter(e => e[0] === m.id || e[1] === m.id);
  h += '<h3>Wordt gebruikt door</h3>' + (ub.length ? '<p>' + ub.map(x => mlink(x.id)).join(', ') + '</p>' : '<p>Geen enkele module.</p>');
  if (ev.length) h += '<h3>Gebeurtenissen</h3><table><tr><th>Van</th><th>Gebeurtenis</th><th>Wie luistert</th><th>Waarvoor</th></tr>' + ev.map(e => '<tr><td>' + mlink(e[0]) + '</td><td><code>' + e[2] + '</code></td><td>' + mlink(e[1]) + '</td><td>' + md(e[3]) + '</td></tr>').join('') + '</table>';
  h += '<h3>De REST-controllers</h3><p class="note">Klik op een adres voor de payload, het antwoord en de uitleg in het ontwerp van de API.</p>';
  m.controllers.forEach(c => {
    const g = APIS.find(a => a.id === c.g), es = endpointsOf(c);
    h += '<p class="ctl"><code>' + c.name + '</code><small>' + esc(g.name) + '-API · ' + g.base + ' · ' + es.length + (es.length === 1 ? ' adres' : ' adressen') + '</small></p>' + (c.note ? '<p class="note">' + md(c.note) + '</p>' : '') +
      '<table class="all">' + es.map(e => '<tr class="link" onclick="location.href=\'../api/index.html#' + g.id + '/' + e.id + '\'"><td style="width:1%"><span class="m ' + e.m + '">' + e.m + '</span></td><td class="path"><span class="pre">' + g.base + '</span>' + esc(e.p) + '</td><td>' + esc(e.t) + '</td></tr>').join('') + '</table>';
  });
  h += '<h3>De tabellen</h3>' + (m.tablesNote ? '<p class="note">' + md(m.tablesNote) + '</p>' : '') + (m.tables.length ? '<table><tr><th style="width:240px">Tabel</th><th>Wat erin staat</th></tr>' + m.tables.map(t => '<tr><td class="mono">' + t + '</td><td>' + md(tableDesc[t] || '') + '</td></tr>').join('') + '</table><p class="note">Zie ook <a href="#database">het diagram van de tabellen</a>.</p>' : '<p>Deze module heeft geen eigen tabellen.</p>');
  return h;
}

function show() {
  const id = location.hash.slice(1) || 'overzicht';
  $('#nav').innerHTML = '<a href="#overzicht" class="' + (id === 'overzicht' ? 'on' : '') + '">Overzicht</a><a href="#database" class="' + (id === 'database' ? 'on' : '') + '">De tabellen</a><div class="lbl">Modules</div>' +
    MODULES.map(m => '<a href="#' + m.id + '" class="' + (id === m.id ? 'on' : '') + '"><span><span class="mono" style="font-size:14px">' + m.id + '</span><small>' + esc(m.title) + '</small></span></a>').join('');
  $('#main').innerHTML = id === 'database' ? database() : byId[id] ? modulePage(byId[id]) : overview();
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', show);
show();
