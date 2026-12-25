// Branches are keyed by position. The opening and the order used to reach it stay intact.
import {Chess} from 'chess.js'
import {keyOf,starts,nodes} from './academy'
import {allMoves} from './transition'
import {effect} from './insight'
import {extraTip} from './ideas'
import {fresh,answers,forksReady} from './resources'
import rare from './rare.json'

let extra
function idOf(fen){
 const known=starts.get(fen)
 if(known!=null||!fresh)return known
 extra??=new Map(fresh.nodes.map((key,j)=>[key,nodes.length+j]))
 return extra.get(fen)
}
export const boardIndex=g=>idOf(keyOf(g))
const stored=new Map()
export function fromBoard(g,n){
 const id=boardIndex(g)
 if(!forksReady()||g.isGameOver()||!n)return
 return listAt(id,null,n,true)
}
function listAt(id,normal,at,lab=false){
 const [count,opts]=fresh.choices[id]||[0,[]]
 const choices=[],small=rare.includes(id)
 for(const [san,n,to] of opts){
  const more=answers[to]
  if(!more?.[2]?.length||!small&&(n<30||n*50<count))continue
  const [nodes,score,pv]=more
  choices.push({san,n,to,nodes,score,pv,kind:'fork_'+at+'_'+to})
  if(choices.length===5)break
 }
 if(choices.length&&!choices.some(x=>x.san!==normal))return null
 if(!choices.length)return null
 return {id,at,count,normal,choices,small}
}
export function stopsFor(a){
 if(!forksReady()||!a||a.trap)return []
 if(stored.has(a.i))return stored.get(a.i)
 const ms=allMoves(a),rows=[],g=new Chess()
 let id=0
 for(let at=0;at<Math.min(42,ms.length);at++){
  if(at>=1){
   const row=listAt(id,ms[at],at)
   if(row)rows.push(row)
  }
  g.move(ms[at])
  const fen=keyOf(g)
  id=idOf(fen)
 }
 if(stored.size>180)stored.delete(stored.keys().next().value)
 stored.set(a.i,rows)
 return rows
}
export function nearest(a,pos){
 const rows=stopsFor(a)
 if(!rows.length)return
 return rows.find(r=>r.at===pos)||rows.filter(r=>r.at<pos).at(-1)||rows[0]
}
export function chooseRow(a,at,to){
 const row=stopsFor(a).find(x=>x.at===at)
 if(!row)return
 const selected=row.choices.find(x=>x.to===to)||row.choices.find(x=>x.san!==row.normal)
 return {row,selected}
}
export function drillFor(a,kind){
 const [,at,to]=kind.split('_').map(Number)
 const val=chooseRow(a,at,to)
 if(!val||val.selected.to!==to)return
 const {row,selected}=val
 const pv=selected.pv
 const ms=allMoves(a).slice(0,at).concat(selected.san,pv.slice(0,pv.length-(pv.length%2===0?1:0)))
 return {ms,at:at+1,selected,row}
}
export function frames(row,choice){
 const fen=nodes[row.id]?.[0]||fresh.nodes[row.id-nodes.length]
 const g=new Chess(fen+' 0 '+(1+Math.floor(row.at/2)))
 const seq=[choice.san,...choice.pv]
 return seq.map((san,i)=>{
  const move=g.move(san)
  const tip=extraTip(move)
  return {move,n:row.at+i,text:tip?.[0]||effect(g,move),url:tip?.[1]}
 })
}

// Replay the example using the learner's own move order, including transpositions.
export function trapFrames(trace,anchor,trap,safe){
 const start=trace[anchor],g=new Chess(start.move.after)
 const sequence=safe?trap[3]:trap[2].slice(trap[1])
 return trace.slice(0,anchor+1).concat(sequence.map((san,j)=>{
  const move=g.move(san,{strict:true})
  const tip=extraTip(move)
  return {move,n:start.n+1+j,text:j===0?trap[safe?6:5]:tip?.[0]||effect(g,move),url:j&&tip?.[1]||null}
 }))
}
