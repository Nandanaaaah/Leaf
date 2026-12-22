globalThis.LeafTools=(()=>{
 const codes='ml hi ta te kn bn mr gu pa ur or as ne si ar fa he tr fr es de it pt nl sv no da fi pl ru uk cs el ro hu id ms th vi zh-CN zh-TW ja ko fil sw af bg hr sk sl et lv lt ca eu ga is sq sr mk hy ka az uz km my am zu'.split(' ')
 const languages=new Map(codes.map(c=>[c,new Intl.DisplayNames('en',{type:'language'}).of(c)]))
 function options(select,lang){
  for(const [code,label] of [['off','Off'],...Array.from(languages).sort((a,b)=>a[1].localeCompare(b[1]))])select.add(new Option(label,code))
  select.value=languages.has(lang)?lang:'off'
 }
 function voices(){
  return (globalThis.speechSynthesis?.getVoices()||[]).filter(v=>/^en[-_]?/i.test(v.lang))
    .sort((a,b)=>Number(b.localService)-Number(a.localService))
 }
 function choose(available,preferred){
  return available.find(v=>v.voiceURI===preferred)||available.find(v=>/\b(female|zira|samantha|aria|jenny|sonia|hazel|susan|karen|moira|serena|veena|natasha|heera|raviya|neerja|ava|allison|victoria|sandy|tessa|fiona|sara|salli|joanna|en-gb-f|en-us-f)\b/i.test(v.name))
 }
 const key=item=>'saved:'+item.lemma+':'+item.meaning
 return {languages,options,voices,choose,key}
})()
