"""Meet de eerste leesbare tekst in het veld answerHtml van OpenRouter SSE."""
import concurrent.futures
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request
from html import unescape

from benchmark import cases, DATA, request_body

FLASH = 'google/gemini-3.8-flash'
TESTS = [(FLASH, effort) for effort in ('none', 'minimal', 'low', 'medium')] + [
    ('google/gemini-3.5-flash','low'),
    ('meta/muse-ember-1.1:free', None),
    ('nvidia/nemotron-3.5-super-vl:free', None),
    ('liquid/lfm-3-1.7b:free', None),
]
FREE = [m for m,e in TESTS if m.endswith(':free')]
TESTS.extend((m, 'disabled') for m in FREE)
TESTS.extend((m, 'minimal') for m in FREE if not m.startswith('nvidia/'))
DIR = DATA / 'streaming'


def filename(case, model, effort):
    name = model.split('/')[1].replace(':free','')
    return DIR / f"{case['id'][:4]}-{name}-{effort or 'free'}.json"


def visible(text):
    match = re.search(r'"answerHtml"\s*:\s*"((?:[^"\\]|\\.)*)', text)
    if not match:
        return ''
    try:
        html = json.loads('"'+match[1]+'"')
    except ValueError:
        return ''
    return unescape(re.sub(r'<[^>]*(?:>|$)', '', html)).strip()


def measure(case, model, effort):
    f = filename(case,model,effort)
    if f.exists():
        return
    body = request_body(case,model)
    body.update(stream=True, max_tokens=12000 if effort else 4400)
    if effort == 'disabled':
        body['reasoning'] = {'enabled':False}
    elif effort:
        body['reasoning'] = {'effort':effort}
    req = urllib.request.Request('https://openrouter.ai/api/v1/chat/completions',
        data=json.dumps(body,ensure_ascii=False).encode(),
        headers={'Authorization':'Bearer '+os.environ['OPENROUTER_TOKEN'],'Content-Type':'application/json'})
    start = time.monotonic()
    record = dict(model=model,effort=effort,first=None,content='',usage={},finish=None)
    try:
        with urllib.request.urlopen(req,timeout=120) as response:
            for line in response:
                if not line.startswith(b'data:'):
                    continue
                chunk = line[5:].strip()
                if chunk==b'[DONE]':
                    break
                event = json.loads(chunk)
                if event.get('error'):
                    record['error']=event['error'].get('message','API-fout')[:180]
                    break
                if event.get('usage'):
                    record['usage']=event['usage']
                if not event.get('choices'):
                    continue
                choice=event['choices'][0]
                record['content']+=choice.get('delta',{}).get('content') or ''
                if record['first'] is None and len(visible(record['content']))>=20:
                    record['first']=time.monotonic()-start
                if choice.get('finish_reason'):
                    record['finish']=choice['finish_reason']
    except urllib.error.HTTPError as error:
        record['error']=f'HTTP {error.code} '+json.loads(error.read())['error']['message'][:160]
    except (TimeoutError,urllib.error.URLError) as error:
        record['error']=str(error)
    record['seconds']=time.monotonic()-start
    temp=f.with_suffix('.tmp')
    temp.write_text(json.dumps(record,ensure_ascii=False,indent=2))
    temp.replace(f)
    print(f.name,record['first'],round(record['seconds'],2),record['finish'],record.get('error',''),flush=True)


if __name__=='__main__':
    if sys.argv[1:]!=['--run']:
        sys.exit('Gebruik --run voor de betaalde en gratis streamingproef.')
    DIR.mkdir(exist_ok=True,parents=True)
    with concurrent.futures.ThreadPoolExecutor(5) as pool:
        futures=[pool.submit(measure,c,m,e) for c in cases() for m,e in TESTS]
        for future in futures:
            future.result()
