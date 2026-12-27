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
console.log('11 projects, shared inputs, job restrictions, save and offline OK')
