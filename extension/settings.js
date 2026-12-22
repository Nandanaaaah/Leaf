const $=id=>document.getElementById(id),store=chrome.storage.local;
const permission={origins:['https://api.mymemory.translated.net/*']}
async function refresh(){
 const enabled=(await store.get("onlineV3")).onlineV3 && await chrome.permissions.contains(permission)
 $('translate').textContent=enabled?'Disable online translation':'Enable online translation'
 $('translate').dataset.enabled=String(enabled)
}
$('translate').onclick=async()=>{
 try{
  if($('translate').dataset.enabled==='true'){await store.set({onlineV3:false});await chrome.permissions.remove(permission)}
  else if(!await chrome.permissions.request(permission))$('status').textContent='Permission declined. Offline translations remain available.'
  else {await store.set({onlineV3:true});$('status').textContent='Online translation enabled.'}
  await refresh()
 }catch{$('status').textContent='Could not change permission. Try again.'}
}

$('theme').onchange=()=>{store.set({theme:$('theme').value});document.body.classList.toggle('dark',$('theme').value==='dark')}
$('lang').onchange=()=>store.set({lang:$('lang').value})
$('voice').onchange=()=>store.set({voice:$('voice').value})
async function voiceList(){
 const {voice}=await store.get({voice:''})
 const select=$('voice')
 select.replaceChildren(new Option('Automatic · female',''))
 for(const v of LeafTools.voices())select.add(new Option(v.name+(v.localService?'':' · online'),v.voiceURI))
 select.value=voice
 if(select.selectedIndex<0)select.selectedIndex=0
}
$('test').onclick=()=>{
 const v=LeafTools.choose(LeafTools.voices(),$('voice').value)
 if(!v){$('status').textContent='No matching voice. Choose an English voice above, or install one in your device settings.';return}
 const u=new SpeechSynthesisUtterance('River bank')
 u.voice=v;u.lang=v.lang;u.rate=.85
 $('status').textContent=v.name
 u.onerror=()=>{$('status').textContent='Could not play that voice.'}
 speechSynthesis.speak(u)
}
globalThis.speechSynthesis?.addEventListener('voiceschanged',voiceList)
store.get({lang:'ml'}).then(p=>LeafTools.options($('lang'),p.lang))
chrome.storage.onChanged.addListener(c=>{if(c.lang)$('lang').value=c.lang.newValue})
refresh();voiceList()
store.get({theme:'light',capture:true}).then(p=>{
 $('theme').value=p.theme
 document.body.classList.toggle('dark',p.theme==='dark')
 $('capture').checked=p.capture
})
$('capture').onchange=()=>store.set({capture:$('capture').checked})
