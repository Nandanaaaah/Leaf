const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
let handle,allow=false,calls=0,mode='ok',data={}
global.chrome={runtime:{onMessage:{addListener(fn){handle=fn}}},permissions:{contains:async()=>allow},storage:{local:{get:async key=>key==='onlineV3'?{onlineV3:allow}:data,set:async value=>Object.assign(data,value)}}}
global.fetch=async file=>{
 if(file.startsWith('https')){
  calls++
  if(mode==='network')throw Error('Network')
  if(mode==='quota')return {ok:true,json:async()=>({responseStatus:429,quotaFinished:true,responseData:{translatedText:'MYMEMORY WARNING'}})}
  if(mode==='invalid')return {ok:true,json:async()=>({responseStatus:200,responseData:{translatedText:'English words'}})}
  return {ok:true,json:async()=>({responseStatus:200,responseData:{translatedText:'മനോഹരമായ'}})}
 }
 return {json:async()=>JSON.parse(fs.readFileSync(file))}
}
global.importScripts=(...files)=>files.forEach(file=>vm.runInThisContext(fs.readFileSync(file,'utf8')))
importScripts('worker.js')
const send=m=>new Promise(resolve=>handle(m,{},resolve))
;(async()=>{
 const entry=await send({word:'flabbergasted',before:'I was ',after:' when my cat opened the fridge.'})
 assert.match(entry.meaning,/surprised/)
 assert.equal((await send({action:'translate',entry,lang:'ml'})).text,'വളരെ അമ്പരന്നുപോയ')
 const fun=await send({word:'bamboozle',before:'They tried to ',after:' me.'})
 assert.match(fun.meaning,/trick/)
 let test=async(lemma,meaning)=>send({action:'translate',entry:{lemma,pos:'noun',meaning},lang:'ml'})
 const fallback=await test('umbrella','A device that protects from rain.')
 assert.equal(fallback.kind,'alternatives');assert.match(fallback.text,/[\u0d00-\u0d7f]/)
 assert.equal(fallback.setup,true);assert.equal(calls,0)
 allow=true
 const online=await test('umbrella','A device that protects from rain.')
 assert.equal(online.kind,'meaning');assert.match(online.text,/[\u0d00-\u0d7f]/)
 assert.equal(calls,1);await test('umbrella','A device that protects from rain.');assert.equal(calls,1)
 await queue
 assert.equal(data[cacheKey].length,1)
 mode='invalid';let bad=await test('mountain','A large natural elevation.')
 assert(bad.error&&bad.kind==='alternatives')
 mode='network';let offline=await test('garden','A plot of land for growing flowers.')
 assert(offline.error&&offline.kind==='alternatives')
 mode='quota';let quota=await test('flower','The reproductive structure of a plant.')
 assert.match(quota.error,/limit/);assert.equal(quota.kind,'alternatives')
 let count=calls;await test('road','A route for vehicles.');assert.equal(calls,count)
 console.log('Fun words, offline Olam, online caching, wrong language rejection, network and quota fallbacks passed')
})()
