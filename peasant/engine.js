const jobs = [
// product, activity, seconds, batch, ingredients, unlock, joke
['Logs','Chop wood',5,2,{},0,'The forest has declined to comment.'],
['Stone','Quarry stone',6,2,{},0,'Free range. Locally thrown.'],
['Turnips','Grow turnips',7,3,{},0,'Best served to someone else.'],
['Planks','Saw planks',6,3,{Logs:2},1,'Now with fewer branches.'],
['Ore','Dig iron',9,2,{},2,'Some assembly required.'],
['Iron','Smelt iron',10,1,{Ore:2,Logs:1},2,'Mind the eyebrows.'],
['Flax','Harvest flax',8,3,{},3,'A shirt in its larval stage.'],
['Rope','Twist rope',8,2,{Flax:3},3,'Ideal for tying up loose ends.'],
['Fish','Catch trout',10,2,{},4,'The river has a strict no refunds policy.'],
['Stew','Cook stew',8,3,{Fish:1,Turnips:2},4,'The turnip is still in there. Somewhere.'],
['Bricks','Fire bricks',12,3,{Stone:4,Logs:1},5,'Like stones, but with a dress code.'],
['Cloth','Weave cloth',12,2,{Flax:5},6,'For banners, trousers and hasty escapes.'],
['Nails','Forge nails',9,6,{Iron:1},7,'Six tiny swords. Very small army.'],
['Tools','Make tools',18,1,{Iron:2,Planks:3},8,'For the workers who make the tools.'],
['Seals','Fight',15,1,{},2,'']
]
const chapters=[
['A roof of my own','Lord Pomp taxed my roof for keeping out his rain. I handed him my resignation. Through his window. Wrapped round a stone.',{Logs:12,Stone:6},'Build a hut'],
['A bed for Bert','Bert ran away too. I offered him half my hut in exchange for chores. He asked which half has the roof.',{Planks:36,Stone:18,Turnips:24},'Hire Bert'],
['A very small uprising','“Anything but fighting,” says Bert. “I faint at the sight of paperwork.” The tax collector has sent his goose.',{Iron:8,Planks:32,Seals:2},'Open the meadow'],
['The toll bridge','His Lordship charges a penny to cross the brook. I shall build a free bridge. Bert has asked about the cost of the sign.',{Rope:28,Planks:100,Iron:12,Seals:5},'Cross the brook'],
['The soup kitchen','Our first customer asked for the soup of the day. Bert pointed to the calendar. It said turnip every day.',{Stew:60,Stone:140,Planks:90,Seals:10},'Feed the village'],
['The crooked mill','Bert says the mill leans to the left. So does the hill. I consider the matter settled.',{Bricks:180,Rope:80,Iron:45,Seals:20},'Build the mill'],
['The union of Bert','Bert has formed a union. The vote was unanimous. “Whenever you cook, I work a quarter faster,” he says. “I timed myself trying to get out of the kitchen.” Sign the agreement to give Bert +25% work speed while you cook stew.',{Cloth:100,Bricks:220,Stew:120,Seals:36},'Sign the agreement'],
['The great escape','Lord Pomp now owns both banks. Fortunately his father taught him that the sea ends at the horizon.',{Nails:540,Planks:750,Cloth:180,Rope:240,Seals:60},'Launch the Turnip'],
['An island of our own','We found an uninhabited island. The tax office is open Tuesdays.',{Tools:90,Bricks:540,Stew:480,Seals:100},'Evict the bailiff'],
['A modest little house','Two bedrooms, a pantry and four defensive towers. Bert has started calling me Your Modesty.',{Bricks:1500,Tools:180,Cloth:500,Nails:900,Seals:180},'Raise the keep'],
['The last lord','Pomp has come to collect back rent. Bert opens the gate, hands him an axe and points at the forest.',{Tools:350,Stew:1500,Planks:2400,Seals:360},'Abolish lordship'],
['Peasant no more','“Nobody works for a lord ever again!” I declare. Bert applauds. “Excellent. Your turn to do the washing up.”',{},'']
]
const foes=['The tax goose','Sir Loin','The toll troll','Baron von Broth','A mounted accountant','The royal tailor','Admiral Flotsam','The bailiff','Sir Charge','Lord Pomp']
const kits=[
['Hand axe','Iron tools','Master tools'],['Rolling pin','Iron sword','Greatsword']]
const cost=(combat,n)=>combat?[{Iron:5,Planks:3},{Iron:40,Rope:20}][n]:[{Iron:4,Planks:4},{Iron:25,Rope:15}][n]
// The index matches the chapter enemy. Each named item can be worn by one person.
const trophies = [
 {name:'Goose helm', slot:'Head', rarity:'Uncommon', bonus:8, effect:'work'},
 {name:'Sir Loin’s apron', slot:'Body', rarity:'Uncommon', bonus:12, effect:'work'},
 {name:'Toll slippers', slot:'Feet', rarity:'Rare', bonus:15, effect:'work'},
 {name:'Gravy ring', slot:'Ring', rarity:'Rare', bonus:20, effect:'work'},
 {name:'Abacus of pain', slot:'Weapon', rarity:'Rare', bonus:8, effect:'attack'},
 {name:'Velvet mail', slot:'Body', rarity:'Epic', bonus:4, effect:'defence'},
 {name:'Boots of avoiding responsibility', slot:'Feet', rarity:'Epic', bonus:24, effect:'work'},
 {name:'Ring of arrears', slot:'Ring', rarity:'Epic', bonus:10, effect:'attack'},
 {name:'Overtime blade', slot:'Weapon', rarity:'Legendary', bonus:15, effect:'attack'},
 {name:'Pomp’s ridiculous crown', slot:'Head', rarity:'Legendary', bonus:30, effect:'work'}
]
const incidents = [
 ['A suspiciously productive Monday','Bert has finished tomorrow’s work. He requests yesterday off.',['Give him yesterday',{Planks:10}],['Ask for last Friday too',{Stone:18}]],
 ['A letter from the king','The king sends his warmest regards. A small cart follows, loaded with his coldest leftovers.',['Keep the leftovers',{Turnips:24}],['Dismantle the cart',{Planks:12},'Excellent. Now we have twelve planks and a very confused horse.']],
 ['Trial by cabbage','A neighbour accuses Bert of stealing a cabbage. “I demand to face my accuser,” says Bert, buttering a fork.',['Accept a settlement',{Turnips:18}],['Sell tickets',{Seals:2}]],
 ['The annual audit','A clerk asks how many people work here. Bert says, “About half of us.”',['Keep the paperwork',{Seals:3}],['Keep his desk',{Planks:16}]],
 ['The village fair','Bert wins the prize for best scarecrow. He was waiting for a lift.',['Take the trophy',{Iron:4}],['Take the hay cart',{Logs:26}]],
 ['An honest day’s theft','A bandit tries to rob you. After a tour of the hut he starts a collection.',['Accept the timber',{Logs:24}],['Accept the ore',{Ore:14}]]
]
function extraState(){
 return {
  seed:Math.floor(Math.random()*4294967296),
  eventIn:120, event:-1, previousEvent:-1,
  owners:trophies.map(()=>-2), wins:trophies.map(()=>0),
  target:-1, wounds:0, damage:0, resting:false
 }
}
function randomRoll(s){
 s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0
 return s.seed/4294967296
}
function chooseEvent(s,id,option){
 if(s.event!==id || id<0 || ![0,1].includes(option))return false
 const reward=incidents[id][option+2][1]
 for(const [item,count] of Object.entries(reward))s.stock[item]+=count
 s.previousEvent=id
 s.event=-1
 s.eventIn=720+Math.floor(randomRoll(s)*600)
 return true
}
function wear(s,id,person){
 const item=trophies[id]
 if(!item||s.owners[id]===-2||![-1,0,1].includes(person))return false
 if(person===1&&item.effect!=='work')return false
 s.owners.forEach((owner,index)=>{
  if(owner===person&&trophies[index].slot===item.slot)s.owners[index]=-1
 })
 s.owners[id]=person
 return true
}
function bonus(s,person,effect){
 return trophies.reduce((sum,item,index)=>sum+(s.owners[index]===person&&item.effect===effect?item.bonus:0),0)
}
const latestEnemy=s=>Math.max(0,s.stage-2)
const opponent=s=>s.target<0?latestEnemy(s):s.target
function targetEnemy(s,id){
 if(!Number.isInteger(id)||id< -1||id>latestEnemy(s)||s.stage<2)return
 const old=opponent(s)
 s.target=id
 if(old!==opponent(s)){
  s.damage=0
  if(s.people[0].task===fight)s.people[0].progress=0
 }
}
function combatStats(s){
 const rank=level(s.people[0].xp[fight])
 const foe=opponent(s)
 return {
  health:50+Math.min(50,rank*2), enemyHealth:30+foe*12,
  attack:7+3*s.weapon+Math.min(20,rank)+bonus(s,0,'attack'),
  incoming:Math.max(1,5+foe-bonus(s,0,'defence')),
  seals:1+Math.floor(foe/3)
 }
}
function strike(s,onLoot){
 if(s.resting){
  s.resting=false
  s.wounds=0
  return
 }
 const stats=combatStats(s)
 const id=opponent(s)
 s.damage+=stats.attack
 if(s.damage<stats.enemyHealth){
  s.wounds+=stats.incoming
  if(s.wounds>=stats.health){
   s.resting=true
   s.people[0].xp[fight]+=2
   s.damage=0
  }
  return
 }
 s.damage=0
 s.wounds=0
 s.wins[id]++
 s.stock.Seals+=stats.seals
 s.people[0].xp[fight]++
 onLoot?.('Seals',stats.seals)
 if(s.owners[id]===-2&&(s.wins[id]>=3||randomRoll(s)<0.35)){
  s.owners[id]=-1
  onLoot?.(trophies[id].name,1)
 }
}
function validateExtra(s){
 const range=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max
 const validList=list=>Array.isArray(list)&&list.length===trophies.length
 if(!range(s.seed,0,4294967295)||!Number.isFinite(s.eventIn)||s.eventIn<0||s.eventIn>1320||
    ![s.event,s.previousEvent].every(id=>range(id,-1,incidents.length-1))||
    !range(s.target,-1,latestEnemy(s))||!range(s.wounds,0,120)||!range(s.damage,0,140)||
    typeof s.resting!=='boolean'||!validList(s.wins)||!s.wins.every(n=>range(n,0,1e12))||
    !validList(s.owners)||!s.owners.every((id,i)=>range(id,-2,1)&&(id!==1||trophies[i].effect==='work')))throw Error('Invalid adventure')
 const slots=new Set()
 s.owners.forEach((owner,i)=>{
  if(owner<0)return
  const slot=owner+trophies[i].slot
  if(slots.has(slot))throw Error('Duplicate slot')
  slots.add(slot)
 })
}

const fresh=()=>({...extraState(),version:1,at:Date.now(),stage:0,stock:Object.fromEntries(jobs.map(([k])=>[k,0])),people:[0,1].map(()=>({task:-1,progress:0,xp:jobs.map(()=>0),gear:0})),weapon:0,meal:0})
const fight=jobs.length-1
const level=x=>1+Math.floor(Math.sqrt(x/5))
const can=(s,c)=>Object.entries(c).every(([k,n])=>s.stock[k]>=n)
function pay(s,c){if(!can(s,c))return false;for(const k in c)s.stock[k]-=c[k];return true}
function assign(s,i,t){
 if(!s.people[i]||i&&s.stage<2||t!==-1&&(!jobs[t]||jobs[t][5]>s.stage||i&&t===fight))return false
 let p=s.people[i];if(p.task!==t){p.task=t;p.progress=0}return true
}
function build(s){
 if(s.stage>=chapters.length-1||!pay(s,chapters[s.stage][2]))return false
 const old=opponent(s)
 s.stage++
 if(opponent(s)!==old)s.damage=0
 return true
}
function upgrade(s,i){
 if(s.stage<2)return false
 let n=i===2?s.weapon:s.people[i].gear,c=cost(i===2,n)
 if(!c||!pay(s,c))return false
 if(i===2)s.weapon++;else s.people[i].gear++
 return true
}
const stewJob = jobs.findIndex(([product]) => product === 'Stew')
const unionSigned = s => s.stage > chapters.findIndex(([title]) => title === 'The union of Bert')
function unionBoost(s){
 return unionSigned(s) && s.people[0].task === stewJob && can(s, jobs[stewJob][4])
}
function status(s,i){
 const p=s.people[i],t=p.task,j=jobs[t]
 if(!j)return {why:'Idle'}
 const missing=Object.keys(j[4]).find(k=>s.stock[k]<j[4][k])
 const skill=1+Math.min(1,(level(p.xp[t])-1)*.04)
 if(t===fight)return {why:'',seconds:s.resting?12:3.75/(skill*(1+.35*s.weapon))}
 const speed=skill*(1+.35*p.gear)*(1+bonus(s,i,'work')/100)*(i&&s.meal<=0?.5:1)*(i&&unionBoost(s)?1.25:1)
 return {why:missing?'Needs '+missing.toLowerCase():'',seconds:j[2]/speed}
}
// Resolve the next completion or meal boundary. Recheck shared ingredients before payment.
function advance(s,dt,onLoot){
 while(dt>1e-7){
 const work=s.people.map((p,i)=>status(s,i))
 const hungry=!work[1].why
 if(hungry&&s.meal<=0){
 if(s.stock.Turnips){s.stock.Turnips--;s.meal=300;continue}
 if(s.stock.Stew){s.stock.Stew--;s.meal=1200;continue}
 }
 let step=hungry&&s.meal>0?Math.min(dt,s.meal):dt
 work.forEach((v,i)=>{if(!v.why)step=Math.min(step,(1-s.people[i].progress)*v.seconds)})
 const eventRunning=s.stage>=2&&s.event===-1&&work.some(job=>!job.why)
 if(eventRunning){
  step=Math.min(step,s.eventIn)
  s.eventIn-=step
  if(s.eventIn<1e-8){
   const choices=incidents.map((_,id)=>id).filter(id=>id!==s.previousEvent)
   s.event=choices[Math.floor(randomRoll(s)*choices.length)]
   s.eventIn=0
  }
 }
 if(hungry)s.meal=Math.max(0,s.meal-step)
 work.forEach((v,i)=>{
 if(v.why)return
 const p=s.people[i],j=jobs[p.task]
 p.progress=Math.min(1,p.progress+step/v.seconds)
 if(p.progress>=1-1e-9&&pay(s,j[4])){
  if(p.task===fight){
   p.progress=0
   strike(s,onLoot)
   return
  }
  s.stock[j[0]]+=j[3]
  p.xp[p.task]++
  p.progress=0
  onLoot?.(j[0],j[3])
 }
 })
 dt-=step
 }
}
function restore(raw){
 const s={...extraState(),...JSON.parse(raw)}
 const num=n=>Number.isSafeInteger(n)&&n>=0&&n<1e12
 if(s.version!==1||!Number.isSafeInteger(s.at)||!num(s.stage)||!chapters[s.stage]||!num(s.weapon)||s.weapon>2||!Number.isFinite(s.meal)||s.meal<0||s.meal>1200||!jobs.every(([k])=>num(s.stock[k]))||!Array.isArray(s.people)||s.people.length!==2||!s.people.every((p,i)=>num(p.gear)&&p.gear<=2&&Number.isFinite(p.progress)&&p.progress>=0&&p.progress<=1&&Array.isArray(p.xp)&&p.xp.length===jobs.length&&p.xp.every(num)&&Number.isInteger(p.task)&&(p.task===-1||assign(s,i,p.task))))throw Error('Invalid save')
 validateExtra(s)
 return s
}
