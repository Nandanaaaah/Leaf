importScripts("shared.js","senses.js")
const cache = new Map()
function load(key){
  if(!cache.has(key)) cache.set(key,fetch('dict/'+key+'.json').then(r=>r.json()).catch(err=>{cache.delete(key);throw err}))
  const value=cache.get(key)
  cache.delete(key)
  cache.set(key,value)
  if(cache.size>7) cache.delete(cache.keys().next().value)
  return value
}
async function lookup(word){
  const forms=await load('forms')
  const base=word.replace(/'s$|s'$/,'')
  const candidates=new Set([base,...(Object.hasOwn(forms,base)?forms[base]:[])])
  for(const [suffix,replacements] of [['ies',['y']],['es',['']],['s',['']],['ied',['y']],['ing',['','e']],['ed',['','e']],['er',['','e']],['est',['','e']]]){
    if(!base.endsWith(suffix)) continue
    const stem=base.slice(0,-suffix.length)
    for(const end of replacements)candidates.add(stem+end)
    if(/([^aeiou])\1$/.test(stem)) candidates.add(stem.slice(0,-1))
  }
  const results=[]
  for(const w of candidates){
    if(!/^[a-z][a-z'-]*$/.test(w)||w.length<2)continue
    const dict=await load(w[0])
    if(Object.hasOwn(dict,w)){
      results.push(...dict[w].map(row=>[w,...row]))
      if(w===base && candidates.size===1)break
      if(w!==base)break
    }
  }
  return results
}
const online='https://api.mymemory.translated.net/*'
const translations=new Map()
const glossary=fetch('ml.json').then(r=>r.json())
const banks={
 'നദീതീരം':['नदी का किनारा','ஆற்றங்கரை','నది ఒడ్డు','ನದಿಯ ದಡ','La orilla del río','La rive du fleuve','Flussufer','ضفة النهر','川岸','강둑','河岸'],
 'പണം നിക്ഷേപിക്കാനും വായ്പ എടുക്കാനും കഴിയുന്ന ബാങ്ക്':['बैंक (वित्तीय संस्था)','வங்கி','బ్యాంకు','ಬ್ಯಾಂಕ್','Banco financiero','Banque','Geldinstitut','مصرف','銀行','은행','银行']
}
// Olam is a separate ODbL-licensed word dictionary. Do not present its
// entries as disambiguated translations of a WordNet definition.
const olamCache=new Map()
async function olam(entry){
 if(!/^[a-z][a-z'-]{0,59}$/.test(entry.lemma))return null
 const letter=entry.lemma[0]
 try{
  if(!olamCache.has(letter))olamCache.set(letter,fetch('olam/'+letter+'.json').then(r=>r.json()).catch(e=>{olamCache.delete(letter);throw e}))
  const pending=olamCache.get(letter)
  olamCache.delete(letter);olamCache.set(letter,pending)
  if(olamCache.size>4)olamCache.delete(olamCache.keys().next().value)
  const rows=(await pending)[entry.lemma]||[]
  const matching=rows.filter(r=>r[0]===entry.pos)
  const choices=[...new Set((matching.length?matching:rows).map(r=>r[1]))].slice(0,3)
  return choices.length?{text:choices.join(' · '),kind:'alternatives',source:'Olam'}:null
 }catch{return null}
}
const cacheKey='leafTranslationCache'
const storedCache=(async()=>{
 try{
  const data=await chrome.storage.local.get(cacheKey)
  for(const [key,text] of (Array.isArray(data?.[cacheKey])?data[cacheKey]:[]).slice(-250)){
   if(typeof key==='string'&&typeof text==='string'&&text.length<1500)translations.set(key,text)
  }
 }catch{}
})()
let queue=Promise.resolve(),cooldown=0
const pending=new Map()
async function remember(key,text){
 translations.delete(key);translations.set(key,text)
 if(translations.size>250)translations.delete(translations.keys().next().value)
 queue=queue.catch(()=>{}).then(()=>chrome.storage.local.set({[cacheKey]:[...translations]})).catch(()=>{})
}
async function localTranslation(entry,lang){
 if(lang==='ml'&&entry.ml)return {text:entry.ml,kind:'meaning'}
 const idx='hi ta te kn es fr de ar ja ko zh-CN'.split(' ').indexOf(lang)
 if(idx>=0&&Object.hasOwn(banks,entry.ml))return {text:banks[entry.ml][idx],kind:'meaning'}
 if(lang==='ml'){
  const g=await glossary.catch(()=>({}))
  // Old glossary contains broad word meanings, not sense-aligned data.
  if(Object.hasOwn(g,entry.lemma)&&!Object.hasOwn(rules,entry.lemma)&&entry.single)return {text:g[entry.lemma],kind:'alternatives'}
 }
 return null
}
function validText(text,entry,lang){
 if(typeof text!=='string'||!text.trim()||text.trim().toLowerCase()===entry.meaning.trim().toLowerCase()||
 /MYMEMORY WARNING|DAILY LIMIT|INVALID LANGUAGE|QUOTA EXCEEDED/i.test(text))return false
 const script={ml:/[\u0d00-\u0d7f]/,hi:/[\u0900-\u097f]/,ta:/[\u0b80-\u0bff]/,te:/[\u0c00-\u0c7f]/,kn:/[\u0c80-\u0cff]/,ar:/[\u0600-\u06ff]/,ja:/[\u3040-\u30ff\u3400-\u9fff]/,ko:/[\uac00-\ud7af]/,'zh-CN':/[\u3400-\u9fff]/,'zh-TW':/[\u3400-\u9fff]/}
 return !script[lang]||script[lang].test(text)
}
async function onlineTranslation(entry,lang,key){
 try{
  if(Date.now()<cooldown)return {error:'Online daily limit reached. Try again later.'}
  if(new TextEncoder().encode(entry.meaning).length>500)return {error:'Definition too long for online translation.'}
  const params=new URLSearchParams({langpair:'en|'+lang,q:entry.meaning})
  const r=await fetch('https://api.mymemory.translated.net/get?'+params,{signal:AbortSignal.timeout(12000)})
  const j=await r.json()
  const status=Number(j.responseStatus),text=j.responseData?.translatedText?.trim()
  if(j.quotaFinished||status===429||r.status===429||/MYMEMORY WARNING|DAILY LIMIT/i.test(text||'')){
   cooldown=Date.now()+15*60000
   return {error:'Online translation limit reached. Try again later.'}
  }
  if(!r.ok||status!==200||!validText(text,entry,lang))return {error:'Online service could not translate this meaning.'}
  await remember(key,text)
  return {text,kind:'meaning'}
 }catch{return {error:'Online translation unavailable. Check your connection.'}}
}
async function translate({entry,lang,localOnly=false}){
 if(!LeafTools.languages.has(lang)||!entry?.meaning)return {}
 const local=await localTranslation(entry,lang)
 if(local?.kind==='meaning')return local
 await storedCache
 const key=lang+'|'+entry.meaning
 if(translations.has(key))return {text:translations.get(key),kind:'meaning'}
 const fallback=local||(lang==='ml'?await olam(entry):null)
 if(localOnly)return fallback||{}
 if(!(await chrome.storage.local.get("onlineV3")).onlineV3||!await chrome.permissions.contains({origins:[online]}))return {...fallback,setup:true}
 if(!pending.has(key))pending.set(key,onlineTranslation(entry,lang,key).finally(()=>pending.delete(key)))
 const result=await pending.get(key)
 return result.text?result:{...fallback,...result}
}
chrome.runtime.onMessage.addListener((m,sender,reply)=>{
 if(m.action==='settings'){chrome.tabs.create({url:chrome.runtime.getURL('settings.html')});reply({});return}
 if(m.action==='translation-page'){
  if(LeafTools.languages.has(m.lang)&&typeof m.meaning==='string'&&m.meaning.length<=3000){
   const params=new URLSearchParams({sl:'en',tl:m.lang,text:m.meaning,op:'translate'})
   chrome.tabs.create({url:'https://translate.google.com/?'+params});reply({})
  }
  return
 }
 if(m.action==='translate'){
  translate(m).then(reply).catch(()=>reply({error:'Translation offline. Check your connection.'}))
  return true
 }
 if(typeof m.word!=='string'||!/^[a-z][a-z'-]{0,59}$/.test(m.word))return
 lookup(m.word).then(rows=>{
  const entry=decide(m.word,m.before||'',m.after||'',rows)
  if(entry)entry.single=rows.length===1
  reply(entry)
 }).catch(()=>reply({failure:true}))
 return true
})
