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
['A roof of my own','Lord Pomp taxed my roof for keeping out his rain. I handed him my resignation. Through his window. Wrapped round a stone.',{Logs:11,Stone:6},'Build a hut'],
['A bed for Bert','Bert ran away too. I offered him half my hut in exchange for chores. He asked which half has the roof.',{Planks:31,Stone:16,Turnips:21},'Hire Bert'],
['A very small uprising','“Anything but fighting,” says Bert. “I faint at the sight of paperwork.” The tax collector has sent his goose.',{Iron:4,Planks:16,Seals:2},'Open the meadow'],
['The toll bridge','His Lordship charges a penny to cross the brook. I shall build a free bridge. Bert has asked about the cost of the sign.',{Rope:14,Planks:50,Iron:6,Seals:5},'Cross the brook'],
['The soup kitchen','Our first customer asked for the soup of the day. Bert pointed to the calendar. It said turnip every day.',{Stew:30,Planks:45,Seals:10},'Feed the village'],
['The crooked mill','Bert says the mill leans to the left. So does the hill. I consider the matter settled.',{Bricks:90,Rope:40,Seals:20},'Build the mill'],
['The union of Bert','Bert has formed a union. The vote was unanimous. “Whenever you cook, I work a quarter faster,” he says. “I timed myself trying to get out of the kitchen.” Sign the agreement to give Bert +25% work speed while you cook stew.',{Bricks:110,Stew:60,Seals:36},'Sign the agreement'],
['The great escape','Lord Pomp now owns both banks. Fortunately his father taught him that the sea ends at the horizon.',{Nails:216,Planks:300,Cloth:72,Seals:60},'Launch the Turnip'],
['An island of our own','We found an uninhabited island. The tax office is open Tuesdays.',{Tools:36,Bricks:216,Seals:100},'Evict the bailiff'],
['A modest little house','Two bedrooms, a pantry and four defensive towers. Bert has started calling me Your Modesty.',{Bricks:600,Cloth:200,Nails:360,Seals:180},'Raise the keep'],
['The last lord','Pomp has come to collect back rent. Bert opens the gate, hands him an axe and points at the forest.',{Tools:140,Planks:960,Seals:360},'Abolish lordship'],
['The morning after','“Nobody works for a lord ever again!” I declare. Bert applauds. “Excellent. Your turn to do the washing up.” Under the dishes I find a crown. It fits. This is how it starts.',{Stew:80,Planks:120,Seals:80},'Hold a public breakfast'],
['The accidental king','I stood on a chair to ask who wanted toast. Everyone raised a hand. The town clerk has recorded a unanimous election. Bert wants to see the breakfast manifesto.',{Bricks:240,Tools:26,Seals:128},'Open the palace doors'],
['The ministry of small things','The new minister insists every spoon must have a permit. Bert lays a fork on the table. The minister goes pale. “That’s four knives in a coat.”',{Nails:360,Planks:240,Seals:144},'Free the cutlery'],
['Bert’s revolution','A stone comes through my window. Wrapped around it is my old resignation, signed by Bert. He has crossed out “Lord Pomp” and written my name in very neat letters.',{Stone:400,Cloth:160,Seals:160},'Meet the picket line'],
['The shortest strike','Bert refuses to do a minute of unpaid overtime. He has, however, spent six hours making a banner. We agree to build a meeting hall with two equally squeaky chairs.',{Tools:60,Planks:420,Seals:200},'Give Bert a vote'],
['The return of the rent','Lord Pomp has bought the ground under our meeting hall. Bert suggests a little light relocation. At dawn the whole village picks up the hall and walks down the road.',{Rope:200,Stew:410,Seals:280},'Move the village'],
['The last shift','The royal goose has eaten the new constitution. Bert salvages the only surviving sentence. “Everyone gets a turn.” We have one final decision to make.',{Cloth:230,Iron:170,Seals:380},'Call the final vote'],
['Two keys','We melt down the crown and make two keys to the front door. Bert holds his up to the light. “I’ve been here for years. You could have told me it opened.”',{},'']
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
// The first ten slots are the original opponents. Keep their IDs stable for saves.
const challengers = [
 ['The toast counter',12,'Butterproof boots','Feet',34,'work',4,50],
 ['Minister of spoons',13,'Fork of state','Weapon',20,'attack',3,65],
 ['The picket knight',14,'Woolly barricade','Body',6,'defence',3,70],
 ['Sir Veyor',15,'Ring of flexitime','Ring',36,'work',2,90],
 ['The ground landlord',16,'Eviction slippers','Feet',45,'work',2,100],
 ['The constitutional goose',17,'Second-hand halo','Head',52,'work',1,140],
 ['An angry chicken',2,'Eggshell cap','Head',14,'work',5,45],
 ['Drunk knight',4,'Questionable sword','Weapon',6,'attack',5,45],
 ['The tax collector',7,'Pocket of missing taxes','Body',26,'work',3,75]
]
const originalCount=foes.length
for(const [enemy,stage,name,slot,bonus,effect,chance,guarantee] of challengers){
 foes.push(enemy)
 trophies.push({name,slot,bonus,effect,stage,chance,guarantee,rarity:chance<3?'Legendary':chance<5?'Epic':'Rare'})
}
const enemyStage=id=>trophies[id].stage??id+2
const availableEnemy=(s,id)=>Number.isInteger(id)&&id>=0&&id<foes.length&&enemyStage(id)<=s.stage
function dropRate(id){
 const item=trophies[id]
 return {chance:item.chance??35,guarantee:item.guarantee??3}
}

const incidents = [
 ['A suspiciously productive Monday','Bert has finished tomorrow’s work. He requests yesterday off.',['Give him yesterday',{Planks:10}],['Ask for last Friday too',{Stone:18}]],
 ['A letter from the king','The king sends his warmest regards. A small cart follows, loaded with his coldest leftovers.',['Keep the leftovers',{Turnips:24}],['Dismantle the cart',{Planks:12},'Excellent. Now we have twelve planks and a very confused horse.']],
 ['Trial by cabbage','A neighbour accuses Bert of stealing a cabbage. “I demand to face my accuser,” says Bert, buttering a fork.',['Accept a settlement',{Turnips:18}],['Sell tickets',{Seals:2}]],
 ['The annual audit','A clerk asks how many people work here. Bert says, “About half of us.”',['Keep the paperwork',{Seals:3}],['Keep his desk',{Planks:16}]],
 ['The village fair','Bert wins the prize for best scarecrow. He was waiting for a lift.',['Take the trophy',{Iron:4}],['Take the hay cart',{Logs:26}]],
 ['An honest day’s theft','A bandit tries to rob you. After a tour of the hut he starts a collection.',['Accept the timber',{Logs:24}],['Accept the ore',{Ore:14}]]
]
// Append only. The six original events retain their save IDs.
// Extra field after the choices is the earliest settlement stage.
const villageNews = [
 ['A royal pardon','You have been pardoned for a crime you have yet to commit. Bert has a few suggestions.',['Frame it',{Planks:8}],['Pardon a friend',{Seals:2}]],
 ['The scarecrow resigns','It left a note. “Even the crows get a lunch break.”',['Offer a lunch break',{Turnips:14}],['Salvage the legs',{Logs:10}]],
 ['No vacancy','A hedgehog has moved into your left boot. It has already changed the locks.',['Collect rent',{Ore:8}],['Build it a porch',{Planks:12}]],
 ['A very short siege','Three boys lay siege to the hut. Their mother calls them in for tea.',['Collect ammunition',{Stone:24}],['Keep the ladder',{Logs:18}]],
 ['The lost property office','Bert finds a sack marked “Lost Property”. Inside is a smaller sack marked “Found”.',['Open it',{Iron:4}],['Claim both sacks',{Turnips:20}]],
 ['Public works','A surveyor paints a road straight through your bed. You have until morning to move or become a roundabout.',['Take the detour',{Logs:16}],['Charge a toll',{Seals:3}]],
 ['The quietest bell','A monk asks you to mend the abbey bell. Bert removes the clapper. The monks sleep until Thursday.',['Take the clapper',{Iron:5}],['Accept breakfast',{Turnips:25}]],
 ['A hole in the market','Bert sells holes. Customers collect them by digging in your quarry.',['Sell large holes',{Stone:30}],['Sell deep holes',{Ore:12}]],
 ['Second breakfast','A travelling cook says breakfast is the most important meal of the day. Bert asks how many we can fit in.',['Stay for thirds',{Turnips:24}],['Take the table',{Planks:12}]],
 ['The royal portrait','The artist has painted the king a foot taller. He needs someone to hold the extra foot.',['Pose for him',{Seals:2}],['Lend a stool',{Logs:16}]],
 ['A firm handshake','You buy a handshake from a blacksmith. Neither of you can let go until he finds the key.',['Keep the cuffs',{Iron:5}],['Borrow the key',{Ore:10}]],
 ['Weather permitting','A wizard sells you a fine day in a jar. Bert opens it in the cellar. The potatoes look lovely.',['Harvest the cellar',{Turnips:22}],['Sell the sunshine',{Seals:2}]],
 ['The king’s stool','A tiny throne arrives by mistake. The cat has already annexed the windowsill.',['Recognise the cat',{Seals:3}],['Stage a coup',{Planks:16}]],
 ['A clean getaway','Bert has invented a broom with a seat. The witch next door wants a demonstration.',['Sell the patent',{Iron:4}],['Recall the prototype',{Logs:20}]],
 ['A grain of truth','A fortune teller says your future involves backbreaking labour. Bert wants to know if she does refunds.',['Ask about retirement',{Seals:2}],['Take the crystal ball',{Stone:26}]],
 ['The grand opening','Bert cuts the ribbon on the new gate. It was holding the gate up.',['Untie the ribbon',{Rope:8}],['Sweep up the gate',{Planks:15}],3],
 ['A fine line','The duke wants a border. Bert lays a rope across the meadow and asks which half gets the cow.',['Move the border',{Rope:10}],['Keep the cow’s half',{Flax:24}],3],
 ['The marriage knot','A nervous groom asks Bert to tie the knot. The bride and groom can now walk only sideways.',['Untie them',{Rope:9}],['Teach a dance',{Seals:4}],3],
 ['Bridge inspection','The inspector jumps on the bridge until a plank breaks. “Good catch,” he says from the brook.',['Bill the inspector',{Iron:6}],['Take his measuring line',{Rope:8}],3],
 ['The missing sheep','A shepherd counts to forty and falls asleep. Bert gets to thirty-nine and sends a search party.',['Search the meadow',{Flax:25}],['Check the fence',{Logs:32}],3],
 ['A slippery witness','A trout has seen the entire robbery. The judge grants it immunity from frying.',['Offer protection',{Fish:14}],['Ask the cook instead',{Stew:9}],4],
 ['Season to taste','The new cook reads “a pinch of salt” as “a prince of salt”. The prince arrives with luggage.',['Keep his hamper',{Stew:12}],['Take his trunks',{Planks:24}],4],
 ['Soup of the night','Bert stirs the cauldron so fast it develops tides. Two small boats have asked for moorings.',['Dredge the bottom',{Fish:20}],['Open a harbour',{Rope:14}],4],
 ['A polite pirate','A pirate requests permission to board the bridge. Bert hands him a plank and points to the gap.',['Take his rigging',{Rope:12}],['Take his anchor',{Iron:8}],4],
 ['The singing well','The well sings every evening. Bert lowers a bucket and pulls up a very damp tenor.',['Sell tickets',{Seals:5}],['Keep the bucket',{Iron:6}],4],
 ['The dinner bell','Guests arrive an hour early. The bell has been ringing ever since Bert tied it to a goat.',['Catch the goat',{Rope:12}],['Serve the guests',{Stew:16}],4],
 ['The brick oracle','A mason can read the future in a brick. He predicts a wall.',['Demand proof',{Bricks:24}],['Take a second opinion',{Stone:48}],5],
 ['A heated debate','The council spends all winter discussing where to put the fireplace. The minutes burn beautifully.',['Save the fireplace',{Bricks:30}],['Keep the benches',{Planks:34}],5],
 ['A moving experience','A hermit asks for help moving his house six inches to the left. The view is apparently much better.',['Lift together',{Stone:56}],['Use rollers',{Logs:52}],5],
 ['A proper chimney','The chimney sweep climbs in on Monday and comes out on Wednesday with a forwarding address.',['Collect the rent',{Bricks:26}],['Rent him a ladder',{Rope:16}],5],
 ['The crooked competition','The mill wins a prize for leaning. A jealous tower demands a rematch.',['Accept the plaque',{Iron:10}],['Accept the pedestal',{Bricks:32}],6],
 ['Royal laundry','The king sends his washing. Every sock has its own tiny crown.',['Keep the odd socks',{Cloth:12}],['Melt spare crowns',{Iron:12}],6],
 ['A very long scarf','Bert knits a scarf for winter. A passing cart is still unravelling it three villages away.',['Follow the cart',{Flax:60}],['Stop knitting',{Cloth:15}],6],
 ['The union picnic','Bert invites the entire union. He eats both lunches in his capacity as chairman and treasurer.',['Pack a third lunch',{Stew:22}],['Fold the blankets',{Cloth:12}],6],
 ['An early retirement','The village tailor promises Bert a suit he can retire in. He puts it on immediately.',['Buy it back',{Cloth:16}],['Negotiate',{Seals:8}],6],
 ['The first nail','The shipwright hammers a ceremonial nail into the hull. The launch committee hears a small trickle.',['Plug the hole',{Planks:60}],['Collect spare nails',{Nails:72}],7],
 ['Full steam ahead','Bert has fitted the ship with a kettle. At present it makes one cup per nautical mile.',['Boil dinner',{Stew:30}],['Strip the engine',{Iron:16}],7],
 ['The ship’s cat','The cat has caught a rat, two ropes and the captain. Only the captain has lodged a complaint.',['Free the captain',{Rope:24}],['Promote the cat',{Fish:50}],7],
 ['A favourable wind','The sails fill. The ship surges forward. The pier comes with us.',['Keep the pier',{Planks:80}],['Cut the sails',{Cloth:20}],7],
 ['Message in a bottle','It reads “Please bring back the bottle.” There is a second, smaller bottle for your reply.',['Post a reply',{Seals:10}],['Check the beach',{Nails:90}],7],
 ['A map of the island','Bert draws a map at actual size. We are still unfolding the north coast.',['Fold it into tents',{Cloth:28}],['Mark the mines',{Ore:65}],8],
 ['The island ferry','The ferryman charges by the foot. The centipede behind us quietly leaves the queue.',['Offer a lift',{Tools:6}],['Rent the ferry',{Planks:85}],8],
 ['Pirate pension fund','The pirates bury a little treasure every month. Today they need help remembering the month.',['Dig for treasure',{Iron:22}],['Keep the shovels',{Tools:8}],8],
 ['The tourist board','The island’s first visitor complains there are too many tourists. Bert offers him a mirror.',['Sell souvenirs',{Seals:14}],['Close the beach',{Stone:120}],8],
 ['The architect’s fee','The architect charges by the tower. His sketch of the privy has six.',['Keep one tower',{Bricks:80}],['Hire a carpenter',{Tools:9}],9],
 ['Drawbridge lessons','The guards practise raising the drawbridge. Bert practises swimming.',['Shorten the ropes',{Rope:42}],['Dry his coat',{Cloth:36}],9],
 ['The royal bed','A courtier hides a pea beneath twenty mattresses. Bert sleeps through the entire investigation.',['Sell the beds',{Planks:120}],['Keep the linen',{Cloth:40}],10],
 ['A knight to remember','A knight has been standing to attention since dawn. His armour has rusted shut.',['Call the smith',{Tools:12}],['Fetch a tin opener',{Iron:28}],10],
 ['The wrong coronation','The crown rolls under a bench. A dog emerges to thunderous applause.',['Bend the knee',{Seals:24}],['Feed the sovereign',{Stew:84}],11],
 ['The last decree','Your decree abolishing decrees has been rejected. Apparently you have already abolished them.',['Recycle the seals',{Seals:30}],['Burn the lectern',{Logs:180}],11]
]
incidents.push(...villageNews)
const cartEvent=1
const horseCase=incidents.length
incidents.push(
 ['A familiar horse','He appears to remember you. He has brought a lawyer. Exhibit A is a drawing of a cart with twelve suspiciously familiar planks.',
  ['Return the planks',{Planks:-12},'He wants us to put it back together. I was afraid of that.'],
  ['Defend yourself',{},'I’ve called the wheel as a witness. It keeps going round in circles.']],
 ['The Crown v. You','The horse takes the stand. The clerk asks if he saw you dismantle the cart. “Neigh.” The lawyer puts his head in his hands.',
  ['Accept the verdict',{Seals:6},'Case dismissed. The judge would like a ride home.'],
  ['Hire him for a day',{Logs:24},'He wants Sundays off. I like him.']]
)
function nextIncident(s){
 if(s.horse==='summons')return horseCase
 if(s.horse==='court')return horseCase+1
 // Bring the king’s cart early, then favour unseen encounters in every unlocked region.
 if(s.horse==='none'&&s.previousEvent!==cartEvent&&s.decisions===1)return cartEvent
 const available=[]
 for(let id=0;id<horseCase;id++){
  if(id===s.previousEvent || (id===cartEvent&&s.horse!=='none'))continue
  if((incidents[id][4]||2)<=s.stage)available.push(id)
 }
 const unseen=available.filter(id=>!s.seen.includes(id))
 const pool=unseen.length?unseen:available
 return pool[Math.floor(randomRoll(s)*pool.length)]
}
function eventCost(reward){
 return Object.fromEntries(Object.entries(reward).filter(([,n])=>n<0).map(([k,n])=>[k,-n]))
}

const buildings = [
 {name:'Lumberyard', stage:2, seconds:144, output:{Logs:4}, cost:{Planks:12,Stone:16}},
 {name:'Garden', stage:2, seconds:270, output:{Turnips:3}, cost:{Logs:16,Stone:8}},
 {name:'Quarry', stage:3, seconds:180, output:{Stone:4,Ore:2}, cost:{Planks:24,Iron:4}},
 {name:'Fishing nets', stage:4, seconds:270, output:{Fish:2}, cost:{Rope:16,Planks:12}}
]
const autoLimit={Logs:400,Turnips:180,Stone:500,Ore:200,Fish:120}
// Building IDs and first-level costs in 0.4 and 0.5 saves.
const retiredCosts={
 3:{Stone:32,Iron:6,Rope:6}, 5:{Bricks:36,Iron:8},
 6:{Bricks:24,Planks:36,Iron:6}, 7:{Planks:60,Rope:16,Bricks:24},
 8:{Bricks:60,Iron:16,Cloth:10}, 9:{Planks:90,Nails:96,Bricks:80}
}
function migrateBuildings(s){
 const old=s.buildings
 if(!Array.isArray(old)||![6,10].includes(old.length))return
 for(const [id,prices] of Object.entries(retiredCosts)){
  if(Number(id)>=old.length)continue
  const level=old[id].level
  if(!Number.isInteger(level)||level<0||level>5)throw Error('Invalid building level')
  const paid=2**level-1
  for(const [item,qty] of Object.entries(prices))s.stock[item]+=qty*paid
 }
 s.buildings=[old[0],old[1],old[2],old[4]]
}
const newBuildings=()=>buildings.map(()=>({level:0,progress:0,paused:false}))
function buildingCost(s,id){
 const level=s.buildings[id].level
 const factor=[1,2,4,8,16][level]
 if(!factor)return null
 return Object.fromEntries(Object.entries(buildings[id].cost).map(([key,n])=>[key,n*factor]))
}
function construct(s,id){
 if(!buildings[id]||s.stage<buildings[id].stage)return false
 const price=buildingCost(s,id)
 if(!price||!pay(s,price))return false
 s.buildings[id].level++
 return true
}
function buildingStatus(s,id){
 const unit=s.buildings[id]
 if(!unit.level)return 'Unbuilt'
 if(unit.paused)return 'Paused'
 const full=Object.keys(buildings[id].output).every(key=>s.stock[key]>=autoLimit[key])
 return full?'Stock target met':''
}
function produce(s,id,onLoot){
 s.buildings[id].progress=0
 for(const [key,n] of Object.entries(buildings[id].output)){
  const amount=Math.min(n,autoLimit[key]-s.stock[key])
  if(amount<=0)continue
  s.stock[key]+=amount
  onLoot?.(key,amount)
 }
}

// Keep the final order in the queue. Resolve one real batch at a time so
// other workers, meals and buildings can change the next required input.
const jobIndex=Object.fromEntries(jobs.map(([key],i)=>[key,i]))
function isCraftStep(target,task){
 if(target===task)return true
 return Object.keys(jobs[target][4]).some(key=>isCraftStep(jobIndex[key],task))
}
function nextCraft(stock,task){
 for(const [key,n] of Object.entries(jobs[task][4])){
  if(stock[key]<n)return nextCraft(stock,jobIndex[key])
 }
 return task
}
function craftPreview(stock,task,batches){
 const available={...stock}
 const totals=new Map()
 function plan(id,count){
  const [key,,,qty,inputs]=jobs[id]
  for(const [input,n] of Object.entries(inputs)){
   const missing=n*count-available[input]
   const source=jobIndex[input]
   if(missing>0)plan(source,Math.ceil(missing/jobs[source][3]))
   available[input]-=n*count
  }
  available[key]+=qty*count
  totals.set(id,(totals.get(id)||0)+count)
 }
 plan(task,batches)
 return totals
}
function resolveCraft(s,p){
 const order=p.queue[0]
 if(!order?.auto)return
 if(p.progress>0&&can(s,jobs[p.task][4]))return
 const next=nextCraft(s.stock,order.task)
 if(p.task!==next){
  p.task=next
  p.progress=0
 }
}

function extraState(){
 return {
  seed:Math.floor(Math.random()*4294967296),
  buildings:newBuildings(),
  mealKind:'', stewFirst:false,
  seen:[], horse:"none", decisions:0, talks:0, longBreak:false, ending:0,
  eventIn:120, event:-1, previousEvent:-1,
  owners:trophies.map(()=>-2), wins:trophies.map(()=>0),
  ranks:trophies.map(()=>0), rare:-1, rareWins:0,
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
 if(!can(s,eventCost(reward)))return false
 if(id===cartEvent&&option===1)s.horse='summons'
 if(id===horseCase)s.horse=option===0?'returned':'court'
 if(id===horseCase+1)s.horse=option===0?'dismissed':'hired'
 if(!s.seen.includes(id))s.seen.push(id)
 s.decisions++
 for(const [item,count] of Object.entries(reward))s.stock[item]+=count
 s.previousEvent=id
 s.event=-1
 s.eventIn=['summons','court'].includes(s.horse)?120:720+Math.floor(randomRoll(s)*600)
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
 if(id===s.firstLoot&&person>=0)delete s.firstLoot
 return true
}
// One entry per stable enemy ID. Common rewards are available at that stage.
const battleLoot=[
 ['Turnips',2,'Has a receipt for every bite.'],
 ['Logs',2,'A knight of the round dinner table.'],
 ['Stone',3,'Charges extra if you come back for your teeth.'],
 ['Fish',2,'Has been simmering since Tuesday.'],
 ['Ore',3,'The horse does the sums.'],
 ['Cloth',1,'Takes your measurements before the duel. For the coffin.'],
 ['Rope',2,'The only admiral ever marooned on his own ship.'],
 ['Nails',4,'He has come to repossess the doorbell.'],
 ['Iron',1,'Adds a convenience fee to every punch.'],
 ['Planks',4,'Still expects you to hold his coat.'],
 ['Turnips',4,'Counts both sides of each slice.'],
 ['Stew',2,'His entire army fits in a kitchen drawer.'],
 ['Bricks',3,'His shield says he is on a break.'],
 ['Stone',5,'Measures the battlefield before agreeing to fall on it.'],
 ['Tools',1,'Charges ground rent for every footprint.'],
 ['Cloth',3,'Has eaten the constitution. Now it wants a second reading.'],
 ['Turnips',1,'You know what you did.'],
 ['Logs',3,'Challenges the one in the middle.'],
 ['Flax',3,'Has already deducted your funeral expenses.']
]
const bosses={
 2:['Toll key','+1 attack'],
 6:['Admiral’s compass','+5% work speed for both'],
 9:['Royal pardon','−1 damage taken per hit'],
 15:['Golden quill','+1 seal per victory']
}
const rareFoes=[
 ['The escaped tax ferret','Polishes its teeth with unpaid invoices.'],
 ['Sir Render','Still waiting for you to get the joke.'],
 ['The gilded gander','Has diplomatic immunity and a very long neck.']
]
function enemyName(s){
 return s.rare<0?foes[opponent(s)]:rareFoes[s.rare][0]
}
function itemPower(s,id){
 const base=trophies[id].bonus
 return base+s.ranks[id]*Math.max(1,Math.round(base/10))
}
function bonus(s,person,effect){
 const compass=effect==='work'&&s.wins[6]?5:0
 return trophies.reduce((sum,item,index)=>{
  if(s.owners[index]===person&&item.effect===effect)return sum+itemPower(s,index)
  return sum
 },compass)
}
function lootChance(s,id){
 if(s.ranks[id]>=5)return 0
 const {chance,guarantee}=dropRate(id)
 if(s.owners[id]===-2&&s.wins[id]+1>=guarantee)return 100
 return s.rare>=0&&id===opponent(s)?Math.min(100,chance*2):chance
}
function grantVictory(s,id,stats,onLoot){
 const [resource,qty]=battleLoot[id]
 const rare=s.rare>=0
 const amount=qty*(rare?4:1)
 const chance=lootChance(s,id)
 s.wins[id]++
 s.stock.Seals+=stats.seals
 s.stock[resource]+=amount
 s.people[0].xp[fight]++
 onLoot?.('Seals',stats.seals)
 onLoot?.(resource,amount)
 if(chance>0&&randomRoll(s)*100<chance){
  const item=trophies[id]
  if(s.owners[id]===-2){
   if(s.owners.every(o=>o===-2))s.firstLoot=id
   s.owners[id]=-1
   onLoot?.(item.name,1)
  }else{
   s.ranks[id]++
   onLoot?.(item.name+' · +'+s.ranks[id],1)
  }
 }
 if(rare)s.rareWins++
 // A visitor replaces one encounter, then the selected opponent returns.
 s.rare=-1
 if(!rare&&randomRoll(s)<0.05)s.rare=Math.floor(randomRoll(s)*rareFoes.length)
}
// The epilogue keeps the last story fight. Optional enemies are manual picks.
const latestEnemy=s=>Math.max(0,Math.min(s.stage,chapters.length-2)-2)
// A fixed win count keeps its opponent until the order ends or the player retargets.
const selectedEnemy=s=>s.target<0?latestEnemy(s):s.target
const opponent=s=>s.people[0].queue[0]?.foe??selectedEnemy(s)
function resetEncounter(s,old){
 if(old===opponent(s))return
 s.damage=0
 s.rare=-1
 if(s.people[0].task===fight)s.people[0].progress=0
}
function targetEnemy(s,id){
 if(!Number.isInteger(id)||id< -1||(id!==-1&&!availableEnemy(s,id))||s.stage<2)return
 const old=opponent(s)
 s.target=id
 const order=s.people[0].queue[0]
 if(order?.task===fight)order.foe=selectedEnemy(s)
 resetEncounter(s,old)
}
function combatStats(s){
 const rank=level(s.people[0].xp[fight])
 const foe=enemyStage(opponent(s))-2
 return {
  health:50+Math.min(50,rank*2), enemyHealth:(s.rare>=0?40:30)+Math.min(foe,9)*12+Math.max(0,foe-9)*6,
  attack:7+Number(s.wins[2]>0)+3*s.weapon+Math.min(20,rank)+bonus(s,0,'attack'),
  incoming:Math.max(1,5+Math.min(foe,11)-Number(s.wins[9]>0)-bonus(s,0,'defence')),
  seals:1+Math.floor(foe/3)+Number(s.wins[15]>0)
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
   s.rare=-1
   s.resting=true
   s.people[0].xp[fight]+=2
   s.damage=0
  }
  return
 }
 s.damage=0
 s.wounds=0
 grantVictory(s,id,stats,onLoot)
}
function validateExtra(s){
 const range=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max
 const validList=list=>Array.isArray(list)&&list.length===trophies.length
 if(!range(s.seed,0,4294967295)||!Number.isFinite(s.eventIn)||s.eventIn<0||s.eventIn>1320||
    ![s.event,s.previousEvent].every(id=>range(id,-1,incidents.length-1))||
    (s.target!==-1&&!availableEnemy(s,s.target))||!range(s.wounds,0,120)||!range(s.damage,0,184)||
    typeof s.resting!=='boolean'||!validList(s.wins)||!s.wins.every(n=>range(n,0,1e12))||
    !validList(s.owners)||!s.owners.every((id,i)=>range(id,-2,1)&&(id!==1||trophies[i].effect==='work')))throw Error('Invalid adventure')
 if(!validList(s.ranks)||!s.ranks.every((v,i)=>range(v,0,5)&&(!v||s.owners[i]!==-2))||
    !range(s.rare,-1,rareFoes.length-1)||!range(s.rareWins,0,1e12))throw Error('Invalid rewards')
 if(!Array.isArray(s.seen)||s.seen.length>incidents.length||new Set(s.seen).size!==s.seen.length||
    !s.seen.every(id=>range(id,0,incidents.length-1))||
    !['none','summons','court','returned','dismissed','hired'].includes(s.horse)||
    !range(s.talks,0,1e12)||!range(s.decisions,0,1e12)||typeof s.longBreak!=='boolean'||
    !range(s.ending,0,2))throw Error('Invalid journal')
 if(s.firstLoot!==undefined&&(!availableEnemy(s,s.firstLoot)||s.owners[s.firstLoot]!==-1))throw Error('Invalid first item')
 const slots=new Set()
 s.owners.forEach((owner,i)=>{
  if(owner<0)return
  const slot=owner+trophies[i].slot
  if(slots.has(slot))throw Error('Duplicate slot')
  slots.add(slot)
 })
}

const fresh=()=>({...extraState(),version:1,at:Date.now(),stage:0,stock:Object.fromEntries(jobs.map(([k])=>[k,0])),people:[0,1].map(()=>({queue:[],task:-1,progress:0,xp:jobs.map(()=>0),gear:0})),weapon:0,meal:0})
const fight=jobs.length-1
const level=x=>1+Math.floor(Math.sqrt(x/5))
const can=(s,c)=>Object.entries(c).every(([k,n])=>s.stock[k]>=n)
function pay(s,c){if(!can(s,c))return false;for(const k in c)s.stock[k]-=c[k];return true}
function assign(s,i,t){
 if(!s.people[i]||i&&s.stage<2||t!==-1&&(!jobs[t]||jobs[t][5]>s.stage||i&&t===fight))return false
 const p=s.people[i]
 if(t===-1){
  const old=opponent(s)
  p.queue=[]
  if(!i)resetEncounter(s,old)
 }
 else if(p.queue.length&&p.task!==t)return false
 if(p.task!==t){p.task=t;p.progress=0}return true
}
function validOrder(s,i,order){
 return order&&(order.auto===undefined||order.auto===true&&order.task!==fight)&&
  (order.foe===undefined||order.task===fight&&availableEnemy(s,order.foe))&&
  Number.isInteger(order.task)&&order.task>=0&&order.task<=fight&&
  jobs[order.task][5]<=s.stage&&(!i||s.stage>=2&&order.task!==fight)&&
  Number.isSafeInteger(order.left)&&order.left>0&&order.left<=999999
}
// Old saves may still have multiple orders. New orders replace the current job.
function startJob(s,i,task,left=null,auto=false,foe=undefined){
 const person=s.people[i]
 const order={task,left}
 if(auto)order.auto=true
 if(task===fight&&left!==null)order.foe=foe??opponent(s)
 if(!person||!validOrder(s,i,{...order,left:left===null?1:left}))return false
 const old=opponent(s)
 if(task!==person.task)person.progress=0
 person.task=task
 person.queue=left===null?[]:[order]
 if(!i)resetEncounter(s,old)
 resolveCraft(s,person)
 return true
}
function completeOrder(s,i){
 const p=s.people[i]
 const old=opponent(s)
 p.queue.shift()
 p.progress=0
 p.task=p.queue[0]?.task??-1
 if(!i)resetEncounter(s,old)
 resolveCraft(s,p)
}
function finishBatch(s,i){
 const order=s.people[i].queue[0]
 if(!order)return
 if(s.people[i].task===order.task&&--order.left===0)completeOrder(s,i)
 else resolveCraft(s,s.people[i])
}
const mealSeconds={Turnips:300,Stew:1200}
function cookingReserve(s){
 // Keep ingredients for both cooks, including orders gathering missing supplies.
 return s.people.reduce((total,p)=>{
  const order=p.queue[0]
  if((order?.task??p.task)!==stewJob)return total
  return total+(order?.left??1)*jobs[stewJob][4].Turnips
 },0)
}
function nextFood(s){
 const order=s.stewFirst?['Stew','Turnips']:['Turnips','Stew']
 return order.find(key=>s.stock[key]>(key==='Turnips'?cookingReserve(s):0))
}
function build(s,choice=1){
 const lastVote=s.stage===chapters.length-2
 if(lastVote&&![1,2].includes(choice))return false
 if(s.stage>=chapters.length-1||!pay(s,chapters[s.stage][2]))return false
 const old=opponent(s)
 if(lastVote)s.ending=choice
 s.stage++
 resetEncounter(s,old)
 return true
}
const masterToolsStage=8
function upgrade(s,i){
 if(i!==2&&s.people[i].gear===1&&s.stage<masterToolsStage)return false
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
 const built=buildings.map((_,id)=>id).filter(id=>s.buildings[id].level&&!s.buildings[id].paused)
 while(dt>1e-7){
 for(const p of s.people)resolveCraft(s,p)
 const work=s.people.map((p,i)=>status(s,i))
 const hungry=!work[1].why
 if(hungry&&s.meal<=0){
 const food=nextFood(s)
 if(food){
  s.stock[food]--
  s.mealKind=food
  s.meal=mealSeconds[food]
  continue
 }
 }
 let step=hungry&&s.meal>0?Math.min(dt,s.meal):dt
 work.forEach((v,i)=>{if(!v.why)step=Math.min(step,(1-s.people[i].progress)*v.seconds)})
 const running=built.filter(id=>!buildingStatus(s,id))
 for(const id of running){
  const unit=s.buildings[id]
  step=Math.min(step,(1-unit.progress)*buildings[id].seconds/unit.level)
 }
 const eventRunning=s.stage>=2&&s.event===-1&&work.some(job=>!job.why)
 if(eventRunning){
  step=Math.min(step,s.eventIn)
  s.eventIn-=step
  if(s.eventIn<1e-8){
   s.event=nextIncident(s)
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
   const before=s.stock.Seals
   strike(s,onLoot)
   if(s.stock.Seals>before)finishBatch(s,i)
   return
  }
  s.stock[j[0]]+=j[3]
  p.xp[p.task]++
  p.progress=0
  finishBatch(s,i)
  onLoot?.(j[0],j[3])
 }
 })
 for(const id of running){
  const unit=s.buildings[id]
  unit.progress=Math.min(1,unit.progress+step*unit.level/buildings[id].seconds)
  if(unit.progress>=1-1e-9)produce(s,id,onLoot)
 }
 dt-=step
 }
}
function restore(raw){
 const s={...extraState(),...JSON.parse(raw)}
 migrateBuildings(s)
 if(!Array.isArray(s.buildings)||s.buildings.length!==buildings.length||
    !s.buildings.every((unit,id)=>unit&&Number.isInteger(unit.level)&&unit.level>=0&&unit.level<=5&&
     (!unit.level||s.stage>=buildings[id].stage)&&typeof unit.paused==='boolean'&&
     Number.isFinite(unit.progress)&&unit.progress>=0&&unit.progress<=1))throw Error('Invalid buildings')
 if(Array.isArray(s.people))for(const p of s.people){
  if(p.queue===undefined)p.queue=[]
  if(!Array.isArray(p.queue))throw Error('Invalid queue')
 }
 const num=n=>Number.isSafeInteger(n)&&n>=0&&n<1e12
 if(s.version!==1||!Number.isSafeInteger(s.at)||!num(s.stage)||!chapters[s.stage]||!num(s.weapon)||s.weapon>2||!Number.isFinite(s.meal)||s.meal<0||s.meal>1200||!jobs.every(([k])=>num(s.stock[k]))||!Array.isArray(s.people)||s.people.length!==2||!s.people.every((p,i)=>num(p.gear)&&p.gear<=2&&Number.isFinite(p.progress)&&p.progress>=0&&p.progress<=1&&Array.isArray(p.xp)&&p.xp.length===jobs.length&&p.xp.every(num)&&Number.isInteger(p.task)&&(p.task===-1||assign(s,i,p.task))))throw Error('Invalid save')
 if(!['','Turnips','Stew'].includes(s.mealKind)||typeof s.stewFirst!=='boolean')throw Error('Invalid food')
 s.people.forEach((p,i)=>{
  if(!p.queue.every(o=>validOrder(s,i,o)))throw Error('Invalid queue')
  const first=p.queue[0]
  if(first&&first.task!==p.task&&(!first.auto||!isCraftStep(first.task,p.task)))throw Error('Invalid active job')
 })
 // Pre-0.3 saves have the original ten combat records.
 if(Array.isArray(s.wins)&&Array.isArray(s.owners)&&s.wins.length===originalCount&&s.owners.length===originalCount){
  s.wins.push(...challengers.map(()=>0))
  s.owners.push(...challengers.map(()=>-2))
 }
 validateExtra(s)
 const order=s.people[0].queue[0]
 if(order?.task===fight&&order.foe===undefined)order.foe=selectedEnemy(s)
 return s
}
