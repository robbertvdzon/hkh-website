"""Maak een offline rapport met alle gemeten stappen, teksten en bronfragmenten."""
from pathlib import Path
import json,re,statistics as st,hashlib
from html import escape
p=Path(__file__).resolve().parent.parent/'lokaal'
read=lambda f:json.loads(f.read_text())
folders=['ronde1','ronde2','extra1','extra2','focus1','focus2','een1','een2','check1','check2','slot1','slot2']
files=sorted(f for d in folders for f in (p/'proeven'/d).glob('*.json'))
R={(int(f.parent.name[-1]),f.stem[:4],f.stem[5:]):read(f) for f in files}
def calls(r):return {s['role']:s for s in r['calls']}
def stats(r):
 c=calls(r)
 q=c.get('kort',c.get('stroom'))
 w=c.get('artikel',c.get('redactie',c.get('stroom')))
 return [q['first20'],q['split'] or q['end'],w['end'],sum(s['step']['cost'] for s in c.values())*100]
def answers(r):
 c=calls(r)
 if 'stroom' in c:return c['stroom']['text'].split('###',1)
 return c['kort']['text'],(c.get('artikel') or c['redactie'])['text']
labels=dict(zorg='Controle · Haiku',balans='Controle · Muse',check='Muse met datumcontrole',een='Muse in één keer',serie='Na elkaar',parallel='Parallel',dubbel='Tweede korte versie',delen='Drie hoofdstukken',stroom='Eén tekststroom',compact='Acht bronnen',kern='Kortere fragmenten',zuinig='Haiku als schrijver',muse='Alles met Muse',focus='Gericht · Gemini',snel='Gericht · Muse')
ids={'7629':'ADO’20','0d6d':'Oorlog','468a':'Kermis','d745':'Kerklaan'}
med=st.median
mean=st.mean
fmt=lambda x:f'{x:.2f}'.replace('.',',')
sec=lambda t:fmt(t/1000)
usd=lambda n:'$'+fmt(n)
def per(mode):return [R[i,q,mode] for i in [1,2] for q in ids]
def summary(mode):
 rows=per(mode)
 a,b,c,d=zip(*(stats(r) for r in rows))
 return [sec(med(a)),sec(med(b)),sec(med(c)),sec(mean(c)),sec(max(c)),sec(med(r['elapsed'] for r in rows)),usd(mean(d)),str(int(med(len(answers(r)[1].split()) for r in rows)))]
def packed(obj):return json.dumps(obj,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c')
def table(head,rows):
 return '<div class="scroll"><table><thead><tr>'+''.join('<th>'+v+'</th>' for v in head.split('|'))+'</tr></thead><tbody>'+''.join('<tr>'+''.join('<td>'+str(s)+'</td>' for s in row)+'</tr>' for row in rows)+'</tbody></table></div>'
def build():
 assert len(R)==120 and all(s['ok'] and s['step']['cost'] is not None for r in R.values() for s in r['calls'])
 digest=hashlib.sha256(b''.join(f.read_bytes() for f in files)).hexdigest()
 grades=read(p/'proeven'/'scores.json')
 assert digest==grades['hash'], 'Beoordeel nieuwe teksten opnieuw'
 def score(m,k):return str(round(mean(grades[m][k])+1e-8,1)).replace('.',',')
 modes=sorted(labels,key=lambda m:med(stats(r)[2] for r in per(m)))
 rows=[[labels[m],*summary(m),score(m,0),score(m,1)] for m in modes]
 numbers=table('Werkwijze|20 tekens|Kort|Artikel|Art. gem.|Art. max.|Alles|$ / 100|Woorden|Kort /10|Art. /10',rows)
 review=''.join('<p><b>'+labels[m]+'</b> '+escape(grades[m][2])+'</p>' for m in modes)
 for m in modes:print(m,*summary(m),score(m,0),score(m,1))
 parts=per('delen')
 revisions=per('dubbel')
 later=sum(calls(r)['herzien']['end']>stats(r)[2] for r in revisions)
 cost=lambda m:mean(stats(r)[3] for r in per(m))
 detail=table('Variant|Kosten per 100|Verschil|Artikel mediaan|Alle taken mediaan',[[labels[m],usd(cost(m)),f'{cost(m)/cost("parallel")-1:+.0%}',summary(m)[2],summary(m)[5]] for m in ['parallel','dubbel','delen','stroom','snel','focus','balans','zorg']])
 payload={}
 for (i,q,m),r in R.items():
  values={k:v for k,v in r.items() if k!='sources'}
  values['score']=[grades[m][k][list(ids).index(q)] for k in (0,1)] if i==1 else None
  payload[f'{i}-{q}-{m}']=values
 sources={q:R[1,q,'parallel']['sources'] for q in ids}
 assert all(r['sources']==sources[q] for (i,q,m),r in R.items())
 amount=sum(stats(r)[3] for r in R.values())/100
 measurements=sum(len(r['calls']) for r in R.values())
 stage=sec(med(max(s['end'] for s in r['calls'] if s['role'].startswith('deel')) for r in parts))
 editing=sec(med(calls(r)['redactie']['step']['duration'] for r in parts))
 revised=sec(med(calls(r)['herzien']['end'] for r in revisions))
 print(later,stage,editing,revised,amount,measurements)
 site=read(p/'vergelijking-hkh.json')
 matched=[q for q in ids if q!='7629']
 assert {x["question"] for x in site}=={R[1,q,'check']['question'] for q in matched}
 rows=[['HKH · 3 sessies',sec(mean(x['quickReady'] for x in site)),sec(mean(x['elapsed'] for x in site)),usd(100*mean(x['cost'] for x in site))+' *']]
 for mode in ['check','parallel','zuinig','delen']:
  a,b,c,d=zip(*(stats(R[i,q,mode]) for i in [1,2] for q in matched))
  rows.append([labels[mode],sec(mean(b)),sec(mean(c)),usd(mean(d))])
 siteTable=table('Dezelfde drie vragen|Kort gem.|Artikel gem.|Per 100',rows)
 failed=[read(f) for d in folders for f in (p/'proeven'/d).glob('*.failed')]
 known=sum(s['step']['cost'] or 0 for r in failed for s in r['calls'])
 print(rows,'failed',len(failed),known)
 template=Path(__file__).with_name('proefrapport.html').read_text()
 for key,value in dict(site=siteTable,numbers=numbers,review=review,detail=detail,amount=usd(amount),measurements=measurements,later=later,stage=stage,editing=editing,revised=revised,labels=packed(labels),data=packed(payload),sources=packed(sources)).items():
  template=template.replace('@@'+key+'@@',str(value))
 (p/'zoekproeven.html').write_text(template)
if __name__=='__main__':build()
