// Each pattern uses @ for the hovered token. Prefer cues close to that token.
const pronunciation={bank:'bæŋk',light:'laɪt',bear:'ber',run:'rʌn',bat:'bæt',book:'bʊk',spring:'sprɪŋ',match:'mætʃ',right:'raɪt',fine:'faɪn',bark:'bɑrk',watch:'wɑtʃ',charge:'tʃɑrdʒ',current:'ˈkɝənt',fair:'fer',plant:'plænt',ephemeral:'ɪˈfɛmərəl',serendipity:'ˌserənˈdɪpəti',curious:'ˈkjʊriəs',break:'breɪk',date:'deɪt',wave:'weɪv',rock:'rɑk',crane:'kreɪn',seal:'siːl',mean:'miːn',train:'treɪn',mouse:'maʊs',file:'faɪl',point:'pɔɪnt',cloud:'klaʊd',cold:'koʊld',bright:'braɪt',river:'ˈrɪvər',water:'ˈwɔtər',money:'ˈmʌni',time:'taɪm',word:'wɝd',language:'ˈlæŋɡwɪdʒ'}
const rules={}
function sense(lemma,pos,pattern,meaning,ml,ipa){
 (rules[lemma]??=[]).push({pos,pattern,meaning,ml,ipa})
}
// Strong cues attached directly to the target take priority over distant nouns.
sense('bank','verb',/@ on /,'To rely on someone or something.','ആശ്രയിക്കുക')
sense('bank','noun',/\b(river|stream|grassy|muddy) @$|@ of (?:the |a )?(?:river|lake|stream|canal)\b/,'The land along the edge of a river or stream.','നദീതീരം')
sense('bank','noun',/@ (?:where |to |that |which |for )?(?:\w+ ){0,3}(?:deposit\w*|lend\w*|loans?|withdr[ae]w\w*|accounts?|mortgage|cashier)\b|(?:deposit\w*|withdr[ae]w\w*|savings|cash) (?:\w+ ){0,4}(?:at|from|into) (?:the |a )?@/,'A financial institution that holds or lends money.','പണം നിക്ഷേപിക്കാനും വായ്പ എടുക്കാനും കഴിയുന്ന ബാങ്ക്')
sense('bank','noun',/river @|@ of (the |a )?(river|stream|canal|lake)|\b(rivers?|streams?|canal|shore|fishing|water|lake|boats?|creek|pond|muddy|grassy)\b/,'The land along the edge of a river or stream.','നദീതീരം')
sense('bank','noun',/\b(deposit\w*|withdr[ae]w\w*|salary|money|cash|loan\w*|account\w*|savings?|credit|debit|financial|cheque|mortgage|atm|robbed|teller|funds|interest|branch|payments?)\b|to the @/,'A financial institution that holds or lends money.','പണം നിക്ഷേപിക്കാനും വായ്പ എടുക്കാനും കഴിയുന്ന ബാങ്ക്')
sense('light','verb',/@ (a |the |my )?(fire|candle|lamp|stove|match)|@ up/,'To make something start burning or shine.','തെളിയിക്കുക')
sense('light','adj',/@ (blue|green|red|yellow|pink|brown|grey|gray|purple|colour|color)/,'Pale in colour.','ഇളം നിറമുള്ള')
sense('light','adj',/@ (rain|shower|snow|breeze|traffic|drizzle|wind|meal|breakfast|lunch|snack|dinner)/,'Small in amount or gentle in intensity.','ലഘുവായ')
sense('light','adj',/@ (jacket|coat|bag|weight|dress|shirt|fabric|clothes|luggage|suitcase|sweater|backpack|load|box|package)|\b(heavy|carry|lift|weigh\w*|feather)\b/,'Not heavy.','ഭാരം കുറഞ്ഞ')
sense('light','noun',/turn\w* (on|off)|switch\w*|@ (on|off)|bulb|lamp|ceiling|traffic @/,'A lamp or another source of illumination.','വിളക്ക്')
sense('light','noun',/sun|window|bright|shine|shone|room|dark|morning|day|moon/,'Brightness that makes things visible.','വെളിച്ചം')
sense('bear','verb',/@ (in mind|that in mind)/,'To keep something in mind.','ഓർത്തിരിക്കുക')
sense('bear','verb',/@ (the )?(cost|responsibility|expense|burden)/,'To take responsibility for something.','ഏറ്റെടുക്കുക')
sense('bear','verb',/@ fruit/,'To produce fruit or yield results.','ഫലം നൽകുക')
sense('bear','verb',/can(n[o]t|.t)? @|could(n.t)? @|unable to @|pain|tolerate|suffer|pressure|stand it|hard to @|to @/,'To tolerate something difficult or unpleasant.','സഹിക്കുക')
sense('bear','noun',/\b(wild|forest|woods|brown|polar|black|grizzly|cub|zoo|animal|saw|growl\w*|cave|mountain\w*)\b|a @/,'A large wild animal with thick fur.','കരടി')
sense('run','verb',/@ (the |a |an |my |our |their |his |her )?(small |large |new |local )?(company|business|shop|team|school|store|office|restaurant|department|organisation|organization|project|firm|hotel|club|factory|family business|own business)/,'To manage or operate something.','നടത്തുക')
sense('run','verb',/program|script|software|code|command|computer|test|application|server|engine|machine/,'To start or operate a program or machine.','പ്രവർത്തിപ്പിക്കുക')
sense('run','verb',/@ out of/,'To use up the available supply of something.','തീർന്നുപോകുക')
sense('run','noun',/for (a|my|his|her) (\w+ )?@|morning @|daily @|long @|short @/,'A period of running, usually for exercise.','വ്യായാമത്തിനായുള്ള ഓട്ടം')
sense('run','verb',/race|fast|mile|park|marathon|away|track|every morning|exercise|sprint|@ to/,'To move quickly on foot.','ഓടുക')
sense('bat','noun',/cricket|baseball|ball|hit|swing|wooden|batter/,'A piece of sports equipment used to hit a ball.','പന്തടിക്കുന്ന ബാറ്റ്')
sense('bat','noun',/cave|flew|wing|flying|night|upside down|dark/,'A small mammal that can fly.','വവ്വാൽ')
sense('book','verb',/@ (a |an |the |my |our )?(flight|hotel|room|ticket|table|seat|appointment|cab|train|taxi|trip)/,'To reserve something in advance.','മുൻകൂട്ടി ബുക്ക് ചെയ്യുക')
sense('book','noun',/read|page|author|library|novel|chapter|wrote|shelf/,'A written work that you can read.','പുസ്തകം')
sense('spring','noun',/winter|summer|flower|season|bloom|autumn|next @|last @/,'The season between winter and summer.','വസന്തകാലം')
sense('spring','noun',/water|mountain|natural|stream|hot @/,'A place where water flows out of the ground.','നീരുറവ')
sense('spring','noun',/coil|metal|mattress|wire|mechanical/,'A flexible coil that returns to its shape.','സ്പ്രിങ്')
sense('match','noun',/game|team|won|lost|cricket|football|tennis|played|score/,'A contest between players or teams.','മത്സരം')
sense('match','noun',/fire|candle|struck|lit|flame/,'A small stick used to start a fire.','തീപ്പെട്ടിക്കൊള്ളി')
sense('match','verb',/shoes|colour|color|suit|dress|shirt|fit|pair/,'To go well together.','ചേരുക')
sense('right','adj',/answer|correct|wrong|choice|solution|decision/,'Correct or appropriate.','ശരിയായ')
sense('right','noun',/@ to (vote|speak|education|freedom|privacy)/,'A freedom or entitlement someone has.','അവകാശം')
sense('right','adv',/turn|left|direction|road|corner|walk/,'Towards the side opposite the left.','വലത്തോട്ട്')
sense('fine','noun',/paid|pay|penalty|traffic|speeding|police|parking/,'Money charged as a penalty.','പിഴ')
sense('fine','adj',/feel|doing|am @|seem|works|look|just @/,'Well or satisfactory.','സുഖമായിരിക്കുന്ന')
sense('bark','noun',/tree|trunk|wood|branch/,'The outer covering of a tree.','മരത്തൊലി')
sense('bark','verb',/dog|puppy|loud|stranger/,'To make a sharp sound, as a dog does.','കുരയ്ക്കുക')
sense('watch','noun',/wrist|time|wear|wore|strap|clock/,'A small clock worn on the wrist.','കൈഘടികാരം')
sense('watch','verb',/movie|film|television|tv|show|video|game|birds|sunset/,'To look at something attentively.','കാണുക')
sense('charge','verb',/battery|phone|laptop|plug|electric car/,'To restore power to a battery.','ചാർജ് ചെയ്യുക')
sense('charge','noun',/fee|extra @|service @|free of @|delivery @/,'An amount of money requested for a service.','നിരക്ക്')
sense('charge','noun',/in @ of/,'Responsibility for managing something.','ചുമതല')
sense('current','noun',/river|sea|waves|ocean|swim|water/,'A steady flow of water.','ജലപ്രവാഹം')
sense('current','noun',/electric|circuit|wire|voltage|ampere/,'The flow of electric charge.','വൈദ്യുത പ്രവാഹം')
sense('current','adj',/@ (year|month|job|situation|affairs|position|address|version|status|president|price)/,'Happening or existing now.','നിലവിലുള്ള')
sense('plant','noun',/factory|manufactur|power @|industrial|steel/,'A factory or industrial facility.','വ്യവസായശാല')
sense('plant','verb',/@ (a |the )?(tree|seed|flower)/,'To put seeds or seedlings into soil to grow.','നടുക')
sense('plant','noun',/garden|leaves|water|green|flower|soil|pot/,'A living thing that grows in soil, such as a herb or tree.','ചെടി')
sense('lead','noun',/metal|poison|pipe|toxic|heavy|battery/,'A heavy, soft metal.','ഈയം','lɛd')
sense('lead','verb',/team|group|way|guide|@ to|project|country/,'To guide or direct.','നയിക്കുക','liːd')
sense('tear','noun',/eye|cheek|cry|face|rolled/,'A drop of liquid from the eye.','കണ്ണുനീർത്തുള്ളി','tɪr')
sense('tear','verb',/paper|cloth|page|@ up|pieces|rip/,'To pull something apart.','കീറുക','ter')
sense('wind','noun',/blew|blow|cold|strong|breeze|storm|weather/,'Moving air.','കാറ്റ്','wɪnd')
sense('wind','verb',/@ up|clock|watch|rope|around/,'To turn or wrap something around.','ചുറ്റുക','waɪnd')
sense('mouse','noun',/click|computer|screen|cursor|keyboard|wireless/,'A device for moving a pointer on a screen.','കമ്പ്യൂട്ടർ മൗസ്')
sense('mouse','noun',/cat|cheese|trap|rodent|squeak/,'A small rodent with a long tail.','എലി')
sense('file','noun',/save|open|download|upload|computer|pdf|folder|document/,'A collection of data stored under one name.','കമ്പ്യൂട്ടർ ഫയൽ')
sense('file','verb',/@ (a |the )?(complaint|report|lawsuit|claim|tax)/,'To submit an official document.','ഔദ്യോഗികമായി സമർപ്പിക്കുക')
sense('ephemeral','adj',/./,'Lasting for a very short time.','ക്ഷണികമായ')
sense('curious','adj',/about|know|learn|wonder|child|asked/,'Eager to know or learn something.','ജിജ്ഞാസയുള്ള')
sense('curious','adj',/strange|odd|peculiar|@ (case|sound|sight)/,'Strange or unusual.','വിചിത്രമായ')
const ignore=new Set('this that have were from with when where what their them they into some about there then which also these been your other very would should could being than will after before just like made more over such under only most another'.split(' '))
const terms=s=>new Set((s.toLowerCase().match(/[a-z]{4,}/g)||[]).filter(w=>!ignore.has(w)).map(w=>w.replace(/(ing|ed|s)$/,'')))
function decide(word,before,after,rows){
 const left=before.toLowerCase().replace(/[^a-z']+/g,' ').trim().split(' ').slice(-9)
 const right=after.toLowerCase().replace(/[^a-z']+/g,' ').trim().split(' ').slice(0,9)
 const frame=[...left,'@',...right].join(' ')
 const previous=left.at(-1)
 const next=right[0]
 for(const lemma of new Set([word,...rows.map(r=>r[0])])){
  if(!Object.hasOwn(rules,lemma))continue
  for(const rule of rules[lemma]){
   if(rule.pattern.test(frame))return {lemma,pos:rule.pos,meaning:rule.meaning,ml:rule.ml,ipa:rule.ipa||pronunciation[lemma],confident:true}
  }
 }
 if(!rows.length)return null
 const cue=terms(frame)
 const verb=/^(to|could|can|will|must|would|might|should|please|did|cannot|may|shall)$/.test(previous)
 const det=/^(a|an|the|his|her|their|our|my|your|this|each)$/.test(previous)
 const ranked=rows.map(([lemma,pos,meaning,syn,example],i)=>{
  const common=s=>[...terms(s)].filter(t=>cue.has(t)).length
  let score=common(meaning)*2+common(syn.join(' '))*3+common(example)*2
  if(verb&&pos==='verb')score+=4
  if(det&&pos==='noun')score+=next?1:3
  if(/^(very|seems|quite|extremely|rather|too)$/.test(previous)&&pos==='adj')score+=3
  if(/(ed|ing)$/.test(word)&&pos==='verb')score++
  if(word.endsWith('ly')&&pos==='adv')score+=2
  if(example){
   const e=' '+example.toLowerCase()+' '
   for(const form of new Set([word,lemma])){
    if(previous&&e.includes(' '+previous+' '+form+' '))score+=1
    if(next&&next.length>2&&e.includes(' '+form+' '+next+' '))score+=2
   }
  }
  return {lemma,pos,meaning,score,i}
 }).sort((a,b)=>b.score-a.score||a.i-b.i)
 const best=ranked[0]
 return {...best,ipa:Object.hasOwn(pronunciation,best.lemma)?pronunciation[best.lemma]:null,confident:rows.length===1||best.score>=3&&best.score-ranked[1].score>=2}
}
sense('train','verb',/@ (a |the |my |our )?(model|dog|neural|team|staff|employee|student|for|hard)|to @/,'To teach a skill or practise for a task.','പരിശീലിപ്പിക്കുക')
sense('train','noun',/platform|station|ticket|rail|track|board|catch|passenger|missed/,'A connected set of vehicles travelling on rails.','തീവണ്ടി')
sense('cold','noun',/(caught|have|has|bad|a) (a )?@($| and| last)|sneez|cough/,'A common infection of the nose and throat.','ജലദോഷം')
sense('cold','adj',/weather|water|winter|air|ice|drink|outside|temperature|feel|night|hot/,'Having a low temperature.','തണുത്ത')
sense('bright','adj',/student|child|kid|girl|boy|pupil|mind|clever/,'Quick to learn or understand.','മിടുക്കുള്ള')
sense('bright','adj',/light|sun|star|lamp|sky|day|shine/,'Giving off a lot of light.','പ്രകാശമുള്ള')
sense('break','noun',/take|took|short|lunch|coffee|rest/,'A short pause to rest.','ഇടവേള')
sense('break','verb',/glass|window|piece|bone|plate|cup/,'To damage something by splitting it apart.','തകർക്കുക')
sense('break','verb',/promise|law|rule|agreement|contract/,'To fail to keep a promise or follow a rule.','ലംഘിക്കുക')
sense('date','noun',/calendar|month|year|birth|expiry|today|deadline|due @/,'A particular day on a calendar.','തീയതി')
sense('date','noun',/romantic|first @|on a @|dinner/,'A meeting with someone you are romantically interested in.','പ്രണയസംഗമം')
sense('date','noun',/fruit|palm|dried|ate|sweet/,'The sweet fruit of a date palm.','ഈന്തപ്പഴം')
sense('fair','adj',/decision|judge|treat|equal|rule|chance|game|share/,'Just and impartial.','ന്യായമായ')
sense('fair','noun',/book|science|village|trade|job|county|stall|rides/,'An event where people exhibit, sell or enjoy things.','മേള')
sense('cloud','noun',/storage|server|computing|upload|data|backup/,'Remote computers used for storing data or running services.','ഇന്റർനെറ്റ് വഴിയുള്ള കമ്പ്യൂട്ടിങ് സംവിധാനം')
sense('cloud','noun',/sky|sun|rain|drift|white|grey|dark/,'A visible mass of tiny water droplets or ice crystals in the sky.','മേഘം')
sense('wave','noun',/sea|ocean|surf|beach|shore|water/,'A moving ridge on the surface of water.','തിരമാല')
sense('wave','verb',/hand|goodbye|hello|greet/,'To move a hand as a greeting or farewell.','കൈവീശുക')
sense('rock','noun',/stone|hill|mountain|cliff|ground|threw/,'A piece of hard natural stone.','പാറക്കല്ല്')
sense('rock','noun',/music|song|band|guitar|concert/,'A style of popular music often played with electric guitars.','റോക്ക് സംഗീതം')
sense('crane','noun',/bird|flew|wing|nest|wetland/,'A tall bird with long legs and a long neck.','കൊക്ക്')
sense('crane','noun',/lift|heavy|construction|building|load/,'A machine used to lift heavy objects.','ഭാരമുയർത്തുന്ന യന്ത്രം')
sense('seal','noun',/sea|zoo|swim|fish|ocean|flipper/,'A marine mammal with flippers.','സീൽ എന്ന കടൽജീവി')
sense('seal','verb',/envelope|box|lid|bag|bottle|leak|jar/,'To close something tightly.','ഭദ്രമായി അടയ്ക്കുക')
sense('mean','adj',/so @|being @|cruel|unkind|was @ to/,'Unkind or hurtful.','ദയയില്ലാത്ത')
sense('mean','noun',/average|median|mode|arithmetic|calculate|numbers|data/,'The sum of values divided by their count.','ശരാശരി')
sense('mean','verb',/what|does|did|word|@ by|@ to say/,'To express or intend a particular idea.','അർത്ഥമാക്കുക')
sense('solitary','adj',/@ (figure|person|man|woman|bird|tree|house|life)/,'Alone, without others nearby.','തനിച്ചുള്ള')
sense('intelligence','noun',/artificial|human|emotional|learning|test/,'The ability to learn, understand and solve problems.','ബുദ്ധി')
sense('artificial','adj',/intelligence|flower|flavour|light|colour|material/,'Made by people rather than occurring naturally.','കൃത്രിമമായ')
sense('learning','noun',/machine|deep|reinforcement|supervised/,'The process of improving at a task using data or experience.','പഠനം')

sense('flabbergasted','adj',/./,'Extremely surprised or astonished.','വളരെ അമ്പരന്നുപോയ','ˈflæbəɡæstɪd')
sense('flabbergast','verb',/./,'To surprise someone very greatly.','അങ്ങേയറ്റം അമ്പരപ്പിക്കുക','ˈflæbəɡæst')
sense('bamboozle','verb',/./,'To trick or deceive someone.','കബളിപ്പിക്കുക','bæmˈbuːzəl')
sense('gobsmacked','adj',/./,'Utterly astonished or speechless with surprise.','അങ്ങേയറ്റം അമ്പരന്നുപോയ','ˈɡɒbsmækt')
sense('petrichor','noun',/./,'The pleasant earthy smell after rain falls on dry ground.','ഉണങ്ങിയ മണ്ണിൽ മഴ പെയ്യുമ്പോൾ ഉയരുന്ന സുഖകരമായ മണം','ˈpɛtrɪkɔːr')
sense('serendipity','noun',/./,'A fortunate discovery made by chance.','യാദൃച്ഛികമായി ലഭിക്കുന്ന ഭാഗ്യം','ˌsɛrənˈdɪpəti')
