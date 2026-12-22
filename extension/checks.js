;(()=>{
 const button=document.getElementById('runChecks')
 const result=document.getElementById('result')
 button.onclick=async()=>{
  button.disabled=true
  result.textContent='Checking local files…'
  try{
   const lookup=(word,after)=>chrome.runtime.sendMessage({word,before:'the ',after})
   const [a,b,c]=await Promise.all([lookup('bank',' of the river'),lookup('bank',' approved a loan'),lookup('dictionary','')])
   if(!a?.meaning?.includes('river')||!b?.meaning?.includes('financial')||!c?.meaning)throw Error('Check that the entire dict folder was extracted and reload Leaf.')
   for(const [lang,expected] of [['ml','നദീതീരം'],['hi','नदी का किनारा'],['ta','ஆற்றங்கரை']]){
    const translation=await chrome.runtime.sendMessage({action:'translate',entry:a,lang})
    if(translation?.text!==expected)throw Error('Local translation failed for '+lang+'.')
   }
   const fun=await lookup('flabbergasted',' by the surprise')
   const funML=await chrome.runtime.sendMessage({action:'translate',entry:fun,lang:'ml'})
   const fallback=await chrome.runtime.sendMessage({action:'translate',entry:{lemma:'umbrella',pos:'noun',meaning:'A device that protects from rain.'},lang:'ml',localOnly:true})
   if(!funML?.text||!fallback?.text)throw Error('Offline Malayalam dictionary files are missing.')
   const prefs=await chrome.storage.local.get({enabled:true,alt:false})
   result.textContent='Passed · Dictionary, both bank meanings, Malayalam, Hindi, Tamil and the offline Malayalam dictionary. '+(!prefs.enabled?'Turn on hover definitions in the toolbar.':prefs.alt?'Hold Alt while hovering.':'Now hover over each highlighted word.')
  }catch(error){result.textContent='Check failed. '+error.message}
  finally{button.disabled=false}
 }
})()
