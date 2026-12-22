const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
let allow=false,calls=0
global.chrome={storage:{local:{get:async()=>({onlineV3:true})}},runtime:{onMessage:{addListener(fn){global.listener=fn}}},permissions:{contains:async()=>allow}}
global.fetch=async path=>{
 if(path.startsWith('https')){
   calls++
   const qs=new URL(path).searchParams
   assert.equal(qs.get('q'),'Not heavy.')
   assert.equal(qs.get('langpair'),'en|fr')
   return {ok:true,json:async()=>({responseStatus:200,responseData:{translatedText:'Pas lourd.'}})}
 }
 return {json:async()=>JSON.parse(fs.readFileSync(path))}
}
global.importScripts=(...names)=>names.forEach(n=>vm.runInThisContext(fs.readFileSync(n,'utf8')))
importScripts('worker.js')
const send=m=>new Promise(r=>listener(m,{},r))
const lookupTest=async s=>{const [before,word,after]=s.split('|');return await send({word,before,after})}
;(async()=>{
 const samples=[
 ['She sat on the |bank| of the river','നദീതീരം'],
 ['She went to the |bank| to deposit her salary','പണം'],
 ['He wore a |light| jacket','ഭാരം'],
 ['He switched off the |light| before leaving','വിളക്ക്'],
 ['He could not |bear| the pain','സഹിക്കുക'],
 ['A brown |bear| crossed the trail','കരടി'],
 ['They |run| a small company','നടത്തുക'],
 ['They went for a |run|','വ്യായാമ'],
 ['The light was |ephemeral|','ക്ഷണികമായ'],
 ['You can |book| a table','മുൻകൂട്ടി'],
 ['I read a |book|','പുസ്തകം'],
 ['She |ran| the company','നടത്തുക'],
 ['She |runs| her own business','നടത്തുക'],
 ['They waved from the |banks| of a creek','നദീതീരം'],
 ['The |mouse| clicked','കമ്പ്യൂട്ടർ'],
 ['The cat saw a |mouse|','എലി'],
 ['The |lead| pipe was heavy','ഈയം'],
 ['Can you |lead| the team','നയിക്കുക'],
 ['Please |tear| the paper','കീറുക'],
 ['A |tear| rolled down her cheek','കണ്ണുനീർ'],
 ['A |bat| flew out of the cave','വവ്വാൽ'],
 ['His cricket |bat| broke','പന്തടിക്കുന്ന'],
 ['The |current| year','നിലവിലുള്ള'],
 ['Electric |current| flows','വൈദ്യുത']]
 let entries=[]
 for (const [s,ml] of samples){
  const e=await lookupTest(s);entries.push(e)
  const t=await send({action:'translate',entry:e,lang:'ml'})
  if(!t.text?.startsWith(ml)){console.log('FAIL',s,e,t);process.exitCode=1}
 }
 assert.notEqual(LeafTools.key(entries[0]),LeafTools.key(entries[1]))
 assert.equal((await lookupTest('the |bank|')).confident,false)
 assert.equal((await lookupTest('the |xzyqzz|')),null)
 assert.equal(LeafTools.choose([{name:'Microsoft David'},{name:'Microsoft Zira Desktop'}],'').name,'Microsoft Zira Desktop')
 assert.equal(LeafTools.choose([{name:'Microsoft David'}],''),undefined)
 const m={action:'translate',entry:entries[2],lang:'fr'}
 assert.equal((await send(m)).setup,true)
 assert.equal(calls,0);allow=true
 assert.equal((await send(m)).text,'Pas lourd.')
 await send(m);assert.equal(calls,1)
 console.log('checked',samples.length,'cases, bookmark keys, uncertainty, unknowns, voices, consent and mock translation')
})()
