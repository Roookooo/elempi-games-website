import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const src=readFileSync(new URL('../kingdoms/index.html',import.meta.url),'utf8');
const {m2:data,m5:db,m6:skills,m11:q,m1:w,m3:r,m7:a,m10:state,m12:projects,m13:e,m15:actions,m18:saves}=await import('data:text/javascript;base64,'+Buffer.from(src.slice(src.indexOf('const m2 ='),src.indexOf('const m19 ='))+'export {m2,m5,m6,m11,m1,m3,m7,m10,m12,m13,m15,m18}').toString('base64'));
const fresh=()=>{const g=state.newGame(1700000000000,123);const s=g.settlements[0];w.settle(g,s);return [g,s]};
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-7,x+' != '+y);
assert.equal(skills.SKILL_IDS.length,9);
assert.equal(data.TRAILS.length,12);
for(const [id,,name,k,,,,,,,shape] of data.WILD){
 const job=a.ACTIVITIES[id];assert.equal(job.skill,k);assert.ok(db.ITEMS[id].description);
 assert.ok(db.ITEMS[id].icon[0]===shape);
}
{
 const [g,s]=fresh();
 q.stockOrder(g,'hero','berries',18,false);
 e.catchUp(g,45);q.enqueue(g,'hero','mint',4);
 e.catchUp(g,200);
 assert.equal(s.stock.berries,18);assert.equal(s.stock.mint,8);
}
{
 const [g,s]=fresh();
 const job=a.ACTIVITIES.berries,before=e.playerSpeed(g,job);
 for(const t of data.TRAILS) {
   for(const k of Object.keys(t.cost))assert.ok(db.ITEMS[k]&&a.ACTIVITY_LIST.some(x=>x.out[k]),k);
   Object.assign(s.stock,t.cost);
   if(t.region!=='greenvale'||t.id==='atlas'){
    q.finishTrail(g,s,t.id);assert.ok(!g.realm.trails[t.id]);
   }
   if(t.id==='atlas'){g.realm.king=true;g.regions.ancient=true}
   else g.regions[t.region]=true;
   s.rules[Object.keys(t.cost)[0]]={reserve:1};
   q.finishTrail(g,s,t.id);assert.ok(!g.realm.trails[t.id]);
   s.rules={};
   q.finishTrail(g,s,t.id);assert.ok(g.realm.trails[t.id]);
   for(const k in t.cost)assert.equal(s.stock[k],0);
   q.finishTrail(g,s,t.id);assert.equal(s.stock[Object.keys(t.cost)[0]],0);
   if(t.id==='markers')near(e.playerSpeed(g,job),before*1.1);
   if(t.region!=='greenvale'&&t.index%2===0)delete g.regions[t.region];
   if(t.index%2===1)g.regions[t.region]=true;
 }
 const next=saves.deserialize(saves.serialize(g));
 assert.equal(Object.keys(next.realm.trails).length,12);
}
for(const [id,dose] of Object.entries(data.DRAUGHTS)){
 const [g,s]=fresh();s.stock.pine=55;s.stock.stone=20;projects.contribute(g,s,'finn');
 const job=id==='tonic'?a.ACTIVITIES.plank:a.ACTIVITIES.berries;
 s.buildings.sawmill=1;
 const worker=s.workers[0];worker.job=job.id;w.settle(g,s);
 const power=worker._p,speed=e.playerSpeed(g,job);
 s.stock[id]=2;q.drink(g,s,id);
 near(worker._p,power*(1+dose.gain));near(e.playerSpeed(g,job),speed*(1+dose.gain));
 assert.equal(s.stock[id],1);
 const next=saves.deserialize(saves.serialize(g));assert.equal(next.realm.brew.id,id);
 e.catchUp(next,dose.seconds-1);assert.ok(next.realm.brew);
 e.catchUp(next,5);assert.equal(next.realm.brew,null);near(e.playerSpeed(next,job),speed);
}
{
 const [g,s]=fresh();s.buildings.still=1;g.player.xp.foraging=state.xpFor(3);
 w.settle(g,s);q.stockOrder(g,'hero','cordial',2,false);e.catchUp(g,500);
 assert.equal(s.stock.cordial,2);assert.equal(g.ledger.used.mint,6);assert.equal(g.ledger.used.berries,12);
}
{
 const [g,s]=fresh();
 for(const t of data.TRAILS)g.regions[t.region]=true;
 for(const k in s.buildings)s.buildings[k]=3;
 for(const k of skills.SKILL_IDS)g.player.xp[k]=state.xpFor(22);
 w.settle(g,s);q.stockOrder(g,'hero','elixir',1,false);e.catchUp(g,2000);
 assert.equal(s.stock.elixir,1);assert.equal(g.ledger.used.antler,1);
}
console.log('Wild Trails OK',db.ITEM_IDS.length,'items');
