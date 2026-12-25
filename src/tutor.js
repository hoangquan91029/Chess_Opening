import trapNext from './trap-next.json'
import {extraTip} from './ideas'
import comparisons from './decisions.json'
import {Chess} from 'chess.js'
import {norm,lines,explain,plan,sides,pieces} from './lessons'
import {cont,traps} from './practice.json'
import {part,chapters} from './master.json'
import {keyOf,nodes} from './academy'
export {part,chapters}
export const extendedMoves=a=>a.trap?a.moves.concat(trapNext[a.tid]?.[0]||[]):a.moves.concat(cont[a.i])
const chapterNotes=new Map(),danger=new Map()
export const topic=a=>!a.trap&&chapters[part[a.i][2]]
for(const c of chapters){
 if(c.mixed)continue
 for(const [j,t] of Object.entries(c.notes))chapterNotes.set(c.ms.slice(0,j).join(' '),t)
}
for(const a of lines){
 const c=topic(a)
 if(!c)continue
 a.outline=c.title;a.search+=' '+norm(c.title)
}
for(const [i,t] of traps.entries()){
 const b=new Chess()
 for(let j=0;j<t[1];j++)b.move(t[2][j])
 const k=keyOf(b)
 if(!danger.has(k))danger.set(k,[])
 danger.get(k).push(i)
}
export const spot=g=>danger.get(keyOf(g))?.[0]
export const sourceAt=(a,n)=>{
 if(a.trap)return 'Bài chiến thuật'
 if(n<=a.moves.length)return 'Biến gốc'
 if(n>extendedMoves(a).length)return 'Trung cuộc'
 let [hand,freq,ch]=part[a.i]
 return n>a.moves.length+hand?'Stockfish':ch>=0&&!chapters[ch].mixed?'Bài mẫu':'TWIC'
}
export const author=(ms,n)=>chapterNotes.get(ms.slice(0,n).join(' '))
export function why(g,m,a,ms,n){
 if(!n)return topic(a)?.plan||plan(a)||explain(g,m,{...a,moves:ms},n)
 const c=topic(a)
 if(c?.deep?.n===n&&ms.join(" ")===c.deep.line.join(" "))return c.deep.note
 const custom=c?.notes?.[n]&&c.ms.slice(0,n).every((m,i)=>m===ms[i])&&c.notes[n]
 const note=custom||extraTip(m)?.[0]||author(ms,n)||explain(g,m,{...a,moves:ms},n)
 const alt=!a.trap&&comparisons[a.i]?.[n-1]
 if(!custom&&alt&&alt[0][0]===ms[n-1])return 'Ở đây Stockfish ưu tiên '+alt[1][0]+' hơn '+ms[n-1]+'. '+note
 if(!custom&&!a.trap&&n<a.route.length&&a.loss>120){
  let x=nodes[a.route[n-1]],y=nodes[a.route[n]]
  if((x[1]-y[1])*(n%2?1:-1)>120&&x[2]&&x[2]!==ms[n-1])return 'Thận trọng với '+ms[n-1]+'. Stockfish gợi ý '+x[2]+' thay thế. '+note
 }
 return note
}
export function preview(g,ms,n,a) {
 if(n===ms.length){
  if(g.isCheckmate())return 'Ván đấu đã kết thúc bằng chiếu hết. Thử luyện lại để nhận ra đòn quyết định.'
  if(g.isThreefoldRepetition())return 'Cùng một thế đã xuất hiện ít nhất ba lần. Hãy quay lại và thử một nhánh khác để tránh lặp thế.'
  if(g.isDraw())return 'Thế này đã hòa. Hãy quay lại trước khi hai bên đổi quân để tìm cách chơi khác.'
  const turn=sides[g.turn()]
  const all=g.board().flat().filter(Boolean)
  const attacked=all.filter(p=>p.color===g.turn()&&g.isAttacked(p.square,ms.length%2?'w':'b')).sort((a,b)=>'kqrbnp'.indexOf(a.type)-'kqrbnp'.indexOf(b.type))
  const move=g.moves({verbose:true})
  const m=move.find(m=>m.san.endsWith('#'))
  if(m)return turn+' có đòn chiếu hết ngay bằng '+m.san+'. Hãy nhìn lại các ô thoát của vua.'
  if(g.isCheck())return 'Vua '+turn+' đang bị chiếu. Hãy so sánh các cách thoát chiếu hợp lệ như '+move.slice(0,3).map(m=>m.san).join(', ')+'.'
  if(attacked.length){
   const p=attacked[0],target=pieces[p.type]+' '+p.square
   return turn+' cần tính đến '+target+' đang bị tấn công. Hãy so số quân hai bên kiểm soát '+p.square+' trước khi quyết định đổi quân.'
  }
  const castle=move.find(m=>m.san.startsWith('O-O'))
  if(castle)return turn+' có thể cân nhắc '+castle.san+'. Kiểm tra các cột có thể mở gần vua trước khi nhập thành.'
  const pivot=move.find(m=>m.piece==='p'&&['c4','c5','d4','d5','e4','e5','f4','f5'].includes(m.to))
  if(pivot)return 'Đến lượt '+turn+'. Hãy thử tính xem '+pivot.san+' sẽ mở đường cho bên nào. Đây là câu hỏi tự kiểm tra, chưa phải gợi ý từ máy.'
  return 'Đến lượt '+turn+'. Tìm quân kém hoạt động nhất và kiểm tra cách đưa nó vào vị trí tốt hơn. Thử nhớ lại ba lượt cuối mà không nhìn ký hiệu.'
 }
 let copy=new Chess(g.fen())
 let m=copy.move(ms[n])
 return why(copy,m,a,ms,n+1)
}
// Pick instructive decisions on the actual line, including an opponent's threat and the reply.
export function milestones(a){
 const ms=extendedMoves(a),g=new Chess(),all=[],pivot=a.moves.length
 let last=null
 for(const [i,t] of ms.entries()){
  const check=g.isCheck(),m=g.move(t),turn=sides[m.color]
  const danger=spot(g)
  const targeted=last&&new Chess(m.before).attackers(m.from,last.color).includes(last.to)
  let title='Bố trí lại quân',score=0
  if(m.san.endsWith('#')){title='Chiếu hết';score=13}
  else if(check){title='Hóa giải nước chiếu';score=9}
  else if(g.isCheck()){title='Chiếu buộc đối thủ đáp lại';score=8}
  else if(m.san.startsWith('O-O')){title='Chọn cánh nhập thành';score=4}
  else if(m.captured&&last?.captured&&last?.to===m.to){title='Chọn quân ăn lại';score=7}
  else if(targeted){title='Xử lý quân đang bị đánh';score=6}
  else if(m.captured){title='Tính trước khi bắt quân';score=5}
  else if(m.piece==='p'&&/[cdef][45]/.test(m.to)){title='Tranh chấp trung tâm';score=3}
  else if(m.piece==='p'){title='Điều chỉnh cấu trúc tốt';score=1}
  else if(/[nb]/.test(m.piece)&&m.from[1]===(m.color==='w'?'1':'8')){title='Đưa quân nhẹ vào cuộc';score=2}
  if(danger!=null)score+=4
  all.push({i,m,turn,score,title,danger})
  last=m
 }
 const high=arr=>arr.slice().sort((x,y)=>y.score-x.score||x.i-y.i)[0]
 const q=high(all.slice(Math.max(0,pivot-2),-1).filter(x=>x.i>=3))||all.at(-1)
 const points=[high(all.slice(0,pivot-1)),all[pivot-1],high(all.slice(pivot,pivot+6)),high(all.slice(pivot+6)),all.at(-1),q]
 const pack=x=>({...x,n:x.i+1,text:why(new Chess(x.m.after),x.m,a,ms,x.i+1)})
 return {quiz:pack(q),reply:all[q.i+1]&&pack(all[q.i+1]),steps:[...new Set(points)].filter(Boolean).sort((a,b)=>a.i-b.i).map(pack),traps:[...new Set(all.map(x=>x.danger).filter(x=>x!=null))]}
}
export function road(a,at,ms=extendedMoves(a)){
 const start=Math.min(at,ms.length-1),g=new Chess()
 ms.slice(0,start).forEach(m=>g.move(m))
 const rows={w:[],b:[]}
 for(let j=start;j<Math.min(ms.length,start+6);j++){
  const m=g.move(ms[j])
  const hint=why(g,m,a,ms,j+1)
  const weight=(m.san.includes('#')?10:0)+(author(ms,j+1)?4:0)+(g.isCheck()?3:m.san.startsWith('O-O')||m.captured?2:1)
  rows[m.color].push({hint,m:m.san,j,weight})
 }
 return rows
}
export function reaction(a){
 const g=new Chess(),ms=extendedMoves(a)
 const out=[]
 let last
 for(const [i,s] of ms.entries()){
  const check=g.isCheck(),m=g.move(s)
  if(!last||i<2){last=m;continue}
  let risk=0,note=''
  const distance=Math.abs(a.moves.length-i)
  if(check){
   note='Vua '+sides[m.color]+' đang bị chiếu sau '+last.san+'. Tìm cách thoát chiếu trong bài.';risk=7
  }else if(m.captured&&m.to===last.to&&last.captured&&!last.isEnPassant()){
   note=sides[last.color]+' vừa lấy '+pieces[last.captured]+' trên '+last.to+'. Hãy tính cách thu hồi vật chất.';risk=3
  }else if(m.piece!=='k'&&m.piece!=='p'&&new Chess(m.before).attackers(m.from,last.color).includes(last.to)&&!g.isAttacked(m.to,last.color)){
   note=pieces[m.piece]+' '+m.from+' đang bị '+pieces[last.promotion||last.piece]+' '+last.to+' tấn công. Tìm ô an toàn theo bài.'
   note=note.charAt(0).toUpperCase()+note.slice(1)
   risk=m.piece==='q'?6:5
  }else if(last.captured&&!last.isEnPassant()){
   note=sides[last.color]+' vừa chơi '+last.san+'. Trong ví dụ này, bên còn lại phản ứng thế nào khi '+pieces[last.captured]+' ở '+last.to+' bị bắt?'
   risk=2
  }
  if(risk>0)out.push({i,note,score:risk-Math.min(distance*.12,3),answer:why(g,m,a,ms,i+1)})
  last=m
 }
 if(out.length)return out.sort((a,b)=>b.score-a.score)[0]
 const pick=milestones(a).quiz
 const prev=ms[pick.i-1],who=sides[pick.m.color]
 return {i:pick.i,note:'Sau '+prev+', '+who+' nên tiếp tục kế hoạch nào trong bài? '+pick.title+'.',answer:pick.text}
}
