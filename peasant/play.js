const root=document.querySelector('#game'),key='peasant-no-more-1'
let s=fresh(),tab='Home',actor=0,focus=-1,timer,dirty='',storageOK=true
function note(t){document.querySelector('#note').textContent=t;clearTimeout(timer);timer=setTimeout(()=>document.querySelector('#note').textContent='',6000)}
const backupKey = key + '-backup'
let lastSaved = null
try {
 lastSaved = localStorage.getItem(key)
 const backup = localStorage.getItem(backupKey)
 try {
  if (lastSaved) s = restore(lastSaved)
  else if (backup) s = restore(backup)
 } catch (error) {
  if (!backup) throw error
  s = restore(backup)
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
  localStorage.setItem(backupKey, snapshot)
  localStorage.setItem(key, snapshot)
  lastSaved = snapshot
 } catch {
  storageOK = false
  note('Storage unavailable. Use Bag to export.')
 }
}
const lootFeed = document.querySelector('#loot-feed')
const lootEntries = new Map()
function showLoot(item, quantity){
 let entry = lootEntries.get(item)
 if (!entry){
  if (lootEntries.size >= 4){
   const [oldestItem, oldest] = lootEntries.entries().next().value
   clearTimeout(oldest.timer)
   oldest.node.remove()
   lootEntries.delete(oldestItem)
  }
  entry = {node: document.createElement('div'), quantity: 0}
  lootEntries.set(item, entry)
  lootFeed.append(entry.node)
 }
 entry.quantity += quantity
 entry.node.innerHTML = icon(item)
 entry.node.append('+' + entry.quantity + ' ' + item.toLowerCase())
 clearTimeout(entry.timer)
 entry.timer = setTimeout(() => {
  entry.node.remove()
  lootEntries.delete(item)
 }, 1800)
}
function tick(){
 let completedBatch = false
 const previousEvent=s.event
 const now=Date.now(),dt=Math.max(0,(now-s.at)/1000)
 if(dt>60){
 const oldItems=s.owners.slice()
 const before={...s.stock};advance(s,Math.min(dt,86400))
 const plus=Object.keys(before).filter(k=>s.stock[k]>before[k]).map(k=>'+'+(s.stock[k]-before[k])+' '+k)
 const loot=trophies.filter((_,id)=>oldItems[id]===-2&&s.owners[id]!==-2)
 plus.push(...loot.map(item=>item.name))
 if(plus.length)note('While away · '+plus.join(', ')+(dt>86400?' · 24h limit':''))
 }else advance(s,dt,(item, quantity)=>{
  completedBatch = true
  if (!document.hidden) showLoot(item, quantity)
 })
 s.at=now
 if (completedBatch || dt>60 || s.event!==previousEvent) save()
}
const btn=(a,t,c='',off=false)=>'<button data-a="'+a+'" class="'+c+'" '+(off?'disabled':'')+'>'+t+'</button>'
const bar=(r,i='')=>'<i><u id="'+i+'" style="transform:scaleX('+Math.min(1,r)+')"></u></i>'
const nameOf=i=>i?'Bert':'You'
const ingredients=c=>Object.entries(c).map(([k,n])=>n+' '+k.toLowerCase()).join(' + ')
const title=t=>t===fight?'Fight · '+foes[opponent(s)]:jobs[t][1]
function goal(){
 const [name,story,c,label]=chapters[s.stage]
 return '<article><div class="row"><small>'+(label?'Chapter '+(s.stage+1)+' / 11':'Epilogue')+'</small></div><h2>'+name+'</h2><p>'+story+'</p>'+Object.entries(c).map(([k,n])=>'<div class="'+(s.stock[k]>=n?'ok':'')+'"><div class="line">'+btn('find:'+k,icon(k)+k+' ›','link')+'<b>'+(s.stock[k]>=n?'✓ ':'')+s.stock[k]+' / '+n+'</b></div>'+bar(s.stock[k]/n)+'</div>').join('')+(label?btn('build',label,'primary wide',!can(s,c)):'<b class="ok">Free at last. Keep playing as long as you like.</b>')+'</article>'
}
const bertJobs = {
 Logs: 'You started a rebellion and somehow I still owe someone firewood.',
 Stone: 'Good news. The quarry has offered me a seat. Bad news. It is the entire seat.',
 Turnips: 'I planted a second row in case the first row starts a union.',
 Planks: 'I made a plank. It has already been promoted to management.',
 Ore: 'If I find gold, we found iron. Understood?',
 Iron: 'The forge has singed both eyebrows. At least it was fair.',
 Flax: 'When you said we were starting from scratch, I had hoped you meant less itching.',
 Rope: 'I tied a knot in it so I remember why I quit my last job.',
 Fish: 'The trout took one look at our working conditions and swam back upstream.',
 Stew: 'I tasted it. Legally, it is warm.',
 Bricks: 'You said we were building a better world. How many bricks is that?',
 Cloth: 'I made the union flag twice as wide. The vote was unanimous again.',
 Nails: 'A hammer is just a very small way of arguing with wood.',
 Tools: 'Making tools so I can work faster. I see who this benefits.'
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
 11: 'Lordship abolished. Dishes remain. I counted.'
}
const bertSmallTalk = [
 'I thought being my own man meant fewer people saying “Bert”.',
 'Put “Assistant to the Former Peasant” on my door. After you buy me a door.',
 'I take my tea like I take my orders. With a long pause first.'
]
let bertTopic = '', bertLineIndex = 0
function talkToBert(){
 const worker = s.people[1]
 const job = jobs[worker.task]?.[0]
 const issue = status(s,1).why
 const lines = [
  ...(job && issue ? ['I asked for supplies. The cupboard referred me to you.'] : []),
  ...(job && !s.meal && !s.stock.Turnips && !s.stock.Stew ? ['I can work on an empty stomach. The stomach has filed an objection.'] : []),
  ...(job ? [bertJobs[job]] : []),
  bertChapters[s.stage],
  ...bertSmallTalk
 ].filter(Boolean)
 const topic = JSON.stringify(lines)
 if (topic !== bertTopic){
  bertTopic = topic
  bertLineIndex = 0
 }
 note('Bert · “'+lines[bertLineIndex++ % lines.length]+'”')
}
function staff(){
 const cards=s.people.map((person,index)=>{
  if(index===1&&s.stage<2)return ''
  if(tab==='Work'&&index!==actor)return ''
  const task=person.task
  const info=status(s,index)
  const unit=task===fight?(s.resting?'s rest':'s per hit'):'s per batch'
  const speed=info.why||'Lv. '+level(person.xp[task])+' · '+info.seconds.toFixed(1)+unit
  const job=task<0?'Idle':title(task)
  const change=tab==='Home'?btn('work:'+index,task<0?'Choose job':'Change',task<0?'primary':''):''
  const stop=task>=0?btn('stop:'+index,'Stop'):''
  return '<div class="line"><div class="actor"><small>'+nameOf(index)+'</small><strong>'+job+'</strong>'+
   (task<0?'':'<span>'+speed+'</span>')+'</div>'+change+stop+'</div>'+bar(person.progress,'p'+index)
 }).join('')
 let food=''
 if(tab==='Home'&&s.stage<2)food='<span>Bert joins after chapter 2.</span>'
 if(s.stage>=2&&(tab==='Home'||actor===1)){
  const supply=s.meal>0?Math.ceil(s.meal/60)+' min fed':s.stock.Turnips||s.stock.Stew?'Food ready':'Hungry · half speed'
  food='<div class="line"><span>'+supply+'</span>'+btn('talk','Talk to Bert','link')+'</div>'
  if(tab==='Work')food+='<span>1 turnip lasts 5 min · 1 stew lasts 20 min</span>'
  if(unionBoost(s))food+='<p class="compact ok">+25% speed · “Smells like motivation.”</p>'
  else if(unionSigned(s)&&tab==='Work')food+='<p class="hint">Cook stew yourself for +25% Bert speed.</p>'
 }
 return '<section>'+cards+food+'</section>'
}
const homes=['Runaway camp','Thatched hut','Turnip farm','Mill village','Island fort','Pomp’s old keep']
function paintHome(){
 const index=[0,1,1,2,2,2,3,3,4,4,5,5][s.stage]
 const header=document.querySelector('header')
 header.style.backgroundPosition='center, '+(index%2*100)+'% '+(Math.floor(index/2)*50)+'%'
 header.querySelector('strong').textContent=homes[index]
}
function eventCard(){
 if(s.event===-1)return ''
 const [heading,text,...choices]=incidents[s.event]
 const options=choices.map(([label,reward],index)=>
  btn('event:'+index+':'+s.event,label+'<span>+'+ingredients(reward)+'</span>')).join('')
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
function combatPanel(){
 const id=opponent(s)
 const stats=combatStats(s)
 const running=s.people[0].task===fight
 const options=foes.slice(0,latestEnemy(s)+1).map((enemy,index)=>
  '<option value="'+index+'" '+(index===s.target?'selected':'')+'>'+enemy+'</option>').join('')
 const hp=(name,amount,max)=>'<div class="line"><span>'+name+'</span><b>'+Math.max(0,amount)+' / '+max+' HP</b></div>'+bar(Math.max(0,amount)/max)
 const prize=s.owners[id]===-2?'35% chance · guaranteed by win 3':'Collected'
 return '<div class="job duel" id="j'+fight+'"><div class="line"><h3>'+icon('Weapon')+'Auto battle</h3>'+
 btn('start:'+fight,running?'Fighting':'Start',running?'':'primary',running)+'</div>'+
 '<select aria-label="Opponent" id="opponent"><option value="-1">Follow story · '+foes[latestEnemy(s)]+'</option>'+options+'</select>'+
 hp('You · '+stats.attack+' attack',stats.health-s.wounds,stats.health)+
 hp(foes[id]+' · '+stats.incoming+' damage',stats.enemyHealth-s.damage,stats.enemyHealth)+
 '<span>'+(s.resting?'Resting · heal before retrying. ':'')+'Win +'+stats.seals+' seals · '+s.wins[id]+' wins · '+s.stock.Seals+' seals stored</span>'+
 '<button class="link" data-a="outfit">'+icon(trophies[id].slot)+trophies[id].name+' ›</button><span>'+prize+'</span>'+
 skillInfo(s.people[0],fight)+'<span>You strike first. Victory heals you. Defeat grants 2 XP and a 12s rest before retrying. Switching foes resets their HP.</span></div>'
}
let expandedJob=-1
let bagPage='Stores'
function subnav(labels,action,selected){
 return '<div class="subnav">'+labels.map((label,i)=>btn(action+':'+i,label,i===selected?'current':'')).join('')+'</div>'
}
function work(){
 const person=s.people[actor]
 const selection=s.stage>=2?subnav(['You','Bert'],'actor',actor):''
 const rows=jobs.map(([key,label,seconds,qty,recipe,gate,joke],task)=>{
  if(gate>s.stage)return ''
  if(task===fight)return actor?'':combatPanel()
  const running=person.task===task
  const needs=Object.entries(recipe).map(([item,count])=>btn('find:'+item,icon(item)+s.stock[item]+'/'+count+' '+item,'link')).join(' ')
  const open=expandedJob===task
  const details=open?'<div class="job-info">'+skillInfo(person,task)+'<span>'+joke+'</span></div>':''
  const labelButton='<button class="detail-toggle" aria-expanded="'+open+'" data-a="details:'+task+'">'+icon(key)+label+'</button>'
  const summary='Lv. '+level(person.xp[task])+' · +'+qty+' '+key.toLowerCase()+' · '+s.stock[key]+' stored'
  return '<div class="job" id="j'+task+'"><div class="line"><div>'+labelButton+'<span>'+summary+'</span></div>'+
   btn('start:'+task,running?'Working':'Start',running?'':'primary',running)+'</div>'+needs+details+'</div>'
 }).join('')
 const battle=s.stage>=2&&!actor?btn('find:Seals',icon('Weapon')+'Battle ↓','link'):''
 return selection+staff()+'<section class="jobs"><div class="row"><h3>Jobs</h3>'+battle+'</div>'+
  '<span>Tap a job name for XP. Changing jobs resets this batch.</span>'+rows+nextJobs()+'</section>'
}
let wearer=0
function armory(){
 if(s.stage<2)return ''
 const pick=[0,1].map(i=>btn('wearer:'+i,nameOf(i),wearer===i?'selected':'')).join('')
 const slots=wearer?['Head','Body','Feet','Ring']:['Head','Body','Feet','Ring','Weapon']
 const equipment=slots.map(slot=>{
  const id=trophies.findIndex((item,i)=>item.slot===slot&&s.owners[i]===wearer)
  const name=id>=0?trophies[id].name:slot==='Weapon'?kits[1][s.weapon]:'Empty'
  return '<div>'+icon(slot)+slot+'<strong>'+name+'</strong></div>'
 }).join('')
 const items=trophies.slice(0,latestEnemy(s)+1).map((item,id)=>{
  const holder=s.owners[id]
  if(wearer&&item.effect!=='work')return ''
  const worn=holder===wearer
  const button=holder===-2?btn('hunt:'+id,'Find ›','link'):btn('wear:'+id,worn?'Remove':holder<0?'Equip':'Move here',worn?'':'primary')
  const description=item.effect==='work'?'% work speed':' '+item.effect
  return '<div class="job line"><div><small class="'+item.rarity+'">'+item.rarity+' · '+item.slot+'</small><b>'+item.name+'</b>'+
   '<span>+'+item.bonus+description+' · '+(holder===-2?foes[id]:holder===-1?'In bag':nameOf(holder))+'</span></div>'+button+'</div>'
 }).join('')
 return '<section><div class="row"><h3>Outfit</h3>'+pick+'</div><div class="slots"><div>'+icon('Tool')+'Tool<strong>'+kits[0][s.people[wearer].gear]+'</strong></div>'+equipment+
  '</div><p class="hint">+'+bonus(s,wearer,'work')+'% work speed from clothing. One item per slot. Moving an item returns the old one to the bag.</p>'+items+'</section>'
}
const bagPages=['Stores','Outfit','Forge','Save']
function bag(){
 const menu=subnav(bagPages,'bag',bagPages.indexOf(bagPage))
 if(bagPage==='Outfit')return menu+(armory()||'<section><h3>Outfit</h3><p>Hire Bert in chapter 2 to unlock gear.</p></section>')
 if(bagPage==='Forge')return menu+'<section><h2>Forge</h2>'+[0,1,2].filter(i=>!i||s.stage>=2).map(i=>{
 const n=i===2?s.weapon:s.people[i].gear,c=cost(i===2,n),set=kits[+(i===2)]
 return '<div class="job"><b>'+(i===2?'Your weapon':nameOf(i))+' · '+set[n]+'</b><span>+'+n*35+'% '+(i===2?'combat · +'+n*3+' attack':'work')+' speed</span>'+(s.stage<2?'Forge opens after chapter 2.':c?'<p>'+ingredients(c)+'</p>'+btn('gear:'+i,'Forge '+set[n+1].toLowerCase(),'primary',!can(s,c)):'Fully upgraded')+'</div>'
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
  // Keep the native picker connected while health and supplies update.
  current.className=next.className
  Array.from(next.children).forEach((child,index)=>updatePanel(current.children[index],child))
 }else{
  current.replaceWith(next.cloneNode(true))
 }
}
function render(force=false){
 const sig=JSON.stringify([s.stage,s.stock,s.weapon,s.owners,s.target,s.wounds,s.damage,s.resting,s.event,s.people.map(p=>[p.task,p.gear,p.xp[p.task]]),Math.ceil(s.meal/60),actor,tab,storageOK])
 if(!force&&sig===dirty)return
 dirty=sig
 document.querySelector('header').hidden=tab!=='Home'
 if(tab==='Home')paintHome()
 const html='<nav>'+['Home','Work','Bag','Story'].map(t=>btn('tab:'+t,t+(t==='Home'&&s.event>=0?' ◆':''),t===tab?'selected':'')).join('')+'</nav>'+(tab==='Home'?goal()+eventCard()+staff()+(s.stage===0?'<p>Tap Logs to start chopping. Your lord can no longer take a cut.</p>':''):tab==='Work'?work():tab==='Bag'?bag():chapters.slice(0,s.stage+1).reverse().map(([n,p],i)=>'<article><small>Chapter '+(s.stage+1-i)+'</small><h2>'+n+'</h2><p>'+p+'</p></article>').join(''))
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
 if(a==='details')expandedJob=expandedJob===i?-1:i
 if(a==='bag')bagPage=bagPages[i]
 if(a==='outfit'){
  tab='Bag'
  bagPage='Outfit'
  wearer=0
 }
 if(a==='build'&&build(s)){
  const reply=bertChapters[s.stage]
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
 if(a==='find'){tab='Work';focus=jobs.findIndex(j=>j[0]===k);if(focus===fight)actor=0}
 if(a==='actor'||a==='work'){
  actor=i
  tab='Work'
  if(a==='work'&&s.people[i].task===fight)focus=fight
 }
 if(a==='start'&&assign(s,actor,i)){note(actor?'Bert · “'+bertJobs[jobs[i][0]]+'”':'Started · '+title(i))}
 if(a==='stop')assign(s,i,-1)
 if(a==='gear'&&upgrade(s,i)){
  note(i===1?'Bert · “A better tool? I’ll need a worse excuse.”':'Equipped. The old one is now a family heirloom.')
 }
 if(a==='export'){
 const link=document.createElement('a');link.download='Peasant-No-More.json';link.href=URL.createObjectURL(new Blob([JSON.stringify(s)],{type:'application/json'}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000)
 }
 save();render(true)
 if(focus>=0){const j=document.getElementById('j'+focus);j.scrollIntoView({block:'center'});j.classList.add('focus');focus=-1}
 else if(!['gear','export','actor','stop','start','talk','wear','wearer','event','details'].includes(a))window.scrollTo(0,0)
}
root.onchange=async e=>{
 if(e.target.id==='opponent'){
  tick()
  targetEnemy(s,Number(e.target.value))
  save()
  render(true)
  return
 }
 const file=e.target.files[0];if(!file)return
 try{const copy=restore(await file.text());if(confirm('Replace this Peasant No More save?')){s=copy;actor=0;wearer=0;bagPage='Stores';expandedJob=-1;tab='Home';lastSaved=localStorage.getItem(key);storageOK=true;tick();save();render(true)}}catch{note('Invalid save. Your game is unchanged.')}
}
tick();render();save()
setInterval(()=>{tick();render()},250)
setInterval(save,5000)
function flush(){tick();save()}
document.addEventListener('visibilitychange',flush);window.addEventListener('pagehide',flush)
function smooth(){
 s.people.forEach((p,i)=>{const u=document.getElementById('p'+i),v=status(s,i);if(u)u.style.transform='scaleX('+Math.min(1,p.progress+(v.why?0:Math.max(0,Date.now()-s.at)/1000/v.seconds))+')'})
 requestAnimationFrame(smooth)
}
smooth()
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js')
