import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const src=readFileSync(new URL('../kingdoms/index.html',import.meta.url),'utf8');
const {m1:w,m3:r,m7:a,m10:state,m12:projects,m13:e,m15:actions,m18:saves}=await import('data:text/javascript;base64,'+Buffer.from(src.slice(src.indexOf('const m2 ='),src.indexOf('const m19 ='))+'export {m1,m3,m7,m10,m12,m13,m15,m18}').toString('base64'));
function party(){
 const g=state.newGame(1700000000000,110),s=g.settlements[0];
 g.sea.paced=false; // Isolate speed checks from construction timers.
 for(const id of ['finn','pinewood','mira','ironpeak','borin']){
  Object.assign(s.stock,r.ROUTES[id][2]);projects.contribute(g,s,id);
 }
 assert.equal(s.workers.length,3);
 s.foodDrive.on=false;
 return [g,s];
}
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
for(const [station,id] of Object.entries({farm:'turnip',fishinghut:'trout',kitchen:'cooked_trout',mine:'stone',forge:'copper_bar',lumberyard:'pine',sawmill:'plank'})){
 const [g,s]=party(), job=a.ACTIVITIES[id];
 for(const x of s.workers)x.job=id;
 w.settle(g,s);
 const base=e.playerSpeed(g,job),speed=s.workers.map(x=>x._p);
 for(let l=1;l<=3;l++){
  Object.assign(s.stock,actions.buildCost(s,station));
  actions.build(g,s,station);
  assert.equal(s.buildings[station],l);
  close(e.playerSpeed(g,job),base*(1+l/10));
  s.workers.forEach((x,i)=>close(x._p,speed[i]*(1+l/10)));
  for(const other of a.ACTIVITY_LIST)close(w.stationSpeed(s,other),other.station===station?1+l/10:1);
 }
}
function check(offline,level){
 const [g,s]=party();
 s.buildings.lumberyard=level;
 g.player.job='pine';
 for(const x of s.workers)x.job='pine';
 w.settle(g,s);
 if(offline)e.catchUp(g,10);
 else for(let j=0;j<40;j++)e.step(g,.25);
 return g.ledger.made.pine;
}
for(const offline of [true,false]){
 const plain=check(offline,0),boost=check(offline,3);
 assert.ok(boost>plain);
 console.log({offline,plain,boost});
}
console.log('7 buildings, 3 levels, 3 companions, player and activity isolation OK');
