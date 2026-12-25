const assert=require('node:assert/strict'),{Chess}=require('chess.js')
const {traps}=require('./practice.json'),idx=require('./queen-index.json'),lessons=require('./queen-lessons.json')
const all=new Set()
function replay(line){
 const b=new Chess()
 for(const san of line)assert.equal(b.move(san,{strict:true}).san,san)
 return b
}
assert.equal(traps.length,88)
assert.equal(Object.keys(idx).length,22)
for(const [i,[anchor,n,ms,safe]] of traps.entries()){
 const key=replay(ms.slice(0,n)).fen().split(' ').slice(0,4).join(' ')
 assert(!all.has(key));all.add(key)
 if(!idx[i]){assert(i<70);continue}
 const {side,sac}=idx[i],{at,alt,scores,steps}=lessons[i]
 const g=replay(ms.slice(0,sac))
 assert.equal(g.turn(),side)
 assert.notEqual(ms[at],alt[0])
 assert.notEqual(replay(ms.slice(0,at)).turn(),side)
 assert.equal(alt.length,9)
 replay(ms.slice(0,at).concat(alt))
 const line=replay(ms).history({verbose:true}).slice(sac)
 const win=line.findIndex(m=>m.captured==='q'&&m.color===side)
 assert(win>0&&line.slice(0,win).some(m=>m.color!==side&&['r','b','n'].includes(m.captured)))
 assert(scores[3]>0&&scores[1]>scores[2])
 for(const p of Object.keys(steps))assert(p>0&&p<=ms.length)
}
console.log('Validated 88 unique decisions, 22 sacrifices, queen captures, defenses and alternative continuations')
