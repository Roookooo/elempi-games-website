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
['Seals','Fight',15,1,{},2,''],
// Append recipes to preserve task 14 (combat) in saves and fixed orders.
['Chairs','Build squeaky chairs',300,1,{Planks:90,Tools:14},15,'Both chairs must squeak equally. It’s in the agreement.'],
['Carts','Build moving carts',240,1,{Planks:80,Iron:12,Rope:12},16,'One for the village. Five for Bert’s lunch.'],
['Boxes','Make ballot boxes',300,1,{Planks:48,Nails:72,Cloth:6},17,'Goose-proof. We tested the first seven.']
]
const chapters=[
['A roof of my own','Lord Pomp taxed my roof for keeping out his rain. I handed him my resignation. Through his window. Wrapped round a stone.',{Logs:16,Stone:10},'Build a hut'],
['A bed for Bert','Bert helped build the hut. Now he wants a bed. I pointed to the floor. He pointed to the door.',{Planks:42,Stone:22,Turnips:27},'Build Bert’s bed'],
['A very small uprising','“Anything but fighting,” says Bert. “I faint at the sight of paperwork.” The tax collector has sent his goose.',{Iron:6,Planks:24,Seals:3},'Open the meadow'],
['The toll bridge','His Lordship charges a penny to cross the brook. I shall build a free bridge. Bert has asked about the cost of the sign.',{Rope:20,Planks:66,Iron:8,Seals:7},'Cross the brook'],
['The soup kitchen','Our first customer asked for the soup of the day. Bert pointed to the calendar. It said turnip every day.',{Stew:42,Planks:66,Seals:14},'Feed the village'],
['The crooked mill','Bert says the mill leans to the left. So does the hill. I consider the matter settled.',{Bricks:114,Rope:50,Seals:24},'Build the mill'],
['The union of Bert','Bert has formed a union. The vote was unanimous. “Whenever you cook, I work a quarter faster,” he says. “I timed myself trying to get out of the kitchen.” Sign the agreement to give Bert +25% work speed while you cook stew.',{Bricks:140,Stew:78,Seals:44},'Sign the agreement'],
['The great escape','Lord Pomp now owns both banks. Fortunately his father taught him that the sea ends at the horizon.',{Nails:264,Planks:360,Cloth:88,Seals:72},'Launch the Turnip'],
['An island of our own','We found an uninhabited island. The tax office is open Tuesdays.',{Tools:44,Bricks:264,Seals:120},'Evict the bailiff'],
['A modest little house','Two bedrooms, a pantry and four defensive towers. Bert has started calling me Your Modesty.',{Bricks:576,Cloth:240,Nails:432,Seals:216},'Raise the keep'],
['The last lord','Pomp has come to collect back rent. Bert opens the gate, hands him an axe and points at the forest.',{Tools:138,Planks:1152,Seals:432},'Abolish lordship'],
['The morning after','“Nobody works for a lord ever again!” I declare. Bert applauds. “Excellent. Your turn to do the washing up.” Under the dishes I find a crown. It fits. This is how it starts.',{Stew:165,Planks:240,Seals:116},'Hold a public breakfast'],
['The accidental king','I stood on a chair to ask who wanted toast. Everyone raised a hand. The town clerk has recorded a unanimous election. Bert wants to see the breakfast manifesto.',{Bricks:300,Tools:66,Seals:160},'Open the palace doors'],
['The ministry of small things','The new minister insists every spoon must have a permit. Bert lays a fork on the table. The minister goes pale. “That’s four knives in a coat.”',{Nails:468,Planks:330,Bricks:210,Seals:180},'Free the cutlery'],
['Bert’s revolution','A stone comes through my window. Wrapped around it is my old resignation, signed by Bert. He has crossed out “Lord Pomp” and written my name in very neat letters.',{Stone:510,Cloth:216,Seals:200},'Meet the picket line'],
['The shortest strike','Bert refuses to do a minute of unpaid overtime. He has, however, spent six hours making a banner. We agree to build a meeting hall with two equally squeaky chairs.',{Chairs:2,Tools:78,Planks:510,Seals:240},'Give Bert a vote'],
['The return of the rent','Lord Pomp has bought the ground under our meeting hall. Bert suggests a little light relocation. At dawn we load the hall onto six carts. Bert has already called dibs on the one going downhill.',{Carts:6,Rope:270,Stew:540,Seals:340},'Move the village'],
['The last shift','The royal goose has eaten the new constitution. Bert salvages the only surviving sentence. “Everyone gets a turn.” We need eight ballot boxes and one defeated goose.',{Boxes:8,Cloth:320,Iron:260,Seals:460},'Call the final vote'],
['Two keys','We melt down the crown and make two keys to the front door. Bert holds his up to the light. “I’ve been here for years. You could have told me it opened.”',{},'']
]
// Enemy ids, gear ids 0–18 and ranks are stable across save versions.
// Each encounter has two independent rolls. The original item keeps its id.
const foes=['The tax goose','Sir Loin','The toll troll','Baron von Broth','A mounted accountant','The royal tailor','Admiral Flotsam','The bailiff','Sir Charge','Lord Pomp','The toast counter','Minister of spoons','The picket knight','Sir Veyor','The ground landlord','The constitutional goose','An angry chicken','Drunk knight','The tax collector']
const enemyStage=id=>id<16?id+2:[2,4,7][id-16]
const availableEnemy=(s,id)=>Number.isInteger(id)&&id>=0&&id<foes.length&&enemyStage(id)<=s.stage
const equipmentSlots=[['Weapon','Helmet','Armor','Boots','Ring'],['Tool','Hat','Gloves','Boots','Lunchbox','Ring']]
const effectNames={
 attack:'attack',hp:'HP',defence:'defense',haste:'% attack speed',loot:'% double loot',
 gather:'% gathering speed',craft:'% crafting speed',work:'% work speed',
 meal:'% food duration',yield:'% double output'
}
const gear=(who,name,slot,effect,bonus,chance,guarantee,crit=0)=>({
 who,name,slot,effect,bonus,chance,guarantee,crit,
 rarity:chance>=15?'Uncommon':chance>=10?'Rare':chance>=6?'Epic':'Legendary'
})
const hero=(...args)=>gear(0,...args)
const helper=(...args)=>gear(1,...args)
const trophies=[
 hero('Goose helm','Helmet','hp',10,15,2),
 hero('Sir Loin’s apron','Armor','defence',2,18,4),
 helper('Toll slippers','Boots','work',15,15,5),
 helper('Gravy ring','Ring','yield',10,12,7),
 hero('Abacus of pain','Weapon','attack',8,14,7,10),
 hero('Velvet mail','Armor','defence',4,12,8),
 helper('Boots of avoiding responsibility','Boots','work',24,10,9),
 hero('Ring of arrears','Ring','loot',18,10,10),
 hero('Overtime blade','Weapon','attack',15,8,12,15),
 helper('Pomp’s ridiculous crown','Hat','work',30,8,14),
 helper('Butterproof boots','Boots','work',34,7,15),
 hero('Fork of state','Weapon','attack',20,7,18,18),
 hero('Woolly barricade','Armor','defence',6,6,20),
 helper('Ring of flexitime','Ring','yield',25,5,22),
 helper('Eviction slippers','Boots','work',45,4,25),
 helper('Second-hand halo','Hat','work',52,2,40),
 helper('Eggshell cap','Hat','work',14,12,9),
 hero('Questionable sword','Weapon','attack',6,10,10,12),
 helper('Pocket of missing taxes','Lunchbox','meal',60,8,12),
 // Second item for each enemy, in the same order.
 helper('Feather gloves','Gloves','craft',40,10,2),
 helper('Axe of reluctance','Tool','gather',55,16,3),
 hero('Bridge breaker','Weapon','attack',5,18,5,8),
 hero('Broth-splattered boots','Boots','haste',36,16,6),
 helper('Hat of middle management','Hat','work',25,14,7),
 helper('Union gloves','Gloves','craft',65,14,7),
 hero('Sea legs','Boots','haste',55,11,9),
 helper('Writ of excavation','Tool','gather',80,12,8),
 helper('Bottomless lunchbox','Lunchbox','meal',80,8,12),
 hero('Crown of unpaid rent','Helmet','hp',32,8,14),
 hero('Ring of second helpings','Ring','loot',28,7,15),
 helper('Ministry mittens','Gloves','craft',95,7,18),
 helper('Picket pickaxe','Tool','gather',100,6,20),
 hero('Surveyor’s strides','Boots','haste',70,5,22),
 hero('Ring of repossession','Ring','loot',40,4,25),
 hero('Quill of final notice','Weapon','attack',28,2,40,25),
 hero('Spurs of retreat','Boots','haste',18,12,9),
 helper('Liquid lunch','Lunchbox','meal',40,10,10),
 hero('Ring of deductions','Ring','loot',12,8,12),
 helper('The Axe of Eternal Labour','Tool','gather',150,2,20),
 helper('Gloves of Endless Productivity','Gloves','craft',120,3,40),
 helper('Boots of Mandatory Overtime','Boots','work',55,3,40)
]
const axeId=38
const specialSources=[9,11,14]
const itemSource=id=>specialSources[id-axeId]??id%foes.length
const gearDrops=id=>gearPair(id).concat(specialSources.flatMap((source,index)=>source===id?[axeId+index]:[]))
const gearPair=id=>trophies[id].who?[id+foes.length,id]:[id,id+foes.length]
function dropRate(id){
 const {chance,guarantee}=trophies[id]
 return {chance,guarantee}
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

// Building IDs and first-level costs in 0.4 and 0.5 saves.
const retiredCosts={
 0:{Planks:12,Stone:16},1:{Logs:16,Stone:8},2:{Planks:24,Iron:4},4:{Rope:16,Planks:12},
 3:{Stone:32,Iron:6,Rope:6}, 5:{Bricks:36,Iron:8},
 6:{Bricks:24,Planks:36,Iron:6}, 7:{Planks:60,Rope:16,Bricks:24},
 8:{Bricks:60,Iron:16,Cloth:10}, 9:{Planks:90,Nails:96,Bricks:80}
}
// Keep the final order in the queue. Resolve one real batch at a time so
// Bert and meals can change the next required input.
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
  // Inputs are shared until payment. Keep each interrupted step on this order.
  if(p.progress>0){
   order.paused??={}
   order.paused[p.task]=p.progress
  }
  p.task=next
  p.progress=order.paused?.[next]??0
  if(order.paused){
   delete order.paused[next]
   if(!Object.keys(order.paused).length)delete order.paused
  }
 }
}

function extraState(){
 return {
  seed:Math.floor(Math.random()*4294967296),
  mealKind:'', stewFirst:false, autoFeed:false,
  seen:[], horse:"none", decisions:0, talks:0, longBreak:false, ending:0,
  eventIn:120, event:-1, previousEvent:-1,
  owners:trophies.map(()=>-2), wins:foes.map(()=>0),
  ranks:trophies.map(()=>0), rare:-1, rareWins:0,
  losses:foes.map(()=>0), target:-1, wounds:0, damage:0, resting:false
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
// One safe upgrade per slot. Never sacrifice crit or skip Bert’s axe scene.
function gearUpgrades(s){
 const best=new Map()
 for(const [id,item] of trophies.entries()){
  if(s.owners[id]!==-1||id===axeId&&s.axeOffers!==5)continue
  const worn=s.owners.findIndex((owner,k)=>owner===item.who&&trophies[k].slot===item.slot)
  if(worn>=0){
   const current=trophies[worn]
   const gain=itemPower(s,id)-itemPower(s,worn)
   if(item.effect!==current.effect||gain<0||item.crit<current.crit||
      gain===0&&item.crit===current.crit)continue
  }
  const key=item.who+':'+item.slot
  const old=best.get(key)
  if(old===undefined||itemPower(s,id)>itemPower(s,old)||
    itemPower(s,id)===itemPower(s,old)&&item.crit>trophies[old].crit)best.set(key,id)
 }
 return [...best.values()]
}
function equipUpgrades(s){
 const ids=gearUpgrades(s)
 for(const id of ids)wear(s,id,trophies[id].who)
 return ids
}
function offerAxe(s){
 if(s.owners[axeId]!==-1||s.axeOffers===5)return false
 s.axeOffers=(s.axeOffers||0)+1
 if(s.axeOffers===5)wear(s,axeId,1)
 return true
}
function wear(s,id,person){
 if(id===axeId&&person===1&&s.axeOffers!==5)return false
 const item=trophies[id]
 if(!item||s.owners[id]===-2||![-1,0,1].includes(person))return false
 if(person!==-1&&person!==item.who)return false
 s.owners.forEach((owner,index)=>{
  if(owner===person&&trophies[index].slot===item.slot)s.owners[index]=-1
 })
 s.owners[id]=person
 if(item.who===0&&s.wounds>=combatStats(s).health&&!s.resting)s.wounds=combatStats(s).health-1
 if(id===s.firstLoot&&person>=0)delete s.firstLoot
 return true
}
// One entry per stable enemy ID. Common rewards are available at that stage.
const battleLoot=[
 ['Stone',2,'Has a receipt for every bite.'],
 ['Logs',2,'A knight of the round dinner table.'],
 ['Stone',3,'Charges extra if you come back for your teeth.'],
 ['Fish',2,'Has been simmering since Tuesday.'],
 ['Ore',3,'The horse does the sums.'],
 ['Cloth',1,'Takes your measurements before the duel. For the coffin.'],
 ['Rope',2,'The only admiral ever marooned on his own ship.'],
 ['Nails',4,'He has come to repossess the doorbell.'],
 ['Iron',1,'Adds a convenience fee to every punch.'],
 ['Planks',4,'Still expects you to hold his coat.'],
 ['Fish',1,'Counts both sides of each slice.'],
 ['Stew',2,'His entire army fits in a kitchen drawer.'],
 ['Bricks',3,'His shield says he is on a break.'],
 ['Stone',5,'Measures the battlefield before agreeing to fall on it.'],
 ['Tools',1,'Charges ground rent for every footprint.'],
 ['Cloth',3,'Has eaten the constitution. Now it wants a second reading.'],
 ['Ore',1,'You know what you did.'],
 ['Logs',3,'Challenges the one in the middle.'],
 ['Flax',3,'Has already deducted your funeral expenses.']
]
const bosses={
 2:['Toll key','+1 attack'],
 6:['Admiral’s compass','+5% work speed for Bert'],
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
// [resource, minimum, maximum, chance] — rare encounters multiply quantities, not rolls.
const extraLoot=[
 ['Logs',1,3,60],['Ore',1,3,50],['Flax',2,4,60],['Stone',2,4,60],
 ['Logs',2,5,50],['Flax',2,6,60],['Stone',5,9,65],['Stone',8,12,75],
 ['Planks',5,9,70],['Logs',2,5,55],['Logs',1,3,60],['Logs',2,6,60],
 ['Iron',1,3,55],['Planks',3,6,60],['Ore',3,6,60],['Iron',1,3,60],
 ['Stone',1,3,60],['Flax',1,4,55],['Ore',1,4,60]
]
function materialDrops(id){
 const [key,min]=battleLoot[id]
 return [[key,min,id===0?5:min,100],extraLoot[id]]
}
function bonus(s,person,effect){
 let value=effect==='work'&&person===1&&s.wins[6]?5:0
 for(let i=0;i<s.owners.length;i++){
  if(s.owners[i]!==person)continue
  if(effect==='crit')value+=trophies[i].crit
  else if(trophies[i].effect===effect)value+=itemPower(s,i)
 }
 return value
}
function winsUntilDrop(s,id){
 return s.owners[id]===-2?Math.max(1,trophies[id].guarantee-s.wins[itemSource(id)]):0
}
function lootChance(s,id){
 if(s.ranks[id]>=5)return 0
 const {chance}=dropRate(id)
 const enemy=itemSource(id)
 if(winsUntilDrop(s,id)===1)return 100
 return s.rare>=0&&enemy===opponent(s)?Math.min(100,chance*2):chance
}
const roll=(s,percent)=>percent>=100||percent>0&&randomRoll(s)*100<percent
function grantVictory(s,id,stats,onLoot){
 const rare=s.rare>=0
 const multiplier=(rare?4:1)*(roll(s,stats.loot)?2:1)
 s.stock.Seals+=stats.seals
 s.people[0].xp[fight]++
 onLoot?.('Seals',stats.seals)
 for(const [key,min,max,chance] of materialDrops(id)){
  if(!roll(s,chance))continue
  const qty=multiplier*(min===max?min:min+Math.floor(randomRoll(s)*(max-min+1)))
  s.stock[key]+=qty
  onLoot?.(key,qty)
 }
 for(const item of gearDrops(id)){
  if(!roll(s,lootChance(s,item)))continue
  if(s.owners[item]===-2){
   if(s.owners.every(o=>o===-2))s.firstLoot=item
   s.owners[item]=-1
   onLoot?.(trophies[item].name,1)
  }else{
   s.ranks[item]++
   onLoot?.(trophies[item].name+' · +'+s.ranks[item],1)
  }
 }
 s.losses[id]=0
 s.wins[id]++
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
function hitSeconds(s){
 const skill=1+Math.min(1,(level(s.people[0].xp[fight])-1)*.04)
 return 3.75/(skill*(1+bonus(s,0,'haste')/100))
}
function combatStats(s){
 const rank=level(s.people[0].xp[fight])
 const id=opponent(s)
 const foe=enemyStage(id)-2
 // The opening challenge eases after two defeats. Repeat fights use normal stats.
 const challenge=!!bosses[id]&&!s.wins[id]&&s.losses[id]<2
 const baseHP=(s.rare>=0?40:30)+Math.min(foe,9)*12+Math.max(0,foe-9)*6
 return {
  defence:bonus(s,0,'defence')+Number(s.wins[9]>0),
  crit:bonus(s,0,'crit'),loot:bonus(s,0,'loot'),seconds:hitSeconds(s),
  health:50+Math.min(50,rank*2)+bonus(s,0,'hp'), challenge,enemyHealth:challenge?Math.ceil(baseHP*1.3):baseHP,
  attack:7+Number(s.wins[2]>0)+Math.min(20,rank)+bonus(s,0,'attack'),
  incoming:Math.max(1,5+(challenge?2:0)+Math.min(foe,11)-Number(s.wins[9]>0)-bonus(s,0,'defence')),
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
 s.damage+=stats.attack*(roll(s,stats.crit)?2:1)
 if(s.damage<stats.enemyHealth){
  s.wounds+=stats.incoming
  if(s.wounds>=stats.health){
   s.rare=-1
   s.losses[id]=Math.min(2,s.losses[id]+1)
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
    (s.target!==-1&&!availableEnemy(s,s.target))||!range(s.wounds,0,190)||!range(s.damage,0,240)||
    typeof s.resting!=='boolean'||!Array.isArray(s.wins)||s.wins.length!==foes.length||!s.wins.every(n=>range(n,0,1e12))||
    !validList(s.owners)||!s.owners.every((id,i)=>range(id,-2,1)&&(id<0||id===trophies[i].who)))throw Error('Invalid adventure')
 if(!Array.isArray(s.losses)||s.losses.length!==foes.length||!s.losses.every(n=>range(n,0,2)))throw Error('Invalid loss count')
 if(!validList(s.ranks)||!s.ranks.every((v,i)=>range(v,0,5)&&(!v||s.owners[i]!==-2))||
    !range(s.rare,-1,rareFoes.length-1)||!range(s.rareWins,0,1e12))throw Error('Invalid rewards')
 if(!Array.isArray(s.seen)||s.seen.length>incidents.length||new Set(s.seen).size!==s.seen.length||
    !s.seen.every(id=>range(id,0,incidents.length-1))||
    !['none','summons','court','returned','dismissed','hired'].includes(s.horse)||
    !range(s.talks,0,1e12)||!range(s.decisions,0,1e12)||typeof s.longBreak!=='boolean'||
    !range(s.ending,0,2))throw Error('Invalid journal')
 if(s.firstLoot!==undefined&&(!Number.isInteger(s.firstLoot)||!availableEnemy(s,itemSource(s.firstLoot))||s.owners[s.firstLoot]!==-1))throw Error('Invalid first item')
 const slots=new Set()
 s.owners.forEach((owner,i)=>{
  if(owner<0)return
  const slot=owner+trophies[i].slot
  if(slots.has(slot))throw Error('Duplicate slot')
  slots.add(slot)
 })
}

const fresh=()=>({...extraState(),version:2,at:Date.now(),stage:0,stock:Object.fromEntries(jobs.map(([k])=>[k,0])),people:[0,1].map(()=>({queue:[],task:-1,progress:0,xp:jobs.map(()=>0)})),meal:0})
const fight=jobIndex.Seals
const level=x=>1+Math.floor(Math.sqrt(x/5))
const can=(s,c)=>Object.entries(c).every(([k,n])=>s.stock[k]>=n)
function pay(s,c){if(!can(s,c))return false;for(const k in c)s.stock[k]-=c[k];return true}
const bertReady=s=>s.stage>0||s.people[0].xp.some(n=>n>0)
function assign(s,i,t){
 if(!s.people[i]||i&&!bertReady(s)||t!==-1&&(!jobs[t]||jobs[t][5]>s.stage||i&&t===fight))return false
 const p=s.people[i]
 if(t===-1){
  const old=opponent(s)
  p.queue=[]
  delete p.garden
  if(!i)resetEncounter(s,old)
 }
 else if(p.queue.length&&p.task!==t)return false
 if(p.task!==t){p.task=t;p.progress=0}return true
}
function validOrder(s,i,order){
 return order&&(order.auto===undefined||order.auto===true&&order.task!==fight)&&
  (order.foe===undefined||order.task===fight&&availableEnemy(s,order.foe))&&
  Number.isInteger(order.task)&&order.task>=0&&order.task<jobs.length&&
  jobs[order.task][5]<=s.stage&&(!i||bertReady(s)&&order.task!==fight)&&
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
 delete person.garden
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
 // Manual cooks cannot replace lost ingredients. Craft All can grow more.
 return s.people.reduce((total,p)=>{
  const order=p.queue[0]
  if((order?.task??p.task)!==stewJob)return total
  if(order?.auto&&order.left>1)return total
  return total+(order?.left??1)*jobs[stewJob][4].Turnips
 },0)
}
const foodTime=(s,key)=>Math.round(mealSeconds[key]*(1+bonus(s,1,'meal')/100))
function eat(s,food){
 s.stock[food]--
 s.mealKind=food
 s.meal=foodTime(s,food)
 if(food==='Stew')s.tastedStew=true
}
function preferStew(s,yes){
 s.stewFirst=yes
 if(!yes||!s.stock.Stew||s.meal>0&&s.mealKind==='Stew')return false
 eat(s,'Stew')
 return true
}
function nextFood(s){
 const order=s.stewFirst?['Stew','Turnips']:['Turnips','Stew']
 return order.find(key=>{
  if(key==='Turnips')return s.stock.Turnips>cookingReserve(s)
  if(s.stewFirst)return s.stock.Stew>0
  const cooking=s.people.some(p=>p.queue[0]?.task===stewJob)
  return !cooking&&s.stock.Stew>(chapters[s.stage][2].Stew||0)
 })
}
const voteBlocked=s=>s.stage===chapters.length-2&&!s.wins[15]
function build(s,choice=1){
 const lastVote=s.stage===chapters.length-2
 if(voteBlocked(s)||lastVote&&![1,2].includes(choice))return false
 if(s.stage>=chapters.length-1||!pay(s,chapters[s.stage][2]))return false
 const old=opponent(s)
 if(lastVote)s.ending=choice
 s.stage++
 resetEncounter(s,old)
 return true
}
const stewJob = jobs.findIndex(([product]) => product === 'Stew')
const unionSigned = s => s.stage > chapters.findIndex(([title]) => title === 'The union of Bert')
function unionBoost(s){
 return unionSigned(s) && s.people[0].task === stewJob && can(s, jobs[stewJob][4])
}
// Gardening has its own clock. Neither starting nor finishing lunch edits the job.
function growLunch(s,batches=4){
 const p=s.people[1]
 if(!bertReady(s)||p.garden||p.task===jobIndex.Turnips||![1,4].includes(batches))return false
 p.garden={left:batches,progress:0}
 return true
}
function status(s,i){
 const p=s.people[i],t=p.garden?jobIndex.Turnips:p.task,j=jobs[t]
 if(!j)return {why:'Idle'}
 const missing=Object.keys(j[4]).find(k=>s.stock[k]<j[4][k])
 const skill=1+Math.min(1,(level(p.xp[t])-1)*.04)
 if(t===fight)return {why:'',seconds:s.resting?12:hitSeconds(s)}
 const specialty=Object.keys(j[4]).length?'craft':'gather'
 const speed=skill*(i?(1+bonus(s,1,'work')/100)*(1+bonus(s,1,specialty)/100):1)*(!i?1:s.meal<=0?0.5:s.mealKind==='Stew'?1.2:1)*(i&&unionBoost(s)?1.25:1)
 return {why:missing?'Needs '+missing.toLowerCase():'',seconds:j[2]/speed}
}
// Resolve the next completion or meal boundary. Recheck shared ingredients before payment.
function advance(s,dt,onLoot){
 while(dt>1e-7){
 for(const p of s.people)resolveCraft(s,p)
 const work=s.people.map((p,i)=>status(s,i))
 const hungry=!work[1].why
 if(hungry&&(s.meal<=0||s.stewFirst&&s.mealKind!=='Stew'&&s.stock.Stew>0)){
  const food=nextFood(s)
  if(food){eat(s,food);continue}
  if(s.autoFeed&&s.meal<=0&&growLunch(s,1)){
   s.lunchBreaks=(s.lunchBreaks||0)+1
   continue
  }
 }
 let step=hungry&&s.meal>0?Math.min(dt,s.meal):dt
 work.forEach((v,i)=>{if(!v.why)step=Math.min(step,(1-(s.people[i].garden??s.people[i]).progress)*v.seconds)})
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
 const p=s.people[i],clock=p.garden??p
 const task=p.garden?jobIndex.Turnips:p.task,j=jobs[task]
 clock.progress=Math.min(1,clock.progress+step/v.seconds)
 if(clock.progress>=1-1e-9&&pay(s,j[4])){
  if(task===fight){
   p.progress=0
   const before=s.stock.Seals
   strike(s,onLoot)
   if(s.stock.Seals>before)finishBatch(s,i)
   return
  }
  const qty=j[3]*(i&&task<fight&&roll(s,bonus(s,1,'yield'))?2:1)
  s.stock[j[0]]+=qty
  p.xp[task]++
  clock.progress=0
  if(p.garden){
   if(--p.garden.left===0)delete p.garden
  }else finishBatch(s,i)
  onLoot?.(j[0],qty)
 }
 })
 dt-=step
 }
}
function restore(raw){
 const s={...extraState(),...JSON.parse(raw)}
 migrateBuildings(s)
 migrateGear(s)
 // Pre-project saves have exactly 15 XP entries and no project inventory.
 const projects=jobs.slice(fight+1)
 if(s.stock&&projects.every(([key])=>!Object.hasOwn(s.stock,key))&&
    Array.isArray(s.people)&&s.people.every(p=>p?.xp?.length===fight+1&&Array.isArray(p.xp))){
  for(const [key] of projects)s.stock[key]=0
  for(const p of s.people)p.xp.push(...projects.map(()=>0))
 }
 if(Array.isArray(s.people))for(const p of s.people){
  if(p.queue===undefined)p.queue=[]
  if(!Array.isArray(p.queue))throw Error('Invalid queue')
 }
 const num=n=>Number.isSafeInteger(n)&&n>=0&&n<1e12
 if(s.version!==2||!Number.isSafeInteger(s.at)||!num(s.stage)||!chapters[s.stage]||!Number.isFinite(s.meal)||s.meal<0||s.meal>2640||!jobs.every(([k])=>num(s.stock[k]))||!Array.isArray(s.people)||s.people.length!==2||!s.people.every((p,i)=>Number.isFinite(p.progress)&&p.progress>=0&&p.progress<=1&&Array.isArray(p.xp)&&p.xp.length===jobs.length&&p.xp.every(num)&&Number.isInteger(p.task)&&(p.task===-1||assign(s,i,p.task))))throw Error('Invalid save')
 if(typeof s.autoFeed!=='boolean'||(s.lunchBreaks!==undefined&&!num(s.lunchBreaks))||
    (s.toughGuyShown!==undefined&&typeof s.toughGuyShown!=='boolean'))throw Error('Invalid food settings')
 if(s.mealKind==='Stew')s.tastedStew=true
 if(!['','Turnips','Stew'].includes(s.mealKind)||typeof s.stewFirst!=='boolean')throw Error('Invalid food')
 s.people.forEach((p,i)=>{
  if(!p.queue.every(o=>validOrder(s,i,o)))throw Error('Invalid queue')
  const garden=p.garden
  if(garden!==undefined&&(!i||!bertReady(s)||!garden||!num(garden.left)||garden.left<1||garden.left>4||
     !Number.isFinite(garden.progress)||garden.progress<0||garden.progress>=1))throw Error('Invalid garden')
  for(const order of p.queue){
   const paused=order.paused
   if(paused!==undefined&&(!order.auto||!paused||typeof paused!=='object'||Array.isArray(paused)||
     Object.entries(paused).some(([k,v])=>!jobs[+k]||String(+k)!==k||!isCraftStep(order.task,+k)||
     !Number.isFinite(v)||v<=0||v>1)))throw Error('Invalid paused progress')
  }
  const first=p.queue[0]
  if(first&&first.task!==p.task&&(!first.auto||!isCraftStep(first.task,p.task)))throw Error('Invalid active job')
 })
 if(s.owners?.length===axeId&&s.ranks?.length===axeId){
  for(const _ of specialSources){s.owners.push(-2);s.ranks.push(0)}
 }
 if(s.axeOffers!==undefined&&(!Number.isInteger(s.axeOffers)||s.axeOffers<1||s.axeOffers>5))throw Error('Invalid offers')
 validateExtra(s)
 if(s.journal!==undefined&&(!Array.isArray(s.journal)||s.journal.length>30||s.journal.some(line=>typeof line!=="string"||line.length>500)))throw Error("Invalid journal entries")
 if(s.away!==undefined&&(typeof s.away!=="string"||s.away.length>4000))throw Error("Invalid report")
 const order=s.people[0].queue[0]
 if(order?.task===fight&&order.foe===undefined)order.foe=selectedEnemy(s)
 return s
}

function migrateBuildings(s){
 if(s.buildings===undefined)return
 const old=s.buildings
 if(!Array.isArray(old)||![4,6,10].includes(old.length))throw Error('Invalid buildings')
 old.forEach((unit,index)=>{
  const id=old.length===4&&index===3?4:index
  const level=unit?.level
  if(!Number.isInteger(level)||level<0||level>5)throw Error('Invalid level')
  for(const [key,n] of Object.entries(retiredCosts[id]))s.stock[key]+=n*(2**level-1)
 })
 delete s.buildings
}

// 0.5 saves stored forged upgrades separately from combat drops.
// Refund each paid tier once. Keep item ids and move worn items to the right bag.
function migrateGear(s){
 if(s.version!==1)return
 if(!Array.isArray(s.people)||s.people.length!==2)throw Error('Invalid people')
 const prices=[
  [{Iron:4,Planks:4},{Iron:25,Rope:15}],
  [{Iron:5,Planks:3},{Iron:40,Rope:20}]
 ]
 const levels=[s.people[0].gear,s.people[1].gear,s.weapon]
 levels.forEach((level,i)=>{
  if(!Number.isInteger(level)||level<0||level>2)throw Error('Invalid forge level')
  for(const price of prices[Number(i===2)].slice(0,level)){
   for(const [key,n] of Object.entries(price))s.stock[key]+=n
  }
 })
 delete s.weapon
 for(const p of s.people)delete p.gear
 for(const [key,base,size] of [['wins',0,foes.length],['owners',-2,trophies.length],['ranks',0,trophies.length]]){
  const list=s[key]
  if(!Array.isArray(list)||![10,foes.length,size].includes(list.length))throw Error('Invalid old gear')
  while(list.length<size)list.push(base)
 }
 const worn=s.owners.map((owner,i)=>({owner,i})).filter(x=>x.owner>=0)
 for(const {i,owner} of worn){
  if(![0,1].includes(owner))throw Error('Invalid owner')
  s.owners[i]=-1
 }
 // Prefer the stronger piece on collisions. The other item stays in the bag.
 for(const {i} of worn.sort((a,b)=>itemPower(s,a.i)-itemPower(s,b.i)))wear(s,i,trophies[i].who)
 s.version=2
}
