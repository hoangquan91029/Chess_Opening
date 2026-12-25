const { Chess } = require('chess.js'),assert=require('node:assert/strict')
const db=require('./openings.json'),{traps,cont}=require('./practice.json'),{counts,nodes,routes,sample,bound}=require('./meta.json')
const unique=new Set(),seen=new Set()
let plies=0
const play=(g,s)=>assert.equal(g.move(s,{strict:true}).san,s)
assert.equal(db.length,10196)
assert.equal(new Set(db.map(([e])=>e)).size,500)
for (const [i,[eco,name,pgn]] of db.entries()){
 const ms=pgn.replace(/\d+\. /g,'').split(' '),g=new Chess()
 assert(!unique.has(pgn));unique.add(pgn)
 assert.equal(routes[i].length,ms.length+1)
 for(const [j,m] of ms.entries()){
  play(g,m)
  const key=g.fen().split(' ').slice(0,4).join(' ')
  assert.equal(key,nodes[routes[i][j+1]][0],i+' '+pgn)
  plies++
 }
 assert(counts[i]>=0&&counts[i]<=sample)
 if(i>=3865)assert(counts[i]>=(i>=bound?10:1))
 for(const m of cont[i]||[])play(g,m)
}
for(const [i,n,ms,good,name] of traps){
 const game=new Chess()
 assert(good.length&&ms[n+1]&&name&&db[i]);assert.notEqual(ms[n],good[0])
 ms.slice(0,n).forEach(s=>play(game,s))
 const alt=new Chess(game.fen())
 ms.slice(n).forEach(m=>play(game,m))
 good.forEach(m=>play(alt,m))
 seen.add(ms.slice(0,n+1).join(' '))
}
assert.equal(seen.size,traps.length)
console.log('Validated',unique.size,'sequences,',plies,'plies,',nodes.length,'positions,',seen.size,'tactical exercises and their alternatives.')
