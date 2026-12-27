import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const src=readFileSync(new URL('../kingdoms/index.html',import.meta.url),'utf8');
const {m2:data,m5:db,m6:skills,m11:q,m1:w,m3:r,m7:a,m10:state,m12:projects,m13:e,m15:actions,m18:saves}=await import('data:text/javascript;base64,'+Buffer.from(src.slice(src.indexOf('const m2 ='),src.indexOf('const m19 ='))+'export {m2,m5,m6,m11,m1,m3,m7,m10,m12,m13,m15,m18}').toString('base64'));
const fresh=()=>{const g=state.newGame(1700000000000,123);const s=g.settlements[0];w.settle(g,s);return [g,s]};
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-7,x+' != '+y);
assert.equal(data.PAGES.length,13);
assert.equal(data.COLLECTIONS.flatMap(c=>c[2]).length,15);
const [g,s]=fresh();
g.sea.paced=false; // Classic construction fixture. Guild construction is covered by sea.mjs.
function supply(cost){
 for(const [k,n] of Object.entries(cost)){
  assert.ok(db.ITEMS[k]&&a.ACTIVITY_LIST.some(job=>job.out[k]),k);
  s.stock[k]+=n;g.ledger.start[k]+=n;
 }
}
function chapter(id){
 const t=data.PAGES.find(t=>t.id===id);
 assert.equal(q.pageLock(g,t),'',id);
 const before={...s.stock};
 supply(t.cost);
 const k=Object.keys(t.cost)[0];
 s.rules[k]={reserve:Math.ceil(before[k])+1};
 q.writePage(g,s,id);assert.ok(!g.realm.pages[id]);
 delete s.rules[k];
 q.writePage(g,s,id);assert.ok(g.realm.pages[id],id);
 q.writePage(g,s,id);
 for(const key of Object.keys(t.cost))near(s.stock[key],before[key]);
 const next=saves.importSave(saves.exportSave(g));
 assert.deepEqual(next.realm.pages,g.realm.pages);
}
for(const t of data.PAGES)assert.ok(q.pageLock(g,t));
for(const [id,[,,cost]] of Object.entries(r.ROUTES)){
 if(id==='crown')break;
 supply(cost);projects.contribute(g,s,id);
 assert.ok(r.open(g,id));
}
for(const worker of s.workers){
 worker.job='pine';w.settle(g,s);
 const base=worker._p;
 const pages=data.PAGES.filter(t=>t.book===worker.key);
 chapter(pages[0].id);near(worker._p,base*1.08);
 chapter(pages[1].id);near(worker._p,base*1.2);
}
const speed=k=>e.playerSpeed(g,a.ACTIVITIES[k]);
const bonuses=[['brick','beam','kiln','bundle'],['nails','iron_bar','glass'],['chest','coat','steel_bar'],['sail','armor','potion','feast','bread']];
const orders=data.PAGES.filter(t=>t.book==='castle');
for(const [i,[,cost]] of r.PHASES.crown.entries()){
 if(i<4)assert.ok(q.pageLock(g,orders[i]));
 supply(cost);projects.contribute(g,s,'crown');
 if(i<4){
  const before=bonuses[i].map(speed);
  chapter(orders[i].id);
  bonuses[i].forEach((job,j)=>near(speed(job),before[j]*1.25));
  q.sail(g,s,'sound');assert.ok(!g.realm.trip);
 }
}
assert.ok(g.realm.king);
chapter('harbour');
s.buildings.warehouse=4;
for(const worker of s.workers)worker.job=null;
w.settle(g,s);
for(const [id,page] of [['sound','echo'],['spire','northstar']]){
 const t=data.TRIPS[id],gear='legend_'+t[5];
 assert.ok(q.pageLock(g,data.PAGES.find(t=>t.id===page)));
 for(let i=1;i<=3;i++){
  supply(t[3]);q.sail(g,s,id);
  const duration=q.tripSeconds(g,id);
  if(id==='spire')assert.equal(duration,28800*.85);
  e.catchUp(g,duration-1);assert.ok(!g.realm.trip.loot);
  const restored=saves.deserialize(saves.serialize(g));
  e.catchUp(restored,1);e.catchUp(g,1);
  assert.deepEqual(g.realm.trip.loot,restored.realm.trip.loot);
  assert.equal(g.realm.records[id],i);
  for(const [k,n] of Object.entries(t[4]))assert.equal(g.realm.trip.loot[k],Math.floor(n*1.25));
  if(i===3)assert.equal(g.realm.trip.loot[gear],1);
  q.claimTrip(g,s);assert.equal(g.realm.trip,null);
 }
 projects.wear(g,s,'hero',t[5],gear);
 assert.equal(g.player.tools[t[5]],gear);
 const before=speed('pine');chapter(page);
 near(speed('pine'),before*(page==='northstar'?1.1:1));
}
assert.ok(w.setComplete(g,4));
const before=speed('game');
for(const id of ['berries','pelt','tonic'])q.discover(g,id,600);
assert.ok(w.setComplete(g,3));near(speed('game'),before*1.15);
assert.ok(w.setComplete(saves.deserialize(saves.serialize(g)),3));
assert.equal(Object.keys(g.realm.pages).length,13);
console.log('13 chapters, 2 expeditions, 5 exhibits, gear, rewards and save restoration OK');
