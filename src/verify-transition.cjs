const bundler=require('esbuild'),{Chess}=require('chess.js'),assert=require('node:assert/strict'),Module=require('node:module'),child=require('node:child_process')
if(process.argv.length<3){
 const jobs=[0,1,2,3].map(i=>new Promise((res,rej)=>child.execFile(process.execPath,[__filename,i],(err,t,stderr)=>err?rej(new Error(stderr.slice(-1300))):res(JSON.parse(t)))))
 Promise.all(jobs).then(out=>{
  const totals=Object.fromEntries(Object.keys(out[0]).map(x=>[x,out.reduce((v,a)=>v+a[x],0)]))
  console.log(totals)
 }).catch(err=>{console.error(err);process.exitCode=1})
}else{
const m=new Module('test')
m._compile(bundler.buildSync({stdin:{contents:"export * from './transition';export {spot,why} from './tutor';export {lines} from './lessons'",resolveDir:process.cwd()},bundle:true,format:'cjs',platform:'node',minify:true,write:false}).outputFiles[0].text,'core.cjs')
const {nextIdea,checkpoints,lines,spot,why,analyze,allMoves,baseSize,addition}=m.exports,choices=require('./decisions.json'),{traps}=require('./practice.json'),{mateTrace,traps:sample}=require('./online.json')
let annotated=0,courses=0,tests=0,plies=0,extra=0,full=0,forks=0,stops=0,seen=0,plays=0,first=0
const check=s=>assert(typeof s==='string'&&s.length>5&&!/undefined|NaN|\[object/.test(s),s)
for(const a of lines.filter(x=>x.i%4===+process.argv[2])){
 try{
 const ms=allMoves(a),g=new Chess(),base=baseSize(a)
 for(let j=0;j<ms.length;j++){
  const alternative=choices[a.i]?.[j]
  if(alternative){
   const [bad,good,x,y]=alternative
   assert.equal(bad[0],ms[j]);assert.notEqual(good[0],bad[0]);assert(x-y>=90&&bad.length>=2&&good.length>=1)
   for(const branch of [bad,good]){
    const b=new Chess(g.fen())
    for(const san of branch)b.move(san,{strict:true})
   }
   forks++
  }
  let played=g.move(ms[j],{strict:true})
  if(j>=base){check(why(g,played,a,ms,j+1));extra++}
 }
 const tip=nextIdea(a)
 if(tip){
  assert(tip.n>base&&tip.n<=ms.length);check(tip.note)
  assert.equal(why(new Chess(),null,a,ms,tip.n),tip.note);annotated++
 }
 const pts=checkpoints(a)
 assert(pts.length>=1&&pts.length<=8&&pts.every((j,k)=>j>=0&&j<ms.length&&!choices[a.i]?.[j]&&(!k||j>pts[k-1])),'checkpoint count '+pts.length)
 tests+=pts.length
 const plans=analyze(a,a.moves.length).plans
 assert.equal(plans.length,2)
 for(const p of plans){
  assert(p.j>=0&&p.j<=p.end&&p.end<ms.length&&p.color===(p.j%2?'b':'w'));check(p.text);check(p.summary)
 }
 if(addition(a).length===16)full++
 else {assert(g.isGameOver(),a.i+' incomplete '+ms.join(' '));stops++}
 if(addition(a).length)first++
 courses++;plies+=ms.length
 }catch(e){console.error(a.i,e.stack.slice(-800));process.exit(1)}
}
for(let n=45;n<traps.length;n++)if(n%4===+process.argv[2]){
 const [i,p,ms,good]=traps[n],g=new Chess()
 for(let j=0;j<p;j++)g.move(ms[j],{strict:true})
 assert.equal(spot(g),n)
 let b=new Chess(g.fen())
 good.forEach(m=>b.move(m,{strict:true}));ms.slice(p).forEach(m=>g.move(m,{strict:true}))
 assert(!b.isCheckmate())
 if(n>=70){
  assert(g.history({verbose:true}).some(m=>m.captured==='q'))
  continue
 }
 assert(g.isCheckmate()&&mateTrace[n]<=sample[n][2])
 if(mateTrace[n])seen++
 plays+=mateTrace[n]
}
console.log(JSON.stringify({courses,annotated,tests,plies,extra,full,forks,stops,seen,plays,first}))
}
