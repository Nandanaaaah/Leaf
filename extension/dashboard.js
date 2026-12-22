;(()=>{
 const $=id=>document.getElementById(id),store=chrome.storage.local
 let rows=[],featured='',limit=40,voice='',sequence=0
 function node(type,text,cls){
  const el=document.createElement(type)
  if(text)el.textContent=text
  if(cls)el.className=cls
  return el
 }
 function display(v){return v.form||v.lemma}
 function details([key,v],hero){
  const wrap=node('div','','definition'),line=node('div','','audio')
  if(hero)line.append(node('h1',display(v)))
  if(v.ipa)line.append(node('span','/'+v.ipa+'/','ipa'))
  const audio=node('button','▶ Listen'),message=node('span','','warning')
  message.setAttribute('role','status')
  audio.onclick=()=>{
   const choice=LeafTools.choose(LeafTools.voices(),voice)
   if(!choice){message.textContent='Choose an English voice in Settings.';return}
   const u=new SpeechSynthesisUtterance(display(v))
   u.voice=choice;u.lang=choice.lang;u.rate=.85
   message.textContent=''
   u.onerror=()=>{message.textContent='Voice unavailable. Check Settings.'}
   speechSynthesis.speak(u)
  }
  line.append(audio)
  wrap.append(line,message)
  if(hero)wrap.append(node('p',v.meaning))
  if(v.translation){
   if(v.translationKind==='alternatives')wrap.append(node('small','Dictionary alternatives'))
   const t=node('p',v.translation,'translation')
   t.dir='auto';t.lang=v.lang||'';wrap.append(t)
  }
  if(v.sentence)wrap.append(node('blockquote',v.sentence))
  if(!hero){
   const foot=node('div','','line')
   const remove=node('button','Remove')
   remove.onclick=async()=>{
    if(confirm('Remove this saved meaning of “'+display(v)+'”?'))await store.remove(key)
   }
   foot.append(node('small',[v.source,v.time?new Date(v.time).toLocaleDateString():null].filter(Boolean).join(' · ')),remove)
   wrap.append(foot)
  }
  return wrap
 }
 function spotlight(other=false){
  if(!rows.length){featured='';$('spot').replaceChildren();return}
  let row=rows.find(([k])=>k===featured)
  if(!row||other){
   const pool=rows.length>1?rows.filter(([k])=>k!==featured):rows
   row=pool[Math.floor(Math.random()*pool.length)]
  }
  featured=row[0]
  $('spot').replaceChildren(details(row,true))
  $('shuffle').hidden=rows.length<2
 }
 function render(){
  const q=$('search').value.trim().toLowerCase()
  const filtered=rows.filter(([,v])=>[v.lemma,v.form,v.meaning,v.translation,v.sentence,v.source].join(' ').toLowerCase().includes(q))
  const entries=filtered.slice(0,limit).map(row=>{
   const v=row[1],line=node('details'),summary=node('summary')
   summary.append(node('b',display(v)),node('span',v.meaning))
   line.append(summary,details(row,false))
   return line
  })
  $('words').replaceChildren(...entries)
  if(!entries.length)$('words').textContent='No matches. Try a different word.'
  $('more').hidden=filtered.length<=limit
  $('feature').hidden=!!q||!rows.length
 }
 async function refresh(){
  const n=++sequence
  const data=await store.get()
  if(n!==sequence)return
  document.body.classList.toggle('dark',data.theme==='dark')
  voice=data.voice||''
  rows=LeafBackup.entries(data).sort((a,b)=>(b[1].time||0)-(a[1].time||0))
  $('count').textContent=rows.length+' saved'
  $('empty').hidden=!!rows.length
  $('collection').hidden=!rows.length
  spotlight();render()
 }
 $('search').oninput=()=>{limit=40;render()}
 $('more').onclick=()=>{limit+=40;render()}
 $('shuffle').onclick=()=>spotlight(true)
 chrome.storage.onChanged.addListener(changes=>{
  if(Object.keys(changes).some(k=>k.startsWith('saved:')||k==='theme'||k==='voice'))refresh()
 })
 LeafTools.voices()
 refresh()
})()
