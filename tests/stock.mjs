import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const src=readFileSync(new URL('../kingdoms/index.html',import.meta.url),'utf8');
const {m11:q,m1:w,m3:r,m7:a,m10:state,m12:projects,m13:e,m15:actions,m18:saves}=await import('data:text/javascript;base64,'+Buffer.from(src.slice(src.indexOf('const m2 ='),src.indexOf('const m19 ='))+'export {m11,m1,m3,m7,m10,m12,m13,m15,m18}').toString('base64'));
function fresh(){
 const g=state.newGame(1700000000000,110),s=g.settlements[0];
 s.stock.pine=55;s.stock.stone=20;
 projects.contribute(g,s,'finn');
 s.buildings.sawmill=1;s.foodDrive.on=false;
 w.settle(g,s);return [g,s];
}
for(const who of ['hero','finn'])for(const offline of [true,false]){
 const [g,s]=fresh(),actor=q.actor(g,who);
 s.rules.pine={reserve:3};
 q.stockOrder(g,who,'plank',6,false);
 q.enqueue(g,who,'stone',2);
 if(offline)e.catchUp(g,300);else for(let i=0;i<1200;i++)e.step(g,.25);
 assert.equal(actor.queue.length,0);
 assert.ok(Math.abs(s.stock.plank-6)<1e-6);
 assert.ok(s.stock.pine>=3-1e-7);
 assert.ok(Math.abs(s.stock.stone-2)<1e-6);
 assert.ok(Math.abs(g.ledger.used.pine-12)<1e-6);
 q.stockOrder(g,who,'plank',10,true);
 e.catchUp(g,7);
 const restored=saves.deserialize(saves.serialize(g)),town=restored.settlements[0];
 e.catchUp(restored,300);
 assert.ok(Math.abs(town.stock.plank-10)<1e-6);
 assert.equal(q.actor(restored,who).job,null);
 const next=saves.deserialize(saves.serialize(restored));
 next.settlements[0].stock.plank-=4;
 e.catchUp(next,200);
 assert.ok(Math.abs(next.settlements[0].stock.plank-10)<1e-6);
 q.removeOrder(next,who,0);
 assert.equal(q.actor(next,who).queue.length,0);
 console.log(who,offline?'offline':'live','OK');
}
{
 const [g,s]=fresh();
 s.stock.pine=e.capacity(s);
 actions.assignWorkers(g,s,[s.workers[0].id],'pine');
 assert.ok(e.catchUp(g,10).alerts.some(a=>a.startsWith('Storage')));
 actions.assignWorkers(g,s,[s.workers[0].id],'stone');
 assert.ok(!e.catchUp(g,10).alerts.some(a=>a.startsWith('Storage')));
 s.rules.plank={max:4};
 q.stockOrder(g,'hero','plank',5,true);
 assert.ok(!g.player.queue?.length);
}
{
 const [g,s]=fresh();
 s.buildings.forge=1;g.player.xp.smithing=state.xpFor(10);
 w.settle(g,s);q.stockOrder(g,'hero','nails',16,false);
 e.catchUp(g,360);
 assert.equal(s.stock.nails,16);assert.equal(g.ledger.used.copper_ore,4);assert.equal(g.ledger.used.pine,2);
}
{
 const [g,s]=fresh();
 q.stockOrder(g,'hero','plank',3,true);
 q.stockOrder(g,'finn','plank',3,true);
 e.catchUp(g,250);
 assert.ok(s.stock.plank>=3-1e-7);
 assert.ok(Math.abs(g.ledger.used.pine-2*s.stock.plank)<1e-6);
 assert.ok(!g.player.job&&!s.workers[0].job);
}
{
 const g=state.newGame(1700000000000,123),s=g.settlements[0];
 w.settle(g,s);
 assert.match(q.stockOrder(g,'hero','berries',500,false).msg,/498/);
 assert.ok(!g.player.queue?.length);
 q.enqueue(g,'hero','stone',1);
 q.stockOrder(g,'hero','berries',500,false);
 // A previously queued target can become unreachable as stock changes.
 e.catchUp(g,1800);
 assert.equal(s.stock.berries,498);
 q.enqueue(g,'hero','stone',1);
 const restored=saves.deserialize(saves.serialize(g));
 q.adjust(restored);e.catchUp(restored,60);
 assert.equal(restored.settlements[0].stock.berries,498);
 assert.equal(restored.settlements[0].stock.stone,2);
 assert.equal(restored.player.queue.length,0);
 s.stock.berries=2;
 assert.equal(q.batchLimit(s,a.ACTIVITIES.berries),500);
 s.rules.berries={max:100};
 assert.equal(q.batchLimit(s,a.ACTIVITIES.berries),98);
}
