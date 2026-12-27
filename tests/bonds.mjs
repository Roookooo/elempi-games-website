import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const src=readFileSync(new URL('../kingdoms/index.html',import.meta.url),'utf8');
const {bonds:B,guild,sea,m2:data,m5:db,m6:skills,m11:q,m1:w,m3:r,m7:a,m10:state,m12:projects,m13:e,m15:actions,m18:saves}=await import('data:text/javascript;base64,'+Buffer.from(src.slice(src.indexOf('const m2 ='),src.indexOf('const m19 ='))+'export {bonds,guild,sea,m2,m5,m6,m11,m1,m3,m7,m10,m12,m13,m15,m18}').toString('base64'));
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
const act=(g,op,k,n)=>assert.ok(B.act(g,op,k,n).ok,op+' '+k);
const denied=(g,op,k,n)=>{const copy=JSON.stringify(g);assert.equal(B.act(g,op,k,n).ok,false);assert.equal(JSON.stringify(g),copy)};
{
 const [g,s]=fresh();give(g,{pine:15,stone:5,berries:12,plank:12,copper_bar:4});
 denied(g,'depart','finn');denied(g,'make',1,0);denied(g,'stance','hero',3);
 pay(g,'finn');
 s.rules.pine={reserve:1};denied(g,'depart','finn');delete s.rules.pine;
 act(g,'depart','finn');denied(g,'depart','finn');denied(g,'return','finn');
 act(g,'gift','finn');denied(g,'gift','finn');denied(g,'learn','finn',0);
 const f=g.bonds.friends.finn;
 s.rules.pine={max:0};e.catchUp(g,300);near(f.trip,0);near(f.xp,4);
 delete s.rules.pine;s.foodDrive.on=false;give(g,{turnip:2000});
 s.workers[0].job='stone';w.settle(g,s);e.catchUp(g,60);near(f.trip,0);assert.ok(f.xp>4);
 s.workers[0].job='pine';w.settle(g,s);e.catchUp(g,30);
 assert.ok(f.trip>0&&f.trip<5);
 const h=restore(g);assert.deepEqual(h.bonds,g.bonds);
 for(let i=0;i<1200*4;i++)e.step(g,.25);
 const report=e.catchUp(h,1200);
 assert.ok(report.journal.some(j=>j.includes('Expedition complete')));
 for(const x of [g,h]){
  assert.ok(B.ready(x.bonds.friends.finn));act(x,'return','finn');denied(x,'return','finn');
  const heir=x.bonds.bag[0];assert.equal(heir.bound,'finn');assert.equal(heir.tier,2);
  denied(x,'equip','hero',heir.id);denied(x,'salvage','finn',heir.id);
  const old=x.settlements[0].workers[0]._p;
  act(x,'equip','finn',heir.id);assert.ok(x.settlements[0].workers[0]._p>old);
  act(x,'learn','finn',0);assert.equal(x.bonds.friends.finn.tree[0],1);
  audit(x);
 }
 assert.deepEqual(g.bonds.bag,h.bonds.bag);
}
{
 const [g,s]=kingdom();
 for(const k of B.keys){
  const f=g.bonds.friends[k],wkr=s.workers.find(a=>a.key===k);
  f.xp=3000;
  wkr.job=({finn:'pine',mira:'trout',borin:'stone'})[k];
  for(const n of [0,0,1,1,1])act(g,'learn',k,n);
  denied(g,'learn',k,0);
  assert.equal(B.food(g,k),.8);
 }
 near(guild.rate(g),1.12);
 act(g,'stance','hero',3);near(guild.rate(g),1.2);
 for(let round=0;round<4;round++){
  for(const k of B.keys){
   const f=g.bonds.friends[k];
   give(g,B.mission(k,f)[3]);act(g,'depart',k);
  }
  e.catchUp(g,[900,1600,3700,3700][round]);
  for(const k of B.keys){
   const f=g.bonds.friends[k];assert.ok(B.ready(f),k+' '+f.trip);
   act(g,'return',k);
   const heir=g.bonds.bag.find(t=>t.bound===k);
   if(!round)act(g,'equip',k,heir.id);
   assert.equal(heir.tier,Math.min(4,2+round));
   assert.equal(heir.who,k);
  }
  audit(g);assert.deepEqual(restore(g).bonds,g.bonds);
 }
 assert.equal(g.bonds.bag.length,6);
 const atk=sea.stats(g).atk;act(g,'stance','hero',2);near(sea.stats(g).atk,atk+5);
 act(g,'stance','hero',1);near(B.speed(g,'hero',a.ACTIVITIES.plank),1.08);
 act(g,'stance','hero',0);near(B.speed(g,'hero',a.ACTIVITIES.pine),1.08);
 for(const k of B.keys)act(g,'reset',k);
 const base=e.playerSpeed(g,a.ACTIVITIES.pine),ore=e.playerSpeed(g,a.ACTIVITIES.stone);
 for(let n=0;n<3;n++)act(g,'learn','finn',0);
 near(e.playerSpeed(g,a.ACTIVITIES.pine)/base,1.16/1.08);
 near(e.playerSpeed(g,a.ACTIVITIES.stone),ore);
 act(g,'reset','finn');near(e.playerSpeed(g,a.ACTIVITIES.pine),base);

 near(guild.rate(g),1);audit(g);
}
{
 const [g,s]=kingdom();give(g,{plank:1000,copper_bar:400});
 const f=g.bonds.friends.finn;
 f.xp=15;give(g,B.stories.finn.gift);
 act(g,'gift','finn');denied(g,'gift','finn');near(f.xp,30);
 s.rules.plank={reserve:1000};denied(g,'make',1,0);delete s.rules.plank;
 const seed=g.seed;
 for(const i of [0,1,2]){
  act(g,'make',i,0);
  const t=g.bonds.bag.at(-1);assert.equal(t.slot,i);assert.equal(t.set,0);
  act(g,'equip','hero',t.id);denied(g,'salvage','hero',t.id);denied(g,'equip','mira',t.id);
 }
 assert.equal(g.seed,seed);assert.ok(B.xp(g,'hero')>=1.25);
 const v=B.totals(g,'hero');assert.ok(v.gather>=12);
 g.player.job='pine';
 const h=restore(g);assert.deepEqual(B.totals(h,'hero'),v);assert.deepEqual(h.bonds,g.bonds);
 const before=h.player.xp.woodcutting;
 const job=a.ACTIVITIES.pine;
 e.step(h,job.time/e.playerSpeed(h,job));
 near(h.player.xp.woodcutting-before,job.xp*B.xp(h,'hero'));
 audit(h);
 act(g,'make',2,1);act(g,'equip','hero',4);assert.equal(g.bonds.bag[2].who,'');
 assert.equal(B.worn(g,'hero').length,3);denied(g,'upgrade','hero',1);
 act(g,'salvage','hero',3);assert.ok(g.bonds.dust>0);denied(g,'salvage','hero',3);
 g.bonds.dust=80;give(g,{stone:25,iron_bar:22,steel_bar:30,alloy:20});
 for(let plus=1;plus<=5;plus++){
  const before=B.totals(g,'hero').work;
  act(g,'upgrade','hero',1);
  assert.equal(g.bonds.bag[0].plus,plus);assert.ok(B.totals(g,'hero').work>before);
 }
 denied(g,'upgrade','hero',1);act(g,'equip','hero',1);
 const tiers=new Set();
 for(let i=0;i<5000;i++){
  const desc=B.drop(g,{i:i%6,t:0},false);
  tiers.add(desc.split(' ')[0]);
 }
 assert.deepEqual(tiers,new Set(B.names));
 for(let i=0;i<6;i++)assert.ok(g.bonds.bag.some(t=>t.boss===i));
 assert.equal(B.bagSize(g.bonds),24);
 assert.ok(g.bonds.bag.some(t=>t.id===1&&t.plus===5));
 assert.equal(B.worn(g,'hero').length,2);denied(g,'make',0,1);
 assert.deepEqual(restore(g).bonds,g.bonds);audit(g);
}
{
 const [g,s]=kingdom();for(const z of g.sea.isles)z.wins=[0,0,0];
 for(let i=0;i<6;i++){
  give(g,sea.ration(i,0));sea.start(g,i,0,true);e.catchUp(g,300);
  const t=g.bonds.bag.at(-1);assert.equal(t?.boss,i);
  assert.equal(t.slot,i%3);assert.ok(t.tier>=2);assert.ok(g.sea.log.includes(B.bosses[i]));
  const before=sea.stats(g).atk;act(g,'equip','hero',t.id);
  assert.equal(sea.stats(g).atk,before+(i<3?2:0));
 }
 assert.deepEqual(restore(g).bonds,g.bonds);audit(g);
 const raw=JSON.parse(saves.serialize(g));
 raw.bonds.bag.push(null,{},raw.bonds.bag[0],{id:1000,boss:5,tier:999,who:'hero',slot:0});
 raw.bonds.friends.finn.tree=[100,100];raw.bonds.friends.borin.xp=-5;
 const x=saves.deserialize(JSON.stringify(raw));assert.equal(B.worn(x,'hero').length,3);
 assert.deepEqual(x.bonds.friends.finn.tree,[0,0]);assert.equal(x.bonds.friends.borin.xp,0);
 delete raw.bonds;assert.equal(saves.deserialize(JSON.stringify(raw)).bonds.bag.length,0);
}
console.log('Nine companion stories, expeditions, offline progress, talents, team abilities, six boss items, sets, enhancement, 5,000 drops, conservation and saves OK');
