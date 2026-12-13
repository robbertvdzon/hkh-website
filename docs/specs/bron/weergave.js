// Toont één hoofdstuk tegelijk, bouwt het menu en zoekt in alle hoofdstukken.
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const label = p => p.id === 'overzicht' ? 'Uitgangspunten en overzicht' : p.title;
const byId = id => PAGES.find(p => p.id === id);

// onder elk hoofdstuk een link naar het vorige en het volgende
PAGES.forEach((p, i) => {
  const prev = PAGES[i - 1], next = PAGES[i + 1];
  const el = document.createElement('div');
  el.className = 'pager';
  el.innerHTML = (prev ? '<a href="#' + prev.id + '"><small>Vorige</small>' + esc(label(prev)) + '</a>' : '<span></span>') +
                 (next ? '<a href="#' + next.id + '" style="text-align:right"><small>Volgende</small>' + esc(label(next)) + '</a>' : '<span></span>');
  document.getElementById(p.id).appendChild(el);
});

function navHtml(cur) {
  let h = '', group = null;
  PAGES.forEach(p => {
    if (p.group !== group) { group = p.group; h += '<div class="lbl">' + esc(group) + '</div>'; }
    h += '<a href="#' + p.id + '" class="' + (cur === p.id ? 'on' : '') + '"><span>' + esc(label(p)) + '</span></a>';
    if (cur === p.id && p.heads.length) h += '<div class="sub">' + p.heads.map(x => '<a href="#' + p.id + '/' + x[0] + '">' + esc(x[1]) + '</a>').join('') + '</div>';
  });
  return h;
}

function search(q) {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const hits = [];
  PAGES.forEach(p => {
    let head = null;
    document.getElementById(p.id).querySelectorAll('h2, h3, h4, p, li, td, pre').forEach(el => {
      if (/^H[234]$/.test(el.tagName)) head = el;
      if (el.closest('.pager') || (el.tagName === 'LI' && el.querySelector('li'))) return;
      const text = el.textContent, low = text.toLowerCase();
      if (!words.every(w => low.includes(w))) return;
      const at = Math.max(0, low.indexOf(words[0]) - 70);
      let snip = esc((at ? '… ' : '') + text.slice(at, at + 220) + (at + 220 < text.length ? ' …' : ''));
      words.forEach(w => { snip = snip.replace(new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), m => '<mark>' + m + '</mark>'); });
      hits.push('<a class="hit" href="#' + p.id + (head && head.id ? '/' + head.id.slice(p.id.length + 1) : '') + '"><small>' + esc(label(p)) + (head ? ' › ' + esc(head.textContent) : '') + '</small>' + snip + '</a>');
    });
  });
  return '<h2 style="font:600 30px/1.2 Baskerville,Georgia,serif;color:var(--green)">Zoeken: “' + esc(q) + '”</h2><p class="lead">' + hits.length + ' plekken gevonden' + (hits.length > 80 ? '; de eerste 80 staan hieronder' : '') + '.</p>' + hits.slice(0, 80).join('');
}

function show() {
  const q = $('#q').value.trim();
  const [id, head] = decodeURIComponent(location.hash.slice(1) || 'overzicht').split('/');
  const page = byId(id) || PAGES[0];
  PAGES.forEach(p => { document.getElementById(p.id).hidden = !!q || p !== page; });
  $('#hits').hidden = !q;
  $('#hits').innerHTML = q ? search(q) : '';
  $('#nav').innerHTML = navHtml(q ? '' : page.id);
  document.title = 'HKH · ' + label(page);
  const el = !q && head && document.getElementById(page.id + '-' + head);
  if (el) el.scrollIntoView({ block: 'start' }); else window.scrollTo(0, 0);
}
window.addEventListener('hashchange', () => { $('#q').value = ''; show(); });
$('#q').addEventListener('input', show);
show();
