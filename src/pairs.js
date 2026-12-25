import {Chess} from 'chess.js'
import {pairs as bank} from './resources'
import notes from './duo-notes.json'
import {pitfalls} from './pitfalls'
import {extraTip} from './ideas'
import {effect} from './insight'
import {sides,pieces} from './lessons'
export const available=id=>!!bank?.[id]
export function pairAt(id){
 const [budget,a,b]=bank[id],top=a[0]>=b[0]?0:1
 const close=Math.abs(a[0]-b[0])<70
 const teaching=notes[id+' '+a[1][0]+' '+b[1][0]]
 const pit=pitfalls[id+' '+b[1][0]+' '+a[1][0]]
 return {budget,choices:[a,b],top,close,teaching:teaching||pit?.[1]}
}
export function branchStory(fen,ms){
 const g=new Chess(fen)
 const frames=ms.map(san=>{
  const m=g.move(san,{strict:true})
  return {m,text:extraTip(m)?.[0]||effect(g,m)}
 })
 const first=frames[0].m,reply=frames[1]?.m
 const side=sides[first.color]
 let result=''
 if(g.isCheckmate())result=sides[frames.at(-1).m.color]+' chiếu hết bằng '+ms.at(-1)+'.'
 else if(reply){
  const moving=pieces[first.piece]
  if(reply.isEnPassant())result='Tốt vừa tiến hai ô. Đối phương có ngay nước bắt qua đường '+reply.san+'.'
  else if(reply.captured&&reply.to===first.to)result='Sau '+first.san+', '+sides[reply.color]+' dùng '+pieces[reply.piece]+' từ '+reply.from+' bắt '+pieces[first.promotion||first.piece]+' ở '+reply.to+'.'
  else if(reply.captured)result='Hãy tính ngay '+reply.san+'. Đối thủ có thể bắt '+pieces[reply.captured]+' trên '+reply.to+(reply.san.endsWith('+')?' kèm chiếu.':'.')
  else if(reply.san.endsWith('+'))result=reply.san+' chiếu vua. '+side+' phải giải chiếu trước khi tiếp tục kế hoạch.'
  else{
   const after=new Chess(reply.after),third=frames[2]?.m
   if(after.attackers(first.to,reply.color).includes(reply.to))result='Sau '+reply.san+', '+moving+' ở '+first.to+' bị đánh. '+(third?.from===first.to?'Trong ví dụ này, quân đó đi tiếp tới '+third.to+'.':'Hãy tính cả khả năng phản công trước khi rút quân.')
   else if(third&&third.from===first.to)result='Theo dõi '+moving+' qua '+first.from+' → '+first.to+' → '+third.to+'. Đối phương chen '+reply.san+' giữa hai lượt.'
   else if(third)result='Trong nhánh mẫu, '+sides[reply.color]+' đáp '+reply.san+', rồi '+side+' chơi '+third.san+'.'
  }
 }
 return {frames,result}
}
