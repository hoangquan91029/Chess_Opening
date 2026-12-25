const {Chess}=require('chess.js'), assert=require('node:assert/strict')
const {nodes}=require('./meta.json'),fresh=require('./fresh.json'),F=nodes.map(x=>x[0]).concat(fresh.nodes)
const {traps}=require('./practice.json'), deep=require('./trap-next.json'),tips=require('./ideas.json')
const key=g=>g.fen().split(' ').slice(0,4).join(' ')
let paths=0,count=0
assert.equal(deep.length,traps.length)
for(const [i,[,n,moves,def]] of traps.entries()){
 for(const s of [0,1]){
  const g=new Chess()
  for(const san of (s?moves.slice(0,n).concat(def):moves).concat(deep[i][s])){
   assert(!g.isGameOver(),i+' '+san)
   assert.equal(g.move(san,{strict:true}).san,san)
  }
  if(s)assert.equal(def.length+deep[i][s].length,17)
  count+=deep[i][s].length
 }
}
for(const k of Object.keys(tips)){
 const [fen,move]=[k.slice(0,k.lastIndexOf(' ')),k.split(' ').pop()]
 const g=new Chess(fen+' 0 1')
 assert.equal(g.move(move,{strict:true}).san,move)
}
console.log('PASS',count,'new plies across',traps.length,'traps and',Object.keys(tips).length,'position notes')
for(const [id,[total,options]] of Object.entries(fresh.choices)){
 const g=new Chess(F[id]+' 0 1')
 assert(total>=options.reduce((n,x)=>n+x[1],0))
 for(const [san,n,j] of options){
  assert(n>=3)
  assert.equal(g.move(san,{strict:true}).san,san)
  assert.equal(key(g),F[j])
  g.undo();paths++
 }
}
console.log('PASS',Object.keys(fresh.choices).length,'positions and',paths,'moves')
