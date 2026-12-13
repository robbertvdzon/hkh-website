const $ = id => document.getElementById(id)
const node = (tag, text, cls) => {
  const el = document.createElement(tag)
  if (text != null) el.textContent = text
  if (cls) el.className = cls
  return el
}
function archivePhoto(source) {
  const ident=source.id.split('/')[1]
  const figure=node('figure')
  figure.dataset.photo=source.id
  const link=node('a')
  link.href='https://hkh.vdzonsoftware.nl/archief/#/objecten/'+source.id
  link.target='_blank'
  link.rel='noopener noreferrer'
  const img=node('img')
  img.alt=source.title || 'Beeldbank '+ident
  img.loading='lazy'
  img.referrerPolicy='no-referrer'
  img.onerror=()=>link.replaceChildren(node('small','Foto niet geladen · Open in de beeldbank ↗'))
  const url='https://www.historischekringheemskerk.nl/beeldbank/large/'+ident+'.jpg'
  img.src='https://hkh.vdzonsoftware.nl/api/collection-media/'+btoa(url).replace(/=+$/,'').replaceAll('+','-').replaceAll('/','_')
  link.append(img)
  const caption=node('figcaption')
  caption.append(node('strong',source.title),document.createTextNode(' · '+[source.year,'Beeldbank '+ident].filter(Boolean).join(' · ')+' · '),factLink(source))
  figure.append(link,caption)
  return figure
}
function answer(id, value, numbers, sources) {
  const target=$(id)
  const existing=new Map(Array.from(target.querySelectorAll('figure'),f=>[f.dataset.photo,f]))
  target.replaceChildren()
  if (!value) {
    target.append(node('small','Nog geen tekst beschikbaar.'))
    return
  }
  const shown=new Set()
  for(const block of value.split(/(^[ \t]*\**foto[ \t]*:?[ \t]*\[?\d+\]?\**[ .\t]*$)/gim)){
    const marker=block.match(/^[ \t]*\**foto[ \t]*:?[ \t]*\[?(\d+)\]?\**[ .\t]*$/i)
    if(marker && id==='article'){
      const source=sources.find(s=>s.number===Number(marker[1]))
      if(source && /^beeldbank\/\d+$/.test(source.id)){
        if(!shown.has(source.id)) target.append(existing.get(source.id)||archivePhoto(source))
        shown.add(source.id)
        continue
      }
    }
    appendText(target,block,numbers)
  }
}
function appendText(target,value,numbers){
  const linked = value.replace(/^Foto\s+(\d+)\s*$/gim,'Foto [$1]').replace(/\[(\d+(?:\s*,\s*\d+)+)\]/g, (_,numbers)=>
    numbers.split(',').map(n=>'['+n.trim()+']').join(' '))
  for (const piece of linked.split(/(\[\d+\])/)) {
    const n = Number(piece.slice(1,-1))
    if (/^\[\d+\]$/.test(piece) && numbers.has(n)) {
      const link=node('a',piece)
      link.href='#bron'+n
      link.onclick=()=>{ $('bron'+n).open=true }
      target.append(link)
    } else {
      for(const line of piece.split(/(^#{1,3} .*?$)/gm)) {
        if(/^#{1,3} /.test(line)) target.append(node('h3',line.replace(/^#+ /,'')))
        else target.append(line)
      }
    }
  }
}
function factLink(fact) {
  const link=node('a','Bron ['+fact.number+']')
  link.href='#bron'+fact.number
  link.onclick=()=>{ const target=$('bron'+fact.number); if(target) target.open=true }
  return link
}
