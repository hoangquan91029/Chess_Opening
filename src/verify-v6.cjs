// Check every Stockfish continuation, including transpositions, then enumerate the actual course links.
const assert=require('node:assert/strict'),{Chess}=require('chess.js'),Module=require('node:module')
const {nodes}=require('./meta.json'),f=require('./fresh.json'),solutions=require('./answers.json')
const core=new Module('choices')
core._compile(require('esbuild').buildSync({stdin:{contents:"export * from './switch'; export {spot} from './tutor';export {lines} from './lessons'",resolveDir:process.cwd()},bundle:true,format:'cjs',platform:'node',minify:true,write:false}).outputFiles[0].text,'fork.cjs')
const {spot,trapFrames,stopsFor,lines,frames,drillFor,nearest}=core.exports
const {traps}=require('./practice.json'),matched=new Set()
const seen=new Set(),rows=new Set(),sources=new Set(),byFamily={}
let count=0,multi=0,linked=0,plies=0,rendered=0,hand=0,deep=0,others=0
for(const [k,[n,score,pv]] of Object.entries(solutions)){
 const fen=nodes[k]?.[0]||f.nodes[k-nodes.length]
 const g=new Chess(fen+' 0 1')
 assert(n>0);assert(pv.length>0&&pv.length<=10)
 for(const san of pv){
  const m=g.move(san,{strict:true});assert.equal(m.san,san);plies++
 }
 assert(pv.length===10||g.isGameOver())
}
console.log({positions:Object.keys(solutions).length,plies})
for(const a of lines){
 const options=stopsFor(a)
 if(!options.length)continue
 count++
 if(options.length>1)multi++
 if(options.some(x=>x.at>=6))deep++
 byFamily[a.family]=(byFamily[a.family]||0)+1
 for(const row of options){
  assert.equal(nearest(a,row.at),row)
  assert(row.choices.some(x=>x.san!==row.normal))
  rows.add(row.id)
  for(const choice of row.choices){
   const {at,selected,ms}=drillFor(a,choice.kind)
   linked++
   if(choice.san!==row.normal)others++
   assert.equal(ms[at-1],choice.san)
   assert.equal(ms[at],choice.pv[0])
   assert.equal((ms.length-at)%2,1)
   assert.equal(selected,choice)
   const key=row.id+' '+choice.san
   if(seen.has(key))continue
   seen.add(key);sources.add(choice.to)
   const trace=frames(row,choice)
   for(const [i,step] of trace.entries()){
    const k=spot(new Chess(step.move.after))
    if(k!=null){
     matched.add(k)
     for(const safe of [true,false]){
      const seq=trapFrames(trace,i,traps[k],safe)
      assert.equal(seq[i+1].move.before,step.move.after)
      assert.equal(seq[i+1].move.san,safe?traps[k][3][0]:traps[k][2][traps[k][1]])
     }
    }
    assert(typeof step.text==='string'&&step.text.length>9&&!/undefined|NaN|\[object/.test(step.text))
    rendered++
    if(step.url)hand++
   }
   const g=new Chess()
   for(const s of ms)assert.equal(g.move(s,{strict:true}).san,s)
   assert.equal(g.fen().split(' ').slice(0,4).join(' '),trace[ms.length-row.at-1].move.after.split(' ').slice(0,4).join(' '))
  }
 }
 if(a.i%2500===0)console.log(a.i,seen.size)
}
assert.equal(count,lines.length)
console.log({trapPositions:matched.size,count,multi,linked,others,deep,rows:rows.size,distinct:seen.size,destinations:sources.size,rendered,hand,families:Object.keys(byFamily).length})
console.log(Object.entries(byFamily).sort((a,b)=>b[1]-a[1]).slice(0,15))
