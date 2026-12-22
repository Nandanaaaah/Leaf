const assert=require('node:assert/strict')
class Element{
 setAttribute(k,v){this[k]=v}
 constructor(){this.children=[];this.value='';this.classList={toggle(){}}}
 append(...nodes){this.children.push(...nodes)}
 replaceChildren(...nodes){this.children=nodes}
}
const elements={},get=id=>elements[id]??=new Element()
global.document={body:new Element(),getElementById:get,createElement:()=>new Element()}
const old={lemma:'bank',meaning:'river shore',due:90,rating:'Forgot'}
const recent={lemma:'bank',meaning:'money',sentence:'She visited the bank',translation:'ബാങ്ക്',lang:'ml',time:10}
let data={'saved:bank':old,'saved:bank:money':recent}
global.chrome={storage:{local:{get:async()=>data},onChanged:{addListener(f){global.refresh=f}}}}
for(const f of ['shared','backup','dashboard'])require(process.cwd()+'/'+f+'.js')
setImmediate(async()=>{
 assert.equal(get('words').children.length,2)
 const first=()=>get('spot').children[0].children[2].textContent
 const initial=first();get('shuffle').onclick();assert.notEqual(first(),initial)
 get('search').value='ബാങ്ക്';get('search').oninput();assert.equal(get('words').children.length,1)
 get('search').value='shore';get('search').oninput();assert.equal(get('words').children.length,1)
 assert.deepEqual(LeafBackup.merge(data,{format:'leaf-words-1',words:[old,recent]}),{})
 assert.deepEqual(LeafBackup.clean(recent),recent)
 assert(!('due' in LeafBackup.clean(old)))
 data={};await refresh({['saved:bank']:{}});assert.equal(get('empty').hidden,false)
 console.log('Wordbook simulation passed')
})
