const bundler=require('esbuild'),{Chess}=require('chess.js'),assert=require('node:assert/strict'),Module=require('node:module')
const child=require('node:child_process')
if(process.argv.length<3){
 const jobs=[0,1,2,3].map(i=>new Promise((res,rej)=>child.execFile(process.execPath,[__filename,i],(err,t,stderr)=>err?rej(err):res(JSON.parse(t)))))
 Promise.all(jobs).then(out=>{
  const sum=x=>out.reduce((v,a)=>v+a[x],0)
  console.log({courses:sum('total'),withReaction:sum('counter'),cases:sum('caseCount'),linked:sum('linked'),absent:out.flatMap(x=>x.absent).slice(0,15)})
 }).catch(err=>{console.error(String(err).slice(-900));process.exitCode=1})
}else{
const m=new Module('test')
m._compile(bundler.buildSync({stdin:{contents:"export * from './tutor';export {lines} from './lessons';export {nodes} from './academy'",resolveDir:process.cwd()},bundle:true,format:'cjs',platform:'node',minify:true,write:false}).outputFiles[0].text,'lesson.cjs')
const {lines,road,reaction,milestones,extendedMoves,nodes}=m.exports,cases=require('./casebook.json')
let total=0,counter=0,caseCount=0,linked=0,absent=[]
for(const a of lines.filter(x=>x.i%4===+process.argv[2])){
 try{
 const ms=extendedMoves(a),plan=road(a,Math.min(a.moves.length,ms.length-2)),x=milestones(a),z=reaction(a)
 assert(x.steps.length>=2&&x.quiz.i>=0&&x.quiz.m.san===ms[x.quiz.i])
 assert(plan.w.length&&plan.b.length)
 for(const q of [...plan.w,...plan.b])assert(!/undefined|null|NaN/.test(q.hint)&&ms[q.j]===q.m)
 if(z){assert(z.i<ms.length&&!/undefined|null|NaN/.test(z.answer+z.note));counter++}
 else absent.push(a.i)
 if(a.route.some(k=>cases[k]))caseCount++
 if(x.traps.length)linked++
 total++
 }catch(e){console.error('Opening',a.i);throw e}
}
if(+process.argv[2]===0)for(const [id,[n,bad,good,x,y]] of Object.entries(cases)){
 assert(n>0&&bad[0]!==good[0]&&x-y>=90&&bad.length>=2)
 for(const ms of [bad,good]){
  const g=new Chess(nodes[id][0]+' 0 1')
  for(const s of ms)assert.equal(g.move(s,{strict:true}).san,s)
 }
}
console.log(JSON.stringify({total,counter,caseCount,linked,absent}))
}
