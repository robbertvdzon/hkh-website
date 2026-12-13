"""Herhaal de schrijffase op dezelfde brede zoekrondes, met gerichtere passages."""
import vervolg as v
from controle import read,valid,audit
import sys,time,concurrent.futures as cf
src=v.root/'vervolg-breed'
target=v.root/'vervolg-gericht'
def write(file):
    r=read(file)
    ident=r['id']
    out=target/(ident+'-artikel.json')
    if not out.exists():
        base=list(range(1,r['rounds'][0]['fresh']+1))
        bynr={d['nr']:d for d in r['docs']}
        # De eerste zoekactie blijft leidend. Alleen de hoogst gerangschikte
        # vervolgtreffers en de expliciete modelkeuzes gaan mee.
        ids=list(dict.fromkeys([n for n in base[:65] if n in bynr]+list(bynr)))[:96]
        docs=[]
        for n in ids:
            d=bynr[n]
            docs.append(dict(d,beschrijving=d['beschrijving'][:650],tekst=d['tekst'][:420]))
        budget=138000-len(v.encode(docs))
        for d in docs:
            if budget<=0:break
            n=d['nr']
            original=archive[r['keys'][str(n)]]
            limit=min(24000 if n<=8 else 6800,budget+len(d['tekst']))
            text=v.passage(original,r['terms'],limit)
            if len(text)>len(d['tekst']):
                budget-=len(text)-len(d['tekst'])
                d['tekst']=text
        r['docs']=docs
        r['keys']={str(n):r['keys'][str(n)] for n in ids}
        r['_start']=time.monotonic()-read(src/out.name)['start']
        v.save(target/file.name,r)
        instructions=v.writer+""" Beschrijf het hele onderwerp. Breng verschillen tussen tijdvakken, adressen en getuigen naar voren. Let op verwisseling van plaatsen en het verschil tussen een plan en een gebeurtenis. Controleer vóór afronding de cijfergegevens en noem geen datums die je niet kunt staven. Behandel kwetsbare persoonsinformatie terughoudend. Foto's alleen op een eigen regel in de vorm Foto [12], en alleen als de beschrijving bij de aangrenzende passage hoort."""
        v.ask(r,'artikel',v.haiku,instructions,dict(vraag=r['question'],stukken=docs),19000)
    audit((target,ident))
if __name__=='__main__':
    if sys.argv[1:]!=['--run']:raise SystemExit('Gebruik --run')
    v.dest=target
    target.mkdir(exist_ok=True)
    archive={d['id']:d for d in map(v.json.loads,(v.root/'archief.jsonl').open())}
    with cf.ThreadPoolExecutor(3) as pool:list(pool.map(write,[f for f in src.glob('*.input') if (src/(f.stem+'-artikel.json')).exists()]))
