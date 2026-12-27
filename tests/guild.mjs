import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const src=readFileSync(new URL('../kingdoms/index.html',import.meta.url),'utf8');
const {guild,sea,m2:data,m5:db,m6:skills,m11:q,m1:w,m3:r,m7:a,m10:state,m12:projects,m13:e,m15:actions,m18:saves}=await import('data:text/javascript;base64,'+Buffer.from(src.slice(src.indexOf('const m2 ='),src.indexOf('const m19 ='))+'export {guild,sea,m2,m5,m6,m11,m1,m3,m7,m10,m12,m13,m15,m18}').toString('base64'));
const fresh=()=>{const g=state.newGame(1700000000000,123);const s=g.settlements[0];w.settle(g,s);return [g,s]};
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-7,x+' != '+y);
const restore=g=>saves.importSave(saves.exportSave(g));
const give=(g,cost)=>{
 for(const [id,n] of Object.entries(cost)){
  assert.ok(db.ITEMS[id],id);g.settlements[0].stock[id]+=n;g.ledger.start[id]+=n;
 }
};
function audit(g){
 const s=g.settlements[0],L=g.ledger;
 for(const id of db.ITEM_IDS){
  const gear=[g.player,...s.workers].reduce((n,a)=>n+Object.values(a.tools||{}).filter(x=>x===id).length+Object.values(a.gear||{}).filter(x=>x===id).length+(a.tool===id),0);
  assert.ok(Math.abs(s.stock[id]+gear-L.start[id]-L.made[id]+L.used[id]+L.eaten[id]+L.spent[id])<1e-5,id);
  assert.ok(Number.isFinite(s.stock[id])&&s.stock[id]>=-1e-8,id);
 }
}
function pay(g,id){
 const s=g.settlements[0];give(g,r.ROUTES[id][2]);projects.contribute(g,s,id);
}
const H=3600;
const kingdom=()=>{
 const [g,s]=fresh();g.sea.paced=false;
 for(const id of Object.keys(r.ROUTES))pay(g,id);
 for(const worker of s.workers)worker.job=null;
 s.foodDrive.on=false;s.buildings.warehouse=10;
 for(const k of Object.keys(s.buildings))if(k!=='warehouse')s.buildings[k]=4;
 for(const k of skills.SKILL_IDS)g.player.xp[k]=state.xpFor(40);
 for(const z of g.sea.isles){z.lv=5;z.wins=[1,1,1];z.contracts=1}
 g.sea.gear=[7,7,7];give(g,{turnip:20000});w.settle(g,s);
 return [g,s];
};
{
 const [g,s]=fresh();
 assert.equal(guild.offers(g).length,0);
 pay(g,'finn');pay(g,'pinewood');
 const [o]=guild.offers(g);
 give(g,o.cost);
 s.rules.pine={reserve:1};
 guild.sign(g,0,o.stamp);
 assert.equal(g.sea.hall.credit,0);
 s.rules.pine.reserve=0;guild.sign(g,0,o.stamp);guild.sign(g,0,o.stamp);
 near(g.sea.hall.credit,H);near(g.sea.hall.permits,1);
 sea.tick(g,6*H);near(g.sea.hall.permits,2);near(g.sea.hall.credit,H);
 give(g,{stone:10});projects.contribute(g,s,'mira');
 g.sea.shift=H;
 const supplied=g.sea.sites.mira.limit;
 sea.tick(g,H);
 near(g.sea.sites.mira.done,supplied);
 near(g.sea.shift,H-supplied/2.5);
 near(g.sea.hall.credit,H-supplied/2.5);
 const next=restore(g);
 near(next.sea.hall.credit,g.sea.hall.credit);
 audit(next);
}
{
 const [g,s]=kingdom();
 assert.equal(g.sea.hall.castle,5);
 guild.claim(g);guild.claim(g);
 assert.equal(g.sea.sigils,25);
 const h=restore(g);guild.claim(h);
 assert.equal(h.sea.sigils,25);
 const old=JSON.parse(saves.serialize(g));delete old.sea.hall;
 const migrated=saves.deserialize(JSON.stringify(old));
 assert.equal(migrated.sea.hall.castle,5);assert.equal(migrated.sea.hall.until,0);
 assert.equal(guild.maxPermits(g),5);assert.equal(guild.maxShift(g),96*H);
 for(const x of s.workers)x.xp[x.prof]=state.xpFor(25);
 for(const x of s.workers)q.specialize(g,s,x.key,0);
 near(guild.rate(g),1.09);
 assert.equal(guild.offers(g)[0].cost.pine,248);
 assert.equal(guild.offers(g)[1].cost.trout,113);
 for(const x of s.workers)q.specialize(g,s,x.key,1);
 assert.equal(guild.shiftHours(g),14);assert.equal(guild.offers(g)[0].time,1.75*H);
 for(let i=0;i<6;i++)sea.station(g,i,'gather');
 near(guild.rate(g),1.21);
 for(const shift of [0,100,900])for(const bonus of [0,100,900])for(const t of [50,100,301,900,9300]){
  g.sea.shift=shift;g.sea.hall.credit=bonus;
  near(sea.eta(g,guild.worth(g,t)),t);
 }
 audit(g);
}
{
 const [g,s]=kingdom();
 for(let i=0;i<6;i++){
  const z=g.sea.isles[i];
  for(let n=0;n<2;n++){
   const quest=guild.story(g,i);
   give(g,quest.cost);assert.equal(quest.n,n);
   if(n===1){
    z.contracts=0;guild.write(g,i,n);assert.equal(guild.story(g,i).n,1);
    z.contracts=1;
   }
   guild.write(g,i,n);guild.write(g,i,n);
   assert.equal(guild.story(g,i).n,n+1);
  }
  guild.mill(g,i);
  const a=db.ITEMS[guild.story(g,i).job];
  assert.ok(a);assert.ok(g.sea.hall.mills[i]);
 }
 assert.equal(g.sea.sigils,72);
 give(g,{pine:400,trout:60,thread:120,clay:40,herbs:60,hide:30,charcoal:30,sand:90});
 s.rules.trout={noEat:true};s.rules.cooked_trout={noEat:true};
 s.rules.pine={reserve:300};s.rules.plank={max:12};
 const h=restore(g),town=h.settlements[0];e.catchUp(h,H);
 for(const k of ['cooked_trout','brick','glass','cloth','leather'])near(town.stock[k],60);
 near(town.stock.plank,12);near(town.stock.pine,356);
 e.catchUp(h,2*H);near(town.stock.pine,356);
 guild.mill(h,0);assert.equal(h.sea.hall.mills[0],false);
 audit(h);
}
{
 const [g,s]=kingdom();
 for(let i=0;i<=4;i++)give(g,sea.wonder(g,i).cost);
 for(const k of db.FOOD_IDS)if(k!=='turnip')s.rules[k]={noEat:true};
 s.rules.reed={reserve:2050};
 guild.schedule(g,4);
 e.catchUp(g,10);
 assert.equal(g.sea.donated.reed,1150);assert.equal(s.stock.reed,2050);
 assert.equal(g.sea.works,null);
 guild.schedule(g,0);s.rules.reed.reserve=0;e.catchUp(g,10);
 assert.equal(g.sea.donated.reed,1150);
 g.sea.isles[0].wins[2]=0;
 guild.schedule(g,4);e.catchUp(g,5);assert.ok(g.sea.works);
 const h=restore(g);assert.equal(h.sea.hall.until,4);
 // Stop at the Mythic gate even with the whole order in stock.
 for(let i=0;i<3;i++){sea.tick(h,h.sea.works.left);e.catchUp(h,5)}
 assert.equal(h.sea.stage,3);assert.equal(h.sea.works,null);
 h.sea.isles[0].wins[2]=1;e.catchUp(h,5);
 assert.equal(h.sea.hall.until,0);assert.ok(h.sea.works);
 sea.tick(h,h.sea.works.left);e.catchUp(h,10);
 assert.equal(h.sea.stage,4);assert.equal(h.sea.works,null);
 assert.deepEqual(h.sea.donated,{});
 audit(h);
}
{
 assert.equal(sea.patrol('wins',0),null);
 assert.equal(sea.patrol('wins',1.5),null);
 assert.equal(sea.patrol('level',1000),null);
 const [g,s]=kingdom();give(g,{pine:1000,cord:100});
 for(const [mode,target,t] of [['wins',3,0],['sigils',5,1],['level',4,0]]){
  const u=restore(g),d=u.sea;
  const limit=sea.patrol(mode,target),n=sea.plannedRuns(u,0,t,limit);
  const before=sea.wins(u),logs=u.settlements[0].stock.pine;
  sea.start(u,0,t,true,true,limit);
  e.catchUp(u,20);
  const h=restore(u);e.catchUp(h,1800);
  assert.equal(h.sea.battle,null);assert.equal(sea.wins(h)-before,n);
  assert.equal(h.settlements[0].stock.pine,logs-6*n);
  if(mode==='level')assert.equal(sea.rank(h),target);
  if(mode==='sigils')assert.equal(h.sea.sigils,6);
  assert.match(h.sea.log,/Patrol complete/);
  audit(h);
 }
 sea.start(g,0,0,true,true);
 const legacy=JSON.parse(saves.serialize(g));delete legacy.sea.battle.plan;
 const h=saves.deserialize(JSON.stringify(legacy));
 assert.equal(h.sea.battle.plan.target,10);e.catchUp(h,3600);
 assert.equal(h.sea.battle,null);assert.equal(sea.wins(h)-sea.wins(g),10);
 audit(h);
}
{
 const [g,s]=fresh();
 give(g,{pine:e.capacity(s)}); // Full but no one is logging.
 assert.deepEqual(e.catchUp(g,60).bottlenecks,[]);
 actions.setActivity(g,s,'pine');
 assert.ok(e.catchUp(g,60).bottlenecks.some(x=>x.k==='pine'&&x.seconds>45));
}
console.log('Guild contracts, timers, perks, six workshops, wonder schedules, patrol limits, migration and offline reports OK');
