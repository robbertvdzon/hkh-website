const examples=["Wat weet je over ADO'20","Wat gebeurde er in Heemskerk tijdens de oorlog?","Wat zijn leuke feitjes over de kermis die weinig mensen kennen?","Wie woonden er op de Kerklaan?"]
const page=id=>'/archief?id='+encodeURIComponent(id)
const submit=$('search').querySelector('button')
let lastArticle='', lastQuick='', sourceKey='', numbers=new Set(), paused=false, factIndex=0, facts=[], factTimer, reviewStart=null

async function request(path,data){
  const res=await fetch('/api/'+path,data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{})
  if(!res.ok) throw Error(res.status===429?'De dag- of weeklimiet is bereikt. U kunt eerdere artikelen blijven lezen.':
    res.status===402?'Er is onvoldoende week- of maandbudget voor een verdieping.':res.status===409?'Er loopt al een onderzoek.':res.status===404?'Dit onderzoek is niet gevonden.':'Het archief is tijdelijk niet bereikbaar.')
  return res.json()
}
function error(e){
  $('error').textContent=e.message
  $('error').hidden=false
}
const busyMessage='Het is druk in het archief. Daarom gebruiken we voor deze vraag een goedkoper AI-model. Vanaf middernacht geldt het gewone dagbudget weer.'
const monthMessage='Het maandbudget voor betaalde AI is bereikt of bijna op. We gebruiken nu een gratis model. Bij drukte kan dit langer duren.'
const notices={
  daggrens:busyMessage,
  maandgrens:monthMessage,
  weekbudget:'Het weekbudget is bereikt of bijna op. We gebruiken nu het gratis model.',
  weeklimiet:'De weeklimiet is bereikt. U kunt vanaf maandag weer een nieuwe vraag stellen.',
  daglimiet:'De beschikbare vragen voor vandaag zijn op. U kunt eerdere artikelen blijven lezen.'
}
function notice(profile,reason){
  if(notices[reason])return notices[reason]
  if(reason==='quotum')return profile==='budget'?'De gewone vragen zijn op. We gebruiken nu het goedkopere budgetmodel.':'De betaalde vragen zijn op. We gebruiken nu het gratis model.'
  return ''
}
const descriptions={
  gratis:'Geen AI-kosten. Compact onderzoek met een dagelijkse gebruikslimiet.',
  medewerkers:'Extra aandacht voor diepgang. Duurder en mogelijk langzamer.',
  gebruikers:'De gebruikelijke balans tussen snelheid en diepgang.',
  budget:'Goedkoper model met een kleinere selectie bij veel bronnen.'
}
let manual=false
function profileChoices(info){
  $('profiles').hidden=false
  const c=info.capacity
  $('day').textContent='Vandaag beschikbaar in deze browser · '+c.left.gebruikers+' gewoon · '+c.left.budget+' budget · '+c.left.gratis+' gratis'
  if(!$('choices').querySelector('input')){
    for(const [key,set] of Object.entries(info.profiles)){
      const label=node('label')
      const radio=node('input')
      radio.type='radio'
      radio.name='profile'
      radio.value=key
      radio.onchange=()=>{
        manual=true
        $('busyBudget').hidden=true
      }
      label.append(radio,node('strong',set.label),node('small',descriptions[key]),node('small','Artikel · '+set.writer.split('/')[1]))
      $('choices').append(label)
    }
  }
  for(const radio of $('choices').querySelectorAll('input')){
    radio.disabled=!c.left[radio.value==='medewerkers'?'gebruikers':radio.value]
    if(radio.disabled&&radio.checked)manual=false
  }
  if(!manual)for(const radio of $('choices').querySelectorAll('input'))radio.checked=radio.value===c.next
  const message=notice(c.next,c.reason)
  $('busyBudget').hidden=manual||!message
  $('busyBudget').textContent=message
}
async function availability(){
  const info=await request('info')
  profileChoices(info)
  $('busy').hidden=!info.active
  submit.disabled=!!info.active||!info.ready||!info.capacity.next
  if(info.active){
    $('follow').href=page(info.active)
    setTimeout(()=>availability().catch(error),2000)
  }else if(!info.ready) error(Error('Het archief kan nu geen nieuwe vragen beantwoorden.'))
}
for(const [i,b] of [...$('examples').querySelectorAll('button')].entries()){
  b.onclick=()=>{$('question').value=examples[i];$('question').focus()}
}
$('search').onsubmit=async e=>{
  e.preventDefault()
  const question=$('question').value.trim()
  if(question.length<2)return error(Error('Vul een vraag in.'))
  submit.disabled=true
  $('error').hidden=true
  try{
    const profile=manual?$('choices').querySelector(':checked').value:undefined
    const {id}=await request('questions',{question,profile})
    location.assign(page(id))
  }catch(e){error(e);availability().catch(error)}
}
$('pause').onclick=()=>{
  paused=!paused
  $('pause').textContent=paused?'Hervatten':'Pauzeren'
}
$('result').addEventListener('click',e=>{
  if(e.target.closest('a[href^="#bron"]'))$('references').open=true
},true)

function sources(r){
  const key=r.sources.length+'-'+r.selectionReady
  if(key===sourceKey)return false
  sourceKey=key
  numbers=new Set(r.sources.map(s=>s.number))
  $('references').hidden=!numbers.size
  $('count').textContent='Geraadpleegde bronnen ('+numbers.size+')'
  const open=new Set([...$('sources').querySelectorAll('details[open]')].map(d=>d.id))
  $('sources').replaceChildren(...r.sources.map(s=>{
    const d=node('details')
    d.id='bron'+s.number
    d.open=open.has(d.id)
    const link=node('a','Bekijk in het archief ↗')
    link.href='https://hkh.vdzonsoftware.nl/archief/#/objecten/'+s.id.split('/').map(encodeURIComponent).join('/')
    link.target='_blank'
    link.rel='noopener'
    d.append(node('summary','['+s.number+'] '+s.title),node('small',[s.id,s.year].filter(Boolean).join(' · ')),node('p',s.excerpt),link)
    return d
  }))
  return true
}
function firstSentence(text){
  // Older saved answers can contain several sentences and citations after the full stop.
  return text.trim().split(/(?<=[.!?](?:\s*\[\d+\])*)\s+(?=[A-ZÀ-Ž0-9‘“])/u,1)[0]
}
function nextFact(){
  if(paused||!facts.length)return
  const f=facts[factIndex%facts.length]
  factIndex=(factIndex%facts.length)+1
  $('fact').replaceChildren(f.text+' ',factLink(f))
}
function discoveries(r,running){
  facts=r.facts||[]
  const visible=running && facts.length>0 && !/\p{L}/u.test(r.article)
  $('discovery').hidden=!visible
  if(visible && !factTimer){
    nextFact()
    factTimer=setInterval(nextFact,500)
  }else if(!visible && factTimer){
    clearInterval(factTimer)
    factTimer=null
  }
}
function reviewClock(){
  if(reviewStart!=null)$('reviewTime').textContent=Math.floor((performance.now()-reviewStart)/1000)+' s bezig'
}
function reviewStatus(r,visible){
  $('reviewProgress').hidden=!visible
  if(!visible)return ''
  const step=r.steps.find(s=>s.name==='Broncontrole')
  if(step && reviewStart==null) reviewStart=performance.now()-Math.max(0,r.elapsed-step.start)
  reviewClock()
  if(r.proposalsToVerify)return 'We toetsen '+r.proposalsToVerify+(r.proposalsToVerify===1?' voorgestelde wijziging':' voorgestelde wijzigingen')+' aan de bronpassages.'
  if(r.findings)return 'We verwerken de uitkomst van de broncontrole.'
  if(!step)return 'We verzamelen de bronverwijzingen en fotobeschrijvingen.'
  if(step.first!=null)return 'We verwerken de bevindingen uit de vergelijking met de bronnen.'
  return r.reviewSources?'We vergelijken de tekst met '+r.reviewSources+(r.reviewSources===1?' aangehaalde bron.':' aangehaalde bronnen.'):'We vergelijken de tekst met de bronnen.'
}
async function depthOption(r){
  const button=$('deepen')
  const note=$('allowance')
  const path='deepen/'+r.id
  const d=await request(path)
  $('depth').hidden=false
  if(d.existing){
    $('depthText').textContent='Er is al een uitgebreider artikel beschikbaar. U kunt het opnieuw lezen zonder uw daglimiet te gebruiken.'
    button.textContent='Lees de verdieping →'
    button.onclick=()=>location.assign(page(d.existing))
    return
  }
  button.disabled=!d.enabled||!d.remaining
  note.textContent=!d.enabled?'Verdieping is tijdelijk niet beschikbaar binnen het week- of maandbudget.':
    !d.remaining?'De dag- of weeklimiet voor verdiepingen is bereikt.':
    'Vandaag nog '+d.remaining+' van '+d.limit+' verdiepingen in deze browser.'
  button.onclick=async()=>{
    button.disabled=true
    note.textContent='Het vervolgonderzoek wordt gestart…'
    try {
      const result=await request(path,{})
      location.assign(page(result.id))
    }catch(e){
      button.disabled=false
      note.textContent=e.message
    }
  }
}
function followUpOption(r){
  const field=$('nextQuestion')
  const form=$('askMore')
  const button=form.querySelector('button')
  const note=$('followStatus')
  const suggestions=$('suggestions')
  $('followUp').hidden=false
  const headings=Array.from(r.article.matchAll(/^#{1,3} +(.+)$/gm),m=>m[1].replace(/[*#]|\[[0-9, ]+\]/g,'').trim())
  const options=r.suggestions?.length?r.suggestions:
    [...new Set(headings)].filter(t=>t.length>3&&t.length<100).slice(0,3).map(t=>'Kunt u meer vertellen over ‘'+t+'’?' )
  if(!options.length)options.push('Welke andere bronnen vertellen iets over dit onderwerp?')
  for(const question of options){
    const suggestion=document.createElement('button')
    suggestion.textContent=question
    suggestion.onclick=()=>{field.value=question;field.focus()}
    suggestions.append(suggestion)
  }
  form.onsubmit=async e=>{
    e.preventDefault()
    if(button.disabled)return
    const question=field.value.trim()
    if(question.length<2){note.textContent='Vul een vervolgvraag in.';return}
    button.disabled=true
    note.textContent='Uw vervolgvraag wordt gestart…'
    try{
      const result=await request('questions',{question,followUpTo:r.id})
      location.assign(page(result.id))
    }catch(err){
      button.disabled=false
      note.textContent=err.message
    }
  }
}
function show(r){
  if(r.followUpTo){
    $('return').hidden=false
    $('original').href=page(r.followUpTo)
    $('original').textContent='← Terug naar het vorige antwoord'
  }
  if(r.resolvedQuestion && r.question!==r.resolvedQuestion){
    $('context').hidden=false
    $('context').textContent='Onderzocht als: '+r.resolvedQuestion
  }
  if(r.parentId){
    $('brief').hidden=true
    $('return').hidden=false
    $('original').href=page(r.parentId)
    $('storyTitle').textContent='Verdiepend artikel'
  }
  const budget=r.selection?.profile==='budget'
  const free=r.selection?.profile==='gratis'
  const partial=!free&&r.selection&&r.steps.some(s=>s.model?.endsWith(':free'))
  $('profileNotice').hidden=!budget&&!free&&!partial
  if(r.selection)$('result').querySelector('.label').textContent=(r.followUpTo?'Uw vervolgvraag · ':'Uw vraag · ')+r.modelSet.label
  $('profileNotice').textContent=partial?'Vanwege het beschikbare budget zijn enkele stappen gratis uitgevoerd.':
    notice(r.selection?.profile,r.selection?.reason)||(free?'Voor deze vraag gebruiken we een gratis AI-model met een kleinere selectie van bronnen.':'Voor dit onderzoek is het goedkopere budgetprofiel gekozen.')
  $('result').hidden=false
  $('title').textContent=r.question
  const running=r.status==='running'
  const changed=sources(r)
  const quick=firstSentence(r.quick)
  if(quick && (changed||quick!==lastQuick)){
    answer('quick',quick,numbers,r.sources)
    lastQuick=quick
  }else if(!quick) $('quick').textContent=running?'We zoeken een eerste antwoord…':'Geen kort antwoord beschikbaar.'
  const phase=r.articleReady!=null?2:r.steps.some(s=>s.name==='Artikel')?1:0
  $('progress').hidden=!running
  Array.from($('track').children).forEach((el,i)=>el.className=i===phase?'active':i<phase?'done':'')
  const heading=Array.from(r.article.matchAll(/^#{1,3} (.+)\n/gm)).at(-1)?.[1]
  const status=[
    r.followUpTo&&!r.resolvedQuestion?'We lezen uw vraag in de context van het vorige antwoord.':r.workers>1?'We vergelijken de gevonden bronnen voor uw artikel.':'We zoeken in documenten, verhalen en foto’s.',
    !r.article?'We bereiden de eerste alinea voor. Het artikel verschijnt hier vanzelf.':
      heading?'Nu aan het schrijven · '+heading:'We schrijven het artikel. U kunt hieronder al meelezen.',
    reviewStatus(r,running&&phase===2)
  ][phase]
  if($('state').textContent!==status)$('state').textContent=status
  discoveries(r,running)
  if(r.article&&(changed||lastArticle!==r.article)){
    answer('article',r.article,numbers,r.sources)
    lastArticle=r.article
  }
  $('end').hidden=running
  $('end').textContent=r.status==='empty'?'Geen passende bronnen gevonden. Probeer een andere vraag.':
    r.status==='error'&&free?'Het gratis onderzoek kon niet worden afgerond. Probeer het later opnieuw. Er is geen betaald model ingezet.':
    r.status==='error'?'Het onderzoek is onderbroken. De getoonde tekst kan onvolledig zijn.':
    r.warnings?.some(w=>w.includes('Correctiecontrole mislukt'))?'De laatste controle kon niet worden afgerond. Het concept is ongewijzigd.':
    r.findings?.length && r.findings.some(f=>!f.correctie)?'Onderzoek afgerond. Bij de broncontrole bleven enkele punten onzeker.':'Onderzoek afgerond.'
}
async function follow(id){
  try{
    const r=await request('runs/'+id)
    $('error').hidden=true
    show(r)
    if(r.status==='done'&&r.article){
      followUpOption(r)
      if(!r.parentId)depthOption(r).catch(error)
    }
    if(r.status==='running')setTimeout(()=>follow(id),300)
  }catch(e){
    error(e)
    if($('result').hidden)return
    $('state').textContent='Verbinding verbroken. We proberen het opnieuw…'
    setTimeout(()=>follow(id),3000)
  }
}
const id=new URLSearchParams(location.search).get('id')
if(id&&/^[a-f0-9-]{36}$/.test(id)){
  $('home').hidden=true
  $('again').hidden=false
  follow(id)
 }else {
  submit.disabled=true
  availability().catch(error)
}
