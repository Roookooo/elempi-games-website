const assert=require('node:assert/strict')
const engine=require('node:fs').readFileSync('peasant/engine.js','utf8')
const {fresh,assign,advance,restore,jobs,chapters,build,fight}=Function(engine+';return {fresh,assign,advance,restore,jobs,chapters,build,fight}')()
const s=fresh()
assert(!assign(s,1,0))
function supply(k,count){
 const t=jobs.findIndex(j=>j[0]===k),j=jobs[t]
 while(s.stock[k]<count){
 for(const [x,n] of Object.entries(j[4]))supply(x,n)
 assert(assign(s,0,t))
 advance(s,j[2]*(t===fight?4:1))
 }
}
for(const [,,c,name] of chapters){
 if(!name)break
 for(const [k,n] of Object.entries(c))supply(k,n)
 assert(build(s))
 assert.deepEqual(restore(JSON.stringify(s)),s)
}
assert(!assign(s,1,fight))
for(let j=0;j<fight;j++)assert(assign(s,1,j))
s.stock.Logs=2;s.stock.Planks=0;s.stock.Turnips=50
assign(s,1,3);assign(s,0,3);advance(s,60)
assert.equal(s.stock.Planks,3);assert.equal(s.stock.Logs,0)
assign(s,0,0)
const copy=restore(JSON.stringify(s))
advance(s,3600)
for(let i=0;i<3600;i++)advance(copy,1)
assert.deepEqual(copy.stock,s.stock)
console.log(chapters.length-1,'projects, shared inputs, job restrictions, save and offline OK')

const adventure=Function(engine+';return {combatStats,chooseEvent,extraState,wear,targetEnemy,status}')()
const legacy=fresh()
for(const field of Object.keys(adventure.extraState()))delete legacy[field]
legacy.stage=2
legacy.stock.Logs=42
legacy.people[0].xp[0]=23
const run=restore(JSON.stringify(legacy))
assert.equal(run.stock.Logs,42)
assert.equal(run.people[0].xp[0],23)
run.seed=100
assign(run,0,fight)
assign(run,1,1)
advance(run,120)
assert.equal(run.owners[0],-1)
assert.equal(run.wins[0],run.stock.Seals)
assert(run.event>=0)
const event=run.event
assert(adventure.chooseEvent(run,event,0))
assert(!adventure.chooseEvent(run,event,1))
assert(adventure.wear(run,0,1))
assert(adventure.status(run,1).seconds<12)
assert(adventure.wear(run,0,0))
assert.equal(run.owners[0],0)
const online=restore(JSON.stringify(run))
advance(run,86400)
for(let i=0;i<86400;i++)advance(online,1)
assert.deepEqual(online.stock,run.stock)
assert.deepEqual(online.wins,run.wins)
assert.equal(run.event,online.event)
assert.notEqual(event,run.event)
const end=fresh()
end.stage=11
assign(end,0,fight)
advance(end,15)
assert(end.resting)
assert.equal(end.people[0].xp[fight],2)
advance(end,12)
assert(!end.resting)
assert.equal(end.wounds,0)
adventure.targetEnemy(end,0)
advance(end,60)
assert.equal(end.owners[0],-1)
console.log('Legacy saves, events, equipment, recovery and 24 hours of combat OK')

const {incidents,cartEvent,horseCase,foes,trophies,dropRate,opponent}=Function(engine+';return {incidents,cartEvent,horseCase,foes,trophies,dropRate,opponent}')()
const reload=state=>restore(JSON.stringify(state))
const oldGame=fresh()
oldGame.stage=11
oldGame.wins=Array(10).fill(5)
oldGame.owners=Array(10).fill(-1)
oldGame.owners[0]=1
oldGame.target=9
for(const key of ['seen','horse','decisions','talks','longBreak','ending'])delete oldGame[key]
const resumed=reload(oldGame)
assert.equal(resumed.stage,11)
assert.equal(resumed.wins.length,foes.length)
assert.deepEqual(resumed.wins.slice(0,10),oldGame.wins)
assert.deepEqual(resumed.owners.slice(0,10),oldGame.owners)
assert(resumed.owners.slice(10).every(id=>id===-2))
assert.equal(opponent(resumed),9)
assert.equal(resumed.horse,'none')

const cart=fresh()
cart.stage=2
cart.event=0
assert(adventure.chooseEvent(cart,0,1))
assign(cart,0,0)
advance(cart,1320)
assert.equal(cart.event,cartEvent)
assert(adventure.chooseEvent(cart,cartEvent,1))
assert.equal(cart.stock.Planks,12)
advance(cart,120)
assert.equal(cart.event,horseCase)
const trial=reload(cart)
cart.stock.Planks=11
assert(!adventure.chooseEvent(cart,horseCase,0))
assert.equal(cart.stock.Planks,11)
assert.equal(cart.event,horseCase)
cart.stock.Planks++
assert(adventure.chooseEvent(cart,horseCase,0))
assert.equal(cart.stock.Planks,0)
assert.equal(reload(cart).horse,'returned')
assert(adventure.chooseEvent(trial,horseCase,1))
advance(trial,120)
assert.equal(trial.event,horseCase+1)
assert(adventure.chooseEvent(trial,trial.event,0))
assert.equal(trial.stock.Seals,6)
assert.equal(reload(trial).horse,'dismissed')
assert.equal(trial.stock.Planks,12)

// All events must be reachable without repeats, with a working reward for either choice.
const news=fresh()
news.stage=chapters.length-1
assign(news,0,0)
for(let i=0;i<incidents.length;i++){
 advance(news,1320)
 const id=news.event
 assert(id>=0&&!news.seen.includes(id))
 for(const option of [0,1]){
  const branch=reload(news)
  assert(adventure.chooseEvent(branch,id,option))
  assert(!adventure.chooseEvent(branch,id,option))
  assert.deepEqual(Object.keys(branch.stock),Object.keys(news.stock))
  assert.deepEqual(reload(branch),branch)
 }
 assert(adventure.chooseEvent(news,id,1))
}
assert.equal(news.seen.length,incidents.length)
assert.equal(news.horse,'hired')
console.log(incidents.length,'events, cart, horse lawsuit and continued 0.2 saves OK')

const winner=fresh()
winner.stage=chapters.length-2
Object.assign(winner.stock,chapters[winner.stage][2])
assert(!build(winner,3))
for(const choice of [1,2]){
 const vote=reload(winner)
 const finalBattle=opponent(vote)
 assert(build(vote,choice))
 assert.equal(reload(vote).ending,choice)
 assert.equal(opponent(vote),finalBattle)
 assert(!build(vote))
}
assert.equal(foes.length,trophies.length)
winner.weapon=2
winner.people[0].xp[fight]=6000
assign(winner,0,fight)
for(let id=0;id<foes.length;id++){
 adventure.targetEnemy(winner,id)
 assert.equal(opponent(winner),id)
 const {guarantee}=dropRate(id)
 let found=0
 advance(winner,2000,(name,n)=>{
  if(name===trophies[id].name){
   assert(winner.wins[id]<=guarantee)
   found+=n
  }
 })
 assert.equal(found,1)
 assert.equal(winner.owners[id],-1)
 assert.equal(adventure.wear(winner,id,1),trophies[id].effect==='work')
 assert.deepEqual(reload(winner),winner)
}
console.log('Both endings and all',foes.length,'opponents and equipment drops OK')

const {startJob,nextFood}=Function(engine+';return {startJob,nextFood}')()
const factory=fresh()
factory.stage=7
factory.stock.Turnips=3
factory.stock.Stew=1
factory.stewFirst=true
assert(!startJob(factory,1,fight,1))
assert(!startJob(factory,0,0,0))
assert(!startJob(factory,1,1,2.1))
assert(startJob(factory,0,0,10))
factory.people[0].queue.push({task:1,left:5}) // A second order from a pre-0.5 save
assert(startJob(factory,1,3,10))
advance(factory,6)
assert.equal(factory.mealKind,'Stew')
assert.equal(factory.stock.Stew,0)
assert.equal(nextFood(factory),'Turnips')
const back=reload(factory)
advance(factory,86400)
for(let i=0;i<200;i++)advance(back,1)
advance(back,86200)
assert.deepEqual(factory.stock,back.stock)
assert.equal(factory.stock.Planks,30)
assert.equal(factory.stock.Logs,0)
assert.equal(factory.stock.Stone,10)
assert.equal(factory.stock.Turnips,3)
assert(Math.abs(factory.meal-(1200-5*6-5*6/1.04))<1e-6)
assert.deepEqual(factory.people,back.people)
assert(factory.people.every(p=>p.task===-1&&p.queue.length===0))
const meals=fresh()
meals.stage=4
meals.stock.Turnips=2
meals.stock.Stew=1
assign(meals,1,0)
advance(meals,1)
assert.equal(meals.mealKind,'Turnips')
meals.stewFirst=true
advance(meals,298)
assert.equal(meals.mealKind,'Turnips')
advance(meals,2)
assert.equal(meals.mealKind,'Stew')
assert(Math.abs(meals.meal-1199)<1e-6)
assert.equal(meals.stock.Turnips,1)
advance(meals,1200)
assert.equal(meals.mealKind,'Turnips')
assert(Math.abs(meals.meal-299)<1e-6)
const limit=fresh()
limit.stage=2
assign(limit,0,0)
advance(limit,2)
startJob(limit,0,0,2)
advance(limit,8)
startJob(limit,0,3,2)
advance(limit,20)
assert.equal(limit.stock.Planks,6)
assert.equal(limit.people[0].task,-1)
startJob(limit,0,3,1)
advance(limit,60)
assert.equal(limit.people[0].queue[0].left,1)
startJob(limit,0,1,2)
assert.equal(limit.people[0].queue.length,1)
advance(limit,60)
assert.equal(limit.stock.Stone,4)
startJob(limit,0,fight,3)
advance(limit,600)
assert.equal(limit.wins[0],3)
assert.equal(limit.people[0].task,-1)
const oldQueue=fresh()
delete oldQueue.mealKind
delete oldQueue.stewFirst
oldQueue.people.forEach(p=>delete p.queue)
assert.equal(reload(oldQueue).people[0].queue.length,0)
console.log('Queues, meal priority, exact batches, wins, blocked work, offline and migration OK')

const {construct,buildings,buildingCost,craftPreview}=Function(engine+';return {construct,buildings,buildingCost,craftPreview}')()
const homestead=fresh()
assert(!construct(homestead,0))
delete homestead.buildings
const town=reload(homestead)
town.stage=8
assert(!construct(town,0))
for(let id=0;id<buildings.length;id++){
 for(let level=1;level<=5;level++){
  const price=buildingCost(town,id)
  Object.assign(town.stock,price)
  assert(construct(town,id))
  for(const key in price)assert.equal(town.stock[key],0)
  assert.equal(town.buildings[id].level,level)
 }
 assert(!construct(town,id))
}
const passive=reload(town)
advance(passive,86400)
const sliced=reload(town)
for(let t=0;t<86400;t+=10)advance(sliced,10)
assert.deepEqual(passive.stock,sliced.stock)
const stock=passive.stock
assert.equal(buildings.length,4)
assert.equal(stock.Logs,400)
assert.equal(stock.Stone,500)
assert.equal(stock.Ore,200)
assert.equal(stock.Turnips,180)
assert.equal(stock.Fish,120)
stock.Ore=199
stock.Logs=450
advance(passive,40)
assert.equal(stock.Stone,500)
assert.equal(stock.Ore,200)
assert.equal(stock.Logs,450)
const stopped=reload(town)
stopped.buildings.forEach(b=>b.paused=true)
advance(stopped,86400)
assert.deepEqual(stopped.stock,town.stock)
const plan=fresh()
plan.stage=8
assert.deepEqual([...craftPreview(plan.stock,13,50)],[[4,100],[0,100],[5,100],[3,50],[13,50]])
assert(startJob(plan,0,13,50,true))
advance(plan,123)
const restoredPlan=reload(plan)
advance(plan,86400)
advance(restoredPlan,86400)
assert.deepEqual(plan,restoredPlan)
assert.equal(plan.stock.Tools,50)
assert.equal(plan.people[0].task,-1)
for(const key of ['Logs','Ore','Iron','Planks'])assert.equal(plan.stock[key],0)
const mixed=reload(town)
mixed.stock.Iron=20
mixed.stock.Planks=30
assert(startJob(mixed,0,13,50,true))
assert(startJob(mixed,1,13,50,true))
const stepped=reload(mixed)
advance(mixed,86400)
for(let t=0;t<86400;t++)advance(stepped,1)
assert.deepEqual(mixed.stock,stepped.stock)
assert.equal(mixed.people[0].xp[13],50)
assert.equal(mixed.people[1].xp[13],50)
assert(mixed.people.every(p=>!p.queue.length))
console.log('Buildings, reserves, 24h production, Craft All, concurrent jobs and migration OK')

const rewards=Function(engine+';return {itemPower,bonus,lootChance,combatStats,bosses,rareFoes,battleLoot}')()
const raider=fresh()
raider.seed=110
raider.stage=18
raider.people[0].xp[fight]=6000
raider.weapon=2
adventure.targetEnemy(raider,0)
assert(startJob(raider,0,fight,200))
advance(raider,5000)
assert.equal(raider.wins[0],200)
assert(raider.rareWins>0)
assert.equal(raider.stock.Turnips,400+6*raider.rareWins)
assert.equal(raider.ranks[0],5)
assert.equal(rewards.lootChance(raider,0),0)
assert(adventure.wear(raider,0,1))
assert.equal(rewards.bonus(raider,1,'work'),13)
assert.deepEqual(reload(raider),raider)
assert.equal(rewards.battleLoot.length,foes.length)
for(const id of [2,6,9,15]){
 adventure.targetEnemy(raider,id)
 const before=rewards.combatStats(raider)
 startJob(raider,0,fight,1)
 advance(raider,500)
 const after=rewards.combatStats(raider)
 assert.equal(raider.wins[id],1)
 if(id===2)assert.equal(after.attack,before.attack+1)
 if(id===6)assert.equal(rewards.bonus(raider,1,'work'),18)
 if(id===9)assert.equal(after.incoming,before.incoming-1)
 if(id===15)assert.equal(after.seals,before.seals+1)
}
const previous=reload(raider)
previous.buildings=Array.from({length:6},()=>({level:0,progress:0,paused:false}))
previous.buildings[4].level=2
previous.buildings[3].level=3
for(const key of ['rare','ranks','rareWins'])delete previous[key]
const migrated=reload(previous)
assert.equal(migrated.buildings.length,4)
assert.equal(migrated.buildings[3].level,2)
assert.equal(migrated.stock.Stone,previous.stock.Stone+7*32)
assert.deepEqual(reload(migrated),migrated)
assert.equal(migrated.owners[0],1)
assert.equal(rewards.bonus(migrated,1,'work'),13)
const older=fresh()
older.stage=9
older.buildings=Array.from({length:10},()=>({level:1,progress:0.25,paused:true}))
const newer=reload(older)
assert.equal(newer.stock.Iron,6+8+6+16)
assert.equal(newer.stock.Bricks,224)
assert.equal(newer.stock.Nails,96)
assert.equal(newer.buildings[3].paused,true)
assert.deepEqual(reload(newer),newer)
console.log('Boss perks, rare encounters, capped upgrades, refunds and save migration OK')

// 0.5.4 – keep the recipe and the ordered foe through a chapter change.
for(const auto of [true,false]){
 const cook=fresh()
 cook.stage=4
 cook.stock.Fish=1
 cook.stock.Turnips=2
 assert(startJob(cook,1,9,1,auto))
 advance(cook,60)
 assert.equal(cook.stock.Stew,3)
 assert.equal(cook.stock.Turnips,0)
 assert.equal(cook.people[1].task,-1)
}
const fixed=fresh()
fixed.seed=110
fixed.stage=4
assert(startJob(fixed,0,fight,3))
delete fixed.people[0].queue[0].foe // pre-0.5.4 order
const migratedFight=reload(fixed)
Object.assign(migratedFight.stock,chapters[4][2])
assert(build(migratedFight))
const pinnedFight=reload(migratedFight)
assert.equal(opponent(pinnedFight),2)
advance(pinnedFight,3600)
assert.equal(pinnedFight.wins[2],3)
assert.equal(pinnedFight.firstLoot,2)
assert.equal(opponent(pinnedFight),3)
assert(adventure.wear(pinnedFight,2,1))
assert.equal(pinnedFight.firstLoot,undefined)
assert(startJob(pinnedFight,0,fight))
Object.assign(pinnedFight.stock,chapters[5][2])
assert(build(pinnedFight))
assert.equal(opponent(pinnedFight),4)
console.log('Cooking reserves, old orders, fixed wins, first gear and continuous combat OK')
