"""Herhaal de korte HKH-antwoordstap met vaste bronnen en bewaar de metingen."""
import concurrent.futures
import hashlib
import json
import os
from pathlib import Path
import re
import sys
import time
import urllib.request
import urllib.error

ROOT = Path(__file__).resolve().parent / 'lokaal'
DATA = ROOT / os.environ.get('HKH_RUN', '.')
MODELS = ['openai/gpt-4.1-mini', 'openai/gpt-5-mini', 'anthropic/claude-haiku-4.5',
          'anthropic/claude-sonnet-4.6', 'google/gemini-3.5-flash',
          'deepseek/deepseek-v3.2', 'qwen/qwen3.8-flash', 'qwen/qwen4-35b-a3b',
          'google/gemini-3.8-flash', 'google/gemini-4-hydrogen',
          'google/gemini-4-neon', 'qwen/qwen4-max', 'anthropic/claude-haiku-5.5',
          'meta/muse-ember', 'meta/muse-ember-1.1:free']
QUESTIONS = ['7629ba7a-3014-4175-a483-41ae38b76e82','0d6d2bce-2208-4cb0-a782-ae1614337e89',
             '468ab113-d666-4712-a49d-a2f959c70980','d74584f5-2e4f-405d-840f-ad90ed03f8fc']


def cases():
    records = {r['id']: r for r in json.loads((ROOT/'hkh.json').read_text())}
    return [records[key] for key in QUESTIONS]


def sources(case):
    return list({d['key']: d for d in case['docs']}.values())


def request_body(case, model):
    rules = Path(__file__).with_name('regels.txt').read_text()
    schema = json.loads(Path(__file__).with_name('schema.json').read_text())
    lines = ['Je bent de digitale archiefonderzoeker van de Historische Kring Heemskerk.',
             rules, '<user-question>'+case['question']+'</user-question>']
    for i, d in enumerate(sources(case), 1):
        kind = 'foto' if d['key'].startswith('beeldbank/') else 'stuk'
        lines.append(f"[{i}] {kind} {d['key']} {d['year'] or ''} {d['title']}")
        lines.extend(filter(None, [d['description'], d['snippet'], (d['text'] or '')[:11000]]))
    return dict(model=model, messages=[dict(role='user', content='\n'.join(lines))],
                max_tokens=4400, provider={'require_parameters':True},
                response_format={'type':'json_schema','json_schema':dict(name='hkh',strict=True,schema=schema)})


def path(case, model):
    return DATA / (case['id'][:4]+'-'+model.split('/')[1].replace(':free','-free')+'.json')


def run(pair):
    case, model = pair
    file = path(case, model)
    payload = request_body(case, model)
    if model.startswith('qwen/'):
        payload['reasoning'] = {'enabled':False}
    if model.startswith('google/gemini-'):
        payload['max_tokens'] = 12000
        payload['reasoning'] = {'effort':'low'}
    if model.startswith('meta/muse-ember'):
        payload['max_tokens'] = 12000
        payload['reasoning'] = {'effort':'minimal'}
    if not model.startswith('meta/muse-ember') and file.with_suffix('.first.json').exists() and not file.with_suffix('.second.json').exists():
        payload['max_tokens'] = 12000
        payload['reasoning'] = {'effort':'low'}
    body = json.dumps(payload,ensure_ascii=False).encode()
    digest = hashlib.sha256(body).hexdigest()
    if file.exists():
        if json.loads(file.read_text())['hash'] != digest:
            raise ValueError(f'Andere invoer bij {file}. Bewaar eerst de oude meting apart.')
        return
    req = urllib.request.Request('https://openrouter.ai/api/v1/chat/completions',data=body,
        headers={'Authorization':'Bearer '+os.environ['OPENROUTER_TOKEN'],'Content-Type':'application/json'})
    start = time.monotonic()
    try:
        with urllib.request.urlopen(req,timeout=180) as response:
            result = json.load(response)
    except urllib.error.HTTPError as error:
        print(file.name,error.code,error.read().decode()[:250],flush=True)
        return
    elapsed = time.monotonic()-start
    if 'choices' not in result:
        print(file.name,result.get('error',{}).get('message'),flush=True)
        return
    result.update(seconds=elapsed,hash=digest)
    temp = file.with_suffix('.tmp')
    temp.write_text(json.dumps(result,ensure_ascii=False,indent=2))
    temp.replace(file)
    print(file.name,round(elapsed,2),result['usage'].get('cost'),result['choices'][0]['finish_reason'],flush=True)


if __name__ == '__main__':
    if sys.argv[1:] != ['--run']:
        sys.exit('Gebruik --run om ontbrekende metingen betaald uit te voeren.')
    DATA.mkdir(parents=True,exist_ok=True)
    with concurrent.futures.ThreadPoolExecutor(7) as pool:
        list(pool.map(run, [(c,m) for c in cases() for m in MODELS]))
