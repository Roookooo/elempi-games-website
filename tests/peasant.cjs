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
assert(!adventure.wear(run,0,1))
assert(adventure.wear(run,19,1))
assert(!adventure.wear(run,19,0))
assert.equal(adventure.status(run,1).seconds,12/1.04)
assert.equal(run.meal,0) // The tax goose no longer feeds Bert.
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
oldGame.version=1
oldGame.weapon=0
oldGame.people.forEach(p=>p.gear=0)
oldGame.wins=Array(10).fill(5)
oldGame.owners=Array(10).fill(-1)
oldGame.owners[2]=1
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
assert(!build(winner,1))
assert.deepEqual(winner.stock.Boxes,8)
winner.wins[15]=1
assert(!build(winner,3))
for(const choice of [1,2]){
 const vote=reload(winner)
 const finalBattle=opponent(vote)
 assert(build(vote,choice))
 assert.equal(reload(vote).ending,choice)
 assert.equal(opponent(vote),finalBattle)
 assert(!build(vote))
}
assert.equal(2*foes.length+3,trophies.length)

winner.people[0].xp[fight]=6000
assign(winner,0,fight)
for(let id=0;id<foes.length;id++){
 adventure.targetEnemy(winner,id)
 assert.equal(opponent(winner),id)
 const {guarantee}=dropRate(id)
 let found=0
 advance(winner,5000,(name,n)=>{
  if(name===trophies[id].name){
   assert(winner.wins[id]<=guarantee)
   found+=n
  }
 })
 assert.equal(found,1)
 assert.equal(winner.owners[id],-1)
 for(const item of [id,id+foes.length]){
  assert.equal(winner.owners[item],-1)
  assert(!adventure.wear(winner,item,1-trophies[item].who))
  assert(adventure.wear(winner,item,trophies[item].who))
 }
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
assert(Math.abs(factory.meal-(1200-5*5-5*5/1.04))<1e-6)
assert.deepEqual(factory.people,back.people)
assert(factory.people.every(p=>p.task===-1&&p.queue.length===0))
const meals=fresh()
meals.stage=4
meals.stock.Turnips=2
meals.stock.Stew=1
assign(meals,1,0)
advance(meals,1)
assert.equal(meals.mealKind,'Turnips')
const preferStew=Function(engine+";return preferStew")()
assert(preferStew(meals,true))
assert.equal(meals.meal,1200)
meals.stock.Stew++
assert(!preferStew(meals,true))
assert.equal(meals.stock.Stew,1)
meals.stock.Stew--
advance(meals,1)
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

const craftPreview=Function(engine+";return craftPreview")()
const town=fresh();
town.stage=9;
const oldTown=reload(town);
oldTown.buildings=Array.from({length:4},()=>({level:2,paused:false,progress:0}));
const refunded=reload(oldTown);
assert.equal(refunded.stock.Planks,144);
assert.equal(refunded.stock.Rope,48);
assert.deepEqual(reload(refunded),refunded);
advance(refunded,86400);
assert.equal(refunded.stock.Logs,48)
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
console.log('Refunds, 24h production, Craft All, concurrent jobs and migration OK')

const rewards=Function(engine+';return {itemPower,bonus,lootChance,combatStats,bosses,rareFoes,battleLoot}')()
const raider=fresh()
raider.seed=110
raider.stage=18
raider.people[0].xp[fight]=6000

adventure.targetEnemy(raider,0)
assert(startJob(raider,0,fight,200))
advance(raider,5000)
assert.equal(raider.wins[0],200)
assert(raider.rareWins>0)
assert(raider.stock.Stone>=400+6*raider.rareWins&&raider.stock.Stone<=1000+15*raider.rareWins)
assert.equal(raider.stock.Turnips,0)
assert.equal(raider.ranks[0],5)
assert.equal(rewards.lootChance(raider,0),0)
assert(adventure.wear(raider,19,1))
assert.equal(rewards.bonus(raider,1,'craft'),60)
assert.equal(rewards.bonus(raider,1,'work'),0)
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
 if(id===6)assert.equal(rewards.bonus(raider,1,'work'),5)
 if(id===9)assert.equal(after.incoming,before.incoming-3) // Challenge ends and Royal pardon applies.
 if(id===15)assert.equal(after.seals,before.seals+1)
}
const previous=reload(raider)
previous.buildings=Array.from({length:6},()=>({level:0,progress:0,paused:false}))
previous.buildings[4].level=2
previous.buildings[3].level=3
for(const key of ['rare','ranks','rareWins'])delete previous[key]
const migrated=reload(previous)
assert.equal(migrated.stock.Rope,previous.stock.Rope+90)
assert.equal(migrated.stock.Stone,previous.stock.Stone+7*32)
assert.deepEqual(reload(migrated),migrated)
assert.equal(migrated.owners[19],1)
assert.equal(rewards.bonus(migrated,1,'work'),5)
const older=fresh()
older.stage=9
older.buildings=Array.from({length:10},()=>({level:1,progress:0.25,paused:true}))
const newer=reload(older)
assert.equal(newer.stock.Iron,4+6+8+6+16)
assert.equal(newer.stock.Bricks,224)
assert.equal(newer.stock.Nails,96)
assert(!newer.buildings)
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
assert([2,21].includes(pinnedFight.firstLoot))
assert.equal(opponent(pinnedFight),3)
assert(adventure.wear(pinnedFight,pinnedFight.firstLoot,trophies[pinnedFight.firstLoot].who))
assert.equal(pinnedFight.firstLoot,undefined)
assert(startJob(pinnedFight,0,fight))
Object.assign(pinnedFight.stock,chapters[5][2])
assert(build(pinnedFight))
assert.equal(opponent(pinnedFight),4)
console.log('Cooking reserves, old orders, fixed wins, first gear and continuous combat OK')

// 0.6.0 – split bags, old forged upgrades, variable drops, and combined offline play.
const kit=Function(engine+';return {gearPair,foodTime,materialDrops,grantVictory,enemyStage,bonus,hitSeconds}')()
for(let id=0;id<foes.length;id++)assert(kit.materialDrops(id).every(([k])=>k!=="Turnips"))
for(const [id,enemy] of foes.entries()){
 const pair=kit.gearPair(id)
 assert.deepEqual(pair.map(k=>trophies[k].who),[0,1])
 for(const [key,min,max,pct] of kit.materialDrops(id)){
  assert(jobs.some(j=>j[0]===key&&j[5]<=kit.enemyStage(id)),enemy)
  assert(min>0&&max>=min&&pct>0&&pct<=100)
 }
 const pity=fresh()
 pity.stage=18
 adventure.targetEnemy(pity,id)
 for(const i of pair){
  pity.wins[id]=trophies[i].guarantee-1
  assert.equal(rewards.lootChance(pity,i),100)
 }
}
const prior=fresh()
prior.version=1
prior.stage=18
prior.ending=2
prior.weapon=prior.people[0].gear=prior.people[1].gear=2
prior.owners=foes.map(()=>-1)
prior.ranks=foes.map(()=>4)
prior.wins=foes.map(()=>100)
prior.owners[6]=0
prior.owners[14]=1
prior.owners[0]=1
prior.owners[7]=0
startJob(prior,0,fight,10)
startJob(prior,1,13,5,true)
const converted=reload(prior)
assert.equal(converted.version,2)
assert.equal(converted.ending,2)
assert.deepEqual(converted.wins,prior.wins)
assert.deepEqual(converted.ranks.slice(0,19),prior.ranks)
assert(converted.owners.slice(19).every(v=>v===-2))
assert.equal(converted.owners[0],0)
assert.equal(converted.owners[14],1)
assert.equal(converted.owners[6],-1)
assert.equal(converted.stock.Iron,103)
assert.equal(converted.stock.Planks,11)
assert.equal(converted.stock.Rope,50)
assert.deepEqual(reload(converted),converted)
assert.throws(()=>reload({...converted,owners:converted.owners.map((v,i)=>i===0?1:v)}))

const party=fresh()
party.stage=18
party.seed=9321
party.owners.fill(-1)
party.ranks.fill(5)
const hit=kit.hitSeconds(party)
for(const i of [0,5,8,25,7,26,9,24,14,27,13]){
 assert(adventure.wear(party,i,trophies[i].who))
}
assert(kit.hitSeconds(party)<hit)
assert.equal(kit.foodTime(party,'Stew'),2640)
assert.equal(kit.bonus(party,0,'work'),0)
assert.equal(kit.bonus(party,1,'attack'),0)
assert.equal(kit.bonus(party,0,'crit'),15)
assert.equal(kit.bonus(party,0,'loot'),28)
party.stock.Stew=40
party.stewFirst=true
adventure.targetEnemy(party,0)
startJob(party,0,fight)
startJob(party,1,13,1200,true)
const parallel=reload(party)
advance(party,86400)
for(let t=0;t<86400;t++)advance(parallel,1)
assert.deepEqual(parallel.stock,party.stock)
assert.deepEqual(parallel.wins,party.wins)
assert.equal(parallel.seed,party.seed)
assert.equal(party.people[1].xp[13],1200)
assert(party.stock.Tools>1200&&party.stock.Tools<=2400)
assert.equal(party.wins[0],party.stock.Seals)
assert.deepEqual(reload(party),party)
console.log('41 items, independent gear rolls, refunds, bonus effects and 24h parallel combat + work OK')
for(const task of [0,1,2]){
 const opening=fresh()
 assert(!startJob(opening,1,0,1))
 startJob(opening,0,task,1)
 advance(opening,jobs[task][2])
 assert(startJob(opening,1,0,1))
 assert(!startJob(opening,0,fight))
 const saved=reload(opening)
 advance(saved,12)
 assert.equal(saved.people[1].xp[0],1)
}
console.log('Chapter one Bert OK')
const {offerAxe,axeId,gearDrops}=Function(engine+';return {offerAxe,axeId,gearDrops}')()
let reluctant=fresh()
reluctant.stage=18
reluctant.owners.length=reluctant.ranks.length=38
reluctant=reload(reluctant)
assert.equal(reluctant.owners[axeId],-2)
assert(gearDrops(9).includes(axeId))
reluctant.owners[20]=-1
adventure.wear(reluctant,20,1)
reluctant.wins[9]=19
kit.grantVictory(reluctant,9,adventure.combatStats(reluctant))
for(let n=1;n<=5;n++){
 assert(offerAxe(reluctant))
 reluctant=reload(reluctant)
 assert.equal(reluctant.owners[20],n===5?-1:1)
}
assert.equal(kit.bonus(reluctant,1,'gather'),150)
assert(adventure.wear(reluctant,axeId,-1))
assert(adventure.wear(reluctant,axeId,1))
console.log('Bert reluctantly accepted the axe')

// 0.6.8 – first boss wins, a safety net after two losses and clearer hunts.
const {winsUntilDrop}=Function(engine+';return {winsUntilDrop}')()
const oldSlot=fresh()
delete oldSlot.losses
oldSlot.stage=11
oldSlot.stock.Seals=9912
oldSlot.wins[9]=27
const returning=reload(oldSlot)
assert.equal(returning.stock.Seals,9912)
assert.equal(winsUntilDrop(returning,38),1)
assert.equal(rewards.lootChance(returning,38),100)
assert.equal(returning.losses[9],0)
assert.throws(()=>reload({...returning,losses:[2]}))
for(const [item,enemy,count] of [[19,0,2],[38,9,20]]){
 const game=fresh()
 game.stage=11
 assert.equal(winsUntilDrop(game,item),count)
 game.wins[enemy]=count-1
 kit.grantVictory(game,enemy,adventure.combatStats(game))
 assert.equal(winsUntilDrop(game,item),0)
 assert.equal(game.owners[item],-1)
}
for(const enemy of [2,6,9,15]){
 const game=fresh()
 game.stage=17
 adventure.targetEnemy(game,enemy)
 const hard=adventure.combatStats(game)
 assert(hard.challenge)
 for(let i=1;i<=2;i++){
  game.wounds=hard.health-1
  assert(startJob(game,0,fight))
  advance(game,adventure.combatStats(game).seconds)
  assert.equal(reload(game).losses[enemy],i)
  advance(game,12)
 }
 const normal=adventure.combatStats(game)
 assert(!normal.challenge)
 assert.equal(hard.enemyHealth,Math.ceil(normal.enemyHealth*1.3))
 assert.equal(hard.incoming,normal.incoming+2)
 kit.grantVictory(game,enemy,normal)
 assert.equal(game.losses[enemy],0)
 assert(!adventure.combatStats(game).challenge)
}
assert.equal(chapters[9][2].Bricks+chapters[13][2].Bricks,786)
assert.equal(chapters[10][2].Tools+chapters[12][2].Tools,204)
console.log('Boss rematches, legacy saves, drop guarantees and project totals OK')

// 0.6.9 – retain the order IDs, combat progress and all past XP.
const {gearUpgrades,equipUpgrades,jobIndex,voteBlocked}=Function(engine+';return {gearUpgrades,equipUpgrades,jobIndex,voteBlocked}')()
assert.equal(fight,14)
const previousGame=fresh()
previousGame.stage=16
previousGame.people[0].xp[fight]=117
previousGame.stock.Iron=56
startJob(previousGame,0,fight,23)
startJob(previousGame,1,13,16,true)
advance(previousGame,1)
for(const person of previousGame.people)person.xp.length=15
for(const key of ['Chairs','Carts','Boxes'])delete previousGame.stock[key]
const resumedGame=reload(previousGame)
assert.equal(resumedGame.stock.Carts,0)
assert.equal(resumedGame.stock.Iron,56)
assert.equal(resumedGame.people[0].xp[fight],117)
assert.equal(resumedGame.people[0].progress,previousGame.people[0].progress)
assert.deepEqual(resumedGame.people[0].queue,previousGame.people[0].queue)
assert.deepEqual(resumedGame.people[1].queue,previousGame.people[1].queue)
assert.deepEqual(reload(resumedGame),resumedGame)
for(const [key,n] of [['Chairs',2],['Carts',6],['Boxes',8]]){
 const game=fresh()
 const id=jobIndex[key],recipe=jobs[id][4]
 game.stage=jobs[id][5]-1
 assert(!startJob(game,1,id,n,true))
 game.stage++
 assert.equal(chapters[game.stage][2][key],n)
 assert(startJob(game,1,id,n,true))
 const offline=reload(game)
 advance(offline,86400)
 for(let t=0;t<86400;t+=30)advance(game,30)
 assert.equal(game.stock[key],n)
 assert.equal(game.people[1].task,-1)
 assert.deepEqual(game.stock,offline.stock)
 assert.deepEqual(reload(offline),offline)
 const exact=fresh()
 exact.stage=game.stage
 for(const [k,count] of Object.entries(recipe))exact.stock[k]=count
 assert(startJob(exact,1,id,1))
 advance(exact,1000)
 assert.equal(exact.stock[key],1)
 for(const k of Object.keys(recipe))assert.equal(exact.stock[k],0)
}
const upgrades=fresh()
upgrades.stage=17
for(const id of [0,1,5,17,21,19,20,38])upgrades.owners[id]=-1
upgrades.ranks[21]=3
assert(adventure.wear(upgrades,17,0))
assert.deepEqual(equipUpgrades(upgrades).sort((a,b)=>a-b),[0,5,19,20])
assert.equal(upgrades.owners[17],0) // preserve crit
assert.equal(upgrades.owners[38],-1)
assert.equal(upgrades.axeOffers,undefined)
assert.deepEqual(gearUpgrades(upgrades),[])
assert.deepEqual(reload(upgrades),upgrades)
assert(voteBlocked(upgrades))
Object.assign(upgrades.stock,chapters[17][2])
const untouched={...upgrades.stock}
assert(!build(upgrades,2))
assert.deepEqual(upgrades.stock,untouched)
upgrades.wins[15]=1
assert(build(upgrades,2))
assert.equal(upgrades.ending,2)
assert.equal(upgrades.stock.Boxes,0)
console.log('Active 0.6.8 saves, both gear sets, axe refusal, project supplies, offline orders and final vote OK')

// 0.6.11 – feeding and interrupted work.
const {growLunch,foodTime}=Function(engine+';return {growLunch,foodTime}')()
for(const chapter of [4,6,11,16])for(const autoFeed of [false,true])for(const stock of [0,10,20]){
 const g=fresh()
 g.stage=chapter;g.autoFeed=autoFeed;g.seed=110;g.stock.Turnips=stock
 const need=chapters[g.stage][2].Stew
 assert(startJob(g,1,jobIndex.Stew,need/3,true))
 advance(g,86400)
 assert.equal(g.stock.Stew,need)
 assert.equal(g.people[1].task,-1)
 assert(!g.tastedStew)
 assert.deepEqual(reload(g),g)
}
const gap=fresh()
gap.stage=17;gap.seed=110;gap.event=horseCase;gap.horse='summons'
Object.assign(gap.stock,{Planks:48,Nails:72,Cloth:6,Turnips:20})
assert(startJob(gap,1,17,1,true))
advance(gap,290)
const fraction=gap.people[1].progress
assert(Math.abs(fraction-290/300)<1e-8)
assert(adventure.chooseEvent(gap,horseCase,0))
advance(gap,1)
assert.equal(gap.people[1].queue[0].paused[17],fraction)
const continued=reload(gap)
advance(continued,43)
assert.equal(continued.people[1].progress,fraction)
advance(continued,10)
assert.equal(continued.stock.Boxes,1)
assert.equal(continued.stock.Planks+continued.stock.Nails+continued.stock.Cloth,0)
assert.equal(continued.people[1].task,-1)
for(const automatic of [true,false]){
 const g=fresh()
 g.stage=17;g.seed=110;g.autoFeed=automatic
 Object.assign(g.stock,{Planks:48,Nails:72,Cloth:6})
 g.meal=290;g.mealKind='Turnips'
 startJob(g,1,17,1,true)
 advance(g,290)
 if(!automatic)assert(growLunch(g))
 advance(g,3)
 assert(!growLunch(g))
 assert.equal(g.people[1].progress,fraction)
 assert.equal(g.people[1].queue[0].left,1)
 const restored=reload(g)
 advance(g,3600)
 for(let t=0;t<3600;t++)advance(restored,1)
 assert.deepEqual(g.stock,restored.stock)
 assert.equal(g.stock.Boxes,1)
 assert.equal(g.stock.Turnips,automatic?2:11)
 assert.equal(g.people[1].task,-1)
 assert(!g.people[1].garden)
 assert.deepEqual(reload(g),g)
}
const manualCook=fresh()
manualCook.stage=4;manualCook.stock.Fish=1;manualCook.stock.Turnips=2
manualCook.owners[27]=1
assert.equal(foodTime(manualCook,'Turnips'),540)
startJob(manualCook,1,9,1)
assert(!nextFood(manualCook))
assert(growLunch(manualCook))
advance(manualCook,300)
assert.equal(manualCook.stock.Stew,3)
assert.equal(manualCook.stock.Turnips,11)
const oldLunch=fresh()
delete oldLunch.autoFeed
assert.equal(reload(oldLunch).autoFeed,false)
assert.throws(()=>reload({...oldLunch,autoFeed:'yes'}))
console.log('Chapter stew, resuming after the horse verdict, Grow 12, Auto-feed and meal bonuses OK')
