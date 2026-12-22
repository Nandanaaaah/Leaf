globalThis.LeafBackup={
 clean(value){
  if(!value||typeof value!=='object'||typeof value.lemma!=='string'||!/^[a-z][a-z'-]{0,59}$/.test(value.lemma)||typeof value.meaning!=='string'||!value.meaning.trim()||value.meaning.length>3000)throw Error('Invalid saved word.')
  const item={lemma:value.lemma,meaning:value.meaning}
  for(const k of ['time'])if(Number.isSafeInteger(value[k])&&value[k]>=0&&value[k]<8640000000000000)item[k]=value[k]
  for(const k of ['sentence','source','form','pos','ipa','ml','lang','translation','translationKind'])if(typeof value[k]==='string')item[k]=value[k].slice(0,750)
  if(value.single===true)item.single=true
  return item
 },
 entries(data){return Object.entries(data).filter(([k])=>k.startsWith('saved:'))},
 merge(data,backup){
  if(backup?.format!=='leaf-words-1'||!Array.isArray(backup.words))throw Error('Choose a Leaf words backup.')
  const known=new Set(this.entries(data).map(([,v])=>LeafTools.key(v)))
  const additions={}
  for(const row of backup.words){
   const item=this.clean(row),key=LeafTools.key(item)
   if(!known.has(key)){additions[key]=item;known.add(key)}
  }
  return additions
 }
}
