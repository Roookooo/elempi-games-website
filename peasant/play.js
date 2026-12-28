const root=document.querySelector('#game'),key='peasant-no-more-1'
let s=fresh(),tab='Home',actor=0,focus=-1,timer,dirty='',storageOK=true
let combatNote=false
const escapeText=value=>value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const toughGuy='Oh, tough guy. Can’t get turnips from combat, can you?'
function remember(line){
 const entry='Ch. '+Math.min(18,s.stage+1)+' · “'+line+'”'
 s.journal??=[]
 if(s.journal[0]!==entry)s.journal=[entry,...s.journal].slice(0,30)
}
function awayReport(){
 if(!s.away)return ''
 return '<section class="away"><div class="row"><small>While away</small>'+btn('dismissAway','Dismiss','link')+'</div><div>'+escapeText(s.away)+'</div></section>'
}
const watchingFight=()=>!document.hidden&&tab==='Combat'&&s.people[0].task===fight
function note(text,combat=false){
 if(combat&&!watchingFight())return
 const quote=text.match(/Bert(?: joined)? · “([^”]+)”/)
 if(quote)remember(quote[1])
 combatNote=combat
 const box=document.querySelector('#note')
 clearTimeout(timer)
 box.textContent=text
 if(text)timer=setTimeout(()=>box.textContent='',6000)
}
const asides=[
 'I sharpened the axe. The tree has requested a second opinion.',
 'Do you remember when our plan was to do less work?',
 'I’ve been thinking about lunch. It’s been very productive.',
 'When I said I wanted a little place of my own, I meant indoors.',
 'You know that stone you threw at Pomp? I think I just quarried its father.',
 'The machine does the thinking, you make the decisions, and I still have to chop the bloody wood?',
 'I took the afternoon off in my head. Lovely weather.',
 'Two words I never want to hear together again. “Quick favour.”',
 'I’ve just been voted employee of the month. A close thing, apparently.',
 'I’m writing a book about all this. You’re going to want a different name.',
 'Did that turnip just wink at me?',
 'If anybody asks, I’m on my way to something important.'
]
let nextAside=Date.now()+90000
let lastAside=-1
const idleLines=[
 'I’ve finished doing nothing. Shall I start another batch?',
 'I’ve been promoted to customer.',
 'If you’re looking for me, I’m on my lunch break. Both of them.',
 'I put my feet up and found a second pair of socks.',
 'I was going to ask for work, but the feeling passed.',
 'The axe is leaning against the wall. I’m taking notes.',
 'I’ve named the stump Gerald. We sit together now.',
 'Is this retirement? I thought there’d be cake.',
 'I’ve done absolutely nothing and we’re still in business.',
 'I see you’ve finally worked out what “idle” means.'
]
let idleDue=0,lastIdle=''
function overhear(){
 if(!bertReady(s)||s.people[1].task!==-1||s.people[1].garden)idleDue=0
 else{
  const now=Date.now()
  if(!idleDue)idleDue=now+60000
  if(document.hidden||now<idleDue||document.querySelector('#note').textContent)return
  const lines=idleLines.slice()
  const combatLines=['I’m keeping this tree safe. How’s your end?', 'Duck! Sorry, just saw a duck.']
  if(watchingFight()){
   if(s.stock.Seals>=1000)combatLines.push('We have enough seals to start a government. Please don’t.')
   lines.push(...combatLines)
  }
  if(s.stock.Stew)lines.push('That stew isn’t going to eat itself. I’ve checked.')
  const pool=lines.filter(line=>line!==lastIdle)
  lastIdle=pool[Math.floor(Math.random()*pool.length)]
  note('Bert · “'+lastIdle+'”',combatLines.includes(lastIdle))
  idleDue=now+240000+Math.random()*120000
  nextAside=now+90000
  return
 }
 if(document.hidden||!bertReady(s)||tab!=='Home'||Date.now()<nextAside)return
 if(document.querySelector('#note').textContent)return
 nextAside=Date.now()+120000+Math.random()*120000
 const options=asides.filter((line,i)=>i!==lastAside&&(i!==5||s.people[1].task===0))
 const line=options[Math.floor(Math.random()*options.length)]
 lastAside=asides.indexOf(line)
 note('Bert · “'+line+'”')
}
const backupKey = key + '-backup'
let lastSaved = null
let verifiedSave = null
try {
 lastSaved = localStorage.getItem(key)
 const backup = localStorage.getItem(backupKey)
 try {
  if (lastSaved) {
   s = restore(lastSaved)
   verifiedSave = lastSaved
  } else if (backup) {
   s = restore(backup)
   verifiedSave = backup
   note('Progress restored from a backup.')
  }
 } catch (error) {
  if (!backup) throw error
  s = restore(backup)
  verifiedSave = backup
  note('Progress restored from a backup.')
 }
} catch {
 storageOK = false
 note('Save unavailable. Use Bag to export or import a save.')
}
function save(){
 if (!storageOK) return
 try {
  if (localStorage.getItem(key) !== lastSaved){
   storageOK = false
   note('Progress changed in another tab. Reopen this page to load it.')
   return
  }
  const snapshot = JSON.stringify(s)
  if(snapshot===lastSaved&&verifiedSave===lastSaved)return
  // Check that this save can be loaded before touching either stored copy.
  try { restore(snapshot) } catch {
   note('Save check failed. Previous saves kept.')
   return
  }
  // An idle autosave must not rotate away the previous gameplay state.
  const comparable=raw=>raw.replace(/"at":-?\d+/, '"at":0')
  if(!verifiedSave||comparable(verifiedSave)!==comparable(snapshot)||!localStorage.getItem(backupKey)){
   localStorage.setItem(backupKey,verifiedSave||snapshot)
  }
  localStorage.setItem(key, snapshot)
  verifiedSave = lastSaved = snapshot
 } catch {
  storageOK = false
  note('Storage unavailable. Use Bag to export.')
 }
}
const lootFeed = document.querySelector('#loot-feed')
function showLoot(item, quantity){
 // A batch always gets its own popup, even when both workers finish together.
 const node=document.createElement('div')
 node.innerHTML=icon(item)
 node.append('+'+quantity+' '+item.toLowerCase())
 if(lootFeed.childElementCount>=5)lootFeed.firstElementChild.remove()
 lootFeed.append(node)
 setTimeout(()=>node.remove(),1800)
}
const starts=['I’ll wait behind this tree here.', 'You have my full emotional support.', 'I’ll guard the sandwiches.', 'I believe in you. From a distance.', 'We agreed on farming.', 'If you die, can I have the house?', 'I’ll be right behind you. About a mile.']
const chickenLines=['Careful. She looks experienced.', 'That’s the one that chased me yesterday.', 'I still owe her an egg.']
const victories=['We did it!', 'Excellent teamwork.', 'I think my shouting helped.', 'I held the tree steady. You’re welcome.']
let lastBattleLine='',lastVictory=0
function battleLine(lines,combat=true){
 const pool=lines.filter(line=>line!==lastBattleLine)
 lastBattleLine=pool[Math.floor(Math.random()*pool.length)]
 note('Bert · “'+lastBattleLine+'”',combat)
}
const bossBanter={
 2:'That one has a club. Have you considered diplomacy?',
 6:'I’ll guard the lifeboat. From the inside.',
 9:'That’s Lord Pomp! Stand up straight. Sorry. Old habits.',
 15:'I’ve read the constitution. It says you fight the goose.'
}
function battleStart(){
 battleLine(opponent(s)===16?chickenLines:starts)
}
const defeatLines=[
 'I nearly stepped in.',
 'Perhaps we should try farming again.',
 'I’ve already started digging. Just in case.',
 'Have you considered a career in gardening?',
 'I’ve marked the spot where you nearly won.',
 'Good news. The floor broke your fall.',
 'Shall I put the kettle on or fetch the shovel?'
]
let nextDefeat=0
let lastDefeat=0
function stewReply(first){
 if(first)note('Bert · “I’m never going back.” · Award unlocked · A Taste of Luxury')
 else note('Bert · “FINALLY. Something that’s been introduced to fire.”')
}
const lunchLines=[
 'So now I have to grow my own lunch as well?',
 'I’ve reviewed my employment contract. There isn’t one.',
 'I planted lunch. Any chance of growing a day off?',
 'I had a word with the cook. We’re both furious.'
]
function tick(){
 const lunches=s.lunchBreaks||0
 const gardening=!!s.people[1].garden
 const tasted=s.tastedStew,previousMeal=s.mealKind
 const wasAlone=!bertReady(s)
 const wasResting=s.resting
 const hadGear=s.owners.some(o=>o!==-2)
 const oldItems=s.owners.slice()
 const previousRanks=s.ranks.slice()
 const boss=opponent(s)
 const previousWins=s.wins[boss]
 const firstBoss=bosses[boss]&&!s.wins[boss]
 let completedBatch = false
 const previousEvent=s.event
 const now=Date.now(),dt=Math.max(0,(now-s.at)/1000)
 if(dt>=86400)s.longBreak=true
 if(dt>60){
 const tasks=s.people.map(p=>p.queue[0]?.task??p.task)
 const before={...s.stock};advance(s,Math.min(dt,86400))
 const plus=Object.keys(before).filter(k=>s.stock[k]>before[k]).map(k=>'+'+(s.stock[k]-before[k])+' '+k)
 const loot=trophies.filter((_,id)=>oldItems[id]===-2&&s.owners[id]!==-2)
 plus.push(...loot.map(item=>item.name))
 if(firstBoss&&s.wins[boss])plus.push(bosses[boss].join(' · '))
 s.ranks.forEach((rank,id)=>{
  if(rank>previousRanks[id])plus.push(trophies[id].name+' +'+rank)
 })
 const lines=[]
 if(plus.length)lines.push(plus.join(' · '))
 if(s.lunchBreaks>lunches)lines.push('Bert · Auto-feed × '+(s.lunchBreaks-lunches))
 if(gardening&&!s.people[1].garden)lines.push('Bert · Lunch break complete')
 tasks.forEach((task,i)=>{
  if(task<0)return
  const p=s.people[i],why=status(s,i).why
  if(p.task===-1)lines.push(nameOf(i)+' · '+jobs[task][1]+' complete')
  else if(why)lines.push(nameOf(i)+' · '+why)
  else if(i&&!s.meal&&!nextFood(s))lines.push('Bert · Hungry, working at half speed')
 })
 if(lines.length){
  const minutes=Math.floor(Math.min(dt,86400)/60)
  const duration=(minutes>=60?Math.floor(minutes/60)+'h ':'')+minutes%60+'m'
  if(bertReady(s)){
   const reply=tasks[1]===-1?'I kept an eye on the chair. It hasn’t moved.':
    s.people[1].task===-1?'I finished the job. Then I supervised myself resting.':
    !s.meal&&!nextFood(s)?'I’ve been chewing the scenery. Needs salt.':
    'You were gone for '+duration+'. I was here for all of it.'
   lines.push('Bert · “'+reply+'”')
   remember(reply)
  }
  s.away=[duration+(dt>86400?' · 24h limit':''),...lines].join('\n')
 }
 }else advance(s,dt,(item, quantity)=>{
  completedBatch = true
  if (!document.hidden) showLoot(item, quantity)
 })
 if(firstBoss&&s.wins[boss]&&dt<=60)note('Boss defeated · '+bosses[boss].join(' · '))
 else if(!wasResting&&s.resting&&dt<=60&&now-lastDefeat>90000&&watchingFight()){
  lastDefeat=now
  note('Bert · “'+defeatLines[nextDefeat++%defeatLines.length]+'”',true)
 }
 else if(s.wins[boss]>previousWins&&dt<=5&&watchingFight()&&now-lastVictory>90000&&!document.querySelector('#note').textContent&&Math.random()<.15){
  lastVictory=now
  battleLine(victories)
 }
 if(wasAlone&&bertReady(s)&&tab==='Work')actor=1
 if(completedBatch&&!document.hidden){
 if(wasAlone&&bertReady(s))note('Bert joined · “I heard chopping. Thought I’d come and watch.” · Work › Bert')
  const found=oldItems.findIndex((owner,id)=>owner===-2&&s.owners[id]===-1&&trophies[id].who===1)
  if(found>=0)note(gearName(found)+' · Bert · “'+(hadGear?'Oh good. More work in a nicer box.':'Please tell me it’s a pension.')+'”')
  else if(!hadGear&&s.firstLoot!==undefined)note('First gear · '+gearName(s.firstLoot)+' · Bag › Your gear')
 }
 if(dt<=60&&s.lunchBreaks>lunches&&!document.hidden)note('Bert · “'+lunchLines[lunches%lunchLines.length]+'”')
 if(!tasted&&s.tastedStew)stewReply(true)
 else if(dt<=60&&previousMeal!==s.mealKind&&!document.hidden){
  if(s.mealKind==='Stew')stewReply(false)
  if(previousMeal==='Stew'&&s.mealKind==='Turnips')battleLine(['We were doing so well.', 'Is this because I refused the axe?'],false)
 }
 s.at=now
 if (completedBatch || dt>60 || s.event!==previousEvent) save()
}
const btn=(a,t,c='',off=false)=>'<button data-a="'+a+'" class="'+c+'" '+(off?'disabled':'')+'>'+t+'</button>'
const bar=(r,i='')=>'<i><u id="'+i+'" style="transform:scaleX('+Math.min(1,r)+')"></u></i>'
const nameOf=i=>i?'Bert':'You'
function amountText(key,n){
 if(key==='Boxes')return n+(n===1?' ballot box':' ballot boxes')
 const label=key.toLowerCase()
 return n+' '+(n===1&&label.endsWith('s')?label.slice(0,-1):label)
}
const ingredients=c=>Object.entries(c).map(([k,n])=>amountText(k,n)).join(' + ')
const title=t=>t===fight?'Fight · '+enemyName(s):jobs[t][1]
function chapterAt(index){
 if(index===chapters.length-1&&s.ending===2){
  return ['The chairman','Bert takes the crown, saws off the points and screws it to a stool. “There,” he says. “At last I’m sitting on the board.” My first assignment is to chop twelve logs.',{},'']
 }
 return chapters[index]
}
function buildButton(label,ready){
 if(s.stage===chapters.length-2){
  return '<div class="choices">'+btn('build:1','Share the keys','',!ready)+btn('build:2','Elect Bert','',!ready)+'</div>'
 }
 if(!label)return '<b class="ok">Free at last. Keep playing as long as you like.</b>'
 return btn('build',label,'primary wide',!ready)
}
const baseAwards=[
 ['Self-employed','Build your first hut',()=>s.stage,1],
 ['Meet the New Boss','Meet Bert',()=>Number(bertReady(s)),1],
 ['Fowl Play','Beat the tax goose',()=>s.wins[0],1],
 ['Absolutely Not Feudalism','Raise the keep',()=>s.stage,10],
 ['HR Department','Talk to Bert 100 times',()=>s.talks,100],
 ['Turnip Millionaire','Grow a million turnips between you',()=>s.people.reduce((sum,p)=>sum+p.xp[2]*jobs[2][3],0),1000000],
 ['Touch Grass','Return after 24 hours away',()=>Number(s.longBreak),1],
 ['Stable Relationship','Settle the horse’s claim',()=>Number(['returned','dismissed','hired'].includes(s.horse)),1],
 ['Town Gossip','Resolve 20 different events',()=>s.seen.length,20],
 ['Overqualified','Reach level 10 in any job',()=>level(Math.max(...s.people.flatMap(p=>p.xp))),10],
 ['Armed and Peasanted','Collect 10 different pieces of gear',()=>s.owners.filter(owner=>owner!==-2).length,10],
 ['The Poultry Double','Beat both geese and the chicken',()=>[0,15,16].filter(i=>s.wins[i]>0).length,3],
 ['One in a Hundred','Find the Second-hand halo',()=>Number(s.owners[15]!==-2),1],
 ['Everybody Gets a Turn','Decide who runs the village',()=>Number(s.ending>0),1]
]
let storyPage=0
function story(){
 const awards=s.axeOffers===5?[...baseAwards,['Against His Better Judgment','Convince Bert to accept the Axe of Eternal Labour',()=>1,1]]:[...baseAwards]
 if(s.tastedStew)awards.push(['A Taste of Luxury','Give Bert his first stew',()=>1,1])
 const unlocked=awards.filter(([,,progress,goal])=>progress()>=goal).length
 const menu=subnav(['Chapters','Awards · '+unlocked+'/'+awards.length,'Bert’s diary'],'journal',storyPage)
 if(storyPage===2)return menu+'<section><h2>Bert’s diary</h2><p>My last 30 remarks. For the record.</p>'+
  (s.journal?.length?s.journal.map(line=>'<div class="job">'+escapeText(line)+'</div>').join(''):'<p>Nothing to report. Best day so far.</p>')+'</section>'
 if(storyPage===1){
  const cards=awards.map(([name,task,progress,goal])=>{
   const count=Math.min(progress(),goal)
   const done=count===goal
   const score=done?'✓':count.toLocaleString('en-US')+' / '+goal.toLocaleString('en-US')
   return '<div class="job"><div class="row"><b>'+name+'</b><small class="'+(done?'ok':'')+'">'+score+'</small></div><span>'+task+'</span></div>'
  })
  return menu+'<section>'+cards.join('')+'</section>'
 }
 return menu+Array.from({length:s.stage+1},(_,i)=>{
  const index=s.stage-i
  const [name,story]=chapterAt(index)
  const label=index===chapters.length-1?'Epilogue':'Chapter '+(index+1)
  return '<article><small>'+label+'</small><h2>'+name+'</h2><p>'+story+'</p></article>'
 }).join('')
}

function enoughSeals(){
 const cost=chapters[s.stage][2].Seals
 return cost!==undefined&&s.stock.Seals>=cost
}
function gearTip(home=false){
 const enemy=opponent(s)
 const hero=s.people[0]
 if(!home&&s.losses[enemy]>=2){
  const upgrade=trophies.findIndex((item,i)=>{
   if(item.who!==0||s.owners[i]!==-1)return false
   const old=s.owners.findIndex((owner,k)=>owner===0&&trophies[k].slot===item.slot)
   return old<0||itemPower(s,i)>itemPower(s,old)
  })
  const tip=upgrade<0?'Check your gear or try an earlier foe.':gearName(upgrade)+' is in your bag.'
  return '<div class="hunt-tip"><div><strong>Two defeats</strong><span>'+tip+'</span></div>'+
   btn(upgrade<0?'heroGear':'outfit:'+upgrade,'View gear')+'</div>'
 }
 if(!enoughSeals()||hero.queue[0]?.task===fight)return ''
 if(home&&(hero.task===fight||can(s,chapters[s.stage][2])||s.losses[enemy]>=2))return ''
 const missing=gearDrops(enemy).filter(i=>winsUntilDrop(s,i))
 const id=missing.find(i=>trophies[i].who===1)??missing[0]
 if(id===undefined)return ''
 const count=orderAmount(fight,winsUntilDrop(s,id))
 return '<div class="hunt-tip"><div><strong>'+gearName(id)+' · '+nameOf(trophies[id].who)+'</strong>'+
  '<span>Enough seals · Guaranteed within '+count+'</span></div>'+
  (home?btn('find:Seals','Combat ›'):btn('pursue:'+id,'Hunt ›'))+'</div>'
}
function upgradeStrip(){
 const ids=gearUpgrades(s)
 if(!ids.length)return ''
 const counts=[0,1].map(who=>ids.filter(i=>trophies[i].who===who).length)
 const label=ids.length===1?nameOf(trophies[ids[0]].who)+' · '+gearName(ids[0]):counts.map((n,i)=>n?nameOf(i)+' ('+n+')':'').filter(Boolean).join(' · ')
 return '<div class="hunt-tip upgrades"><div><strong>Gear upgrades</strong><span>'+label+'</span></div>'+
  btn('upgradeAll',ids.length===1?'Equip':'Equip all','primary')+'</div>'
}
function projectName(key){
 return ({Chairs:'Squeaky chairs',Carts:'Moving carts',Boxes:'Ballot boxes'})[key]||key
}
function finalChallenge(){
 if(s.stage!==chapters.length-2)return ''
 if(!voteBlocked(s))return '<p class="ok">✓ Constitutional goose defeated</p>'
 return '<div class="hunt-tip"><strong>Defeat the constitutional goose</strong>'+btn('hunt:15','Combat ›')+'</div>'
}
function goal(){
 const [name,story,c,label]=chapterAt(s.stage)
 return '<article><div class="row"><small>'+(label?'Chapter '+(s.stage+1)+' / '+(chapters.length-1):'Epilogue')+'</small></div><h2>'+name+'</h2><p>'+story+'</p>'+Object.entries(c).map(([k,n])=>'<div class="'+(s.stock[k]>=n?'ok':'')+'"><div class="line">'+btn('find:'+k,icon(k)+projectName(k)+' ›','link')+'<b>'+(s.stock[k]>=n?'✓ ':'')+s.stock[k]+' / '+n+'</b></div>'+bar(s.stock[k]/n)+'</div>').join('')+finalChallenge()+buildButton(label,can(s,c)&&!voteBlocked(s))+gearTip(true)+'</article>'
}
const bertJobs = {
 Logs: [
  'You started a rebellion and somehow I still owe someone firewood.',
  'I’ll tell the tree you were too busy to come yourself.',
  'That stump was my lunch table.',
  'I see the axe has been given a handle. When do I get an assistant?'
 ],
 Stone: [
  'I found a perfectly good chair in the quarry. You want me to hit it with a pickaxe.',
  'I’ll start with the one you threw through Pomp’s window.',
  'Every time I finish a mountain, you find another one.',
  'I asked for a little break. You pointed at a boulder.'
 ],
 Turnips: [
  'I planted a second row in case the first row starts a union.',
  'I buried these yesterday. Why are we digging them up again?',
  'For once, could we grow something I’d eat on purpose?',
  'If I plant my resignation, will I get more copies?'
 ],
 Planks: [
  'I made a plank. It has already been promoted to management.',
  'Twelve planks? Has the horse called again?',
  'You want them all the same length? Even the short ones?',
  'That log took me all morning. Now you want it in pieces.'
 ],
 Ore: [
  'If I find gold, we found iron. Understood?',
  'How far down did you say the fresh air was?',
  'I’ve hit rock bottom. You’ll be pleased to hear it’s rich in iron.',
  'You go first. I’ll hold the daylight.'
 ],
 Iron: [
  'The forge has singed both eyebrows. At least it was fair.',
  'My eyebrows had just grown back.',
  'If you need me, I’ll be the one glowing.',
  'I asked for a fan. You sent a man to applaud.'
 ],
 Flax: [
  'When you said we were starting from scratch, I had hoped you meant less itching.',
  'I can feel this job through my trousers already.',
  'The sheep offered us wool. I distinctly remember the sheep offering.',
  'When this becomes a shirt, I get first refusal.'
 ],
 Rope: [
  'I tied a knot in it so I remember why I quit my last job.',
  'If this is for a bell, I’m not getting up to ring it.',
  'I’ve tied both ends together. That should put a stop to it.',
  'How long? “From here to there” is a terrible measurement.'
 ],
 Fish: [
  'The trout took one look at our working conditions and swam back upstream.',
  'I’ll need a chair. The fish insist.',
  'If the float moves, wake me.',
  'I’ve named the worm. This is going to be difficult.'
 ],
 Stew: [
  'I tasted it. Legally, it is warm.',
  'You’re getting yesterday’s soup in a different bowl.',
  'The recipe says serve four. Are two of them bringing food?',
  'I’ve taken the turnips out. Taste it before you get angry.'
 ],
 Bricks: [
  'You said we were building a better world. How many bricks is that?',
  'We spent all morning smashing rocks. Now I’m baking new ones.',
  'I’ll make one. You can show the others what to do.',
  'If we stack them high enough, I won’t be able to see you.'
 ],
 Cloth: [
  'I made the union flag twice as wide. The vote was unanimous again.',
  'I’m weaving my notice into the hem. Read it carefully.',
  'You can have the next yard. This bit’s a hammock.',
  'I just sat down and the loom has pedals.'
 ],
 Nails: [
  'A hammer is just a very small way of arguing with wood.',
  'I’ll let my thumb know the good news.',
  'The last six went into a sign saying “More nails needed”.',
  'Could you hold this one? I’m curious about something.'
 ],
 Tools: [
  'Making tools so I can work faster. I see who this benefits.',
  'First I’ll make a tool that points at things. Then I can do your job.',
  'I’ll make a second hammer. You know where this is going.',
  'I’ve put your name on the shovel. Just to see what happens.'
 ],
 Chairs: [
  'I made mine squeak. Yours screams when you sit down. Shall I call that fair?',
  'I’ve been testing this chair for an hour. It needs another hour.'
 ],
 Carts: [
  'Didn’t we dismantle a perfectly good cart earlier?',
  'If the village has wheels, can we just keep going when the tax man calls?'
 ],
 Boxes: [
  'Eight ballot boxes. Two candidates. One of us is doing all the counting, isn’t he?',
  'If I win, you’re making the next eight.'
 ],
 Seals: [
  'I resign.',
  'Read my contract.',
  'I said I resign.',
  'Do I look like a knight?',
  'Fine. You chop wood. I’ll watch you fight.',
  'I have a family. Probably.',
  'I’ve sharpened your sword. That’s as close as I’m getting.',
  'I put it to the union. We both screamed.',
  'I’ll guard the hut. From inside.',
  'You keep pressing that. I keep living.'
 ]
}
function turnipReply(){
 if(!s.toughGuyShown){
  s.toughGuyShown=true
  note('Bert · “'+toughGuy+'”')
 }else bertProtest('Turnips')
}
function bertProtest(key){
 const lines=bertJobs[key]
 const saved=s.bertReplies?.[key]
 const index=Number.isInteger(saved)&&saved>=0&&saved<lines.length?saved:0
 if(!s.bertReplies||typeof s.bertReplies!=='object'||Array.isArray(s.bertReplies))s.bertReplies={}
 s.bertReplies[key]=(index+1)%lines.length
 note('Bert · “'+lines[index]+'”')
}
const bertChapters = {
 0: 'You bring the logs. I’ll bring my opinions.',
 1: 'I helped with the roof. I expect a bed.',
 2: 'A bed! Finally, a job I’m qualified for.',
 3: 'A meadow! I’ve picked out a spot for a very long lunch.',
 4: 'A free bridge. Good. Now we can walk to work in two directions.',
 5: 'The soup is on the house. I checked the roof. It actually is.',
 6: 'The mill leans left. I lean towards going home.',
 7: 'I signed twice. Once as Bert, once as the entire union.',
 8: 'I christen this ship The Turnip. May it float better than the stew.',
 9: 'Uninhabited, you said. Then who has been sending the bills?',
 10: 'A modest keep. I can tell by how far I have to walk to sweep it.',
 11: 'Lordship abolished. Dishes remain. I counted.',
 12: 'You waved a piece of toast and we got a monarchy. Do not touch the jam.',
 13: 'I’ve hidden the spoons. He’ll have to eat his soup with a warrant.',
 14: 'I kept the stone. I thought it might come in handy.',
 15: 'I spent all morning organising a day off. It’s nearly evening.',
 16: 'We’re moving the village? I’ll take the sign.',
 17: 'If I win the vote, your first duty will be to look busy.',
 18: 'An entire revolution, and we’ve still got the same washing up.'
}
const bertSmallTalk = [
 'I thought being my own man meant fewer people saying “Bert”.',
 'Put “Assistant to the Former Peasant” on my door. After you buy me a door.',
 'I take my tea like I take my orders. With a long pause first.'
]
let bertTopic = '', bertLineIndex = 0
function talkToBert(){
 s.talks++
 const worker = s.people[1]
 const job = jobs[worker.task]?.[0]
 const issue = status(s,1).why
 const lines = [
  ...(job && issue ? ['I asked for supplies. The cupboard referred me to you.'] : []),
  ...(job && !s.meal && !s.stock.Turnips && !s.stock.Stew ? ['I can work on an empty stomach. The stomach has filed an objection.'] : []),
  bertChapters[s.stage],
  ...bertSmallTalk,
  ...(job ? bertJobs[job] : [])
 ].filter(Boolean)
 const topic = JSON.stringify(lines)
 if (topic !== bertTopic){
  bertTopic = topic
  bertLineIndex = 0
 }
 note('Bert · “'+lines[bertLineIndex++ % lines.length]+'”')
}
const orderBox=document.querySelector('#order-box')
let pendingOrder=null
function orderAmount(task,count){
 const [key,,,qty]=jobs[task]
 return task===fight?count+(count===1?' win':' wins'):amountText(key,count*qty)
}
function previewOrder(){
 const field=orderBox.querySelector('input')
 let n=field.valueAsNumber
 const {task,reward}=pendingOrder
 if(reward!==undefined){
  const hint=orderBox.querySelector('.hint')
  const left=winsUntilDrop(s,reward)
  if(!left){
   hint.textContent='Already found! Your current activity will continue.'
   orderBox.querySelector('output').textContent=gearName(reward)+' · In bag'
   orderBox.querySelector('#ordinary').disabled=true
   return
  }
  if(!pendingOrder.edited&&n!==left)field.value=n=left
  hint.textContent=gearName(reward)+' guaranteed within '+orderAmount(fight,left)+'. Fight this foe for the full count, even if it drops early.'+(s.people[0].queue.length?' Replaces your order.':'')
 }
 if(pendingOrder.goal!==undefined){
  const [key,,,qty]=jobs[task]
  const left=Math.max(0,pendingOrder.goal-s.stock[key])
  if(!pendingOrder.edited){
   const snack=task===jobIndex.Turnips&&s.stage===1&&left&&!s.meal&&!nextFood(s)?1:0
   const batches=Math.ceil((left+snack)/qty)
   if(n!==batches)field.value=n=batches
  }
  const p=s.people[pendingOrder.who]
  orderBox.querySelector('.hint').textContent=(left?'Missing '+left+' '+key.toLowerCase()+'. Whole batches may leave extra.':'Target reached.')+
   (p.task<0?'':' Replaces '+jobs[p.queue[0]?.task??p.task][1].toLowerCase()+'.')+
   (task===jobIndex.Turnips?' Bert eats from this stock.':'')
 }
 const ok=Number.isInteger(n)&&n>=1&&n<=999999
 const craft=orderBox.querySelector('#craft')
 craft.hidden=!Object.keys(jobs[task][4]).length
 craft.disabled=!ok
 const path=orderBox.querySelector('#recipe-path')
 path.textContent=''
 if(ok&&!craft.hidden){
  const steps=craftPreview(s.stock,task,n)
  const cost=chapters[s.stage][2]
  const reserved=Object.keys(cost).filter(k=>k!==jobs[task][0]&&s.stock[k]&&isCraftStep(task,jobIndex[k]))
  path.textContent='Craft All gathers missing materials and crafts the order. Estimate with current stock · '+
   Array.from(steps,([id,count])=>orderAmount(id,count)).join(' · ')+(reserved.length?' · May use chapter supplies — '+reserved.join(', '):'')
 }
 const needs=Object.entries(jobs[task][4]).map(([k,v])=>v*n+' '+k.toLowerCase()+' ('+s.stock[k]+' stored)')
 orderBox.querySelector('output').textContent=pendingOrder.goal!==undefined&&!pendingOrder.edited&&!n?'Already in storage':ok?orderAmount(task,n)+(needs.length?' · Needs '+needs.join(' + '):''):'Enter 1 to 999,999 whole batches.'
 orderBox.querySelector('#ordinary').disabled=!ok
}
function editOrder(task,reward,goal){
 const who=task===fight?0:actor
 pendingOrder={task,who,reward,goal,foe:task===fight?opponent(s):undefined}
 const p=s.people[who]
 orderBox.querySelector('h3').textContent=nameOf(who)+' · '+jobs[task][1]
 orderBox.querySelector('label').textContent=task===fight?'Wins against '+foes[opponent(s)]:'Batches · '+jobs[task][3]+' per batch'
 const action=task===fight?'Fight':Object.keys(jobs[task][4]).length?'Craft':'Gather'
 orderBox.querySelector('#ordinary').textContent=action
 orderBox.querySelector('.hint').textContent=p.queue.length?'Replaces the current order.':p.task===task?'Includes the current batch.':'Stops at the selected amount.'
 if(task===fight)orderBox.querySelector('.hint').textContent='This target stays through chapter changes. Pick another foe to switch.'+(p.queue.length?' Replaces your order.':'')
 const project=task>fight
 const product=jobs[task][0]
 const missing=(chapters[s.stage][2][product]||0)-s.stock[product]
 if(project)orderBox.querySelector('.hint').textContent='One per batch. Craft All gathers ingredients and uses your stock, including chapter supplies.'+(p.queue.length?' Replaces your order.':'')
 orderBox.querySelector('input').value=project?Math.max(1,missing):reward===undefined?1:winsUntilDrop(s,reward)
 previewOrder()
 orderBox.showModal()
}
if(orderBox){
 orderBox.oninput=()=>{pendingOrder.edited=true;previewOrder()}
 orderBox.onclick=e=>{
  if(e.target.dataset.count){
   pendingOrder.edited=true
   orderBox.querySelector('input').value=e.target.dataset.count
   previewOrder()
  }
  if(e.target.dataset.cancel)orderBox.close()
 }
 orderBox.onsubmit=e=>{
  e.preventDefault()
  const {who,task}=pendingOrder
  tick()
  previewOrder()
  if(orderBox.querySelector('#ordinary').disabled)return
  const n=orderBox.querySelector('input').valueAsNumber
  const p=s.people[who]
  const started=p.task!==task
  const auto=e.submitter?.id==='craft'
  // A previous order may have finished while the amount dialog was open.
  if(!startJob(s,who,task,n,auto,pendingOrder.foe))return
  orderBox.close()
  if(task===fight)battleStart()
  else if(task===jobIndex.Turnips&&s.stage>=2)turnipReply()
  else if(who&&started)bertProtest(jobs[task][0])
  else note(nameOf(who)+' · Started '+orderAmount(task,n))
  save()
  render(true)
 }
}
function jobButtons(task,running){
 const repeat=running&&!s.people[actor].queue.length
 const amount=Object.keys(jobs[task][4]).length?'Craft':'Amount'
 return '<div class="job-actions">'+btn('start:'+task,repeat?'Running':'Start',repeat?'':'primary',repeat)+
  btn('amount:'+task,amount,'link')+'</div>'
}
function orderStatus(person){
 const order=person.queue[0]
 if(!order)return ''
 const legacy=person.queue.length>1?' · '+(person.queue.length-1)+' more from previous save':''
 return '<span class="order-status">'+(order.auto?'Craft All · ':'')+orderAmount(order.task,order.left)+' left'+(order.task===fight?' · '+foes[opponent(s)]:'')+legacy+'</span>'
}
function mealLabel(key){
 const seconds=foodTime(s,key)
 return Math.floor(seconds/60)+' min'+(seconds%60?' '+seconds%60+'s':'')
}
function foodPanel(){
 const worker=s.people[1]
 const next=nextFood(s)
 const current=s.mealKind==='Stew'?'Stew':s.mealKind==='Turnips'?'Turnip':'Meal'
 const left=Math.ceil(s.meal)
 const time=Math.floor(left/60)+'m '+String(left%60).padStart(2,'0')+'s'
 const fed=left?(s.mealKind?icon(s.mealKind):'')+current+(s.mealKind==='Stew'?' +20%':'')+' · <time id="fed-clock">'+time+'</time>'+(status(s,1).why?' paused':' left'):next?'Food ready':'Hungry · half speed'
 let html='<div class="line"><b class="meal">'+fed+'</b>'+btn('talk','Talk to Bert','link')+'</div>'
 html+='<span>Next · '+(next?icon(next)+((next==='Stew'?'Stew':'Turnip')+' · '+mealLabel(next)):s.stock.Turnips?'Turnips reserved for cooking':s.stock.Stew?'Stew set aside':'No food stored')+'</span>'
 if(!next&&s.stage>=2&&!worker.garden&&worker.task!==jobIndex.Turnips){
  html+='<div class="hunt-tip"><div><strong>Turnips · '+mealLabel('Turnips')+' each</strong>'+
    '<span>'+(worker.task<0?'Bert grows four batches.':'Bert resumes his job afterwards.')+'</span></div>'+btn('garden','Grow 12')+'</div>'
 }
 if(tab==='Work'||(!next&&s.stage>=2)){
  html+='<div class="line lunch"><div><strong>Auto-feed</strong><span>When hungry, Bert grows one batch of turnips, then resumes work.</span></div>'+
   '<button data-a="autoFeed" aria-label="Auto-feed" aria-pressed="'+s.autoFeed+'" class="'+(s.autoFeed?'selected':'')+'">'+(s.autoFeed?'On':'Off')+'</button></div>'
 }
 if(tab==='Work'){
  html+='<p class="hint">Hungry · 50% speed. Turnips · 100%. Stew · 120%. Stew replaces a turnip immediately. Turnip first protects stew during cooking and saves the chapter’s share. Stew first lets Bert eat it.</p>'+
   '<div class="choices">'+['Turnips','Stew'].map((k,i)=>btn('food:'+i,icon(k)+(i?'Stew':'Turnip')+(i===Number(s.stewFirst)?' ✓':'')+'<span>'+s.stock[k]+' stored · '+mealLabel(k)+'</span>',i===Number(s.stewFirst)?'selected':'')).join('')+'</div>'
 }
 return html
}
function staff(){
 const cards=s.people.map((person,index)=>{
  if(index===1&&!bertReady(s))return ''
  if(tab==='Work'&&index!==actor)return ''
  const task=person.garden?jobIndex.Turnips:person.task
  const info=status(s,index)
  const unit=task===fight?(s.resting?'s rest':'s per hit'):'s per batch'
  const speed=info.why||'Lv. '+level(person.xp[task])+' · '+info.seconds.toFixed(1)+unit
  const job=person.garden?'Growing lunch · '+person.garden.left+(person.garden.left===1?' batch':' batches')+' left':task<0?'Idle':title(task)+(tab==='Home'&&person.queue.length?' · '+orderAmount(person.queue[0].task,person.queue[0].left)+' left':'')
  const change=tab==='Home'?btn('work:'+index,task<0?'Choose job':'Change',task<0?'primary':''):''
  const needsLunch=person.garden&&person.task>=0&&s.autoFeed&&s.meal<=0&&!nextFood(s)
  const stop=needsLunch?'':person.garden?btn('resume',person.task<0?'Stop':'Resume'):task>=0?btn('stop:'+index,'Stop'):''
  return '<div class="line"><div class="actor"><small>'+nameOf(index)+'</small><strong>'+job+'</strong>'+
   (task<0?'':'<span>'+speed+'</span>')+'</div>'+change+stop+'</div>'+bar((person.garden??person).progress,'p'+index)+
   (person.garden&&person.task>=0?'<span>Paused · '+title(person.task)+' · '+Math.floor(person.progress*100)+'%</span>':'')
 }).join('')
 let food=''
 if(tab==='Home'&&!bertReady(s))food='<span>Bert joins when you gather your first resource.</span>'
 if(bertReady(s)&&(tab==='Home'||actor===1)){
  food=foodPanel()
  if(unionBoost(s))food+='<p class="compact ok">+25% speed · “Smells like motivation.”</p>'
  else if(unionSigned(s)&&tab==='Work')food+='<p class="hint">Cook stew yourself for +25% Bert speed.</p>'
 }
 return '<section>'+cards+(tab==='Work'?orderStatus(s.people[actor]):'')+food+'</section>'
}
const homes=['Runaway camp','Thatched hut','Turnip farm','Mill village','Island fort','Pomp’s old keep']
function paintHome(){
 const index=[0,1,1,2,2,2,3,3,4,4][s.stage]??5
 const header=document.querySelector('header')
 header.style.backgroundPosition='center, '+(index%2*100)+'% '+(Math.floor(index/2)*50)+'%'
 header.querySelector('strong').textContent=homes[index]
}
function eventCard(){
 if(s.event===-1)return ''
 const [heading,text,first,second]=incidents[s.event]
 const options=[first,second].map(([label,reward],index)=>{
  const amounts=Object.entries(reward).map(([key,count])=>(count>0?'+':'')+count+' '+key.toLowerCase())
  const cost=eventCost(reward)
  const missing=Object.entries(cost).filter(([key,n])=>s.stock[key]<n)
  const rewardLabel=missing.length?missing.map(([key,n])=>s.stock[key]+' / '+n+' '+key.toLowerCase()).join(' · '):amounts.length?amounts.join(' · '):'Go to court'
  return btn('event:'+index+':'+s.event,label+'<span>'+rewardLabel+'</span>','',!can(s,cost))
 }).join('')
 return '<article class="incident"><small>Meanwhile at home</small><h3>'+heading+'</h3><p>'+text+'</p><div class="choices">'+options+'</div></article>'
}
function skillInfo(person,task){
 const xp=person.xp[task]
 const rank=level(xp)
 const base=5*(rank-1)**2
 const next=5*rank**2
 return '<div class="skill"><span>Lv. '+rank+' · '+xp+' / '+next+' XP</span><span>+'+Math.min(100,(rank-1)*4)+'% speed</span></div>'+bar((xp-base)/(next-base))
}
function nextJobs(){
 const locked=jobs.filter((job,t)=>job[5]>s.stage&&t!==fight)
 if(!locked.length)return ''
 const next=Math.min(...locked.map(job=>job[5]))
 return '<p class="hint">After chapter '+next+' · '+locked.filter(job=>job[5]===next).map(job=>job[1]).join(' · ')+'</p>'
}
const opponents=document.querySelector('#opponents')
const stopBox=document.querySelector('#stop-box')
const opponentList=opponents.querySelector('.opponent-list')
function gearName(id){
 return trophies[id].name+(s.ranks[id]?' +'+s.ranks[id]:'')
}
function dropLabel(id){
 if(s.ranks[id]===5)return 'Max +5'
 return (s.owners[id]===-2?'':'↑ ')+lootChance(s,id)+'%'
}
function opponentRow(id){
 const follow=id===-1
 const enemy=follow?latestEnemy(s):id
 const item=trophies[enemy]
 const reward=s.wins[enemy]+' wins'
 const name=follow?'Follow story':(bosses[enemy]?'Boss · ':'')+foes[enemy]
 const detail=follow?foes[enemy]:gearDrops(enemy).map(gearName).join(' · ')
 return '<button data-enemy="'+id+'" aria-pressed="'+((s.people[0].queue[0]?.task===fight?opponent(s):s.target)===id)+'">'+
  icon(follow?'Weapon':item.slot)+'<strong>'+name+'<span>'+detail+'</span></strong>'+
  (follow?'':'<span class="drop">'+reward+'</span>')+'</button>'
}
function openOpponents(){
 const rows=foes.map((_,id)=>availableEnemy(s,id)?opponentRow(id):'').join('')
 opponentList.innerHTML=opponentRow(-1)+rows
 opponents.showModal()
 const selected=opponentList.querySelector('[aria-pressed=true]')
 selected.focus({preventScroll:true})
 selected.scrollIntoView({block:'nearest'})
}
opponentList.onclick=e=>{
 const choice=e.target.closest('button[data-enemy]')
 if(!choice)return
 tick()
 targetEnemy(s,Number(choice.dataset.enemy))
 opponents.close()
 save()
 render(true)
 document.querySelector('#opponent')?.focus({preventScroll:true})
}

let switching=null
function requestStart(task){
 const who=task===fight?0:actor
 const person=s.people[who]
 if(person.queue.length){
  switching={who,task}
  stopBox.querySelector('h3').textContent='Switch to '+jobs[task][1].toLowerCase()+'?'
  stopBox.querySelector('p').textContent=nameOf(who)+' · '+orderAmount(person.queue[0].task,person.queue[0].left)+' left'
  stopBox.querySelector('span').textContent='Starts continuous work and cancels outstanding orders. Finished items stay in storage.'
  stopBox.showModal()
  return
 }
 beginContinuous(who,task)
}
function beginContinuous(who,task){
 if(!startJob(s,who,task))return
 if(task===jobIndex.Turnips&&s.stage>=2)turnipReply()
 else if(who)bertProtest(jobs[task][0])
 else if(task===fight)battleStart()
 else note('Started · '+title(task))
}
stopBox.querySelector('[data-clear]').onclick=()=>{
 tick()
 stopBox.close()
 beginContinuous(switching.who,switching.task)
 save()
 render(true)
}
for(const modal of [opponents,stopBox]){
 modal.querySelector('[data-close]').onclick=()=>modal.close()
 modal.onclick=e=>{
  if(e.target!==modal)return
  const bounds=modal.getBoundingClientRect()
  if(e.clientX<bounds.left||e.clientX>bounds.right||e.clientY<bounds.top||e.clientY>bounds.bottom)modal.close()
 }
}

let combatActor=0
function gearEffect(id){
 const item=trophies[id]
 return '+'+itemPower(s,id)+effectNames[item.effect]+(item.crit?' · '+item.crit+'% crit':'')
}
function gearDrop(id){
 const item=trophies[id]
 const state=s.owners[id]===-2?'≤ '+orderAmount(fight,winsUntilDrop(s,id)):s.owners[id]===-1?'In bag':'Equipped'
 return '<button class="gear-drop" data-a="outfit:'+id+'">'+icon(item.slot)+
  '<div><small>'+nameOf(item.who)+' · '+item.slot+'</small><b class="'+item.rarity+'">'+gearName(id)+' ›</b><span>'+gearEffect(id)+'</span></div>'+
  '<div class="odds"><b>'+dropLabel(id)+'</b><span>'+state+'</span></div></button>'
}
function combatPanel(){
 if(s.stage<2)return '<section><small>Combat</small><h2>The tax goose awaits</h2><p>Finish chapter 2 to unlock auto battles. You fight. He has other plans.</p>'+btn('tab:Home','View chapter','primary')+'</section>'
 if(combatActor===1)return '<section class="refusal"><small>Bert · Combat record</small><h2>Absolutely not.</h2>'+
  '<p>“You said there’d be a tree.”</p><div class="line">Attack<b>0</b></div><div class="line">Defense<b>Behind a tree</b></div>'+
  '<div class="line">Special ability<b>I resign.</b></div>'+btn('resign','Send Bert into battle','primary wide')+'</section>'
 const id=opponent(s),stats=combatStats(s),hero=s.people[0],running=hero.task===fight
 const hp=(name,amount,max)=>'<div class="line"><strong>'+name+'</strong><b>'+Math.max(0,amount)+' / '+max+' HP</b></div>'+bar(Math.max(0,amount)/max)
 const rare=s.rare>=0,boss=bosses[id]
 const banter=running&&watchingFight()&&boss&&!s.wins[id]&&!s.losses[id]&&!rare?bossBanter[id]:''
 const reward=boss?'<span class="boss">'+(s.wins[id]?'✓ ':'First win · ')+boss.join(' · ')+'</span>':''
 const mode=hero.queue[0]?.task===fight?'Fixed target':s.target===-1?'Follow story':'Selected foe'
 const turn=running?(s.resting?'Resting · 12s':hero.queue.length?orderAmount(fight,hero.queue[0].left)+' left':'Fighting until stopped'):
  hero.task===-1?'Ready to fight':'Replaces '+jobs[hero.task][1].toLowerCase()
 const items=materialDrops(id).map(([key,min,max,chance])=>{
  const mult=rare?4:1
  return '<div class="line"><span>'+icon(key)+min*mult+(min===max?'':'–'+max*mult)+' '+key+'</span><b>'+chance+'%</b></div>'
 }).join('')
 const perk=stats.loot?stats.loot+'% chance to double materials. ':''
 const statsRow='<div class="battle-stats">'+[['Attack',stats.attack],['Defense',stats.defence],['Hit every',stats.seconds.toFixed(2)+'s'],['Crit',stats.crit+'%']].map(([label,value])=>'<div><span>'+label+'</span><b>'+value+'</b></div>').join('')+'</div>'
 return '<section class="duel" id="j'+fight+'">'+
  '<div class="row"><small>'+mode+'</small><span>'+s.wins[id]+' wins</span></div>'+
  '<button id="opponent" aria-haspopup="dialog" data-a="opponents">'+icon('Weapon')+foes[id]+'</button>'+
  (rare?'<small>Rare visitor · 4× materials · 2× gear chance</small>':boss?'<small>Area boss'+(stats.challenge?' · First win challenge':'')+'</small>':'')+
  '<p class="quip">'+(banter?'Bert · “'+banter+'”':rare?rareFoes[s.rare][1]:battleLoot[id][2])+'</p>'+
  hp('You',stats.health-s.wounds,stats.health)+hp(enemyName(s),stats.enemyHealth-s.damage,stats.enemyHealth)+
  statsRow+'<div class="line turn"><span>'+turn+'</span><span>−'+stats.incoming+' HP / hit taken</span></div>'+
  bar(running?hero.progress:0,running?'p0':'')+
  '<div class="battle-actions">'+(running?btn('stop:0','Stop battle','stop'):btn('start:'+fight,'Start battle','primary'))+btn('amount:'+fight,'Set wins')+'</div>'+
  skillInfo(hero,fight)+gearTip()+'</section>'+upgradeStrip()+
  '<section class="spoils"><div class="row"><h3>Victory loot</h3><span>'+s.stock.Seals+' seals stored</span></div>'+reward+
  '<div class="line"><span>'+icon('Seals')+amountText('Seals',stats.seals)+'</span><b>100%</b></div>'+items+
  gearDrops(id).map(gearDrop).join('')+
  '<p class="hint">'+perk+'Wins shown are the most you’ll need for the first drop. Each item rolls separately. Duplicates upgrade it to +5. Tap a piece to view gear.</p></section>'+
  '<section class="rules"><h3>How battles work</h3><p class="hint">You strike first. Critical hits deal double damage. A win heals you. A defeat gives 2 XP and a 12s rest before you retry. Area bosses have 30% more HP and hit 2 harder until your first win or two defeats.</p>'+
  '<p class="hint">Follow story changes opponents with each chapter. Set wins keeps the current foe. Choosing a different foe resets their HP. Rare visitors can replace the next foe after a normal win (5%).</p></section>'
}
let expandedJob=-1
let bagPage='Resources'
function subnav(labels,action,selected){
 return '<div class="subnav">'+labels.map((label,i)=>btn(action+':'+i,label,i===selected?'current':'')).join('')+'</div>'
}
function work(){
 const person=s.people[actor]
 const rows=jobs.map(([key,label,seconds,qty,recipe,gate,joke],task)=>{
  if(gate>s.stage)return ''
  if(task===fight)return ''
  const running=person.task===task
  const needs=Object.entries(recipe).map(([item,count])=>btn('find:'+item,icon(item)+s.stock[item]+'/'+count+' '+item,'link')).join(' ')
  const open=expandedJob===task
  const details=open?'<div class="job-info">'+skillInfo(person,task)+'<span>'+joke+'</span></div>':''
  const labelButton='<button class="detail-toggle" aria-expanded="'+open+'" data-a="details:'+task+'">'+icon(key)+label+'</button>'
  const summary='Lv. '+level(person.xp[task])+' · +'+amountText(key,qty)+' · '+s.stock[key]+' stored'
  return '<div class="job" id="j'+task+'"><div class="line"><div>'+labelButton+'<span>'+summary+'</span></div>'+
   jobButtons(task,running)+'</div>'+needs+details+'</div>'
 }).join('')
 return staff()+'<section class="jobs"><h3>Jobs</h3>'+
  '<span>Start repeats. Choose Amount or Craft to set a limit.</span>'+rows+nextJobs()+'</section>'
}
const bagPages=['Resources','Your gear','Bert’s gear','Save']
function armory(who){
 if(s.stage<2)return '<section><h3>'+bagPages[1+who]+'</h3><p>Finish chapter 2 to unlock combat and gear.</p></section>'
 const wornIn=slot=>trophies.findIndex((item,i)=>item.slot===slot&&s.owners[i]===who)
 const equipment=equipmentSlots[who].map(slot=>{
  const id=wornIn(slot)
  const name=id>=0?gearName(id):slot==='Weapon'?'Rolling pin':slot==='Tool'?'Hand axe':'Empty'
  return '<div>'+icon(slot)+slot+'<strong>'+name+'</strong>'+(id>=0?'<span>'+gearEffect(id)+'</span>':'')+'</div>'
 }).join('')
 const ids=trophies.map((_,i)=>i).filter(i=>trophies[i].who===who&&availableEnemy(s,itemSource(i)))
 const itemRow=id=>{
  const item=trophies[id],worn=s.owners[id]===who,missing=s.owners[id]===-2
  const old=wornIn(item.slot)
  const change=old<0||worn?'':itemPower(s,id)-itemPower(s,old)
  const compare=change===''?'':'<span class="'+(change>0?'ok':'')+'">'+(change>0?'+':'')+change+effectNames[item.effect]+' vs equipped</span>'
  const button=missing?btn('hunt:'+itemSource(id),'Find ›','link'):btn('wear:'+id,worn?'Remove':'Equip',worn?'':'primary')
  return '<div class="job line gear-row" id="gear-'+id+'"><div><small class="'+item.rarity+'">'+item.rarity+' · '+item.slot+'</small><b>'+gearName(id)+'</b>'+
   '<span>'+gearEffect(id)+'</span>'+compare+'<span>'+(missing?foes[itemSource(id)]+' · '+dropLabel(id):worn?'Equipped':'In bag')+'</span></div>'+button+'</div>'
 }
 const found=ids.filter(i=>s.owners[i]===-1).concat(ids.filter(i=>s.owners[i]===who))
 const missing=ids.filter(i=>s.owners[i]===-2)
 const info=who?'Bert alone wears work gear. A lunchbox extends new meals. Double output gives a free extra batch except on chairs, carts and ballot boxes.':'Combat gear only affects battles. Double loot applies to materials, not seals or gear.'
 return '<section><div class="row"><h3>'+bagPages[who+1]+'</h3><span>'+found.length+' / '+trophies.filter(t=>t.who===who).length+' found</span></div><div class="slots">'+equipment+
  '</div><p class="hint">'+info+' Duplicates upgrade gear to +5.</p></section>'+
  (found.length?'<section><h3>Owned</h3>'+found.map(itemRow).join('')+'</section>':'')+
  (missing.length?'<section><h3>Find in combat</h3>'+missing.map(itemRow).join('')+'</section>':'')
}
const axePending=()=>s.owners[axeId]===-1&&s.axeOffers!==5
function bag(){
 const menu=subnav(bagPages,'bag',bagPages.indexOf(bagPage))+
  (axePending()&&bagPage!=='Save'?'<div class="hunt-tip"><div><strong>The Axe of Eternal Labour</strong><span>Bert has reservations.</span></div>'+btn('wear:'+axeId,'Offer axe','primary')+'</div>':'')
 if(bagPage===bagPages[1]||bagPage===bagPages[2])return menu+upgradeStrip()+armory(bagPages.indexOf(bagPage)-1)
 if(bagPage==='Resources')return menu+upgradeStrip()+'<section class="resources"><h2>Resources</h2>'+jobs.filter(j=>j[5]<=s.stage).map(([k])=>'<div class="line">'+btn('find:'+k,icon(k)+projectName(k)+' ›','link')+'<b>'+s.stock[k]+'</b></div>').join('')+'</section>'
 return menu+'<section><h3>Save game</h3><p>'+(storageOK?'Saved on this device.':'Automatic saving unavailable.')+' Up to 24 hours of work per absence.</p><div class="row">'+btn('export','Export save')+'<label class="file">Import save<input hidden type="file" accept=".json"></label></div></section>'
}
const bertOutfitReplies = {
 Hat: 'Does this make me look like I’m in charge? Tell me it doesn’t.',
 Gloves: 'Lovely. Now even my fingers have jobs.',
 Boots: 'Are these for walking away?',
 Ring: 'If this is for a long service award, I’d still prefer a chair.',
 Tool: 'Twice the work for exactly the same pay. Wonderful.',
 Lunchbox: 'Finally. Equipment I can get behind.'
}
function updatePanel(current, next){
 if(current.outerHTML===next.outerHTML)return
 const containsPicker=current.querySelector('#opponent')&&next.querySelector('#opponent')
 if(containsPicker&&current.childElementCount===next.childElementCount){
  // Keep the focused battle controls connected while supplies update.
  current.className=next.className
  Array.from(next.children).forEach((child,index)=>updatePanel(current.children[index],child))
 }else{
  current.replaceWith(next.cloneNode(true))
 }
}
function render(force=false){
 if(combatNote&&!watchingFight())note('')
 const sig=JSON.stringify([s.stage,s.autoFeed,s.people[1].garden?.left,s.away,storyPage===2?s.journal:null,s.stock,s.wins,s.losses,document.hidden,s.firstLoot,s.ranks,s.rare,s.owners,s.target,s.wounds,s.damage,s.resting,s.event,s.longBreak,s.mealKind,s.stewFirst,s.people.map(p=>[p.queue,p.task,p.xp[p.task]]),Math.ceil(s.meal/60),actor,tab,storageOK])
 if(!force&&sig===dirty)return
 dirty=sig
 document.querySelector('header').hidden=tab!=='Home'
 if(tab==='Home')paintHome()
 const workTabs=tab==='Work'&&bertReady(s)?subnav(['You','Bert'],'actor',actor):
  tab==='Combat'&&s.stage>=2?subnav(['You','Bert'],'fighter',combatActor):''
 const html='<div class="pinned"><nav>'+['Home','Work','Combat','Bag','Story'].map(t=>btn('tab:'+t,t+(t==='Home'&&(s.event>=0||s.away)?' ◆':t==='Bag'&&(axePending()||gearUpgrades(s).length)?' ↑':''),t===tab?'selected':'')).join('')+'</nav>'+workTabs+'</div>'+(!storageOK?'<div class="hunt-tip"><span>Auto-save unavailable. Export before closing.</span>'+btn('export','Export')+'</div>':'')+(tab==='Home'?awayReport()+goal()+upgradeStrip()+eventCard()+staff()+(!bertReady(s)?'<p>Tap Logs to start chopping. Your lord can no longer take a cut.</p>':''):tab==='Work'?work():tab==='Combat'?combatPanel():tab==='Bag'?bag():story())
 const temp=document.createElement('main');temp.innerHTML=html
 for(let i=0;i<temp.children.length;i++){
 const a=root.children[i],b=temp.children[i]
 if(!a)root.append(b.cloneNode(true))
 else updatePanel(a,b)
 }
 while(root.children.length>temp.children.length)root.lastChild.remove()
}
root.onclick=e=>{
 const el=e.target.closest('button');if(!el)return
 tick()
 const [a,k,eventId]=el.dataset.a.split(':'),i=Number(k)
 if(tab!=='Work'&&(a==='tab'&&k==='Work'||a==='find'&&k!=='Seals'))actor=bertReady(s)?1:0
 if(a==='tab')tab=k
 if(a==='fighter')combatActor=i
 if(a==='journal')storyPage=i
 if(a==='dismissAway')delete s.away
 if(a==='garden'&&growLunch(s))turnipReply()
 if(a==='resume')delete s.people[1].garden
 if(a==='autoFeed'){
  s.autoFeed=!s.autoFeed
  note(s.autoFeed?'Bert · “I’m in charge of catering now?”':'Auto-feed off · Bert will finish any lunch break in progress.')
 }
 if(a==='details')expandedJob=expandedJob===i?-1:i
 if(a==='bag')bagPage=bagPages[i]
 if(a==='outfit'){
  tab='Bag'
  bagPage=bagPages[1+trophies[i].who]
  if(k!==undefined&&s.firstLoot===i)delete s.firstLoot
 }
 if(a==='build'&&build(s,i||1)){
  const reply=s.ending===2?'As chairman, I declare a small sit-down.':s.ending===1?'I’ve got a key. Now I need trousers with pockets.':bertChapters[s.stage]
  note(reply?'Bert · “'+reply+'”':'Chapter complete · '+chapters[s.stage][0])
 }
 if(a==='event'&&chooseEvent(s,Number(eventId),i)){
  const [,reward,reply]=incidents[Number(eventId)][i+2]
  note(reply?'Bert · “'+reply+'”':'Received '+ingredients(reward))
 }
 if(a==='upgradeAll'){
  const equipped=equipUpgrades(s)
  const bert=equipped.filter(id=>trophies[id].who===1)
  if(equipped.length){
   const reply=bert.length?' · Bert · “'+bertOutfitReplies[trophies[bert[0]].slot]+'”':''
   note('Equipped '+equipped.length+(equipped.length===1?' upgrade':' upgrades')+reply)
  }
 }
 if(a==='wear'){
  const recipient=s.owners[i]>=0?-1:trophies[i].who
  if(i===axeId&&recipient===1&&offerAxe(s)){
   const replies=['No.', 'I know what that thing does.', 'You think I haven’t read the description?', itemPower(s,i)+'% MORE WORK?! ARE YOU INSANE?', 'Fine. But I’m taking tomorrow off.']
   note('Bert · “'+replies[s.axeOffers-1]+'”'+(s.axeOffers===5?' · Award unlocked · Against His Better Judgment':''))
  }else if(wear(s,i,recipient)&&recipient===1){
   const special={27:'Finally. You understand me.',39:'Take them off. TAKE THEM OFF.',40:'I’d rather walk barefoot.'}
   note('Bert · “'+(special[i]||bertOutfitReplies[trophies[i].slot])+'”')
  }
 }
 if(a==='hunt'){
  targetEnemy(s,i)
  combatActor=0
  tab='Combat'
 }
 if(a==='talk')talkToBert()
 if(a==='heroGear'){tab='Bag';bagPage=bagPages[1]}
 if(a==='pursue'){
  if(itemSource(i)===opponent(s)&&winsUntilDrop(s,i))editOrder(fight,i)
  else render(true)
  return
 }
 if(a==='amount'){editOrder(i);return}
 if(a==='food'){
  const first=!s.tastedStew
  if(preferStew(s,!!i))stewReply(first)
  else if(i)note(s.mealKind==='Stew'&&s.meal>0?'Bert · “I’m still eating.”':'Bert · “Stew first? You’ll have to cook it first.”')
  else if(s.stock.Stew)battleLine(['I can SEE the stew.', 'You know I can open the cupboard myself, right?'],false)
  else note('Bert · “Turnips again. What a time to be alive.”')
 }
 if(a==='resign'&&combatActor===1&&s.stage>=2)bertProtest(jobs[fight][0])
 if(a==='find'){
  const task=jobIndex[k]
  if(task!==fight&&tab==='Home'&&bertReady(s)&&s.stock[k]<chapters[s.stage][2][k]&&s.people[1].queue[0]?.task!==task){
   actor=1
   editOrder(task,undefined,chapters[s.stage][2][k])
   return
  }
  tab='Work'
  focus=task
  if(focus===fight){focus=-1;tab='Combat';combatActor=0}
 }
 if(a==='actor'||a==='work'){
  actor=i
  tab='Work'
  if(a==='work'&&s.people[i].task===fight){combatActor=0;tab='Combat'}
 }
 if(a==='start')requestStart(i)
 if(a==='opponents'){openOpponents();return}
 if(a==='stop')assign(s,i,-1)
 if(a==='export'){
 const link=document.createElement('a');link.download='Peasant-No-More.json';link.href=URL.createObjectURL(new Blob([JSON.stringify(s)],{type:'application/json'}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000)
 }
 save();render(true)
 if(a==='outfit'&&k!==undefined){
  const gear=document.getElementById('gear-'+i)
  if(gear){gear.scrollIntoView({block:'center'});gear.closest('.job').classList.add('focus')}
 }
 else if(focus>=0){const j=document.getElementById('j'+focus);j.scrollIntoView({block:'center'});j.classList.add('focus');focus=-1}
 else if(!['export','actor','fighter','stop','start','talk','garden','resume','autoFeed','food','remove','resign','wear','upgradeAll','event','details'].includes(a))window.scrollTo(0,0)
}
root.onchange=async e=>{
 const file=e.target.files?.[0]
 if(!file)return
 e.target.value=''
 let copy
 try{copy=restore(await file.text())}
 catch{note('Invalid save. Your game is unchanged.');return}
 if(!confirm('Replace this Peasant No More save?'))return
 try{
  lastSaved=localStorage.getItem(key)
  storageOK=true
 }catch{storageOK=false}
 s=copy
 actor=0;combatActor=0;bagPage='Resources';storyPage=0;expandedJob=-1;tab='Home'
 tick();save();render(true)
 note(storageOK?'Save imported.':'Imported for this session only. Storage is unavailable. Export before closing.')
}
tick();render();save()
setInterval(()=>{
 if(document.hidden)return
 tick()
 render()
 const clock=document.getElementById('fed-clock')
 const left=Math.ceil(s.meal)
 if(clock)clock.textContent=Math.floor(left/60)+'m '+String(left%60).padStart(2,'0')+'s'
 if(orderBox.open&&pendingOrder)previewOrder()
 else if(stopBox.open)return
 else if(opponents.open){
  const id=opponent(s)
  const badge=opponentList.querySelector('[data-enemy="'+id+'"] .drop')
  if(badge)badge.textContent=s.wins[id]+' wins'
 }else overhear()
},250)
setInterval(save,5000)
document.addEventListener('visibilitychange',()=>{if(document.hidden&&combatNote)note('')})
function flush(){if(!document.hidden)tick();save()}
document.addEventListener('visibilitychange',()=>{flush();render(true)});window.addEventListener('pagehide',flush)
function smooth(){
 s.people.forEach((p,i)=>{const u=document.getElementById('p'+i),v=status(s,i);if(u)u.style.transform='scaleX('+Math.min(1,(p.garden??p).progress+(v.why?0:Math.max(0,Date.now()-s.at)/1000/v.seconds))+')'})
 requestAnimationFrame(smooth)
}
smooth()
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js')
