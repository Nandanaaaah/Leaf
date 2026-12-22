;(()=>{
const prefs={enabled:true,delay:520,alt:false,theme:"light",lang:"ml",voice:"",capture:true}
let host,root,active,timer,leave,serial=0,ready=false
let lastError='',lastPointer
const sample=location.protocol==='chrome-extension:'&&location.pathname==='/practice.html'
function report(text){
 if(sample){const message=document.getElementById('check');if(message)message.textContent=text}
}
function fail(text,error){
 lastError=text
 report(text)
 console.warn('Leaf',text,error)
 close()
}
chrome.runtime.onMessage.addListener((m,sender,reply)=>{
 if(m.action==='leaf-status')reply({ready,enabled:prefs.enabled,alt:prefs.alt,error:lastError})
})
chrome.storage.local.get(prefs).then(v=>{
 Object.assign(prefs,v)
 ready=true
 if(lastPointer)move(lastPointer)
}).catch(e=>fail('Could not read Leaf settings. Reload Leaf in Chrome.',e))
chrome.storage.onChanged.addListener(changes=>{
 for(const k in prefs)if(changes[k]){prefs[k]=changes[k].newValue;if(k!=='lang'&&k!=='voice')close()}
})
function close(){
 clearTimeout(timer);clearTimeout(leave);serial++
 host?.remove();host=root=active=null
}
function wordAt(x,y){
 const pos=document.caretPositionFromPoint?.(x,y)
 if(pos){
  const found=matchNode(pos.offsetNode,pos.offset,x,y)
  if(found)return found
 }
 const caret=document.caretRangeFromPoint?.(x,y)
 if(caret){
  const found=matchNode(caret.startContainer,caret.startOffset,x,y)
  if(found)return found
 }
 // Avoid a full text scan when the browser has already located whitespace.
 if(pos?.offsetNode?.nodeType===3||caret?.startContainer?.nodeType===3)return
 const target=document.elementFromPoint?.(x,y)
 if(!target||target===document.body||target===document.documentElement)return
 const walker=document.createTreeWalker(target,NodeFilter.SHOW_TEXT)
 let chars=0
 for(let n=0;n<12;n++){
  const node=walker.nextNode()
  if(!node||chars>3000)return
  chars+=node.length
  const bounds=new Range()
  bounds.selectNodeContents(node)
  if(!Array.from(bounds.getClientRects()).some(r=>x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom))continue
  const found=matchNode(node,null,x,y)
  if(found)return found
 }
}
function matchNode(node,offset,x,y){
 if(node?.nodeType!==3||node.parentElement?.isContentEditable||
 node.parentElement?.closest('input,textarea,select,button,[role=textbox],[contenteditable],script,style'))return
 const start=offset===null?0:Math.max(0,offset-65)
 const slice=node.data.slice(start,offset===null?3000:offset+65)
 for(const m of slice.matchAll(/[a-z]+(?:['’-][a-z]+)*/gi)){
  const i=start+m.index,j=i+m[0].length
  if((offset!==null&&(i>offset||j<offset))||j-i>60)continue
  if(/[\p{L}\d_]/u.test((node.data[i-1]||'')+(node.data[j]||'')))continue
  const range=new Range()
  range.setStart(node,i);range.setEnd(node,j)
  for(const r of range.getClientRects()){
   if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom)
    return {node,i,r,word:m[0].toLowerCase().replaceAll('’',"'")}
  }
 }
}
function move(e){
 if(!ready){lastPointer=e;return}
 if(!prefs.enabled||!e.isTrusted||e.pointerType==='touch')return
 if(host&&root.activeElement?.tagName==="SELECT"&&CSS.supports("selector(:open)")&&root.activeElement.matches(":open"))return
 if(host&&e.composedPath().includes(host)){clearTimeout(leave);leave=null;return}
 if(e.buttons||prefs.alt&&!e.altKey&&!host){close();return}
 let hit
 try{hit=wordAt(e.clientX,e.clientY)}catch(err){fail('Leaf could not read the text on this page.',err);return}
 if(hit&&hit.node===active?.node&&hit.i===active.i&&hit.word===active.word){
   clearTimeout(leave);leave=null;return
 }
 if(host){
   clearTimeout(leave);leave=setTimeout(()=>{close();if(hit&&(!prefs.alt||e.altKey))start(hit)},230)
   return
 }
 close()
 if(hit)start(hit)
}
function start(hit,delay=prefs.delay){
 active=hit
 const id=++serial
 timer=setTimeout(async()=>{
  try{
   if(!chrome.runtime?.id||!hit.node.isConnected)return
   const entry=await chrome.runtime.sendMessage({word:hit.word,...nearby(hit)})
   if(serial!==id||!hit.node.isConnected)return
   if(entry?.failure){fail('Dictionary files failed to load. Extract the full Leaf ZIP again.');return}
   if(!entry){active=null;report('No dictionary entry for “'+hit.word+'”. Try bank.');return}
   await show(hit,entry)
   if(serial===id&&host?.isConnected){
    if(sample&&host.getBoundingClientRect){
     const b=host.getBoundingClientRect()
     if(!b.width||!b.height||b.bottom<=0||b.top>=innerHeight){fail('The card is outside the visible area. Scroll to the first example and try again.');return}
    }
    lastError=''
    report('Popup opened for “'+hit.word+'”.')
   }
  }catch(err){if(serial===id)fail('Leaf could not open the card. Reload Leaf and refresh this tab.',err)}
 },delay)
}
window.addEventListener('pointermove',move,true)
if(!window.PointerEvent)window.addEventListener('mousemove',move,true)
document.addEventListener('pointerdown',e=>{if(!e.composedPath().includes(host))close()},true)
document.addEventListener('scroll',e=>{if(!e.composedPath().includes(host))close()},true)
document.addEventListener('keydown',e=>{if(e.key==='Escape')close()},true)
document.documentElement.addEventListener('pointerleave',()=>{if(root?.activeElement?.tagName!=='SELECT')close()})
window.addEventListener('resize',close)
function nearby({node,i,word}){
 const block=node.parentElement.closest('p,li,h1,h2,h3,h4,h5,h6,blockquote,td,th,figcaption,div,section,article,body')||node.parentElement
 function part(back){
  const walk=document.createTreeWalker(block,NodeFilter.SHOW_TEXT)
  walk.currentNode=node
  let text=back?node.data.slice(Math.max(0,i-300),i):node.data.slice(i+word.length,i+word.length+300)
  for(let n=0;n<18&&text.length<300&&!/[.!?;\n]/.test(text);n++){
   const t=back?walk.previousNode():walk.nextNode()
   if(!t||t.parentElement.closest('script,style,textarea,select,[contenteditable],[hidden],[aria-hidden=true]'))break
   text=back?t.data.slice(-300)+text:text+t.data.slice(0,300)
  }
  const parts=text.split(/[.!?;\n]/)
  return back?parts.at(-1).slice(-300):parts[0].slice(0,300)
 }
 return {before:part(true),after:part(false)}
}
const css=`
:host{all:initial;position:fixed!important;display:block!important;z-index:2147483647!important;width:min(290px,calc(100vw - 16px))!important;direction:ltr;color-scheme:light}
*{box-sizing:border-box}
article{--bg:#f6f6f2;--ink:#282d25;--quiet:#545e4b;--line:#c2c5bb;--strip:#e5e8df;color:var(--ink);background:var(--bg);border:1px solid var(--ink);box-shadow:3px 3px 0 #0001;font:15px/1.45 Arial,sans-serif;overflow:auto;overscroll-behavior:contain;overflow-wrap:anywhere;max-height:calc(100vh - 16px)}
.dark{--bg:#20231f;--ink:#eef1e9;--quiet:#c2cbb6;--line:#52594b;--strip:#31382c;color-scheme:dark}
header,.bar,footer{display:flex;align-items:center;gap:8px;padding:10px 12px}
header{border-bottom:1px solid var(--line)}
strong{font:bold 22px/1.1 monospace;letter-spacing:-1px;min-width:0}
small,label,em{font:10px monospace;letter-spacing:1px;color:var(--quiet);text-transform:uppercase}
small{border:1px solid var(--line);padding:3px;letter-spacing:0}
label{display:block;margin-bottom:7px}
main{padding:13px 12px}
button,select{font:12px monospace;background:transparent;border:0;color:inherit;cursor:pointer;padding:3px}
button{display:grid;place-items:center}
button:hover,button[aria-pressed=true]{background:var(--strip)}
button:focus-visible,select:focus-visible{outline:2px solid var(--quiet)}
#save{margin-left:auto}
#save[aria-pressed=true] svg{fill:currentColor}
svg{width:17px;height:18px;stroke:currentColor;fill:none;stroke-width:1.7}
.bar{background:var(--strip);width:100%;border-block:1px solid var(--line);justify-content:space-between;font-size:13px}
.bar:hover{color:var(--quiet)}
.bar svg{width:14px;fill:currentColor}
.wave{display:flex;gap:2px;align-items:center;height:19px}
i{width:2px;background:var(--quiet)}
.play i{animation:pulse .4s infinite alternate}
@keyframes pulse{to{transform:scaleY(.22)}}
@media(prefers-reduced-motion:reduce){.play i{animation:none}}
footer{justify-content:space-between}
footer label{margin:0}
select{max-width:55%;border:1px solid var(--quiet);padding:4px;background:var(--bg);font-size:11px}
output{display:block;padding:0 12px 11px;line-height:1.55}
output:empty{display:none}
 .translation-note{font:11px/1.4 Arial,sans-serif;color:var(--quiet);margin:4px 0}
output button{font:13px Arial;text-decoration:underline;padding:0}
`
async function show(hit,entry){
 const item={lemma:entry.lemma,meaning:entry.meaning}
 const key=LeafTools.key(item),old='saved:'+entry.lemma
 const id=serial
 const data=await chrome.storage.local.get([key,old]).catch(()=>({}))
 if(id!==serial||!hit.node.isConnected)return
 let existing=[key,old].filter(k=>data[k]?.meaning===item.meaning)


 const {word,r}=hit
 host=document.createElement('leaf-reader-card')
 const el=host
 root=el.attachShadow({mode:'closed'})
 const shadow=root
 const $=s=>shadow.querySelector(s)
 function add(parent,tag,attrs={},text=''){
  const e=tag==='svg'||tag==='path'?document.createElementNS('http://www.w3.org/2000/svg',tag):document.createElement(tag)
  for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v)
  if(text)e.textContent=text
  parent.append(e)
  return e
 }
 function icon(parent,attrs,path,viewBox='0 0 24 24'){
  const b=add(parent,'button',{type:'button',...attrs})
  add(add(b,'svg',{viewBox}),'path',{d:path})
  return b
 }
 add(shadow,'style',{},css)
 const box=add(shadow,'article',{role:'dialog','aria-label':'Leaf'})
 const header=add(box,'header')
 add(header,'strong');add(header,'small')
 icon(header,{id:'save','aria-label':'Save meaning'},'M6 3h12v18l-6-4-6 4z')
 icon(header,{id:'close','aria-label':'Close'},'M5 5l14 14M19 5L5 19')
 const main=add(box,'main')
 add(main,'label');add(main,'div')
 const audio=icon(box,{class:'bar','aria-label':'Play pronunciation'},'M3 3v12l10-6z','0 0 16 18')
 add(audio,'span');add(audio,'span',{class:'wave'});add(audio,'em',{},'Female')
 const footer=add(box,'footer')
 add(footer,'label',{for:'lang'},'Translate');add(footer,'select',{id:'lang'})
 add(box,'output',{'aria-live':'polite'})
 if(prefs.voice)$('em').textContent='Voice'
 const article=$('article'),bar=$('.bar'),out=$('output'),sel=$('select'),save=$('#save')
 article.classList.toggle('dark',prefs.theme==='dark')
 $('strong').textContent=word
 $('small').textContent=entry.pos
 $('main label').textContent=entry.confident?'In this sentence':'Possible meaning'
 $('main div').textContent=entry.meaning
 $('#close').onclick=close
 $('.bar span').textContent=entry.ipa&&entry.lemma===word?'/'+entry.ipa+'/':'Listen'
 for(const [j,h] of [4,8,13,6,16,19,11,5,9,14,7,4,13,18,12,5,8,14,10,6,3].entries()){
  const line=document.createElement('i')
  line.style.cssText='height:'+h+'px;animation-delay:-'+(j%6)*.07+'s'
  $('.wave').append(line)
 }
 function settings(text){
  const link=document.createElement('button');link.textContent=text+' ↗'
  link.onclick=()=>chrome.runtime.sendMessage({action:'settings'})
  out.replaceChildren(link)
 }
 bar.onclick=async()=>{
  if(bar.disabled)return
  let v=LeafTools.choose(LeafTools.voices(),prefs.voice)
  if(!v){await new Promise(resolve=>setTimeout(resolve,350));v=LeafTools.choose(LeafTools.voices(),prefs.voice)}
  if(!v){settings('Choose an English voice');return}
  const speech=new SpeechSynthesisUtterance(word)
  if(prefs.voice)$('em').textContent='Voice';speech.voice=v;speech.lang=v.lang;speech.rate=.85
  bar.disabled=true;bar.classList.add('play')
  const finish=()=>{bar.disabled=false;bar.classList.remove('play')}
  speech.onend=finish
  speech.onerror=()=>{finish();settings('Voice unavailable · change voice')}
  speechSynthesis.speak(speech)
  setTimeout(finish,5000)
 }
 function update(){
  save.setAttribute('aria-pressed',String(!!existing.length))
  save.title=existing.length?'Remove saved meaning':'Save meaning'
  save.setAttribute('aria-label',save.title)
  save.disabled=false
 }
 update()
 save.onclick=async()=>{
  save.disabled=true
  try{
   if(existing.length){await chrome.storage.local.remove(existing);existing=[]}
   else{
    const extra={pos:entry.pos}
    if(entry.ipa&&entry.lemma===word)extra.ipa=entry.ipa
    if(entry.ml)extra.ml=entry.ml
    if(entry.single)extra.single=true
    const snapshot=currentTranslation
    if(prefs.capture){
     const {before,after}=nearby(hit)
     extra.form=hit.node.data.slice(hit.i,hit.i+word.length)
     extra.sentence=(before+extra.form+after).trim().replace(/\s+/g,' ')
     extra.source=location.protocol==='chrome-extension:'?'Leaf reading sample':location.hostname
    }
    const record={...item,...extra,time:Date.now()}
    if(snapshot?.text)Object.assign(record,{translation:snapshot.text,lang:snapshot.lang,translationKind:snapshot.kind||"meaning"})
    await chrome.storage.local.set({[key]:record})
    existing=[key]
    if(snapshot){
     snapshot.request.then(async result=>{
      if(!result?.text)return
      const fresh=(await chrome.storage.local.get(key))[key]
      if(fresh?.time===record.time)await chrome.storage.local.set({[key]:{...fresh,translation:result.text,lang:snapshot.lang,translationKind:result.kind||"meaning"}})
     }).catch(()=>{})
    }
   }
  }catch{out.textContent='Could not update bookmarks.'}
  update()

 }
 LeafTools.options(sel,prefs.lang)
 let job=0,currentTranslation=null
 async function translate(){
  const id=++job,lang=sel.value
  out.textContent=''
  currentTranslation=null
  if(lang==='off')return
  out.textContent='…'
  const request=chrome.runtime.sendMessage({action:'translate',lang,entry}).catch(()=>null)
  const snapshot=currentTranslation={lang,request}
  function render(result,loading=false){
   if(job!==id||!el.isConnected)return
   out.replaceChildren()
   if(result?.text){
    const text=document.createElement('div');text.dir='auto';text.lang=lang;text.textContent=result.text
    if(result.kind==='alternatives'){
     const label=document.createElement('div');label.textContent=result.source==='Olam'?'Dictionary alternatives · Olam':'Dictionary alternatives';label.className='translation-note';out.append(label)
    }
    out.append(text)
   }
   if(loading){
    const note=document.createElement('div');note.textContent='Checking translation…';note.className='translation-note';out.append(note)
    return
   }
   if(!result?.text&&!result?.setup&&!result?.error)result={error:'Translation unavailable.'}
   if(result?.error){
    const alert=document.createElement('div');alert.className='translation-note';alert.textContent=result.error
    out.append(alert)
    const retry=document.createElement('button');retry.textContent='Retry';retry.onclick=translate;out.append(retry)
   }
   if(result?.setup){
    const link=document.createElement('button');link.textContent='Enable online translation ↗';link.onclick=()=>chrome.runtime.sendMessage({action:'settings'});out.append(link)
   }
   if(result?.error||result?.setup){
    const link=document.createElement('button')
    link.textContent='Open in Google Translate ↗';link.title='Opens the English definition in Google Translate (external)'
    link.onclick=()=>chrome.runtime.sendMessage({action:'translation-page',lang,meaning:entry.meaning})
    out.append(link)
   }
  }
  let done=false
  chrome.runtime.sendMessage({action:'translate',lang,entry,localOnly:true}).then(local=>{
   if(!done&&local?.text){
    snapshot.text=local.text;snapshot.kind=local.kind
    render(local,true)
   }
  }).catch(()=>{})
  const result=await request
  done=true
  snapshot.text=result?.text||snapshot.text;snapshot.kind=result?.kind||snapshot.kind
  render(result||{text:snapshot.text,kind:snapshot.kind,error:'Translation unavailable.'})

 }
 sel.onchange=()=>{prefs.lang=sel.value;chrome.storage.local.set({lang:sel.value});translate()}
 for(const [property,value] of Object.entries({position:'fixed',display:'block',visibility:'visible',opacity:'1','z-index':'2147483647',width:'min(290px, calc(100vw - 16px))','pointer-events':'auto'}))el.style.setProperty(property,value,'important')
 document.documentElement.append(el)
 el.addEventListener('pointerenter',()=>{clearTimeout(leave);leave=null})
 const below=innerHeight-r.bottom-14,above=r.top-14
 const down=below>=255||below>=above
 article.style.maxHeight=Math.max(0,down?below:above)+'px'
 el.style.setProperty('left',Math.max(8,Math.min(innerWidth-el.offsetWidth-8,r.left+r.width/2-el.offsetWidth/2))+'px','important')
 el.style.setProperty(down?'top':'bottom',(down?r.bottom+6:innerHeight-r.top+6)+'px','important')
 translate()
}
// Keyboard lookup also works when caret hit testing misses a word.
document.addEventListener('keydown',e=>{
 if(!e.altKey||e.code!=='KeyL'||e.repeat||!prefs.enabled||!e.isTrusted)return
 const selection=window.getSelection()
 if(!selection?.rangeCount||selection.isCollapsed)return
 const range=selection.getRangeAt(0)
 const node=range.startContainer
 if(node!==range.endContainer||node.nodeType!==3||!node.parentElement||
 node.parentElement.isContentEditable||node.parentElement.closest('textarea,input,button,select,[role=textbox],[contenteditable]'))return
 const text=range.toString(),word=text.trim().toLowerCase().replaceAll('’',"'")
 if(!/^[a-z][a-z'-]{0,59}$/.test(word))return
 e.preventDefault()
 close()
 start({node,i:range.startOffset+text.search(/\S/),word,r:range.getBoundingClientRect()},0)
},true)
if(sample){
 const button=document.getElementById('try')
 button.onclick=()=>{
  close()
  const mark=document.querySelector('mark')
  const node=mark.firstChild
  const range=new Range()
  range.selectNodeContents(node)
  const r=range.getBoundingClientRect()
  report('Testing the dictionary and popup…')
  start({node,i:0,word:'bank',r},0)
 }
}
})()
