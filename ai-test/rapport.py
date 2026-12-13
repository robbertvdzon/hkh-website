from benchmark import DATA, MODELS, cases, sources, path
import json
import re
from html import escape, unescape
from statistics import median, mean
import hashlib


def plain(html):
    text = re.sub(r'<(?:a|figure) data-hkh-source=["\x27](\d+)["\x27]>', r' [\1] ', html)
    text = re.sub(r'</(?:p|li|figure|h3)>', '\n', text)
    return escape(unescape(re.sub(r'<[^<>]+>', '', text)).strip()).replace('\n','<br>')


def result(case, model):
    f = path(case, model)
    attempts = [json.loads(p.read_text()) for p in (f.with_suffix('.first.json'),f.with_suffix('.second.json'),f) if p.exists()]
    last = attempts[-1]
    raw = last['choices'][0]['message']['content'] or ''
    article = json.loads(raw.strip().removeprefix('```json').removesuffix('```'))
    html = article['answerHtml']
    refs = set(map(int,re.findall(r'data-hkh-source=["\x27](\d+)',html)))
    valid = bool(refs) and refs == set(article['sources']) and min(refs)>0 and max(refs)<=len(sources(case))
    return dict(answer=plain(html),time=last['seconds'],cost=last['usage']['cost'],
                total=sum(a['usage']['cost'] for a in attempts), valid=valid, attempts=attempts,
                fenced=raw.strip().startswith('```'), refs=sorted(refs))


def stream_section(questions):
    from streaming import TESTS, filename, DIR
    if not DIR.exists():
        return ''
    output = ['''<section id="stream"><h2>Streaming en gratis modellen</h2>
    <p>De eerste tekst is het moment waarop de API 20 leesbare tekens in het antwoord heeft geleverd. De tweede tijd loopt tot het einde van de stream. Beide zijn medianen van complete antwoorden met meetbare tekst. Archiefzoeken en browserweergave vallen buiten de meting.</p>
    <div><table><tr><th>Model</th><th>Instelling</th><th>Eerste tekst</th><th>Volledig</th><th>Per 100</th><th>Cache</th><th>Compleet</th><th>Broncheck</th></tr>''']
    details = []
    cost = 0
    for model, effort in TESTS:
        rows = []
        cached = 0
        answers = []
        label = escape(model.split('/')[1]+' · '+(effort or 'standaard'))
        for case in questions:
            file = filename(case, model, effort)
            if not file.exists():
                continue
            d = json.loads(file.read_text())
            usage = d['usage'].get('cost')
            cost += usage or 0
            status = escape(d.get('error') or str(d['finish']))
            try:
                payload = json.loads(d['content'])
                html = payload['answerHtml']
                refs = set(map(int,re.findall(r'data-hkh-source=["\x27](\d+)',html)))
                valid = bool(refs) and refs == set(payload['sources']) and min(refs)>0 and max(refs)<=len(sources(case))
                if d['finish']=='stop' and d['first'] and html.strip():
                    if d['usage'].get('prompt_tokens_details',{}).get('cached_tokens',0):
                        cached += 1
                    rows.append((d['first'],d['seconds'],usage,valid))
                    status = f"{d['first']:.2f} s / {d['seconds']:.2f} s · "+('Bronnummers kloppen' if valid else 'Controleer bronnen')+'<p>'+plain(html)+'</p>'
            except (ValueError, KeyError, TypeError):
                if d['finish']=='stop':
                    status='Onbruikbaar JSON-antwoord'
            answers.append('<h3>'+escape(case['question'])+'</h3>'+status)
        if not answers:
            continue
        name = escape(model.split('/')[1])
        first = full = price = '—'
        if rows:
            first = f'{median(r[0] for r in rows):.2f} s'
            full = f'{median(r[1] for r in rows):.2f} s'
            if all(r[2] is not None for r in rows):
                price = f'${mean(r[2] for r in rows)*100:.3f}'
        output.append(f'<tr><td>{name}</td><td>{effort or "standaard"}</td><td>{first}</td><td>{full}</td><td>{price}</td><td>{cached}/4</td><td>{len(rows)}/4</td><td>{sum(r[3] for r in rows)}/4</td></tr>')
        details.append('<details><summary>'+label+'</summary>'+''.join(answers)+'</details>')
        print(label,len(rows),first,full,price,sum(r[3] for r in rows))
    output.append(f'</table></div><p>De streamingproef kostte afzonderlijk ${cost:.5f}. Per 100 is een schatting op basis van complete antwoorden. Cache telt antwoorden met korting voor herhaalde invoer. De broncheck vergelijkt de nummers in de tekst met de lijst, zonder de feiten te toetsen. Een streepje betekent dat er geen bruikbare meting is.</p>')
    return ''.join(output+details)+'</section>'


def build():
    questions = cases()
    data = [[result(c,m) for c in questions] for m in MODELS]
    review_file = DATA / 'kwaliteit.json'
    reviews = json.loads(review_file.read_text()) if review_file.exists() else {}
    for model, rows in zip(MODELS, data):
        if model in reviews:
            digest = hashlib.sha256(json.dumps([r['answer'] for r in rows]).encode()).hexdigest()
            if reviews[model]['hash'] != digest:
                del reviews[model]
    page = ['''<!doctype html><html lang="nl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>HKH · Korte antwoorden</title><style>
body{max-width:1340px;margin:auto;padding:3vw;background:#f2f6f8;color:#122c37;font:16px/1.6 system-ui}
h1,h2,h3{font-family:Georgia,serif;line-height:1.2}h1{font-size:2.5rem}a,summary,h2{color:#00628c} summary{cursor:pointer;font-weight:600}
section,article,details{background:white;padding:1.2rem;margin:14px 0;border-radius:8px;overflow-wrap:anywhere}section{border-top:5px solid #00628c}
table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}th,td{padding:9px;text-align:right;border-bottom:1px solid #d9e8ee;white-space:nowrap}td:first-child,th:first-child{text-align:left}
div{overflow:auto}small{color:#435e70}nav{display:flex;flex-wrap:wrap;gap:1em}article{border-left:4px solid #9ec3d3}p{max-width:85ch}
.note{white-space:normal;min-width:16rem;text-align:left;line-height:1.35}
.score{color:#004b74;font-size:1.15rem;font-weight:bold}
.pair{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,380px),1fr));gap:1em}
.pair article{background:#f2f6f8;margin:0}
tr:hover{background:#edf6fa}
@media(max-width:700px){section{padding:10px}td,th{padding:7px}.note{min-width:13rem}}
</style><h1>HKH · Het eerste korte antwoord</h1>
<p>13 december 2026 · Vier archiefvragen, vijftien modellen. Per vraag krijgt elk model dezelfde stukken uit de gebruikte bronnen en voorvertoning van HKH. De oude antwoorden zijn alleen voor vergelijking.</p>
<nav>''']
    for i,c in enumerate(questions):
        page.append(f'<a href="#q{i}">{escape(c["question"])}</a>')
    page.append('<a href="#muse">Muse naast elkaar</a>')
    if (DATA/'streaming').exists():
        page.append('<a href="#stream">Streaming en gratis modellen</a>')
    page.append('</nav><section><div><table><tr><th>Model</th><th>Cijfer</th><th class="note">Kwaliteit</th><th>Mediaan</th><th>Per 100</th><th>Per 100 incl.<br>herhalingen</th><th>Direct klaar</th><th>Broncheck</th></tr>')
    def score(model):
        return mean(reviews[model]['scores']) if model in reviews else 0

    ranking = sorted(zip(MODELS, data), key=lambda pair: score(pair[0]), reverse=True)
    for m,rows in ranking:
        grade = f'{score(m):.2f}'.replace('.', ',') if m in reviews else '—'
        note = escape(reviews.get(m, {}).get('note', 'Nog niet beoordeeld'))
        t = median(r['time'] for r in rows)
        cost = sum(r['cost'] for r in rows)
        total = sum(r['total'] for r in rows)
        first = sum(len(r['attempts'])==1 for r in rows)
        valid = sum(r['valid'] for r in rows)
        per_100 = f'${cost * 100 / len(rows):.3f}'.replace('.', ',')
        all_100 = f'${total * 100 / len(rows):.3f}'.replace('.', ',')
        print(m,round(t,2),per_100,all_100,first,valid)
        page.append(f'<tr><td>{m.split("/")[1]}</td><td class="score">{grade}</td><td class="note">{note}</td><td>{t:.1f} s</td><td>{per_100}</td><td>{all_100}</td><td>{first}/4</td><td>{valid}/4</td></tr>')
    total = sum(r['total'] for rows in data for r in rows)
    print('Totaal',total)
    page.append(f'''</table></div><p><b>Kosten per 100 korte antwoorden</b> zijn geschat door de kosten van vier antwoorden met 25 te vermenigvuldigen. De tweede prijskolom telt ook de afgebroken pogingen bij het afstellen van de modellen mee.</p><p><b>Kwaliteit op 10</b> is het gemiddelde van vier beoordelingen door Codex, elk met hetzelfde gewicht. Per vraag wegen feitelijke onderbouwing (4 punten), relevantie (2), controleerbare verwijzingen (2) en helder Nederlands (2) mee. Tijd en prijs staan apart.</p><p>OpenRouter rekende voor de oorspronkelijke proef <b>${total:.5f}</b>. De mediaan meet de volledige geslaagde API-aanroep. De HKH-tijd omvat ook zoeken en wachttijd. De HKH-kosten zijn oude schattingen. Eén meting per combinatie, met maximaal zeven gelijktijdige verzoeken.</p>
    <p>Broncheck telt antwoorden waarin de nummers in de tekst bestaan en overeenkomen met de bronnenlijst. De inhoudelijke beoordeling berust op steekproeven. De oorspronkelijke antwoorden kunnen ook fouten bevatten.</p>
    <p>Gemini 3.8 en 4 begonnen met 12.000 uitvoertokens en lage redeneerinspanning. Beide Muse-modellen kregen 12.000 uitvoertokens met minimale redeneerinspanning. De andere modellen begonnen met 4.400 uitvoertokens. Na afbreken kreeg het model 12.000 tokens met lage redeneerinspanning. Voor Qwen4 bij de start en voor Qwen 3.8 bij de derde poging vroegen we om de redeneermodus uit te zetten.  De tijden van die pogingen staan per antwoord hieronder.</p></section>''')
    page.append('<section><h2>Tijd tot volledig antwoord in seconden</h2><div><table><tr><th>Model</th><th>ADO*</th><th>Oorlog</th><th>Kermis</th><th>Kerklaan</th></tr>')
    for label,times in [('HKH inclusief zoeken',[c['seconds'] for c in questions])]+[(m.split('/')[1],[r['time'] for r in rows]) for m,rows in zip(MODELS,data)]:
        page.append('<tr><td>'+label+'</td>'+''.join(f'<td>{t:.2f}</td>' for t in times)+'</tr>')
    page.append('</table></div><p>* De 10 seconden voor ADO bij HKH zijn een ingestelde demotijd. De OpenRouter-metingen voor ADO zijn echte aanvragen.</p></section>')
    page.append('<section id="muse"><h2>Muse Ember en Muse Ember 1.1 Free</h2>'
                '<p>De gratis versie is de opvolger van het betaalde model. Beide kregen per vraag dezelfde tekst, bronnen en instellingen. De tijden meten het volledige antwoord.</p>')
    for i, case in enumerate(questions):
        page.append(f'<h3>{escape(case["question"])}</h3><div class="pair">')
        for model in ('meta/muse-ember', 'meta/muse-ember-1.1:free'):
            row = data[MODELS.index(model)][i]
            grade = f" · {reviews[model]['scores'][i]}/10" if model in reviews else ''
            page.append(f'<article><b>{model}{grade}</b><br><small>{row["time"]:.2f} s · ${row["total"]:.6f}</small><p>{row["answer"]}</p></article>')
        page.append('</div>')
    page.append('</section>')
    page.append(stream_section(questions))
    for i,c in enumerate(questions):
        job=c['job']
        info=f"{job['model']} · geschat ${job['costUsd']:.6f}" if job else 'Model en kosten onbekend'
        if c['id']=='7629ba7a-3014-4175-a483-41ae38b76e82':
            info='Simulatie · ingestelde demotijd'
        page.append(f'''<h2 id="q{i}">{escape(c['question'])}</h2><section><h3>Oorspronkelijk HKH-antwoord</h3>
        <small>{c['seconds']:.1f} s · {info}</small><p>{plain(c['answer'])}</p>
        <a href="https://hkh.vdzonsoftware.nl/archief/#onderzoek={c['id']}">Onderzoek bij HKH</a></section>''')
        notes=DATA/(c['id'][:4]+'.txt')
        if notes.exists():page.append('<section>'+escape(notes.read_text())+'</section>')
        for m,rows in zip(MODELS,data):
            r=rows[i]
            grade = f" · {reviews[m]['scores'][i]}/10" if m in reviews else ''
            check='Bronnummers kloppen' if r['valid'] else 'Verwijzingen ontbreken of wijken af'
            if r['fenced']:check+=' · Markdown rond JSON verwijderd'
            page.append(f'<article><h3>{m}{grade}</h3><small>{check}</small>')
            for a in r['attempts']:
                u=a['usage']
                page.append(f"<br><small>{a['seconds']:.2f} s · ${u['cost']:.6f} · {u['prompt_tokens']} in / {u['completion_tokens']} uit · {a['choices'][0]['finish_reason']}</small>")
            page.append('<p>'+r['answer']+'</p></article>')
        page.append('<details><summary>Bronnen in deze proef</summary>')
        for j,d in enumerate(sources(c),1):
            text=' '.join(filter(None,[d['description'],d['snippet'],(d['text'] or '')[:11000]]))
            page.append(f"<details><summary>[{j}] {escape(d['key'])} · {escape(d['title'])}</summary>{escape(text)}</details>")
        page.append('</details><a href="#">Terug naar overzicht</a>')
    (DATA/'rapport.html').write_text('\n'.join(page)+'</html>')


if __name__ == '__main__':
    build()
