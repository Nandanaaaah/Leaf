const fs=require('fs'),vm=require('vm'),assert=require('assert/strict')
const mode=process.argv[2];const events={},records={},nodes={},db={}
let listener,card
class E{
 constructor(){this.children=[];this.style={setProperty(){}};this.classList={toggle(){}};this.isConnected=true}
 addEventListener(type,cb){events[type]=cb}
 append(e){this.children.push(e);if(e.tag==='leaf-reader-card')card=e}
 replaceChildren(...e){this.children=e;this.textContent=''}
 attachShadow(){return {append(){},querySelector:s=>nodes[s]??=new E()}}
 add(){}
 setAttribute(k,v){this[k]=v}
}
const parentElement={closest:()=>null}
const node={data:'She sat on the bank of the river.',nodeType:3,parentElement,isConnected:true}
const document=Object.assign(new E(),{getElementById:s=>nodes[s]??=new E(),querySelector:()=>({firstChild:node}),createElementNS:()=>new E(),documentElement:new E(),createTreeWalker:()=>({previousNode:()=>null,nextNode:()=>null}),caretRangeFromPoint:()=>({startContainer:node,startOffset:16}),createElement:tag=>Object.assign(new E(),{tag})})
if(mode==='modern'){delete document.caretRangeFromPoint;document.caretPositionFromPoint=()=>({offsetNode:node,offset:16})}
if(mode==='fallback'){delete document.caretRangeFromPoint;document.elementFromPoint=()=>parentElement;document.createTreeWalker=()=>({nextNode:()=>node,previousNode:()=>null})}
if(mode==='sample')node.data='bank of the river.'
const chrome={storage:{local:{get:async keys=>Array.isArray(keys)?db:{...keys,delay:1},set:async v=>Object.assign(db,v)},onChanged:{addListener(){}}},runtime:{id:'test',onMessage:{addListener(fn){listener??=fn}},sendMessage:m=>new Promise(r=>listener(m,{},r))}}
const worker=vm.createContext({fetch:async path=>({json:async()=>JSON.parse(fs.readFileSync(path))}),chrome,importScripts:(...files)=>files.forEach(f=>vm.runInContext(fs.readFileSync(f,'utf8'),worker))})
vm.runInContext(fs.readFileSync('worker.js','utf8'),worker)
const ctx=vm.createContext({console,chrome,document,location:{pathname:'/practice.html',protocol:mode==='sample'?'chrome-extension:':'https:',hostname:'test'},Option:E,innerWidth:800,innerHeight:600,Range:class{selectNodeContents(){this.i=15}getBoundingClientRect(){return this.getClientRects()[0]}setStart(node,i){this.i=i}setEnd(){}getClientRects(){if(mode==="fallback"&&this.i!==15)return [];return [{left:100,top:100,right:150,bottom:120}]}},window:new E(),NodeFilter:{SHOW_TEXT:4},getSelection:()=>({isCollapsed:false}),setTimeout,clearTimeout})
for(const f of ['shared.js','reader.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx)
setImmediate(async()=>{
 if(mode==='sample')nodes.try.onclick()
 else events.pointermove({isTrusted:true,clientX:125,clientY:110})
 await new Promise(r=>setTimeout(r,120))
 assert(card)
 console.log(nodes['main div'].textContent,nodes.output.children[0]?.textContent)
 await nodes['#save'].onclick()
 assert.equal(Object.values(db)[0].translation,'നദീതീരം')
 console.log('Bookmark passed')
})
