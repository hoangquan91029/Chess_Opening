import {Chess} from 'chess.js'
import middle from './middle.json'
import {pieces,sides} from './lessons'
import {extendedMoves,why} from './tutor'
export const baseSize=a=>extendedMoves(a).length
export const addition=a=>a.trap?[]:middle[a.i][0]
export const allMoves=a=>extendedMoves(a).concat(addition(a))
export const analysisSize=a=>middle[a.i][2]
const name=p=>pieces[p.type]+' '+p.square
const value={k:100,q:9,r:5,b:3,n:3,p:1}
const center=['d4','d5','e4','e5']
const ordered=xs=>xs.sort((a,b)=>value[b.type]-value[a.type])
const words=xs=>xs.slice(0,2).join(' và ')
const starts=(x,c)=>x.endsWith(c==='w'?'1':'8')
const notation=(j,m)=>(Math.floor(j/2)+1)+(j%2?'...':'.')+m
const before=(line,n)=>{const g=new Chess();line.slice(0,n).forEach(s=>g.move(s));return g}
const piecesOf=(g,c)=>g.board().flat().filter(p=>p&&p.color===c)
function trait(g,c){
 const army=piecesOf(g,c),pawns=army.filter(p=>p.type==='p')
 const isolated=pawns.filter(p=>'cdef'.includes(p.square[0])&&!pawns.some(x=>Math.abs(p.square.charCodeAt(0)-x.square.charCodeAt(0))===1))
 const doubled=pawns.filter(p=>pawns.some(x=>x!==p&&p.square[0]===x.square[0]))
 const undeveloped=army.filter(p=>['n','b'].includes(p.type)&&starts(p.square,c))
 const king=army.find(p=>p.type==='k'),other=c==='w'?'b':'w'
 const loose=ordered(army.filter(p=>p.type!=='k'&&g.isAttacked(p.square,other)&&!g.isAttacked(p.square,c)))
 const chain=pawns.filter(p=>center.includes(p.square)&&g.attackers(p.square,c).some(x=>g.get(x)?.type==='p'))
 const bishops=army.filter(p=>p.type==='b')
 const files=army.filter(p=>p.type==='r'&&!pawns.some(q=>q.square[0]===p.square[0]))
 if(g.isCheckmate())return g.turn()===c?'Vua '+king.square+' đã bị chiếu hết. Xem lại nước trước để tìm thời điểm cần phòng thủ.':'Đòn chiếu hết đã kết thúc ván cờ.'
 if(g.isThreefoldRepetition())return 'Thế cờ đã lặp ba lần. Bên có lượt được quyền yêu cầu hòa. Nếu cần thắng, hãy tìm ngã rẽ ở các nước trước.'
 if(g.isDraw())return 'Thế cờ đã hòa theo quy tắc của bài luyện. Xem lại các lượt cuối để tìm một ngã rẽ.'
 if(g.turn()===c&&g.isCheck())return 'Vua '+king.square+' đang bị chiếu. Hãy xét nước bắt quân chiếu, chắn đường hoặc dời vua trước.'
 if(loose.length)return 'Đối phương đang đánh '+words(loose.map(name))+' mà chưa có quân cùng bên bảo vệ trực tiếp. Kiểm tra cả đòn phản công trước khi lùi.'
 if(isolated.length)return 'Tốt '+isolated[0].square+' không còn tốt cùng bên trên hai cột kề. Xem có thể đẩy tốt đúng lúc hay cần dùng quân khác bảo vệ.'
 if(doubled.length)return 'Hai tốt ở '+words(doubled.filter(p=>p.square[0]===doubled[0].square[0]).map(p=>p.square))+' cùng cột. Hãy tìm cơ hội ăn chéo để tách chúng và so với lợi ích của cột bên cạnh.'
 if(undeveloped.length>=1&&undeveloped.length<=3)return 'Còn '+words(undeveloped.map(name))+' trên hàng đầu. Hãy tìm đường đưa quân ra mà không bỏ rơi trung tâm.'
 if(chain.length)return 'Tốt '+chain[0].square+' được tốt '+g.attackers(chain[0].square,c).find(s=>g.get(s).type==='p')+' bảo vệ. Hãy xem đối phương có thể phá chân chuỗi tốt bằng cách nào.'
 if(files.length){const f=files[0].square[0];return 'Xe '+files[0].square+' ở cột '+f+' '+(piecesOf(g,other).some(p=>p.type==='p'&&p.square[0]===f)?'bán mở':'đã mở')+'. Kiểm tra ô xâm nhập và khả năng đổi xe trên cột này.'}
 if(bishops.length===2&&piecesOf(g,other).filter(p=>p.type==='b').length<2)return 'Còn cả hai tượng ở '+words(bishops.map(p=>p.square))+'. Hãy tìm cách mở đường chéo trước khi quyết định đổi một tượng.'
 const guarded=center.filter(s=>g.isAttacked(s,c))
 if(guarded.length)return 'Đang khống chế '+words(guarded)+'. Hãy đếm lại quân giữ các ô này sau lần đổi tiếp theo.'
 return 'Vua ở '+king.square+'. Xem đường nào dẫn tới vua có thể mở sau khi các tốt đổi chỗ.'
}
// Motifs use the actual moves and the state on the board. They describe an example, not a forced plan.
function connect(seq,k){
 const {m,j}=seq[k],next=seq[k+1],own=seq.slice(k+2).filter(t=>t.m.color===m.color)
 const g=new Chess(m.after),tag=notation(j,m.san),killer=m.san.endsWith('#')
 const attackers=ordered(piecesOf(g,g.turn()).filter(p=>g.attackers(p.square,m.color).includes(m.to)))
 const link=(reason,weight,text,to=k)=>({reason,weight,text,j,end:seq[to].j,san:tag})
 if(killer)return link('Kết thúc đòn tấn công',19,'Sau '+tag+', vua đối phương không còn cách thoát chiếu.')
 if(m.isEnPassant())return link('Bắt qua đường',17,'Tốt '+m.from+' đi chéo tới '+m.to+' và bắt tốt ở '+m.to[0]+m.from[1]+'. Quyền bắt đặc biệt này chỉ có ở lượt vừa đi.')
 if(m.isKingsideCastle()||m.isQueensideCastle()){
  const target=(m.isKingsideCastle()?'f':'d')+m.to[1]
  const later=own.find(x=>x.m.from===target&&x.m.piece==='r')
  return link('Đưa vua và xe vào vị trí',10,'Vua sang '+m.to+', xe tới '+target+'. '+(later?'Trong bài, xe tiếp tục đến '+later.m.to+' bằng '+notation(later.j,later.m.san)+'.':'Kiểm tra các cột có thể mở trước mặt vua ở '+m.to+'.'),later?seq.indexOf(later):k)
 }
 if(attackers.length>=2&&value[attackers[0].type]>=3&&value[attackers[1].type]>=3)return link('Đánh hai mục tiêu',13,'Từ '+m.to+', '+pieces[m.piece]+' đánh cả '+words(attackers.map(name))+'. Tính xem đối thủ có thể cứu cả hai bằng một nước chiếu hoặc đổi quân không.')
 if(next&&next.m.to===m.to&&next.m.captured){
  const third=seq[k+2]
  const again=third&&third.m.captured&&third.m.to===m.to
  if(again)return link('Tính tiếp sau khi đổi quân',11,'Sau '+tag+', '+sides[next.m.color]+' bắt quân bằng '+next.m.san+'. '+sides[m.color]+' còn '+third.m.san+' ở '+m.to+'. Đếm số quân đã đổi trước khi kết luận có lợi.',k+2)
  if(m.captured)return link('Chọn quân đổi',6,'Sau '+tag+', đối phương dùng '+pieces[next.m.piece]+' từ '+next.m.from+' để ăn lại trên '+m.to+'. So tầm hoạt động của quân đó ở hai ô.',k+1)
 }
 if(next&&attackers.some(p=>p.square===next.m.from)&&next.m.to!==m.to)return link('Tấn công có nhịp',10,'Quân tới '+m.to+' đánh '+pieces[next.m.piece]+' '+next.m.from+'. Trong bài, đối thủ dùng lượt kế để chuyển quân đó sang '+next.m.to+'.',k+1)
 if(m.piece==='p'&&attackers.some(p=>p.type==='p'&&'cdef'.includes(p.square[0])))return link('Thách thức chuỗi tốt',9,'Tốt '+m.to+' đánh '+name(attackers.find(p=>p.type==='p'&&'cdef'.includes(p.square[0])))+'. Nếu hai tốt đổi, hãy kiểm tra đường vừa mở cho xe hoặc tượng.')
 if(next&&own.length&&own[0].m.from===m.to&&own[0].m.piece===m.piece&&next.m.to!==m.to)return link('Tìm đường cho một quân',8,'Theo dõi '+pieces[m.piece]+' qua '+m.from+' → '+m.to+' → '+own[0].m.to+'. Đối phương xen '+next.m.san+' trước chặng thứ hai.',k+2)
 if(m.piece==='p'&&own[0]&&['b','q','r'].includes(own[0].m.piece)){
  const t=own[0].m
  const old=new Chess(m.before)
  if(old.attackers(m.from,m.color).includes(t.from)&&!old.attackers(t.to,m.color).includes(t.from)&&g.attackers(t.to,m.color).includes(t.from))
   return link('Dọn đường cho quân phía sau',9,'Khi tốt rời '+m.from+', '+pieces[t.piece]+' ở '+t.from+' có đường đến '+t.to+'. Trong bài, '+notation(own[0].j,t.san)+' dùng ngay đường vừa mở.',k+2)
 }
 if(m.san.endsWith('+'))return link('Buộc đối thủ giải chiếu',9,'Sau '+tag+', đối phương có '+g.moves().length+' cách thoát chiếu hợp lệ.'+(next?' Bài chọn '+next.m.san+'.':''),next?k+1:k)
 if(m.captured)return link('Thu hồi vật chất',5,'Đổi thế bằng '+tag+'. Kiểm tra quân nào còn bảo vệ '+m.to+' sau nước bắt này.')
 return link(['b','n'].includes(m.piece)&&starts(m.from,m.color)?'Phát triển quân':'Cải thiện vị trí',3,'')
}
export function analyze(a,n){
 const ms=allMoves(a),at=Math.max(0,Math.min(n,ms.length)),g=before(ms,at)
 const summary={w:trait(g,'w'),b:trait(g,'b')},from=Math.max(0,Math.min(at,ms.length-6)),walk=before(ms,from),steps=[]
 for(let j=from;j<Math.min(ms.length,from+10);j++){const m=walk.move(ms[j]);steps.push({m,j})}
 const points=steps.map((x,k)=>({...connect(steps,k),color:x.m.color}))
 const order=[g.turn(),g.turn()==='w'?'b':'w']
 const plans=order.map(c=>{
  const available=points.filter(x=>x.color===c)
  const future=available.filter(x=>x.j>=at)
  const pick=(future.length?future:available).sort((x,y)=>y.weight-x.weight||x.j-y.j)[0]
  if(!pick)return null
  const m=steps[pick.j-from].m
  return {...pick,color:c,summary:summary[c],text:pick.text||why(new Chess(m.after),m,a,ms,pick.j+1),past:!future.length}
 }).filter(Boolean)
 return {ms,at,fen:g.fen(),previous:g.history({verbose:true}).at(-1)?.before||g.fen(),plans,turn:g.turn(),before:at?notation(at-1,ms[at-1]):'Vị trí ban đầu',end:g.isGameOver()}
}

export function nextIdea(a){
 const d=topic(a)?.deep
 return d&&d.line.join(' ')===allMoves(a).join(' ')?d:null
}
// A short retrieval session. Leave known mistakes to the dedicated defense exercises.
import comparisons from './decisions.json'
import examples from './casebook.json'
import sample from './online.json'
import {topic,milestones,spot} from './tutor'
import {position,nodes} from './academy'
import {traps} from './practice.json'
const keys=new Map()
export function checkpoints(a){
 if(a.trap)return []
 if(keys.has(a.i))return keys.get(a.i)
 const ch=topic(a),ms=allMoves(a),base=baseSize(a)
 const core=ch?Object.keys(ch.notes).map(n=>+n-1):milestones(a).steps.map(x=>x.i)
 const source=core.length<=6?core:Array.from({length:6},(_,j)=>core[Math.round(j*(core.length-1)/5)])
 const info=nextIdea(a)
 const extra=addition(a).length?analyze(a,base).plans.map(x=>x.j).filter(j=>j>=base):[]
 if(info){extra.unshift(info.n-1);extra.splice(2)}
 const wanted=new Set([...source,...extra])
 const selected=[],fallback=[],game=new Chess()
 for(let j=0;j<ms.length;j++){
  const id=position(game),risk=spot(game),san=ms[j],m=game.move(san)
  const next=position(game)
  if(comparisons[a.i]?.[j]||ch?.forks?.[j+1]||sample.cases[id]?.[2][0]===san||examples[id]?.[1][0]===san||risk!=null&&traps[risk][2][traps[risk][1]]===san)continue
  if(id!=null&&next!=null&&(nodes[id][1]-nodes[next][1])*(j%2?-1:1)>90)continue
  if(wanted.has(j))selected.push(j)
  else if(j>=2&&(m.captured||m.san.includes('+')||m.san.startsWith('O-O')))fallback.push(j)
 }
 for(const j of fallback)if(selected.length<3)selected.push(j)
 selected.sort((a,b)=>a-b)
 keys.set(a.i,selected)
 return selected
}
