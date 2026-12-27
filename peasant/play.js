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
 entry.node.textContent = '+' + entry.quantity + ' ' + item.toLowerCase()
 clearTimeout(entry.timer)
 entry.timer = setTimeout(() => {
  entry.node.remove()
  lootEntries.delete(item)
 }, 1800)
}
function tick(){
 let completedBatch = false
 const now=Date.now(),dt=Math.max(0,(now-s.at)/1000)
 if(dt>60){
 const before={...s.stock};advance(s,Math.min(dt,86400))
 const plus=Object.keys(before).filter(k=>s.stock[k]>before[k]).map(k=>'+'+(s.stock[k]-before[k])+' '+k)
 if(plus.length)note('While away · '+plus.join(', ')+(dt>86400?' · 24h limit':''))
 }else advance(s,dt,(item, quantity)=>{
  completedBatch = true
  if (!document.hidden) showLoot(item, quantity)
 })
 s.at=now
 if (completedBatch || dt>60) save()
}
const btn=(a,t,c='',off=false)=>'<button data-a="'+a+'" class="'+c+'" '+(off?'disabled':'')+'>'+t+'</button>'
const bar=(r,i='')=>'<i><u id="'+i+'" style="transform:scaleX('+Math.min(1,r)+')"></u></i>'
const nameOf=i=>i?'Bert':'You'
const ingredients=c=>Object.entries(c).map(([k,n])=>n+' '+k.toLowerCase()).join(' + ')
const title=t=>t===fight?'Fight · '+foes[Math.max(0,s.stage-2)]:jobs[t][1]
function goal(){
 const [name,story,c,label]=chapters[s.stage]
 return '<article><div class="row"><small>'+(label?'Chapter '+(s.stage+1)+' / 11':'Epilogue')+'</small>'+btn('tab:Story','Journal ›','link')+'</div><h2>'+name+'</h2><p>'+story+'</p>'+Object.entries(c).map(([k,n])=>'<div class="'+(s.stock[k]>=n?'ok':'')+'"><div class="line">'+btn('find:'+k,k+' ›','link')+'<b>'+(s.stock[k]>=n?'✓ ':'')+s.stock[k]+' / '+n+'</b></div>'+bar(s.stock[k]/n)+'</div>').join('')+(label?btn('build',label,'primary wide',!can(s,c)):'<b class="ok">Free at last. Keep playing as long as you like.</b>')+'</article>'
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
function staff(){return '<section>'+s.people.slice(0,s.stage<2?1:2).map((p,i)=>{
 const t=p.task,v=status(s,i)
 return '<div class="line"><div class="actor"><small>'+nameOf(i)+'</small><strong>'+(t<0?'Idle':title(t))+'</strong><span>'+(v.why&&t>=0?v.why:t<0?(i?'“Show me the axe.”':'Pick a job to begin.'):'Lv. '+level(p.xp[t])+' · '+v.seconds.toFixed(1)+'s per batch')+'</span></div>'+btn('work:'+i,t<0?'Choose job':'Change',t<0?'primary':'')+(t>=0?btn('stop:'+i,'Stop'):'')+'</div>'+bar(p.progress,'p'+i)
 }).join('')+(s.stage<2?'<span>Bert joins after chapter 2.</span>':'<span>Bert · '+(s.meal>0?Math.ceil(s.meal/60)+' min fed':s.stock.Turnips||s.stock.Stew?'Food ready':'Hungry · half speed')+' · 1 turnip lasts 5 min, 1 stew lasts 20 min of work.</span>'+btn('talk','Talk to Bert','link')+(unionSigned(s)?'<p class="compact '+(unionBoost(s)?'ok':'hint')+'">'+(unionBoost(s)?'Union agreement · +25% Bert work speed. “Smells like motivation.”':'Union agreement · Cook stew yourself to give Bert +25% work speed.')+'</p>':''))+'</section>'}
function work(){
 return '<section class="jobs"><div class="row"><h3>Assign work</h3>'+[0,1].filter(i=>!i||s.stage>=2).map(i=>btn('actor:'+i,nameOf(i),actor===i?'selected':'')).join('')+'</div><p class="hint">Jobs repeat offline. Changing jobs resets the current batch.</p>'+jobs.map((j,t)=>{
 const [k,,sec,q,c,gate,joke]=j
 if(gate>s.stage)return ''
 const running=s.people[actor].task===t
 const needs=Object.keys(c).map(x=>btn('find:'+x,x+' '+s.stock[x]+'/'+c[x],'link')).join(' · ')
 return '<div class="job" id="j'+t+'"><div class="line"><div><b>'+title(t)+'</b><span>+'+q+' '+k.toLowerCase()+' · '+s.stock[k]+' stored</span></div>'+(actor&&t===fight?'<span>“I resign.”</span>':btn('start:'+t,running?'Working':'Start',running?'':'primary',running))+'</div>'+needs+'<span>'+(joke||'Auto battle · victory every round. Bert has a note from his mother.')+'</span></div>'
 }).join('')+'</section>'
}
function bag(){
 return '<section><h2>Equipment</h2>'+[0,1,2].filter(i=>!i||s.stage>=2).map(i=>{
 const n=i===2?s.weapon:s.people[i].gear,c=cost(i===2,n),set=kits[+(i===2)]
 return '<div class="job"><b>'+(i===2?'Your weapon':nameOf(i))+' · '+set[n]+'</b><span>+'+n*35+'% '+(i===2?'combat':'work')+' speed</span>'+(s.stage<2?'Forge opens after chapter 2.':c?'<p>'+ingredients(c)+'</p>'+btn('gear:'+i,'Forge '+set[n+1].toLowerCase(),'primary',!can(s,c)):'Fully upgraded')+'</div>'
 }).join('')+'</section><section><h2>Stores</h2>'+jobs.filter(j=>j[5]<=s.stage).map(([k])=>'<div class="line">'+btn('find:'+k,k+' ›','link')+'<b>'+s.stock[k]+'</b></div>').join('')+'</section><section><h3>Save game</h3><p>'+(storageOK?'Saved on this device.':'Automatic saving unavailable.')+' Up to 24 hours of work per absence.</p><div class="row">'+btn('export','Export save')+'<label class="file">Import save<input hidden type="file" accept=".json"></label></div></section>'
}
function render(force=false){
 const sig=JSON.stringify([s.stage,s.stock,s.weapon,s.people.map(p=>[p.task,p.gear,p.xp[p.task]]),Math.ceil(s.meal/60),actor,tab,storageOK])
 if(!force&&sig===dirty)return
 dirty=sig
 const html='<nav>'+['Home','Work','Bag','Story'].map(t=>btn('tab:'+t,t,t===tab?'selected':'')).join('')+'</nav>'+(tab==='Home'?goal()+staff()+(s.stage===0?'<p>Tap Logs to start chopping. Your lord can no longer take a cut.</p>':''):tab==='Work'?staff()+work():tab==='Bag'?bag():chapters.slice(0,s.stage+1).reverse().map(([n,p],i)=>'<article><small>Chapter '+(s.stage+1-i)+'</small><h2>'+n+'</h2><p>'+p+'</p></article>').join(''))
 const temp=document.createElement('main');temp.innerHTML=html
 for(let i=0;i<temp.children.length;i++){
 const a=root.children[i],b=temp.children[i]
 if(!a)root.append(b.cloneNode(true))
 else if(a.outerHTML!==b.outerHTML)a.replaceWith(b.cloneNode(true))
 }
 while(root.children.length>temp.children.length)root.lastChild.remove()
}
root.onclick=e=>{
 const el=e.target.closest('button');if(!el)return
 tick()
 const [a,k]=el.dataset.a.split(':'),i=Number(k)
 if(a==='tab')tab=k
 if(a==='build'&&build(s)){
  const reply=bertChapters[s.stage]
  note(reply?'Bert · “'+reply+'”':'Chapter complete · '+chapters[s.stage][0])
 }
 if(a==='talk')talkToBert()
 if(a==='find'){tab='Work';focus=jobs.findIndex(j=>j[0]===k);if(focus===fight)actor=0}
 if(a==='actor'||a==='work'){actor=i;tab='Work'}
 if(a==='start'&&assign(s,actor,i)){note(actor?'Bert · “'+bertJobs[jobs[i][0]]+'”':'Started · '+title(i))}
 if(a==='stop')assign(s,i,-1)
 if(a==='gear'&&upgrade(s,i))note('Equipped. The old one is now a family heirloom.')
 if(a==='export'){
 const link=document.createElement('a');link.download='Peasant-No-More.json';link.href=URL.createObjectURL(new Blob([JSON.stringify(s)],{type:'application/json'}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000)
 }
 save();render(true)
 if(focus>=0){const j=document.getElementById('j'+focus);j.scrollIntoView({block:'center'});j.classList.add('focus');focus=-1}
 else if(!['gear','export','actor','stop','start','talk'].includes(a))window.scrollTo(0,0)
}
root.onchange=async e=>{
 const file=e.target.files[0];if(!file)return
 try{const copy=restore(await file.text());if(confirm('Replace this Peasant No More save?')){s=copy;actor=0;tab='Home';lastSaved=localStorage.getItem(key);storageOK=true;tick();save();render(true)}}catch{note('Invalid save. Your game is unchanged.')}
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
