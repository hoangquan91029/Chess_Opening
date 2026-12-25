// Stockfish 19 Lite communicates through UCI on its own thread. No position leaves the device.
import {Chess} from 'chess.js'
import {nodes,keyOf,starts} from './academy'
import {fresh,loadFresh} from './resources'
export const infoURL='https://support.chess.com/en/articles/8572705-how-are-moves-classified-what-is-a-blunder-or-brilliant-etc'
export const twicSample=typeof TWIC_SAMPLE==='undefined'?fresh.sample:TWIC_SAMPLE
let extraNodes
export function observations(g){
 if(!fresh)return [0,[]]
 const key=keyOf(g)
 let id=starts.get(key)
 if(id==null){
  if(!extraNodes)extraNodes=new Map(fresh.nodes.map((f,j)=>[f,nodes.length+j]))
  id=extraNodes.get(key)
 }
 return fresh.choices[id]||[0,[]]
}
import {icons as labels} from './move-icons.cjs'
export {labels}
export const uci=m=>m.from+m.to+(m.promotion||'')
export const toMove=u=>({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]})
const path=g=>g.history({verbose:true}).map(uci).join(' ')
let worker,objectURL,current,queue=[],ready=false
const results=new Map(),inflight=new Map()
const put=(k,v)=>{results.set(k,v);if(results.size>300)results.delete(results.keys().next().value)}
const send=command=>worker.postMessage(command)
let timeout
function fail(){
 clearTimeout(timeout)
 if(worker)worker.terminate()
 worker=null;ready=false
 if(objectURL)URL.revokeObjectURL(objectURL)
 for(const job of [current,...queue])if(job)job.reject(Error('Không thể khởi động Stockfish.'))
 current=null;queue=[];inflight.clear()
}
function pump(){
 if(!ready||current||!queue.length)return
 while(queue.length){
  const job=queue.shift()
  if(job.wanted.some(isCurrent=>isCurrent())){current=job;break}
  inflight.delete(job.key)
  job.reject(Error('Thế cờ đã thay đổi.'))
 }
 if(!current)return
 const {moves,n}=current
 send('setoption name Clear Hash')
 send('position startpos'+(moves?' moves '+moves:''))
 send('go nodes '+n)
 timeout=setTimeout(fail,32000)
}
function launch(){
 // A local response gives the vendor loader the right MIME type even under file://.
 if(typeof WEB_ASSETS!=='undefined'&&WEB_ASSETS){
  worker=new Worker(new URL(WEB_ASSETS.worker,document.baseURI))
 }else{
  const src='self.fetch=async()=>new Response(Uint8Array.from(atob("'+SF_BINARY+'"),c=>c.charCodeAt(0)),{headers:{"Content-Type":"application/wasm"}});\n'+SF_LOADER
  objectURL=URL.createObjectURL(new Blob([src],{type:'text/javascript'}))
  worker=new Worker(objectURL)
 }
 const owner=worker
 timeout=setTimeout(fail,18000)
 worker.onerror=e=>{if(worker===owner){e.preventDefault();fail()}}
 worker.onmessage=({data:s})=>{
  if(worker!==owner||typeof s!=='string')return
  if(s==='uciok'){
   send('setoption name MultiPV value 3');send('setoption name Hash value 16');send('isready')
  }else if(s==='readyok'){clearTimeout(timeout);ready=true;pump()}
  else if(current&&s.startsWith('info depth ')){
   const m=s.match(/^info depth (\d+).*?multipv (\d+) score (cp|mate) (-?\d+) .*?\bpv (.+)$/)
   if(!m||/upperbound|lowerbound/.test(s))return
   const [,depth,idx,type,val,tail]=m
   const pv=tail.trim().split(/\s+/).slice(0,14)
   const c={depth:+depth,mate:type==='mate'?+val:null,cp:type==='cp'?+val:Math.sign(+val)*(100000-Math.abs(+val)),pv}
   current.rows.set(pv[0],c)
   if(!current.iter.has(c.depth))current.iter.set(c.depth,new Map())
   current.iter.get(c.depth).set(+idx,c)
   if(idx==='1')current.pv=c
  }else if(current&&s.startsWith('bestmove ')){
   const job=current;current=null;clearTimeout(timeout);inflight.delete(job.key)
   const best=job.rows.get(s.split(' ')[1])||job.pv
   if(!best){job.reject(Error('Không nhận được nước đi.'));pump();return}
   const candidates=[best],seen=new Set([best.pv[0]])
   for(const depth of [...job.iter.keys()].sort((a,b)=>b-a))for(const x of job.iter.get(depth).values()){
    if(candidates.length<3&&depth>=best.depth-2&&!seen.has(x.pv[0])&&x.cp<=best.cp){
     candidates.push(x);seen.add(x.pv[0])
    }
   }
   candidates.sort((a,b)=>b.cp-a.cp)
   const result={best,candidates,n:job.n}
   put(job.key,result);job.resolve(result);pump()
  }
 }
 send('uci')
}
function run(g,n,isCurrent){
 if(g.isGameOver()){
  const mate=g.isCheckmate()
  return Promise.resolve({best:{cp:mate?-100000:0,mate:mate?0:null,depth:0,pv:[]},candidates:[],n:0,end:mate?'mate':'draw'})
 }
 const moves=path(g),key=n+'|'+moves
 if(results.has(key))return Promise.resolve(results.get(key))
 const existing=inflight.get(key)
 if(existing){existing.wanted.push(isCurrent);return existing.promise}
 const job={moves,key,n,rows:new Map(),iter:new Map(),wanted:[isCurrent]}
 job.promise=new Promise((resolve,reject)=>{job.resolve=resolve;job.reject=reject})
 inflight.set(key,job)
 queue.push(job)
 try{if(!worker)launch();pump()}catch{fail()}
 return job.promise
}
export const merit=cp=>1/(1+Math.exp(-0.0037*cp))
const values={p:1,n:3,b:3,r:5,q:9,k:0}
function sacrifice(game,move){
 if(!'bnrq'.includes(move.piece)||move.promotion)return null
 const gain=values[move.captured]||0,stake=values[move.piece]-gain
 if(stake<2)return null
 for(const grab of game.moves({verbose:true})){
  if(grab.to!==move.to||!grab.captured)continue
  const b=new Chess(grab.after)
  const recapture=b.moves({verbose:true}).some(m=>m.to===move.to&&m.captured&&stake-values[grab.promotion||grab.piece]<2)
  if(!recapture)return grab.san
 }
 return null
}
// Only count new simultaneous attacks by the moving piece on valuable targets.
function fork(move){
 if(!move||move.captured||move.promotion||move.isKingsideCastle()||move.isQueensideCastle())return null
 const dir=move.color==='w'?1:-1
 if(dir*(Number(move.to[1])-Number(move.from[1]))<0)return null
 const board=new Chess(move.after),previous=new Chess(move.before)
 const targets=board.board().flat().filter(p=>p&&p.color!==move.color&&
   (p.type==='k'||values[p.type]>=3)&&board.attackers(p.square,move.color).includes(move.to))
 if(targets.length<2||!targets.some(p=>!previous.attackers(p.square,move.color).includes(move.from)))return null
 return targets.map(t=>t.square)
}
const score=x=>x.cp
export function classify(before,after,game,played,book,total){
 const best=before.best,actual=uci(played),same=best.pv[0]===actual
 const opponent=after.best
 const possible=new Chess(played.before).moves()
 const second=before.candidates[1]
 const beforePoints=merit(best.cp),afterPoints=merit(-opponent.cp)
 const loss=same?0:Math.max(0,beforePoints-afterPoints)
 const missWin=!same&&best.mate>0&&opponent.mate==null&&-opponent.cp<140
 const missesMate=!same&&opponent.mate>0&&!(best.mate<0)
 const near=loss<.02&&-opponent.cp>=-45
 const backup=before.candidates.find(c=>c.pv[0]!==actual)
 const offer=near&&backup?.cp<180&&!after.end?sacrifice(game,played):null
 const only=!!second&&same&&beforePoints-merit(second.cp)>=.13&&afterPoints>=.43
 let rank
 if(possible.length===1)rank='forced'
 else if(missesMate||loss>=.2)rank='blunder'
 else if(missWin||best.cp>=165&&-opponent.cp<=40&&loss>=.10)rank='miss'
 else if(loss>=.1)rank='mistake'
 else if(loss>=.05)rank='inaccuracy'
 else if(offer&&(same||before.candidates.some(c=>c.pv[0]===actual&&c.cp>=best.cp-22))&&second)rank='brilliant'
 else if(only)rank='great'
 else if(book>=30&&book*100>=total&&loss<.02&&!after.end)rank='book'
 else if(same||after.end==='mate')rank='best'
 else if(loss<.02)rank='excellent'
 else rank='good'
 let targets
 if(['good','inaccuracy'].includes(rank)&&total>=100&&book*100<total&&second&&!same&&
     after.candidates[1]&&merit(opponent.cp)-merit(after.candidates[1].cp)>=.1){
  targets=fork(played)
  if(targets&&!fork(lineAt(new Chess(played.before),best.pv)[0]))rank='tricky'
 }
 return {rank,loss,offer,same,actual,missesMate,missWin,targets}
}
export function lineAt(g,pv){
 const b=new Chess(g.fen()),line=[]
 for(const s of pv){
  try{const m=b.move(toMove(s));line.push(m)}catch{break}
 }
 return line
}
export const showScore=(node,side)=>{
 if(node.mate!==null){
  if(node.mate===0)return '#'
  return (node.mate*(side==='w'?1:-1)>0?'+':'−')+'M'+Math.abs(node.mate)
 }
 const v=score(node)*(side==='w'?1:-1)
 return (v>0?'+':v<0?'−':'')+(Math.abs(v)/100).toFixed(2).replace('.',',')
}
export async function assess(ms,n=64000,isCurrent=()=>true){
 await loadFresh()
 if(!isCurrent())throw Error('Thế cờ đã thay đổi.')
 const g=new Chess();let played=null
 for(const san of ms)played=g.move(san)
 const earlier=new Chess()
 if(played)for(const san of ms.slice(0,-1))earlier.move(san)
 const [total,opts]=played?observations(earlier):[0,[]]
 const book=opts.find(([san])=>san===played.san)?.[1]||0
 const [before,after]=await Promise.all([played?run(earlier,n,isCurrent):null,run(g,n,isCurrent)])
 const grade=played?classify(before,after,g,played,book,total):null
 const candidates=after.candidates.map(x=>({...x,line:lineAt(g,x.pv)})).filter(x=>x.line.length)
 return {before,after,grade,played,book,total,alt:before?lineAt(earlier,before.best.pv):[],candidates,ms,n,g}
}
