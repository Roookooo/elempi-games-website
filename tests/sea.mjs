import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const src=readFileSync(new URL('../kingdoms/index.html',import.meta.url),'utf8');
const {sea,m2:data,m5:db,m6:skills,m11:q,m1:w,m3:r,m7:a,m10:state,m12:projects,m13:e,m15:actions,m18:saves}=await import('data:text/javascript;base64,'+Buffer.from(src.slice(src.indexOf('const m2 ='),src.indexOf('const m19 ='))+'export {sea,m2,m5,m6,m11,m1,m3,m7,m10,m12,m13,m15,m18}').toString('base64'));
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
{
 const [g,s]=fresh();pay(g,'finn');pay(g,'pinewood');
 give(g,{stone:50});projects.contribute(g,s,'mira');
 e.catchUp(g,3*3600);
 near(g.sea.sites.mira.done,14*3600/6);
 assert.equal(sea.phase(g,'mira'),0);
 const paused=restore(g);
 sea.pace(paused);
 const resumed=restore(paused);
 e.catchUp(resumed,3600);
 sea.pace(resumed);
 near(resumed.sea.sites.mira.done,g.sea.sites.mira.done);
 give(resumed,{stone:50});projects.contribute(resumed,resumed.settlements[0],'mira');
 e.catchUp(resumed,600);
 near(resumed.sea.sites.mira.done,g.sea.sites.mira.done+600);
 audit(resumed);
 give(g,{stone:50,plank:140,trout:90});projects.contribute(g,s,'mira');
 assert.ok(!r.open(g,'mira'));
 give(g,sea.kit(g));sea.boost(g);
 const h=restore(g);e.catchUp(h,27999);
 assert.ok(!r.open(h,'mira'));e.catchUp(h,2);
 assert.ok(r.open(h,'mira'));assert.equal(h.settlements[0].workers.length,2);
 e.catchUp(h,120);assert.equal(h.settlements[0].workers.length,2);
 audit(h);
 const old=JSON.parse(saves.serialize(g));delete old.sea;delete old.projects.mira;
 const legacy=saves.deserialize(JSON.stringify(old));assert.equal(legacy.sea.paced,false);
 pay(legacy,'mira');assert.ok(r.open(legacy,'mira'));
}
{
 const [g,s]=fresh();g.sea.paced=false;
 for(const id of ['finn','pinewood','mira','ironpeak','borin'])pay(g,id);
 sea.pace(g);pay(g,'marshes');
 const p=sea.rushPlan(g,'marshes');give(g,p.cost);g.sea.sigils=p.price;
 sea.rush(g,'marshes');near(g.sea.sites.marshes.done,10800);assert.equal(g.sea.sigils,0);
 sea.pace(g);assert.ok(r.open(g,'marshes'));audit(g);
}
{
 const [g,s]=fresh();give(g,{pine:18});sea.start(g,0,0,true);assert.ok(!g.sea.battle);
 pay(g,'finn');s.workers[0].job=null;w.settle(g,s);
 s.rules.pine={reserve:6};sea.start(g,0,0,true,true);
 e.step(g,5.25);
 const h=restore(g);
 for(let i=0;i<1200;i++)e.step(g,.25);
 e.catchUp(h,300);
 assert.equal(sea.wins(g),2);assert.equal(sea.wins(h),2);
 assert.equal(s.stock.pine,6);assert.equal(h.settlements[0].stock.pine,6);
 assert.equal(h.sea.rankXp,g.sea.rankXp);assert.equal(h.sea.sigils,g.sea.sigils);
 assert.equal(h.sea.battle,null);audit(g);audit(h);
 give(g,{pine:12,potion:1});
 sea.start(g,0,0);sea.act(g,'hit');const hp=g.sea.battle.hp;
 assert.ok(hp<sea.stats(g).hp);sea.act(g,'heal');assert.equal(s.stock.potion,0);
 sea.act(g,'guard');sea.act(g,'burst');assert.equal(g.sea.battle.focus,0);
 sea.retreat(g);assert.equal(g.sea.battle,null);audit(g);
}
{
 const [g,s]=fresh();g.sea.paced=false;
 for(const id of Object.keys(r.ROUTES))pay(g,id);
 for(const worker of s.workers)worker.job=null;
 s.foodDrive.on=false;s.buildings.warehouse=7;
 for(const k of Object.keys(s.buildings))if(k!=='warehouse')s.buildings[k]=4;
 for(const k of skills.SKILL_IDS)g.player.xp[k]=state.xpFor(40);
 w.settle(g,s);
 for(let i=0;i<6;i++){
  const z=g.sea.isles[i];
  assert.ok(!w.unlocked(g,s,a.ACTIVITIES[sea.token(i,0)]));
  for(let t=0;t<3;t++){
   assert.equal(sea.gate(g,i,t),'');
   give(g,sea.ration(i,t));sea.start(g,i,t,true);e.catchUp(g,300);
   assert.equal(z.wins[t],1);
   if(t===0){
    for(let n=0;n<5;n++){give(g,sea.campCost(g,i));sea.upgrade(g,i)}
    assert.equal(z.lv,5);
    for(let k=0;k<3;k++)while(g.sea.gear[k]<i+2){
     const c=sea.forgeCost(g,k);
     while(c.sigils>g.sea.sigils){give(g,sea.request(g,i));sea.supply(g,i)}
     give(g,c.items);sea.forge(g,k);
    }
   }
  }
  assert.ok(z.relic);
  sea.station(g,i,'gather');
 }
 const h=restore(g),town=h.settlements[0];
 give(h,{wheat:20});
 e.catchUp(h,3600);
 for(let i=0;i<6;i++)near(town.stock[sea.token(i,0)]-s.stock[sea.token(i,0)],60);
 for(let i=1;i<6;i++)sea.station(h,i,'off');
 const prior=town.stock.cord,keep=town.stock.reed-20;
 town.rules.reed={reserve:keep};give(h,{pine:100});sea.station(h,0,'refine');
 e.catchUp(h,3600);near(town.stock.reed,keep);near(town.stock.cord-prior,10);
 town.rules.cord={max:12};give(h,{reed:80});e.catchUp(h,600);
 near(town.stock.cord,12);audit(h);
 for(let i=0;i<6;i++){
  const h=restore(g);
  give(h,sea.ration(i,4));sea.start(h,i,4,true);
  const x=restore(h);
  assert.equal(sea.affix(x.sea.battle),i);
  e.catchUp(x,300);assert.equal(x.sea.isles[i].hunts,1);
  assert.equal(x.sea.shift,21600);
  assert.equal(x.sea.sigils,h.sea.sigils+6);
  audit(x);
 }
 sea.select(g,2);give(g,sea.ration(0,3));sea.start(g,0,3,true);e.catchUp(g,300);
 assert.equal(g.sea.floor,1);
 for(let j=0;j<24;j++){
  const u=sea.wonder(g);assert.ok(!u.lock);
  give(g,u.cost);sea.contribute(g);assert.ok(g.sea.works);
  const x=restore(g);assert.equal(x.sea.works.left,u.total);
  sea.tick(g,u.total);assert.equal(g.sea.stage,j+1);
 }
 assert.equal(sea.wonder(g),null);
 assert.equal(restore(g).sea.stage,24);
 give(g,{alloy:24,folio:1});q.enqueue(g,'hero','astral_axe',1);e.catchUp(g,200);
 assert.equal(s.stock.astral_axe,1);audit(g);
}
console.log('Guild construction, legacy saves, combat, 6 local industries, 24 stages, equipment and conservation OK');
