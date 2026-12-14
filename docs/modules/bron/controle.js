// Controleert of de modules kloppen met het ontwerp van de API. Draaien: node controle.js (vanuit deze map).
const fs = require('fs'), path = require('path');
const api = path.join(__dirname, '..', '..', 'api', 'bron');
const src = fs.readdirSync(api).filter(f => /^\d\d-.*\.js$/.test(f)).sort().map(f => fs.readFileSync(path.join(api, f), 'utf8')).join('\n') + '\n' + fs.readFileSync(path.join(__dirname, 'modules.js'), 'utf8');
console.log(new Function(src + `
  const out = [], ids = new Set(MODULES.map(m => m.id));
  // elk adres hoort bij precies één controller
  ALL.forEach(e => { const hits = MODULES.flatMap(m => m.controllers.filter(c => c.g === e.g.id && c.re.test(e.p)).map(c => m.id + '.' + c.name));
    if (hits.length !== 1) out.push(e.m + ' ' + e.g.base + e.p + ': ' + (hits.length ? 'bij meer dan één controller: ' + hits.join(', ') : 'bij geen enkele controller')); });
  MODULES.forEach(m => m.controllers.forEach(c => { if (!ALL.some(e => e.g.id === c.g && c.re.test(e.p))) out.push(m.id + '.' + c.name + ': geen adressen'); }));
  // elke tabel is van precies één module
  const known = TABLES.flatMap(t => t.rows.flatMap(r => r[0].split(', ')));
  known.forEach(t => { const n = MODULES.filter(m => m.tables.includes(t)).length; if (n !== 1) out.push('tabel ' + t + ': van ' + n + ' modules'); });
  MODULES.forEach(m => m.tables.forEach(t => { if (!known.includes(t)) out.push(m.id + ': tabel ' + t + ' staat niet in het ontwerp van de API'); }));
  RELATIONS.forEach(r => r.forEach(t => { if (!known.includes(t)) out.push('verwijzing noemt onbekende tabel ' + t); }));
  // afhankelijkheden: bestaan ze, zijn er geen kringen, en staat elke pijl in het diagram
  MODULES.forEach(m => m.uses.forEach(u => { if (!ids.has(u[0])) out.push(m.id + ': gebruikt onbekende module ' + u[0]); }));
  const uses = Object.fromEntries(MODULES.map(m => [m.id, m.uses.map(u => u[0])]));
  const cycle = (id, trail) => uses[id].forEach(n => { if (trail.includes(n)) out.push('kring: ' + trail.concat(id, n).join(' -> ')); else cycle(n, trail.concat(id)); });
  MODULES.forEach(m => cycle(m.id, []));
  const layer = Object.fromEntries(MODULES.map(m => [m.id, m.layer]));
  MODULES.filter(m => m.layer === 'mid').forEach(m => m.uses.filter(u => layer[u[0]] === 'mid').forEach(u => { if (!ARROWS.some(a => a[0] === m.id && a[1] === u[0] && !a[5])) out.push('geen pijl in het diagram: ' + m.id + ' -> ' + u[0]); }));
  ARROWS.filter(a => !a[5]).forEach(a => { if (!uses[a[0]].includes(a[1])) out.push('pijl zonder afhankelijkheid: ' + a[0] + ' -> ' + a[1]); });
  EVENTS.forEach(e => { if (uses[e[0]].includes(e[1])) out.push('gebeurtenis en aanroep in dezelfde richting: ' + e[0] + ' -> ' + e[1]); });
  MODULES.filter(m => m.layer === 'base').forEach(m => m.uses.forEach(u => { if (layer[u[0]] !== 'base') out.push(m.id + ' staat onderaan maar gebruikt ' + u[0]); }));
  MODULES.forEach(m => { if (!POS[m.id]) out.push(m.id + ': geen plek in het diagram'); if (!m.kotlin || !m.how.length || !m.contains.length) out.push(m.id + ': niet volledig beschreven'); });
  out.push('--- ' + MODULES.length + ' modules, ' + MODULES.reduce((n, m) => n + m.controllers.length, 0) + ' controllers, ' + ALL.length + ' adressen, ' + known.length + ' tabellen');
  return out;
`)().join('\n'));
