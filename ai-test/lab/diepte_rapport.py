from diepte import *
from html import escape,unescape
topics=[
['Henneman','Zeitzen','Oostrum','Groenland','11b','Minnebo','Tromp','Bergfeld','Bekker','postkantoor'],
['Veldhuis','Noordermaatweg','Nol','26 april','bevolkingsregister','Molenbos','luidklok|kerkklok','kunstbunker|rijksberg','voedselpakketten|voedseldropp','Canade'],
['Laurentius','cholera','katknuppel','1908','bolhappen','ringstek','schommelschuit','harddraver','De Zon','Nouweland']]
def plain(a):return unescape(re.sub('<[^>]*>','',a))
def hits(i,a):return [t for t in topics[i] if re.search(t,a,re.I)]
def metrics(i,r):
 a=r['answer']
 ns=set(map(int,re.findall(r'\[(\d+)\]',a)))
 docs={d['nr']:d['id'] for d in r['docs']}
 return [len(a.split()),len(ns),ns-set(docs),len(set(docs.values())&set(keys(site[i]))),len({docs.get(n) for n in ns}&set(keys(site[i]))),len(hits(i,a)),set(topics[i])-set(hits(i,a))]
def show():
 for i,r in enumerate(site):
  print(r['id'][:4],hits(i,plain(r['article'])))
  for f in dest.glob(r['id'][:4]+'*.json'):
   d=read(f)
   print(f.stem,d['finish'],round(d['elapsed'],2),d.get('usage',{}).get('cost'),metrics(i,d),d['answer'][:108],d['answer'][-80:])


def make():
    import statistics
    out=['''<!doctype html><html lang="nl"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>HKH · Diepgang van de artikelen</title>
<style>body{background:#f6f5f0;color:#183748;font:16px/1.6 system-ui;max-width:1220px;margin:auto;padding:3vw}h1,h2,h3{font-family:Georgia;color:#00496e;line-height:1.16}h1{font-size:clamp(34px,5vw,56px)}h2{font-size:30px;margin-top:45px}p{max-width:82ch}header{border-left:5px solid #c39b55;padding-left:22px}small{color:#496477}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,410px),1fr));gap:16px}article,details{background:white;padding:18px;border-radius:8px;min-width:0;overflow-wrap:anywhere}article{max-height:74vh;overflow:auto}article h3{margin:0;position:sticky;top:-18px;background:white;padding:12px 0;border-bottom:1px solid #ddd}summary{cursor:pointer;font-weight:bold;color:#00496e}details{margin:9px 0}section{overflow:auto}table{width:100%;border-collapse:collapse;white-space:nowrap}td,th{background:white;text-align:right;padding:10px;border-bottom:1px solid #ddd}td:first-child,th:first-child{text-align:left}th{background:#00496e;color:white}a{color:#005d78}button{padding:9px;border:1px solid #00496e;background:white;color:#00496e;margin:3px;border-radius:7px;cursor:pointer}button.active{background:#00496e;color:white}.prose{white-space:pre-wrap}aside{background:#e2eef3;padding:16px;margin:12px 0}</style>
<small>HKH　 /　 ZOEKLAB　 /　 ARTIKELPROEF</small><h1>Is de diepgang al gelijk aan HKH?</h1>
<header><p><b>Nog niet aangetoond.</b> Houd de bestaande werkwijze voor uitgebreide artikelen als norm. Een snel antwoord kan onafhankelijk verschijnen. Geef de schrijver tijd om bronnen te vergelijken en controleer ook de verwijzingen en bijschriften.</p></header>
<p>Drie historische vragen, elk met drie nieuwe artikelen van Claude Haiku 5.5. De schrijver kreeg de oorspronkelijke HKH-artikelen niet te zien. Je kunt beide teksten hieronder naast elkaar lezen en de genummerde stukken controleren.</p>''']
    add=out.append
    modes={'eigen':'100 stukken · kortere passages','ruim':'100 stukken · langere passages','controle':'Controle · HKH-bronnen'}
    def fmt(x):return f'{x:.2f}'.replace('.',',')
    def table(labels,rows):
        add('<section><table><tr>'+''.join('<th>'+v+'</th>' for v in labels.split('|'))+'</tr>')
        for row in rows:add('<tr>'+''.join('<td>'+str(s)+'</td>' for s in row)+'</tr>')
        add('</table></section>')
    def get(i,m):return read(dest/(site[i]['id'][:4]+'-'+m+'.json'))
    avg=statistics.mean
    rows=[]
    for m,label in modes.items():
        ds=[get(i,m) for i in range(3)]
        assert all(d['finish']=='stop' for d in ds)
        rows.append([label,fmt(avg(d['elapsed'] for d in ds)), '$'+fmt(100*avg(d['usage']['cost'] for d in ds)), round(avg(len(d['answer'].split()) for d in ds)),sum(len(hits(i,d['answer'])) for i,d in enumerate(ds))])
    table('Proef|Gem. seconden|Per 100 artikelen|Gem. woorden¹|Herkenningspunten / 30',rows)
    add('''<p><small>¹ Globale telling inclusief koppen en losse verwijzingen. Tijden en kosten betreffen uitsluitend artikelproductie, inclusief lokale selectie bij de twee eigen varianten. Eén voltooide meting per combinatie. De eerste poging voor de oorlogsvraag met langere passages stopte na 69,19 seconden bij de uitvoerlimiet en kostte $0,0162. Deze poging is buiten de tabel gehouden. De herhaling kreeg een hogere limiet. Bij de controle zijn de bronnen vooraf bekend. Het huidige HKH gebruikte voor de artikelstap gemiddeld '''+fmt(avg(s['writerTime'] for s in site)/1000)+''' seconden.</small></p>
<p>Per onderwerp heb ik tien herkenningspunten uit het oude artikel gekozen. Deze telling laat zien hoeveel termen terugkomen. Een vermelding kan onjuist zijn en een goed nieuw detail kan buiten de lijst vallen. Daarom krijgt geen variant automatisch een kwaliteitskeurmerk.</p>
<p>De eerste twee proeven gebruiken dezelfde handmatig gekozen zoektermen per onderwerp. Bij langere passages krijgen de eerste tien resultaten tot 26.000 tekens tekst, tegenover 4.500 voor de eerste zestien bij de kortere versie. Ook is de instructie voor spreiding en fotonummers aangescherpt. De controle gebruikt uitsluitend de volledige lokale teksten van de 45, 26 of 17 door HKH aangehaalde stukken.</p>''')
    for i,r in enumerate(site):
        add('<h2>'+escape(r['question'])+'</h2>')
        rows=[]
        for m,label in modes.items():
            d=get(i,m)
            words,n,bad,overlap,same,total,missing=metrics(i,d)
            rows.append([label,fmt(d['elapsed']),words,n-len(bad),f"{overlap}/{len(keys(r))}",f"{same}/{len(keys(r))}",str(total)+'/10'])
        table('Variant|Seconden|Woorden|Geldige nummers²|HKH gevonden|HKH aangehaald|Termen',rows)
        add('<aside>'+notes[i]+'</aside>')
        add('<div>'+''.join(f'<button onclick="choose({i},this)" data-key="{m}" class="'+('active' if m=='ruim' else '')+'">'+v+'</button>' for m,v in modes.items())+'</div>')
        add('<div class="grid"><article><h3>HKH · oorspronkelijke tekst</h3><div class="prose">'+escape(plain(r['article']))+'</div></article>')
        for m,label in modes.items():
            d=get(i,m)
            missing=[t.split('|')[0] for t in topics[i] if t not in hits(i,d['answer'])]
            add(f'<article data-group="{i}" data-mode="{m}" '+('hidden' if m!='ruim' else '')+'><h3>'+label+'</h3><p>Niet letterlijk gevonden — '+(', '.join(missing) or 'geen ontbrekende termen')+'</p><div class="prose">'+escape(d['answer'])+'</div><details><summary>Doorzoek de geleverde stukken</summary>')
            for doc in d['docs']:
                add('<details><summary>['+str(doc['nr'])+'] '+escape(doc['id']+' · '+(doc['titel'] or ''))+'</summary>'+escape(doc['omschrijving']+'\n'+doc['tekst'])+'</details>')
            add('</details></article>')
        add('</div>')
    add('''<h2>Wat moet er vóór publicatie kloppen?</h2>
<p>Controleer eerst of de belangrijke passages in het bronpakket staan. Kijk daarna of elke cruciale bewering terug te vinden is in het aangehaalde stuk. Controleer oude en nieuwe huisnummering, locaties en tegenstrijdige jaartallen apart. Koppel bijschriften uitsluitend aan gecontroleerde beeldbanknummers. Laat bij twijfel de bestaande uitgebreide zoekroute het artikel maken.</p>
<p>² Geldig betekent alleen dat het nummer bestaat in de invoer. Foto’s zijn hier als bijschrift opgenomen. HKH gevonden en aangehaald meten de overlap met de lijst van HKH, niet de juistheid van claims. De controle kan de zoekkwaliteit niet aantonen. ADO’20 had geen bruikbare oorspronkelijke sessie.</p><a href="zoekproeven.html">Terug naar de snelheidsproeven</a>
<script>function choose(i,b){for(const x of document.querySelectorAll('[data-group="'+i+'"]'))x.hidden=x.dataset.mode!==b.dataset.key;for(const x of b.parentElement.children)x.classList.toggle('active',x===b)}</script></html>''')
    (root/'diepte.html').write_text(''.join(out))
    print('Totale kosten',sum(read(f)['usage']['cost'] for f in dest.iterdir() if f.suffix in ('.json','.failed')))

notes=[
    'De ruime selectie bevat Bergfeld in stukken 40, 57 en 97. Toch ontbreekt die naam in het artikel. Het kortere bronpakket levert hier een breder verhaal op, maar gebruikt [21076] naast [95]. Dat zijn het archiefnummer en het volgnummer van hetzelfde stuk. De controleversie onderscheidt de woning van de dokter van Judith die op de foto in de auto zit.',
    'De versie met korte passages behandelt het bevolkingsregister en herkent de onlogische datering van de Canadese doortocht in 1940. De Noordermaatweg ontbreekt daar. Met de oorspronkelijke HKH-bronnen beschrijft de schrijver ook het zoeklichtcomplex aan die weg.',
    'Het bolhappen ontbreekt in alle 100 korte fragmenten. De langere passage van stuk 1 bevat het wél en het artikel noemt het dan ook. De controleversie met de volledige HKH-bronnen haalt ook Café De Zon en pastoor Van den Nouweland aan.'
]
if __name__=='__main__':make()
