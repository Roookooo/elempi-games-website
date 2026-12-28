const root=document.querySelector('#game'),key='peasant-no-more-1'
let s=fresh(),tab='Home',actor=0,focus=-1,timer,dirty='',storageOK=true
function note(text){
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
function overhear(){
 if(document.hidden||s.stage<2||tab!=='Home'||Date.now()<nextAside)return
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
 if(lootFeed.childElementCount>=4)lootFeed.firstElementChild.remove()
 lootFeed.append(node)
 setTimeout(()=>node.remove(),1800)
}
const starts=['I’ll wait behind this tree here.', 'You have my full emotional support.', 'I’ll guard the sandwiches.', 'I believe in you. From a distance.', 'We agreed on farming.', 'If you die, can I have the house?', 'I’ll be right behind you. About a mile.']
const chickenLines=['Careful. She looks experienced.', 'That’s the one that chased me yesterday.', 'I still owe her an egg.']
const victories=['We did it!', 'Excellent teamwork.', 'I think my shouting helped.', 'I held the tree steady. You’re welcome.']
let lastBattleLine='',lastVictory=0
function battleLine(lines){
 const pool=lines.filter(line=>line!==lastBattleLine)
 lastBattleLine=pool[Math.floor(Math.random()*pool.length)]
 note('Bert · “'+lastBattleLine+'”')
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
function tick(){
 const wasResting=s.resting
 const hadGear=s.owners.some(o=>o!==-2)
 const previousRanks=s.ranks.slice()
 const boss=opponent(s)
 const previousWins=s.wins[boss]
 const firstBoss=bosses[boss]&&!s.wins[boss]
 let completedBatch = false
 const previousEvent=s.event
 const now=Date.now(),dt=Math.max(0,(now-s.at)/1000)
 if(dt>=86400)s.longBreak=true
 if(dt>60){
 const oldItems=s.owners.slice()
 const before={...s.stock};advance(s,Math.min(dt,86400))
 const plus=Object.keys(before).filter(k=>s.stock[k]>before[k]).map(k=>'+'+(s.stock[k]-before[k])+' '+k)
 const loot=trophies.filter((_,id)=>oldItems[id]===-2&&s.owners[id]!==-2)
 plus.push(...loot.map(item=>item.name))
 if(firstBoss&&s.wins[boss])plus.push(bosses[boss].join(' · '))
 s.ranks.forEach((rank,id)=>{
  if(rank>previousRanks[id])plus.push(trophies[id].name+' +'+rank)
 })
 if(plus.length)note('While away · '+plus.join(', ')+(dt>86400?' · 24h limit':''))
 }else advance(s,dt,(item, quantity)=>{
  completedBatch = true
  if (!document.hidden) showLoot(item, quantity)
 })
 if(firstBoss&&s.wins[boss]&&dt<=60)note('Boss defeated · '+bosses[boss].join(' · '))
 else if(!wasResting&&s.resting&&dt<=60&&now-lastDefeat>90000&&!document.hidden){
  lastDefeat=now
  note('Bert · “'+defeatLines[nextDefeat++%defeatLines.length]+'”')
 }
 else if(s.wins[boss]>previousWins&&dt<=5&&!document.hidden&&now-lastVictory>90000&&!document.querySelector('#note').textContent&&Math.random()<.15){
  lastVictory=now
  battleLine(victories)
 }
 if(!hadGear&&s.firstLoot!==undefined&&dt<=60)note('First gear · '+gearName(s.firstLoot)+' · Equip it on Home.')
 s.at=now
 if (completedBatch || dt>60 || s.event!==previousEvent) save()
}
const btn=(a,t,c='',off=false)=>'<button data-a="'+a+'" class="'+c+'" '+(off?'disabled':'')+'>'+t+'</button>'
const bar=(r,i='')=>'<i><u id="'+i+'" style="transform:scaleX('+Math.min(1,r)+')"></u></i>'
const nameOf=i=>i?'Bert':'You'
function amountText(key,n){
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
const awards=[
 ['Self-employed','Build your first hut',()=>s.stage,1],
 ['Meet the New Boss','Hire Bert',()=>s.stage,2],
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
 const unlocked=awards.filter(([,,progress,goal])=>progress()>=goal).length
 const menu=subnav(['Chapters','Awards · '+unlocked+'/'+awards.length],'journal',storyPage)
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

function firstGear(){
 const id=s.firstLoot
 if(id===undefined)return ''
 const item=trophies[id]
 const bonus='+'+itemPower(s,id)+(item.effect==='work'?'% work speed':' '+item.effect)
 return '<section class="row"><div><small>First gear</small><h3>'+gearName(id)+'</h3><span>'+bonus+' · Bag › Outfit</span></div>'+btn('outfit:'+id,'View gear','primary')+'</section>'
}
function goal(){
 const [name,story,c,label]=chapterAt(s.stage)
 return '<article><div class="row"><small>'+(label?'Chapter '+(s.stage+1)+' / '+(chapters.length-1):'Epilogue')+'</small></div><h2>'+name+'</h2><p>'+story+'</p>'+Object.entries(c).map(([k,n])=>'<div class="'+(s.stock[k]>=n?'ok':'')+'"><div class="line">'+btn('find:'+k,icon(k)+k+' ›','link')+'<b>'+(s.stock[k]>=n?'✓ ':'')+s.stock[k]+' / '+n+'</b></div>'+bar(s.stock[k]/n)+'</div>').join('')+buildButton(label,can(s,c))+'</article>'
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
function bertProtest(key){
 const lines=bertJobs[key]
 const saved=s.bertReplies?.[key]
 const index=Number.isInteger(saved)&&saved>=0&&saved<lines.length?saved:0
 if(!s.bertReplies||typeof s.bertReplies!=='object'||Array.isArray(s.bertReplies))s.bertReplies={}
 s.bertReplies[key]=(index+1)%lines.length
 note('Bert · “'+lines[index]+'”')
}
const bertChapters = {
 2: 'Which half of the hut is mine? The half with the roof, if we are still negotiating.',
 3: 'You fought the goose? I would have paid the tax.',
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
 const n=field.valueAsNumber
 const task=pendingOrder.task
 const ok=Number.isInteger(n)&&n>=1&&n<=999999
 const craft=orderBox.querySelector('#craft')
 craft.hidden=!Object.keys(jobs[task][4]).length
 craft.disabled=!ok
 const path=orderBox.querySelector('#recipe-path')
 path.textContent=''
 if(ok&&!craft.hidden){
  const steps=craftPreview(s.stock,task,n)
  path.textContent='Craft All gathers missing materials and crafts the order. Estimate with current stock · '+
   Array.from(steps,([id,count])=>orderAmount(id,count)).join(' · ')
 }
 const needs=Object.entries(jobs[task][4]).map(([k,v])=>v*n+' '+k.toLowerCase()+' ('+s.stock[k]+' stored)')
 orderBox.querySelector('output').textContent=ok?orderAmount(task,n)+(needs.length?' · Needs '+needs.join(' + '):''):'Enter 1 to 999,999 whole batches.'
 orderBox.querySelector('#ordinary').disabled=!ok
}
function editOrder(task){
 pendingOrder={task,who:actor,foe:task===fight?opponent(s):undefined}
 const p=s.people[actor]
 orderBox.querySelector('h3').textContent=nameOf(actor)+' · '+jobs[task][1]
 orderBox.querySelector('label').textContent=task===fight?'Wins against '+foes[opponent(s)]:'Batches · '+jobs[task][3]+' per batch'
 const action=task===fight?'Fight':Object.keys(jobs[task][4]).length?'Craft':'Gather'
 orderBox.querySelector('#ordinary').textContent=action
 orderBox.querySelector('.hint').textContent=p.queue.length?'Replaces the current order.':p.task===task?'Includes the current batch.':'Stops at the selected amount.'
 if(task===fight)orderBox.querySelector('.hint').textContent='This target stays through chapter changes. Pick another foe to switch.'+(p.queue.length?' Replaces your order.':'')
 orderBox.querySelector('input').value=1
 previewOrder()
 orderBox.showModal()
}
if(orderBox){
 orderBox.oninput=previewOrder
 orderBox.onclick=e=>{
  if(e.target.dataset.count){
   orderBox.querySelector('input').value=e.target.dataset.count
   previewOrder()
  }
  if(e.target.dataset.cancel)orderBox.close()
 }
 orderBox.onsubmit=e=>{
  e.preventDefault()
  const {who,task}=pendingOrder
  const n=orderBox.querySelector('input').valueAsNumber
  tick()
  const p=s.people[who]
  const started=p.task!==task
  const auto=e.submitter?.id==='craft'
  // A previous order may have finished while the amount dialog was open.
  if(!startJob(s,who,task,n,auto,pendingOrder.foe))return
  orderBox.close()
  if(task===fight)battleStart()
  else if(who&&started)bertProtest(jobs[p.task][0])
  else note(nameOf(who)+' · Started '+orderAmount(task,n))
  save()
  render(true)
 }
}
function jobButtons(task,running){
 const repeat=running&&!s.people[actor].queue.length
 const amount=task===fight?'Wins':Object.keys(jobs[task][4]).length?'Craft':'Amount'
 return '<div class="job-actions">'+btn('start:'+task,repeat?'Running':'Start',repeat?'':'primary',repeat)+
  btn('amount:'+task,amount,'link')+'</div>'
}
function orderStatus(person){
 const order=person.queue[0]
 if(!order)return ''
 const legacy=person.queue.length>1?' · '+(person.queue.length-1)+' more from previous save':''
 return '<span class="order-status">'+(order.auto?'Craft All · ':'')+orderAmount(order.task,order.left)+' left'+(order.task===fight?' · '+foes[opponent(s)]:'')+legacy+'</span>'
}
function foodPanel(){
 const next=nextFood(s)
 const current=s.mealKind==='Stew'?'Stew':s.mealKind==='Turnips'?'Turnip':'Meal'
 const left=Math.ceil(s.meal)
 const time=Math.floor(left/60)+'m '+String(left%60).padStart(2,'0')+'s'
 const fed=left?(s.mealKind?icon(s.mealKind):'')+current+' · <time id="fed-clock">'+time+'</time>'+(status(s,1).why?' paused':' left'):next?'Food ready':'Hungry · half speed'
 let html='<div class="line"><b class="meal">'+fed+'</b>'+btn('talk','Talk to Bert','link')+'</div>'
 html+='<span>Next · '+(next?icon(next)+(next==='Stew'?'Stew · 20 min':'Turnip · 5 min'):s.stock.Turnips?'Turnips reserved for cooking':'No food stored')+'</span>'
 if(tab==='Work'){
  html+='<p class="hint">Bert eats automatically while working. Turnips needed for cooking are set aside. Without spare food he works at half speed.</p>'+
   '<div class="choices">'+['Turnips','Stew'].map((k,i)=>btn('food:'+i,icon(k)+(i?'Stew':'Turnip')+(i===Number(s.stewFirst)?' ✓':'')+'<span>'+s.stock[k]+' stored · '+mealSeconds[k]/60+' min</span>',i===Number(s.stewFirst)?'selected':'')).join('')+'</div>'
 }
 return html
}
function staff(){
 const cards=s.people.map((person,index)=>{
  if(index===1&&s.stage<2)return ''
  if(tab==='Work'&&index!==actor)return ''
  const task=person.task
  const info=status(s,index)
  const unit=task===fight?(s.resting?'s rest':'s per hit'):'s per batch'
  const speed=info.why||'Lv. '+level(person.xp[task])+' · '+info.seconds.toFixed(1)+unit
  const job=task<0?'Idle':title(task)+(tab==='Home'&&person.queue.length?' · '+orderAmount(person.queue[0].task,person.queue[0].left)+' left':'')
  const change=tab==='Home'?btn('work:'+index,task<0?'Choose job':'Change',task<0?'primary':''):''
  const stop=task>=0?btn('stop:'+index,'Stop'):''
  return '<div class="line"><div class="actor"><small>'+nameOf(index)+'</small><strong>'+job+'</strong>'+
   (task<0?'':'<span>'+speed+'</span>')+'</div>'+change+stop+'</div>'+bar(person.progress,'p'+index)
 }).join('')
 let food=''
 if(tab==='Home'&&s.stage<2)food='<span>Bert joins after chapter 2.</span>'
 if(s.stage>=2&&(tab==='Home'||actor===1)){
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
 const locked=jobs.filter((job,t)=>job[5]>s.stage&&(!actor||t!==fight))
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
 const reward=dropLabel(enemy)
 const name=follow?'Follow story':(bosses[enemy]?'Boss · ':'')+foes[enemy]
 const detail=follow?foes[enemy]:gearName(enemy)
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
 const person=s.people[actor]
 if(person.queue.length){
  switching={who:actor,task}
  stopBox.querySelector('h3').textContent='Switch to '+jobs[task][1].toLowerCase()+'?'
  stopBox.querySelector('p').textContent=nameOf(actor)+' · '+orderAmount(person.queue[0].task,person.queue[0].left)+' left'
  stopBox.querySelector('span').textContent='Starts continuous work and cancels outstanding orders. Finished items stay in storage.'
  stopBox.showModal()
  return
 }
 beginContinuous(actor,task)
}
function beginContinuous(who,task){
 if(!startJob(s,who,task))return
 if(who)bertProtest(jobs[task][0])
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

function combatPanel(){
 const id=opponent(s)
 const stats=combatStats(s)
 const running=s.people[0].task===fight
 const hp=(name,amount,max)=>'<div class="line"><span>'+name+'</span><b>'+Math.max(0,amount)+' / '+max+' HP</b></div>'+bar(Math.max(0,amount)/max)
 const [resource,qty,joke]=battleLoot[id]
 const rare=s.rare>=0
 const boss=bosses[id]
 const reward=boss&&!rare?'<p class="boss">'+(s.wins[id]?'✓ ':'First win · ')+boss.join(' · ')+'</p>':''
 const prize=s.ranks[id]===5?'Max +5':s.owners[id]===-2?lootChance(s,id)+'% · guaranteed by win '+dropRate(id).guarantee:lootChance(s,id)+'% to upgrade to +'+(s.ranks[id]+1)
 return '<div class="job duel" id="j'+fight+'"><div class="line"><h3>'+icon('Weapon')+'Auto battle</h3>'+
 jobButtons(fight,running)+'</div>'+
 '<button id="opponent" aria-haspopup="dialog" data-a="opponents">'+(s.people[0].queue[0]?.task===fight?'Fixed target · ':s.target===-1?'Follow story · ':'')+foes[id]+'</button>'+
 (rare?'<small>Rare visitor · 4× loot · 2× drop chance</small>':boss?'<small>Area boss</small>':'')+
 '<p class="quip">'+(rare?rareFoes[s.rare][1]:joke)+'</p>'+reward+
 hp('You · '+stats.attack+' attack',stats.health-s.wounds,stats.health)+
 hp(enemyName(s)+' · '+stats.incoming+' damage',stats.enemyHealth-s.damage,stats.enemyHealth)+
 '<span>'+(s.resting?'Resting · heal before retrying. ':'')+'Win +'+stats.seals+' seals · '+amountText(resource,(rare?4:1)*qty)+' · '+s.wins[id]+' wins · '+s.stock.Seals+' seals stored</span>'+
 '<button class="link" data-a="outfit">'+icon(trophies[id].slot)+gearName(id)+' ›</button><span>'+prize+'</span>'+
 skillInfo(s.people[0],fight)+'<span>You strike first. Victory heals you. Defeat grants 2 XP and a 12s rest before retrying. Rare visitors have a 5% chance after ordinary wins. Switching foes resets their HP.</span></div>'
}
let expandedJob=-1
let bagPage='Stores'
function subnav(labels,action,selected){
 return '<div class="subnav">'+labels.map((label,i)=>btn(action+':'+i,label,i===selected?'current':'')).join('')+'</div>'
}
let showBuildings=false
const buildingJokes=[
 'The logs have their own yard now. I share a bed with the axe.',
 'I’ve trained the turnips to grow without supervision. Your turn.',
 'I’ve been replaced by a hole. I’d like the record to show it took a very large hole.',
 'The nets are working. I’ll stay by the river in case they have questions.'
]
function buildingPanel(){
 const rows=buildings.map(({name,stage,output,seconds},id)=>{
  const unit=s.buildings[id]
  const symbol=icon(Object.keys(output)[0])
  if(s.stage<stage)return '<div class="job"><b>'+symbol+name+'</b><span>After chapter '+stage+' · '+ingredients(output)+'</span></div>'
  const price=buildingCost(s,id)
  const level=unit.level
  const reason=buildingStatus(s,id)
  const rate=n=>Object.entries(output).map(([k,v])=>Number((v*n*3600/seconds).toFixed(1))+' '+k.toLowerCase()).join(' + ')
  const period=seconds/(level||1)
  const minutes=Math.floor(period/60)
  const secondsLeft=Number((period%60).toFixed(1))
  const duration=[minutes&&minutes+'m',secondsLeft&&secondsLeft+'s'].filter(Boolean).join(' ')
  const line=ingredients(output)+' every '+duration
  const costText=price?Object.entries(price).map(([k,n])=>
   btn('find:'+k,icon(k)+s.stock[k]+'/'+n+' '+k.toLowerCase(),'link'+(s.stock[k]>=n?' ok':''))).join(' '):''
  const targets=Object.keys(output).map(key=>{
   const full=s.stock[key]>=autoLimit[key]
   return '<span class="'+(full?'ok':'')+'">'+key+' · '+s.stock[key]+' stored · target '+autoLimit[key]+'</span>'
  }).join('')
  const state=level?'<div class="line"><span class="'+(reason?'':'ok')+'">'+(reason||'Running')+'</span>'+
   btn('pause:'+id,unit.paused?'Resume':'Pause','link')+'</div>'+bar(unit.progress,'machine'+id):''
  const speed=level?rate(level)+'/h':''
  const next=price?(level?' → ':'')+rate(level+1)+'/h':''
  return '<div class="job"><div class="row"><b>'+symbol+name+'</b><small>'+(level?'Lv. '+level+' / 5':'Not built')+'</small></div>'+
   '<span>'+line+'</span><span>'+speed+next+'</span>'+targets+state+
   (price?'<div class="row"><div>'+costText+'</div>'+btn('construct:'+id,level?'Upgrade':'Build','primary',!can(s,price))+'</div>':'')+'</div>'
 }).join('')
 return '<section class="machines"><h3>Buildings</h3><p class="hint">Work continues for up to 24 hours away. Each resource refills up to its target. You and Bert can gather more.</p>'+rows+'</section>'
}

function work(){
 const person=s.people[actor]
 if(showBuildings&&s.stage>=2)return buildingPanel()
 const rows=jobs.map(([key,label,seconds,qty,recipe,gate,joke],task)=>{
  if(gate>s.stage)return ''
  if(task===fight){
   if(!actor)return combatPanel()
   return '<div class="job"><div class="line"><div><b>'+icon('Weapon')+'Fight</b><span>Not in my contract.</span></div>'+
    btn('resign','I resign.')+'</div></div>'
  }
  const running=person.task===task
  const needs=Object.entries(recipe).map(([item,count])=>btn('find:'+item,icon(item)+s.stock[item]+'/'+count+' '+item,'link')).join(' ')
  const open=expandedJob===task
  const details=open?'<div class="job-info">'+skillInfo(person,task)+'<span>'+joke+'</span></div>':''
  const labelButton='<button class="detail-toggle" aria-expanded="'+open+'" data-a="details:'+task+'">'+icon(key)+label+'</button>'
  const summary='Lv. '+level(person.xp[task])+' · +'+amountText(key,qty)+' · '+s.stock[key]+' stored'
  return '<div class="job" id="j'+task+'"><div class="line"><div>'+labelButton+'<span>'+summary+'</span></div>'+
   jobButtons(task,running)+'</div>'+needs+details+'</div>'
 }).join('')
 const battle=s.stage>=2&&!actor?btn('find:Seals',icon('Weapon')+'Battle ↓','link'):''
 return staff()+'<section class="jobs"><div class="row"><h3>Jobs</h3>'+battle+'</div>'+
  '<span>Start repeats. Choose Amount or Craft to set a limit.</span>'+rows+nextJobs()+'</section>'
}
let wearer=0
function armory(){
 if(s.stage<2)return ''
 const pick=[0,1].map(i=>btn('wearer:'+i,nameOf(i),wearer===i?'selected':'')).join('')
 const slots=wearer?['Head','Body','Feet','Ring']:['Head','Body','Feet','Ring','Weapon']
 const equipment=slots.map(slot=>{
  const id=trophies.findIndex((item,i)=>item.slot===slot&&s.owners[i]===wearer)
  const name=id>=0?gearName(id):slot==='Weapon'?kits[1][s.weapon]:'Empty'
  return '<div>'+icon(slot)+slot+'<strong>'+name+'</strong></div>'
 }).join('')
 const items=trophies.map((item,id)=>{
  if(!availableEnemy(s,id))return ''
  const holder=s.owners[id]
  if(wearer&&item.effect!=='work')return ''
  const worn=holder===wearer
  const button=holder===-2?btn('hunt:'+id,'Find ›','link'):btn('wear:'+id,worn?'Remove':holder<0?'Equip':'Move here',worn?'':'primary')
  const description=item.effect==='work'?'% work speed':' '+item.effect
  return '<div class="job line"><div><small class="'+item.rarity+'">'+item.rarity+' · '+item.slot+'</small><b>'+gearName(id)+'</b>'+
   '<span>+'+itemPower(s,id)+description+' · '+(holder===-2?foes[id]:holder===-1?'In bag':nameOf(holder))+'</span></div>'+button+'</div>'
 }).join('')
 return '<section><div class="row"><h3>Outfit</h3>'+pick+'</div><div class="slots"><div>'+icon('Tool')+'Tool<strong>'+kits[0][s.people[wearer].gear]+'</strong></div>'+equipment+
  '</div><p class="hint">+'+bonus(s,wearer,'work')+'% work speed with equipment and perks. Duplicate drops automatically upgrade gear to +5.</p>'+items+'</section>'
}
const bagPages=['Stores','Outfit','Forge','Save']
function bag(){
 const menu=subnav(bagPages,'bag',bagPages.indexOf(bagPage))
 if(bagPage==='Outfit')return menu+(armory()||'<section><h3>Outfit</h3><p>Hire Bert in chapter 2 to unlock gear.</p></section>')
 if(bagPage==='Forge')return menu+'<section><h2>Forge</h2>'+[0,1,2].filter(i=>!i||s.stage>=2).map(i=>{
 const n=i===2?s.weapon:s.people[i].gear,c=cost(i===2,n),set=kits[+(i===2)]
 return '<div class="job"><b>'+(i===2?'Your weapon':nameOf(i))+' · '+set[n]+'</b><span>+'+n*35+'% '+(i===2?'combat · +'+n*3+' attack':'work')+' speed</span>'+(s.stage<2?'Forge opens after chapter 2.':i!==2&&n===1&&s.stage<masterToolsStage?'<p>Master tools · Unlock after chapter '+masterToolsStage+' on the island.</p>':c?'<p>'+ingredients(c)+'</p>'+btn('gear:'+i,'Forge '+set[n+1].toLowerCase(),'primary',!can(s,c)):'Fully upgraded')+'</div>'
 }).join('')+'</section>'
 if(bagPage==='Stores')return menu+'<section><h2>Stores</h2>'+jobs.filter(j=>j[5]<=s.stage).map(([k])=>'<div class="line">'+btn('find:'+k,icon(k)+k+' ›','link')+'<b>'+s.stock[k]+'</b></div>').join('')+'</section>'
 return menu+'<section><h3>Save game</h3><p>'+(storageOK?'Saved on this device.':'Automatic saving unavailable.')+' Up to 24 hours of work per absence.</p><div class="row">'+btn('export','Export save')+'<label class="file">Import save<input hidden type="file" accept=".json"></label></div></section>'
}
const bertOutfitReplies = {
 Head: 'Does this make me look like I’m in charge? Tell me it doesn’t.',
 Body: 'Pockets! Finally, somewhere to keep my resignation.',
 Feet: 'Excellent. Now I can leave work in comfort.',
 Ring: 'If this is for a long service award, I’d still prefer a chair.'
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
 const sig=JSON.stringify([s.stage,s.buildings.map(b=>[b.level,b.paused]),s.stock,s.weapon,s.firstLoot,s.ranks,s.rare,s.owners,s.target,s.wounds,s.damage,s.resting,s.event,s.longBreak,s.mealKind,s.stewFirst,s.people.map(p=>[p.queue,p.task,p.gear,p.xp[p.task]]),Math.ceil(s.meal/60),actor,tab,storageOK])
 if(!force&&sig===dirty)return
 dirty=sig
 document.querySelector('header').hidden=tab!=='Home'
 if(tab==='Home')paintHome()
 const workTabs=tab==='Work'&&s.stage>=2?subnav(['You','Bert','Buildings'],'actor',showBuildings?2:actor):''
 const html='<div class="pinned"><nav>'+['Home','Work','Bag','Story'].map(t=>btn('tab:'+t,t+(t==='Home'&&s.event>=0?' ◆':''),t===tab?'selected':'')).join('')+'</nav>'+workTabs+'</div>'+(tab==='Home'?firstGear()+goal()+eventCard()+staff()+(s.stage===0?'<p>Tap Logs to start chopping. Your lord can no longer take a cut.</p>':''):tab==='Work'?(showBuildings?'':firstGear())+work():tab==='Bag'?bag():story())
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
 if(a==='tab')tab=k
 if(a==='find'||a==='work'||a==='hunt')showBuildings=false
 if(a==='construct'&&construct(s,i)){
  note(s.buildings[i].level===1?'Bert · “'+buildingJokes[i]+'”':buildings[i].name+' · Level '+s.buildings[i].level)
 }
 if(a==='pause'&&s.buildings[i].level)s.buildings[i].paused=!s.buildings[i].paused
 if(a==='journal')storyPage=i
 if(a==='details')expandedJob=expandedJob===i?-1:i
 if(a==='bag')bagPage=bagPages[i]
 if(a==='outfit'){
  tab='Bag'
  bagPage='Outfit'
  wearer=0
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
 if(a==='wearer')wearer=i
 if(a==='wear'){
  const recipient=s.owners[i]===wearer?-1:wearer
  if(wear(s,i,recipient)&&recipient===1){
   note('Bert · “'+bertOutfitReplies[trophies[i].slot]+'”')
  }
 }
 if(a==='hunt'){
  targetEnemy(s,i)
  actor=0
  tab='Work'
  focus=fight
 }
 if(a==='talk')talkToBert()
 if(a==='amount'){editOrder(i);return}
 if(a==='food'){
  s.stewFirst=!!i
  note('Bert · “'+(i?'Stew first? I withdraw one complaint.':'Turnips again. What a time to be alive.')+'”')
 }
 if(a==='resign'&&actor===1&&s.stage>=2)bertProtest(jobs[fight][0])
 if(a==='find'){tab='Work';focus=jobs.findIndex(j=>j[0]===k);if(focus===fight)actor=0}
 if(a==='actor'||a==='work'){
  showBuildings=i===2
  if(!showBuildings)actor=i
  tab='Work'
  if(a==='work'&&s.people[i].task===fight)focus=fight
 }
 if(a==='start')requestStart(i)
 if(a==='opponents'){openOpponents();return}
 if(a==='stop')assign(s,i,-1)
 if(a==='gear'&&upgrade(s,i)){
  note(i===1?'Bert · “A better tool? I’ll need a worse excuse.”':'Equipped. The old one is now a family heirloom.')
 }
 if(a==='export'){
 const link=document.createElement('a');link.download='Peasant-No-More.json';link.href=URL.createObjectURL(new Blob([JSON.stringify(s)],{type:'application/json'}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000)
 }
 save();render(true)
 if(a==='outfit'&&k!==undefined){
  const gear=root.querySelector('[data-a="wear:'+i+'"]')
  if(gear){gear.scrollIntoView({block:'center'});gear.closest('.job').classList.add('focus')}
 }
 else if(focus>=0){const j=document.getElementById('j'+focus);j.scrollIntoView({block:'center'});j.classList.add('focus');focus=-1}
 else if(!['construct','pause','gear','export','actor','stop','start','talk','food','remove','resign','wear','wearer','event','details'].includes(a))window.scrollTo(0,0)
}
root.onchange=async e=>{
 const file=e.target.files[0];if(!file)return
 try{const copy=restore(await file.text());if(confirm('Replace this Peasant No More save?')){s=copy;showBuildings=false;actor=0;wearer=0;bagPage='Stores';storyPage=0;expandedJob=-1;tab='Home';lastSaved=localStorage.getItem(key);storageOK=true;tick();save();render(true)}}catch{note('Invalid save. Your game is unchanged.')}
}
tick();render();save()
setInterval(()=>{
 tick()
 render()
 if(showBuildings&&tab==='Work')s.buildings.forEach((unit,i)=>{
  const meter=document.getElementById('machine'+i)
  if(meter)meter.style.transform='scaleX('+unit.progress+')'
 })
 const clock=document.getElementById('fed-clock')
 const left=Math.ceil(s.meal)
 if(clock)clock.textContent=Math.floor(left/60)+'m '+String(left%60).padStart(2,'0')+'s'
 if(orderBox.open&&pendingOrder)previewOrder()
 else if(stopBox.open)return
 else if(opponents.open){
  const id=opponent(s)
  const badge=opponentList.querySelector('[data-enemy="'+id+'"] .drop')
  if(badge&&badge.textContent!==dropLabel(id))badge.textContent=dropLabel(id)
 }else overhear()
},250)
setInterval(save,5000)
function flush(){tick();save()}
document.addEventListener('visibilitychange',flush);window.addEventListener('pagehide',flush)
function smooth(){
 s.people.forEach((p,i)=>{const u=document.getElementById('p'+i),v=status(s,i);if(u)u.style.transform='scaleX('+Math.min(1,p.progress+(v.why?0:Math.max(0,Date.now()-s.at)/1000/v.seconds))+')'})
 requestAnimationFrame(smooth)
}
smooth()
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js')
