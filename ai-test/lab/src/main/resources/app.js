const sec = ms => ms == null ? '—' : (ms/1000).toFixed(2).replace('.',',')+' s'
const usd = amount => amount == null ? '—' : '$'+amount.toFixed(5).replace('.',',')
const cost = run => run.steps.some(s=>s.cost == null) ? null : run.steps.reduce((a,s)=>a+s.cost,0)
const date = value => new Date(value).toLocaleString('nl-NL',{dateStyle:'short',timeStyle:'short'})
const statuses = {running:'Bezig…', done:'Afgerond', empty:'Geen treffers', error:'Onderbroken'}
let info, selected, runs = [], sourceKey, timer
const profileName=r=>r.selection?r.modelSet.label:(r.visitor?'Gebruikers':'Lab')
const model = m => m?.split('/')[1] || 'Lokaal'

async function api(url, data) {
  const response = await fetch('/api/'+url,data ? {
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)
  } : {})
  const result = await response.json()
  if (!response.ok) throw Error(result)
  return result
}
function error(e) {
  $('error').textContent = e.message
  $('error').hidden = false
}
function tab(report) {
  if(report && feed?.playing) setPlaying(false)
  $('reports').hidden = !report
  $('ask').hidden = report
  $('askTab').setAttribute('aria-pressed',String(!report))
  $('reportTab').setAttribute('aria-pressed',String(report))
  if (report) refresh().catch(error)
}
function button(label, action) {
  const b = node('button',label)
  b.type='button'
  b.onclick=action
  return b
}
let feed
function highlightFact(){
  const f=feed.facts[feed.index]
  if(!f) return
  feed.shownAt=performance.now()
  $('spot').replaceChildren(node('p',f.text),node('small','Onderzoeker '+f.worker+' · '+sec(f.at)+' · '),factLink(f))
  $('position').textContent=(feed.index+1)+' / '+feed.facts.length
  $('prev').disabled=feed.index===0
  $('next').disabled=feed.index===feed.facts.length-1
}
const factDelay=500
function scheduleFact(){
  if(!feed.playing || feed.timer!=null) return
  if(feed.index+1>=feed.facts.length){
    if(feed.complete) setPlaying(false)
    return
  }
  const wait=Math.max(0,feed.shownAt+factDelay-performance.now())
  feed.timer=setTimeout(()=>{
    feed.timer=null
    feed.index++
    highlightFact()
    scheduleFact()
  },wait)
}
function setPlaying(play){
  clearTimeout(feed.timer)
  feed.timer=null
  feed.playing=play
  $('pause').textContent=play?'Pauzeren':'Afspelen'
  if(play){
    feed.shownAt=performance.now()
    scheduleFact()
  }
}
function drawResearch(r){
  const parallel=r.method==='parallel'
  const running=r.status==='running'
  const writer=r.steps.find(s=>s.name==='Artikel')
  if(feed?.id!==r.id){
    if(feed)clearTimeout(feed.timer)
    feed={id:r.id,index:0,facts:[],complete:false}
    $('factList').replaceChildren()
    $('spot').replaceChildren()
    $('allFacts').open=false
    $('detailsPanel').open=!parallel
    $('pause').onclick=()=>{
      if(!feed.playing && feed.index===feed.facts.length-1 && feed.complete){
        feed.index=0
        highlightFact()
      }
      setPlaying(!feed.playing)
    }
    for(const [id,by] of [['prev',-1],['next',1]]) $(id).onclick=()=>{
      setPlaying(false)
      feed.index+=by
      highlightFact()
    }
    setPlaying(parallel && running)
  }
  $('feed').hidden=!parallel
  $('writing').hidden=!writer
  if(writer){
    const author=model(r.writer)
    const words=r.article.trim().split(/\s+/).filter(Boolean).length
    const headings=Array.from(r.article.matchAll(/^#{1,3}\s+(.+)$/gm),m=>m[1])
    const finished=r.articleReady!=null
    const editing=r.steps.some(s=>s.name==='Correctiecontrole' && s.duration==null)
    const checking=r.steps.some(s=>s.name==='Broncontrole' && s.duration==null)
    $('byline').textContent=(editing?'Correcties toetsen':checking?'Bronnen controleren':finished?'Artikel van '+author:running?author+' schrijft…':'Artikel onderbroken')+' · '+words+' woorden'
    $('chapter').textContent=(finished?'Laatste onderdeel · ':'')+(headings.at(-1)||(!r.article?'Wachten op de eerste tekst…':'Inleiding'))
    $('tail').hidden=finished||!r.article
    if(!$('tail').hidden) $('tail').textContent=(r.article.length>235?'…':'')+r.article.slice(-235)
  }
  if(!parallel) return
  if(!running && !feed.finished) setPlaying(false)
  feed.finished=!running
  feed.complete=!running||!!writer
  const active=r.steps.filter(s=>s.name.startsWith('Onderzoeker ') && s.duration==null).length
  $('workers').textContent=!running?'Onderzoek beëindigd':writer?'Brononderzoek afgerond':
    active?active+' actief · '+r.workersDone+' klaar':'Bronnen selecteren…'
  $('factStats').textContent=r.factCount+' vondsten'+(r.firstFact!=null?' · eerste na '+sec(r.firstFact):'')
  $('spotWrap').hidden=!r.factCount
  $('allFacts').hidden=!r.factCount
  $('rejected').textContent=r.rejectedFacts?' · '+r.rejectedFacts+' regels zonder passende bron of passage weggelaten':''
  const added=r.facts.slice(feed.facts.length)
  for(const f of added){
    const row=node('details')
    row.append(node('summary',sec(f.at)+' · '+f.text),node('blockquote',f.quote),
      node('small','Onderzoeker '+f.worker+' · '),factLink(f))
    $('factList').append(row)
  }
  if(added.length){
    const first=!feed.facts.length
    feed.facts=r.facts
    if(first) highlightFact()
    else {
      $('position').textContent=(feed.index+1)+' / '+feed.facts.length
      $('next').disabled=false
    }
  }
  scheduleFact()
}

const endTime=step=>step.duration==null?null:step.start+step.duration
function workerTimes(r){
  const panel=$('workerTimes')
  panel.hidden=r.method!=='parallel'
  if(panel.hidden) return []
  const jobs=new Map()
  for(const s of r.steps){
    const match=/^Onderzoeker (\d+)$/.exec(s.name)
    if(match) jobs.set(Number(match[1]),s)
  }
  const total=r.workers||jobs.size
  const ended=[...jobs.values()].filter(s=>s.duration!=null)
  const complete=total>0 && r.selectionReady && ended.length===total
  const rows=[]
  for(let n=1;n<=total;n++){
    const step=jobs.get(n)
    const done=step?.duration!=null
    const failed=done && step.finish!=='stop'
    const box=node('div',null,failed?'interrupted':done?'done':step?'active':'waiting')
    const status=done?(failed?'Gestopt · ':'')+sec(endTime(step)):r.status!=='running'?'Onderbroken':step?'Bezig…':'Wacht'
    box.append(node('small','Onderzoeker '+n),node('b',status))
    if(step) box.title='Start na '+sec(step.start)+' · Duur '+sec(step.duration)
    rows.push(box)
  }
  $('workerGrid').replaceChildren(...rows)
  panel.hidden=!total
  const time=complete?sec(Math.max(...ended.map(endTime))):r.selectionReady?ended.length+' / '+total:'…'
  return [['Eerste vondst',sec(r.firstFact)],['Brononderzoek klaar',time]]
}
function draw(r) {
  $('visitor').href='/archief?id='+encodeURIComponent(r.id)
  $('visitor').hidden=r.method!=='parallel'
  drawResearch(r)
  $('title').textContent=r.question
  $('state').textContent=profileName(r)+' · '+(r.message || statuses[r.status])
  $('terms').textContent=r.terms.length ? 'Zoektermen · '+r.terms.join(' · ') : ''
  const roundKey=r.id+':'+(r.rounds?.length||0)
  if($('rounds').dataset.key!==roundKey){
    $('rounds').dataset.key=roundKey
    $('rounds').replaceChildren()
    $('terms').hidden=!!r.rounds?.length
    for(const [i,round] of (r.rounds||[]).entries()){
      const details=node('details')
      details.append(node('summary','Ronde '+(i+1)+' · '+round.fresh+' nieuwe stukken uit '+round.found+' resultaten'),node('p',round.terms.join(' · ')))
      $('rounds').append(details)
    }
  }
  $('progress').replaceChildren()
  for (const s of r.steps) {
    const block=node('span',s.name,s.duration!=null?'done':'active')
    block.append(node('br'),node('small',model(s.model)+' · '+sec(s.duration ?? r.elapsed-s.start)))
    if (s.model) block.append(node('br'),node('small','Eerste tekst '+sec(s.first)+' · '+usd(s.cost)))
    if (s.input!=null) block.append(node('br'),node('small',s.input+' in / '+s.output+' uit'))
    $('progress').append(block)
  }
  $('metrics').replaceChildren()
  for (const [label,value] of [['Eerste 20 tekens',sec(r.firstText)],['Kort antwoord klaar',sec(r.quickReady)],
    ...workerTimes(r),['Concept klaar',sec(r.articleReady)],['Totale tijd',sec(r.elapsed)],['Kosten',usd(cost(r))]]) {
    const box=node('div')
    box.append(node('small',label),node('b',value))
    $('metrics').append(box)
  }
  if (sourceKey!==r.id+':'+r.sources.length+':'+r.selectionReady) {
    sourceKey=r.id+':'+r.sources.length+':'+r.selectionReady
    $('sourceTitle').textContent='Bronnen · '+r.sources.length
    $('sources').replaceChildren()
    for (const s of r.sources) {
      const d=node('details')
      d.id='bron'+s.number
      const a=node('a','Open in HKH ↗')
      a.href='https://hkh.vdzonsoftware.nl/archief/#/objecten/'+s.id.split('/').map(encodeURIComponent).join('/')
      a.target='_blank'
      a.rel='noopener'
      d.append(node('summary','['+s.number+'] '+s.title),node('small',s.id+' · '+s.year),node('p',s.excerpt),a)
      $('sources').append(d)
    }
  }
  const numbers=new Set(r.sources.map(s=>s.number))
  for (const id of ['quick','article']) {
    const key=sourceKey+':'+r[id].length+':'+Boolean(r.originalArticle)
    if ($(id).dataset.key!==key){
      $(id).dataset.key=key
      answer(id,r[id],numbers,r.sources)
    }
  }
  const checks=$('findings')
  const phase=r.steps.find(s=>['Broncontrole','Correctiecontrole'].includes(s.name) && s.duration==null)?.name
  $('checks').hidden=!(r.findings || r.warnings?.length || phase)
  const key=r.id+':'+r.status+':'+r.warnings?.length+':'+r.findings?.length+':'+phase+':'+Boolean(r.originalArticle)
  if(checks.dataset.key!==key){
    checks.dataset.key=key
    checks.replaceChildren()
    for(const warning of r.warnings||[]) checks.append(node('p',warning,'warning'))
    if(phase) {
      checks.append(node('p',phase==='Broncontrole'?'Het concept wordt vergeleken met de bronnen…':'De voorgestelde wijzigingen worden getoetst aan de bronnen…'))
    } else if(r.findings){
      const changed=r.findings.filter(f=>f.correctie).length
      checks.append(node('p',r.findings.length ?
        changed+' aangepast · '+(r.findings.length-changed)+' ter beoordeling' :
        'Geen problemen gesignaleerd. Controleer de bronnen ook zelf.'))
      for(const item of r.findings){
        const d=node('details')
        d.append(node('summary',(item.correctie?'Aangepast · ':'Te beoordelen · ')+(item.tekst||'Controleer passage')))
        if(item.correctie){
          d.append(node('strong','Nieuwe tekst'),node('p',item.correctie),node('blockquote',item.bewijs),factLink({number:item.bron}))
        }
        d.append(node('p',item.reden))
        if(!item.correctie && item.advies)d.append(node('p',item.advies))
        checks.append(d)
      }
      if(r.originalArticle){
        const old=node('details')
        old.append(node('summary','Oorspronkelijk concept bekijken'),node('p',r.originalArticle))
        checks.append(old)
      }
    }
  }
  $('live').hidden=false
  $('rating').hidden=r.status!=='done'
  if (r.status==='done') {
    for(const key of ['quickScore','articleScore','note']) $(key).value=r[key] ?? ''
    $('saved').textContent=''
  }
}
async function follow(id) {
  clearTimeout(timer)
  selected=id
  const r=await api('runs/'+id)
  if(r.status==='running'){
    if(follow.id!==id){
      follow.id=id
      follow.base=performance.now()-r.elapsed
    }
    r.elapsed=Math.max(r.elapsed,performance.now()-follow.base)
  }
  if (id!==selected) return
  if(r.status==='running'){
    for(const key of ['question','method','quickModel','writer']) $(key).value=r[key]
    hint()
  }
  for(const key of ['question','method','quickModel','writer']) $(key).disabled=r.status==='running'
  for(const b of $('examples').querySelectorAll('button')) b.disabled=r.status==='running'
  draw(r)
  $('start').disabled=r.status==='running' || !info.ready
  $('start').textContent=r.status==='running'?'Onderzoek loopt…':'Onderzoek starten →'
  if (r.status==='running') {
    timer=setTimeout(()=>follow(id).catch(error),300)
  } else await refresh()
}
function table(container,title,heads,rows) {
  const panel=node('section',null,'panel')
  const scroll=node('div',null,'scroll')
  const table=node('table')
  for (const [index,values] of [heads,...rows].entries()) {
    const tr=node('tr')
    for (const value of values) {
      const cell=node(index?'td':'th')
      cell.append(value ?? '—')
      tr.append(cell)
    }
    table.append(tr)
  }
  scroll.append(table)
  panel.append(node('h2',title),scroll)
  container.replaceChildren(panel)
  return panel
}
function filtered() {
  return runs.filter(r=>!$('filter').value || r.method===$('filter').value)
}
function openRun(r) {
  if ($('start').disabled && info.ready) return error(Error('Een onderzoek loopt. Wacht tot het klaar is om een eerdere meting te openen.'))
  tab(false)
  for(const key of ['question','method','quickModel','writer']) $(key).value=r[key]
  hint()
  follow(r.id).catch(error)
  window.scrollTo(0,0)
}
function historyTable(container,title,list) {
  table(container,title,['Vraag','Profiel','Methode','Eerste tekst¹','Eerste vondst','Kort klaar','Concept klaar','Totaal','Kosten','Kort / artikel','Status'],
    list.map(r=>[button(r.question,()=>openRun(r)),profileName(r),info.methods[r.method],sec(r.firstText),sec(r.firstFact),sec(r.quickReady),sec(r.articleReady),
      sec(r.elapsed),usd(cost(r)),r.quickScore ? r.quickScore+' / '+r.articleScore : '—',statuses[r.status]]))
    .append(node('small','¹ Tijd vanaf de start tot 20 leesbare tekens van het korte antwoord. Klik op een vraag voor de details.'))
}
function average(values) {
  const nums=values.filter(x=>x!=null)
  return nums.length ? nums.reduce((a,b)=>a+b,0)/nums.length : null
}
function reports() {
  const list=filtered()
  const groups=new Map()
  for (const r of list) {
    const key=[profileName(r),info.methods[r.method],model(r.quickModel),model(r.writer)].join(' · ')
    if (!groups.has(key)) groups.set(key,[])
    groups.get(key).push(r)
  }
  const rows=[]
  for(const [key,all] of groups) {
    const done=all.filter(r=>r.status==='done')
    const rated=done.filter(r=>r.quickScore)
    const avg=field=>average(done.map(r=>r[field]))
    const price=average(done.map(cost))
    rows.push([key,done.length+'/'+all.length,sec(avg('firstText')),sec(avg('firstFact')),sec(avg('quickReady')),sec(avg('articleReady')),sec(avg('elapsed')),
      usd(price==null?null:100*price),avg('quickScore')?.toFixed(1),avg('articleScore')?.toFixed(1),rated.length])
  }
  table($('summary'),'Gemiddelden per methode en modelkeuze',
    ['Profiel · methode · kort · artikel','Klaar','Eerste tekst¹','Eerste vondst','Kort klaar','Concept klaar','Totaal','Per 100','Kort /10','Artikel /10','Beoordeeld'],rows)
    .append(node('small','Alleen afgeronde onderzoeken tellen mee voor gemiddelden. De prijs per 100 omvat zoeken, beide antwoorden en eventuele broncontrole. Cijfers komen uit uw beoordelingen.'))
  historyTable($('history'),'Alle metingen',list)
  $('csv').disabled=!list.length
}
async function refresh() {
  runs=await api('runs')
  const {balance:b,capacity:c}=await api('info')
  const euros=x=>x.toLocaleString('nl-NL',{style:'currency',currency:'EUR'})
  $('spending').textContent='Deze week · '+c.weekCount+' van '+c.weekLimit+' aanvragen · $'+b.weekSpent.toFixed(2)+' van $'+b.weekLimit+' incl. 5,5% · '+b.month+' · '+euros(b.spentUsd*b.euroPerCredit)+' van '+euros(b.limitEuro)+
    ' inclusief reserveringen · Rekenkoers '+euros(b.euroPerCredit)+' per dollar'+(b.freeOnly?' · Alleen gratis onderzoek beschikbaar':'')
  reports()
  $('recent').hidden=!runs.length
  historyTable($('recent'),'Recente onderzoeken',runs.slice(0,5))
}
function download() {
  const rows=[['Datum','Vraag','Profiel','Reden','Methode','Status','Kort model','Schrijver','Eerste 20 tekens ms','Eerste vondst ms','Aantal vondsten','Kort klaar ms','Concept klaar ms','Totaal ms','Totaal USD','Cijfer kort','Cijfer artikel','Toelichting','Stap','Model','Start ms','Eindtijd vanaf vraag ms','Eerste tekst na stapstart ms','Duur ms','Tokens in','Tokens uit','Stap USD','Archiefdatum']]
  for(const r of filtered()) for(const s of r.steps) rows.push([r.date,r.question,profileName(r),r.selection?.reason,info.methods[r.method],r.status,
    r.quickModel,r.writer,r.firstText,r.firstFact,r.factCount,r.quickReady,r.articleReady,r.elapsed,cost(r),r.quickScore,r.articleScore,r.note,
    s.name,s.model,s.start,endTime(s),s.first,s.duration,s.input,s.output,s.cost,r.archiveDate])
  const quote=x=>{
    let str=typeof x==='number'?String(x).replace('.',','):String(x??'')
    if (/^\s*[=+@-]/.test(str)) str="'"+str
    return '"'+str.replaceAll('"','""')+'"'
  }
  const a=node('a')
  a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(row=>row.map(quote).join(';')).join('\r\n')],{type:'text/csv'}))
  a.download='hkh-'+($('filter').value||'alle-methoden')+'.csv'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
const hints={
  parallel:'Muse Ember leest in teams van maximaal vier onderzoekers tegelijk. U ziet de vondsten met bronpassages, gevolgd door het artikel. Maximaal negen extra aanroepen voor 300 stukken.',
  direct:'Zoekt met de woorden uit de vraag. Beide modellen krijgen maximaal 16 fragmenten.',
  plan:'Muse Ember vult de zoektermen aan. Beide modellen krijgen maximaal 16 fragmenten.',
  literal:'Zoekt verder op exacte woordgroepen. Het artikel gebruikt maximaal 160 stukken.',
  broad:'Vindt ook losse woorden uit een zoekterm. Zeldzame woorden tellen zwaarder. Maximaal 160 stukken.',
  focused:'Zoekt breed en geeft de eerste treffers voorrang. Maximaal 96 stukken met een kleiner tekstbudget.'
}
const deep=method=>['literal','broad','focused','parallel'].includes(method)
function hint() {
  const method=$('method').value
  $('hint').textContent=hints[method]
  $('extra').hidden=!deep(method)
}
async function init() {
  info=await api('info')
  $('archive').textContent=info.size.toLocaleString('nl-NL')+' stukken · '+date(info.date).split(',')[0]
  for(const [key,label] of Object.entries(info.methods)) {
    for (const id of ['method','filter']) $(id).add(new Option(label,key))
  }
  for(const m of info.models) for(const id of ['quickModel','writer']) $(id).add(new Option(model(m),m))
  $('writer').value='qwen/qwen4-max'
  for(const [label,q] of [['ADO’20',"Wat weet je over ADO'20"],['Oorlog','Wat gebeurde er in Heemskerk tijdens de oorlog?'],
    ['Kermis','Wat zijn leuke feitjes over de Kermis dat niet veel mensen weten'],['Kerklaan','Wie woonden er op de kerklaan']]) {
    $('examples').append(button(label,()=>{ $('question').value=q; $('question').focus() }))
  }
  let customQuick=false,customWriter=false
  $('quickModel').onchange=()=>{customQuick=true}
  $('writer').onchange=()=>{customWriter=true}
  $('method').onchange=()=>{
    const research=deep($('method').value)
    if(!customQuick) $('quickModel').value=research?'meta/muse-ember':'google/gemini-3.8-flash'
    if(!customWriter) $('writer').value=research?'anthropic/claude-haiku-5.5':'qwen/qwen4-max'
    hint()
  }
  $('filter').onchange=reports
  $('csv').onclick=download
  $('askTab').onclick=()=>tab(false)
  $('reportTab').onclick=()=>tab(true)
  $('search').onsubmit=async event=>{
    event.preventDefault()
    $('start').disabled=true
    $('error').hidden=true
    try {
      const data=Object.fromEntries(['question','method','quickModel','writer'].map(k=>[k,$(k).value]))
      const {id}=await api('runs',data)
      await follow(id)
      if(data.method==='parallel') $('live').scrollIntoView({block:'start'})
    } catch(e) { error(e); $('start').disabled=false }
  }
  $('review').onsubmit=async event=>{
    event.preventDefault()
    try {
      await api('review/'+selected,{quickScore:+$('quickScore').value,articleScore:+$('articleScore').value,note:$('note').value})
      $('saved').textContent='Opgeslagen'
      await refresh()
    } catch(e) { error(e) }
  }
  hint()
  $('start').disabled=!info.ready
  if (!info.ready) error(Error('Start de server met OPENROUTER_TOKEN om te zoeken.'))
  await refresh()
  if(info.active) await follow(info.active)
}
init().catch(error)
