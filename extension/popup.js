const store=chrome.storage.local
store.get({enabled:true,alt:false,delay:520}).then(prefs=>{
 for(const [key,val] of Object.entries(prefs)){
  const el=document.getElementById(key)
  if(key==='delay')el.value=val
  else el.checked=val
  el.onchange=()=>store.set({[key]:key==='delay'?Number(el.value):el.checked})
 }
})
async function count(){
 const data=await store.get()
 document.getElementById('count').textContent='· '+Object.keys(data).filter(k=>k.startsWith('saved:')).length
 document.body.classList.toggle('dark',data.theme==='dark')
}
chrome.storage.onChanged.addListener(count)
count()
const health=document.getElementById('health'),repair=document.getElementById('repair')
let generation=0
async function check(){
 const id=++generation
 const prefs=await store.get({enabled:true,alt:false})
 if(id!==generation)return
 repair.hidden=prefs.enabled&&!prefs.alt
 if(!prefs.enabled){health.textContent='Hover definitions are off.';return}
 if(prefs.alt){health.textContent='Hold Alt while hovering, or turn off Alt mode.';return}
 try{
  const item=await chrome.runtime.sendMessage({word:'bank',before:'beside the river ',after:''})
  if(!item?.meaning)throw Error()
 }catch{
  if(id===generation)health.textContent='Dictionary unavailable. Reload Leaf and check the dict folder.'
  return
 }
 try{
  const [tab]=await chrome.tabs.query({active:true,currentWindow:true})
  const state=await chrome.tabs.sendMessage(tab.id,{action:'leaf-status'},{frameId:0})
  if(!state?.ready)throw Error()
  if(id===generation)health.textContent=state.error||'Hover is ready on this tab.'
 }catch{
  if(id===generation)health.textContent='Reader not detected. Refresh the article and check Leaf’s site access. Chrome internal pages and PDFs are unsupported.'
 }
}
repair.onclick=async()=>{
 await store.set({enabled:true,alt:false})
 document.getElementById('enabled').checked=true
 document.getElementById('alt').checked=false
 check()
}
chrome.storage.onChanged.addListener(c=>{if(c.enabled||c.alt)check()})
check()
