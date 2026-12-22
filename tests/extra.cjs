const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
let listener
global.chrome={runtime:{onMessage:{addListener(fn){listener=fn}},sendMessage:m=>new Promise(r=>listener(m,{},r))},storage:{local:{get:async defaults=>defaults}}}
global.fetch=async file=>({json:()=>JSON.parse(fs.readFileSync(file))})
global.importScripts=(...files)=>files.forEach(file=>vm.runInThisContext(fs.readFileSync(file,'utf8')))
importScripts('worker.js')
const nodes={runChecks:{},result:{}}
global.document={getElementById:id=>nodes[id]}
importScripts('checks.js')
;(async()=>{
 await nodes.runChecks.onclick()
 assert.match(nodes.result.textContent,/^Passed/)
 for(const [before,after,expected] of [
 ['I left my money on the ',' of the river','river'],
 ['The cashier sat on the grassy ',' of a stream','river'],
 ['Beside the river was the ',' where we withdrew cash','financial'],
 ['We cannot ',' on good weather near the river','rely']
 ]){
  const r=await chrome.runtime.sendMessage({word:'bank',before,after})
  assert(r.meaning.includes(expected),r.meaning)
 }
 const entry=await chrome.runtime.sendMessage({word:'bank',before:'',after:' of the river'})
 for(const lang of 'ml hi ta te kn es fr de ar ja ko zh-CN'.split(' ')){
  const {text}=await chrome.runtime.sendMessage({action:'translate',entry,lang})
  assert(text?.length)
 }
 console.log('Sample checks, conflicting context and 12 local bank translations passed')
})()
