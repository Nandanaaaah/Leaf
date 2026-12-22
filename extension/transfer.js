;(()=>{
 const message=document.querySelector('#transfer')
 document.querySelector('#export').onclick=async()=>{
  try{
   const words=LeafBackup.entries(await chrome.storage.local.get()).map(([,v])=>LeafBackup.clean(v))
   const link=document.createElement('a')
   link.href=URL.createObjectURL(new Blob([JSON.stringify({format:'leaf-words-1',words},null,2)],{type:'application/json'}))
   link.download='Leaf-words-'+new Date().toISOString().slice(0,10)+'.json'
   link.click();setTimeout(()=>URL.revokeObjectURL(link.href),10000)
   message.textContent='Backup prepared for '+words.length+' saved meanings.'
  }catch{message.textContent='Could not prepare backup.'}
 }
 const file=document.querySelector('#file')
 document.querySelector('#import').onclick=()=>file.click()
 file.onchange=async()=>{
  if(!file.files.length)return
  try{
   if(file.files[0].size>16000000)throw Error()
   const additions=LeafBackup.merge(await chrome.storage.local.get(),JSON.parse(await file.files[0].text()))
   await chrome.storage.local.set(additions)
   message.textContent='Added '+Object.keys(additions).length+' meanings. Existing words were kept.'
  }catch{message.textContent='Import failed. Check the Leaf backup file and available storage.'}
  finally{file.value=''}
 }
})()
