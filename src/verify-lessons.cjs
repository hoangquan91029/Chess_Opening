const bundler=require('esbuild'),{Chess}=require('chess.js'),assert=require('node:assert/strict'),Module=require('node:module')
const m=new Module('test')
m._compile(bundler.buildSync({stdin:{contents:"export * from './tutor';export {lines} from './lessons';export {traps} from './practice.json'",resolveDir:process.cwd()},bundle:true,format:'cjs',platform:'node',minify:true,write:false}).outputFiles[0].text,'lesson.cjs')
const {chapters,lines,traps,why,preview,spot,part,extendedMoves,sourceAt}=m.exports
let total=0,terminal=0,draws=0,seen=new Set()
const check=t=>{assert.equal(typeof t,'string');assert(t.length>10&& !/undefined|null|NaN/.test(t),t)}
for(const [j,c] of chapters.entries()){
 const l=lines[c.anchor]
 assert.equal(part[l.i][2],j)
 assert.equal(extendedMoves(l).slice(0,c.ms.length).join(' '),c.ms.join(' '))
 assert(Object.keys(c.notes).every(n=>+n>0&&+n<=c.ms.length))
}
for(const a of lines){
 const g=new Chess(),ms=extendedMoves(a)
 check(why(g,null,a,ms,0))
 let previous=''
 for(const [j,s] of ms.entries()){
  const move=g.move(s,{strict:true})
  if(move.san!==s)throw Error(a.i+' incorrect '+s)
  const k=move.before.slice(0,-4)+s
  if(!seen.has(k)||j+1===a.moves.length){
   try{check(why(g,move,a,ms,j+1))}catch(e){console.error('id',a.i,move.san,move.after);throw e}
   seen.add(k)
  }
  if(j<a.moves.length)assert.equal(sourceAt(a,j+1),'Biến gốc')
  total++
 }
 check(preview(g,ms,ms.length,a))
 if(ms.length<28||ms.length-a.moves.length<14){
  if(g.isCheckmate())terminal++
  else {assert(g.isThreefoldRepetition(),a.i+' short');draws++}
 }
 if(a.i%2000===0)console.log('Validated through',a.i)
}
for(const [i,[o,n,bad,good,title,note,answer]] of traps.entries()){
 assert.equal(good.length,7);check(note);check(answer)
 const g=new Chess()
 bad.slice(0,n).forEach(s=>g.move(s))
 assert.equal(spot(g),i)
 for(const alt of [good,bad.slice(n)]){
  const b=new Chess(g.fen())
  for(const [j,s] of alt.entries()){
   const move=b.move(s,{strict:true})
   assert.equal(move.san,s);check(why(b,move,{...lines[o],trap:true},bad.slice(0,n).concat(alt),n+j+1))
  }
 }
}
console.log({total,distinct:seen.size,terminal,draws,traps:traps.length,chapters:chapters.length})
