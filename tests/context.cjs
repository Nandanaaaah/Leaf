const fs=require('node:fs'),vm=require('node:vm')
const cases=fs.readFileSync(__dirname+'/sentences.txt','utf8').trim().split('\n')
let handle
global.chrome={runtime:{onMessage:{addListener(fn){handle=fn}}}}
global.fetch=async file=>({json:()=>JSON.parse(fs.readFileSync(file))})
global.importScripts=(...files)=>files.forEach(file=>vm.runInThisContext(fs.readFileSync(file,'utf8')))
importScripts('worker.js')
;(async()=>{
 let passed=0
 for(const line of cases){
  const [sentence,expected]=line.trim().split('\t')
  const [before,word,after]=sentence.split('|')
  const entry=await new Promise(resolve=>handle({before,word,after},{},resolve))
  if(entry?.meaning?.toLowerCase().includes(expected))passed++
  else console.error(line,entry?.meaning)
 }
 console.log(passed+'/'+cases.length+' expected definition fragments matched')
 if(passed!==cases.length||cases.length!==100)process.exitCode=1
})()
