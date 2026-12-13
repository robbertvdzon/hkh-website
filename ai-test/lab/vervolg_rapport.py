"""Offline vergelijking. De oude artikelen zijn uitsluitend voor de beoordeling."""
from controle import read,valid,inspect,photos,v
from diepte_rapport import site,plain,topics,hits,keys
from statistics import mean
from html import escape as h
import re
root=v.root
folders=['vervolg','vervolg-breed','vervolg-gericht']
names=['Letterlijk','Breed','Gericht']
ids=['d745','0d6d','468a','7629']
labels=['Kerklaan','Oorlog','Kermis','ADO’20']
def fmt(x):return f'{x:.2f}'.replace('.',',')
def load(i,j):
    id=ids[i]
    p=root/folders[j]
    seed=root/folders[min(j,1)]
    r=read(p/(id+'.input'))
    art=read(p/(id+'-artikel.json'))
    steps=[read(f) for f in seed.glob(id+'-*.json') if f.name[5:].startswith(('plan','kort'))]
    quick=next(x for x in steps if x['name']=='kort')
    steps.append(art)
    findings=[]
    a=art['answer']
    nums,pics,errors=inspect(r,a)
    if valid(art):
        check=read(p/(id+'-controle.json'))
        findings=v.parse(check['answer'])['bevindingen']
        steps.append(check)
    per100=sum(s['cost'] for s in steps)*100
    refs={int(k):x for k,x in r['keys'].items()}
    assert i==3 or site[i]['question']==r['question']
    old=set(keys(site[i])) if i!=3 else set()
    seen=set(refs.values())&old
    used={refs.get(n) for n in nums.union(pics)}&old
    missing=[t.split('|')[0] for t in topics[i] if t not in hits(i,a)] if old else []
    scores=[quick['end'],art['end'],max(s['end'] for s in steps),per100,len(seen),len(used),10-len(missing)]
    return dict(r=r,art=art,steps=steps,quick=quick,findings=findings,nums=nums,pics=pics,errors=errors,missing=missing,scores=scores)
def table(headers,rows):
    return '<div class="scroll"><table><tr>'+''.join('<th>'+s+'</th>' for s in headers.split('|'))+'</tr>'+''.join('<tr>'+''.join('<td>'+str(s)+'</td>' for s in row)+'</tr>' for row in rows)+'</table></div>'
def details(title,body):
    return '<details><summary>'+h(title)+'</summary>'+body+'</details>'
def prose(text):return '<div class="text">'+h(text)+'</div>'
def report():
    data=[[load(i,j) for j in range(3)] for i in range(4)]
    out=['''<!doctype html><html lang="nl"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>HKH • Vervolgonderzoek</title><style>
body{margin:auto;max-width:1180px;padding:4vw;background:#f7f6f1;color:#14384e;font:16px/1.58 system-ui}h1,h2,h3{font-family:Georgia;line-height:1.2;color:#00496e}h1{font-size:clamp(35px,5vw,62px)}h2{font-size:31px;margin-top:45px}p{max-width:84ch}b,summary,a{color:#00496e}aside{background:#e2eef2;border-left:5px solid #00496e;padding:15px 20px;margin:15px 0}.scroll{overflow:auto}table{width:100%;border-collapse:collapse;white-space:nowrap}td,th{padding:10px 12px;text-align:right;background:white;border-bottom:1px solid #e4e6ea;font-size:15px}th{color:white;background:#00496e}td:first-child,th:first-child{text-align:left}details,article{background:white;border-radius:10px;padding:14px;margin:10px 0;overflow-wrap:anywhere;min-width:0}details details{background:#f5f7f9}summary{cursor:pointer;font-weight:650}.text{white-space:pre-wrap;overflow-wrap:anywhere}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:16px}article{max-height:68vh;overflow:auto}button{font:inherit;border:1px solid #00496e;color:#00496e;background:white;padding:8px 14px;border-radius:7px;cursor:pointer;margin:4px}button[aria-pressed=true]{background:#00496e;color:white}small{color:#526371}nav{display:flex;flex-wrap:wrap;gap:14px}strong{color:#87461d}</style>
<small>HISTORISCHE KRING HEEMSKERK　 /　 ZOEKLAB</small><h1>Wat levert verder zoeken op?</h1>
<aside><b>Advies voor HKH</b>　Laat de snelle tekst apart verschijnen en behoud het bestaande onderzoek voor het volledige artikel. De lokale proeven vinden extra documenten, maar de dekking wisselt sterk per vraag en er blijven inhoudelijke fouten over.</aside>
<nav><a href="#Kerklaan">Kerklaan</a><a href="#Oorlog">Oorlog</a><a href="#Kermis">Kermis</a><a href="#ADO">ADO’20</a><a href="#aanpak">Werkwijze</a><a href="diepte.html">Eerdere proef</a></nav>
<h2>Vergelijking met de HKH-site</h2><p>Gemiddelde seconden vanaf de vraag voor dezelfde drie onderwerpen. ADO’20 staat apart omdat daar geen echt HKH-referentieartikel beschikbaar is. De kolom ‘Met controle’ telt de afzonderlijk gemeten controletijd op bij de tijd tot het concept. Alle tijden zijn servermetingen.</p>''']
    add=out.append
    rows=[['HKH-site',fmt(mean(s['quickReady']/1000 for s in site)),fmt(mean(s['elapsed']/1000 for s in site)),'—','$'+fmt(mean(s['cost'] for s in site)*100)+' *','88','88','30']]
    for j in range(3):
        a,b,c,d,e,f,g=zip(*(row[j]['scores'] for row in data[:3]))
        rows.append([names[j],fmt(mean(a)),fmt(mean(b)),fmt(mean(c)),'$'+fmt(mean(d)),sum(e),sum(f),sum(g)])
    print(rows)
    add(table('Methode|Kort|Artikel|Met controle|Per 100|HKH in invoer|HKH genoemd|Termen / 30',rows))
    add('''<p><small>* De sitekosten zijn een geschatte API-waarde voor abonnementsgebruik. Lokale kosten komen van OpenRouter en omvatten ook de controle. Eén proef per combinatie. ‘Gericht’ hergebruikt de brede zoekfase en telt de bijbehorende tijd en kosten mee. De site heeft geen aparte vergelijkbare controlemeting.</small></p>
<p>De drie HKH-artikelen verwijzen samen naar 88 stukken. De tabel laat zien hoeveel daarvan de schrijver kreeg en hoeveel hij noemde, inclusief fotonummers. Tien vooraf gekozen termen per vraag meten de breedte van het verhaal. Een treffer bewijst niet dat een bewering juist is. Nieuwe invalshoeken kunnen waardevol zijn zonder in de telling terug te komen.</p>''')
    notes=['De letterlijke proef raakt alle tien herkenningspunten. De brede zoekactie vindt meer oorspronkelijke bronnen, maar laat het postkantoor uit het artikel. Let vooral op de verhouding tussen wonen, eigendom en winkelgebruik.',
    'In de letterlijke versie staan twee verschillende data voor hetzelfde bezoek aan IJmuiden. Bron 17 gaat op 24 maart over Schagen en op 25 maart over de regio Amsterdam, waaronder IJmuiden. De controle heeft deze verwisseling terecht gesignaleerd.',
    'De brede versie schrijft de bokstent toe aan Martien Timmer. Bron 6 presenteert hem als ooggetuige. In de letterlijke versie is nummer 3 een object uit de collectie objecten. Die koppeling kan niet automatisch als beeldbankfoto worden gebruikt.',
    'De eerste schrijver leverde een Engelstalige weigering zonder bronverwijzingen. Die telt als mislukking, ook al meldde de provider een normale afsluiting. De andere varianten leverden een concept.']
    for i,variants in enumerate(data):
        add('<h2 id="'+labels[i].split('’')[0]+'">'+h(variants[0]['r']['question'])+'</h2><p>'+notes[i]+'</p>')
        add('<div>'+''.join(f'<button aria-pressed="{str(j==(1 if i==3 else 0)).lower()}" onclick="pick({i},{j},this)">{n}</button>' for j,n in enumerate(names))+'</div>')
        for j,t in enumerate(variants):
            r=t['r'];a=t['art']['answer'];x=t['scores']
            add(f'<section data-q="{i}" data-m="{j}" '+('hidden' if j!=(1 if i==3 else 0) else '')+'>')
            add('<aside>'+h(t['quick']['answer'])+'<br><small>Korte tekst klaar na '+fmt(x[0])+' s · '+str(len(r['docs']))+' stukken voor de schrijver</small></aside>')
            add(table('Stap|Start|20 tekens|Klaar|Duur|Kosten USD',[[s['name'],fmt(s['start']),fmt(s['first']) if s['first'] else '—',fmt(s['end']),fmt(s['end']-s['start']),f"{s['cost']:.6f}"] for s in sorted(t['steps'],key=lambda x:x['start'])]))
            add(details('Zoekopdrachten en nieuwe resultaten', ''.join('<p>'+h(' · '.join(b['terms']))+f" — {b['fresh']} nieuwe stukken binnen {b['total']} opgehaalde resultaten.</p>" for b in r['rounds'])))
            if i<3:add('<p>'+str(x[4])+' van '+str(len(keys(site[i])))+' oorspronkelijke bronnen in de invoer. Ontbrekende herkenningspunten — '+h(', '.join(t['missing']) or 'geen')+'.</p>')
            add('<strong>'+h(' '.join(t['errors']))+'</strong>')
            if t['findings']:
                add(details('Redactionele signalen van Gemini · nog te beoordelen',''.join('<p><b>'+h(b['tekst'])+'</b><br>'+h(b['reden'])+'<br>'+h(b.get('advies',''))+'</p>' for b in t['findings'])))
            add('<div class="grid">')
            if i<3:add('<article><h3>HKH · origineel</h3>'+prose(plain(site[i]['article']))+'</article>')
            add('<article><h3>'+names[j]+' · '+('concept' if valid(t['art']) else 'mislukt')+'</h3>'+prose(a)+'</article></div>')
            docs={d['nr']:d for d in r['docs']}
            def doc(n):
                if n not in docs:return '<p>Onbekend nummer '+str(n)+'</p>'
                d=docs[n]
                return details(f"[{n}] {r['keys'][str(n)]} · {d['titel']}",prose(d['beschrijving']+'\n'+d['tekst']))
            add(details('Voorgestelde foto’s en oorspronkelijke beschrijvingen',''.join(doc(n) for n in t['pics'])))
            add(details('Aangehaalde stukken',''.join(doc(n) for n in sorted(t['nums']|v.refs(t['quick']['answer'])))))
            add('</section>')
    add('''<h2 id="aanpak">Werkwijze</h2><p>Een Python-proef in het zoeklab doorzoekt lokaal 23.234 openbare archiefstukken. Muse Ember maakt de korte tekst en plant parallel maximaal twee vervolgzoekacties met vaste bronnummers. Haiku 5.5 schrijft het artikel. Gemini 3.8 Flash leest het concept en de aangehaalde stukken. De signalen zijn suggesties en veranderen de tekst niet. De code controleert ook bronnummers en collectie. Er zijn geen beeldpixels geanalyseerd.</p>
<p>Letterlijk zoekt op aaneengesloten termen. Breed weegt zeldzame woorden ook als ze uit elkaar staan. Gericht gebruikt dezelfde brede zoekrondes, maar houdt maximaal 96 stukken over met voorrang voor de eerste treffers en een kleiner tekstbudget. De prompts en gegenereerde termen verschillen deels per proef. Het oude antwoord en de tien herkenningspunten waren geen invoer voor de modellen. De lokale zoekfunctie benadert de HKH-aanpak en gebruikt geen productiezoekmachine.</p>
<p>De tabellen tonen de bewaarde metingen. Bij een dubbele start van de gerichte reeks is een proces afgebroken. Mogelijke extra kosten van die afgebroken aanvragen zijn onbekend.</p>
<script>function pick(i,j,b){for(const x of document.querySelectorAll('section[data-q="'+i+'"]'))x.hidden=Number(x.dataset.m)!==j;for(const x of b.parentElement.children)x.setAttribute('aria-pressed',String(x===b))}</script></html>''')
    (root/'vervolg.html').write_text(''.join(out))
if __name__=='__main__':report()
