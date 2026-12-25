import {extraTip} from './ideas'
import {Chess} from 'chess.js'
import {pieces,sides,explain} from './lessons'
import {lineAt} from './engine'
const quantity={k:0,q:9,r:5,b:3,n:3,p:1}
export const weakMove=g=>['inaccuracy','mistake','blunder','miss'].includes(g?.rank)
const count=n=>n.toLocaleString('vi-VN')
export function responseText(r,k=0){
 const move=r.candidates[k]?.line[0]
 if(!move)return r.after.end==='mate'?'Ván cờ kết thúc bằng chiếu hết.':r.g.isThreefoldRepetition()?'Thế này đã lặp ba lần. Có thể yêu cầu hòa.':r.g.isStalemate()?'Bên đến lượt không bị chiếu nhưng không còn nước hợp lệ. Ván cờ hòa.':r.g.isInsufficientMaterial()?'Hai bên không còn đủ quân để chiếu hết.':'Thế cờ đã hòa.'
 return extraTip(move)?.[0]||explain(new Chess(move.after),move,{moves:[...r.ms,move.san]},r.ms.length+1)
}
export function describe(r){
 const {grade,played:m,book,total,after,alt,candidates}=r
 if(!m)return 'Đi một nước cho Trắng hoặc thử một trong các gợi ý bên dưới.'
 const side=sides[m.color],other=sides[r.g.turn()],best=alt[0]?.san,next=candidates[0]?.line||[]
 const first=next[0]?.san
 if(after.end==='mate')return side+' đã chiếu hết. Vua '+other+' không thể tránh, chặn hoặc bắt quân đang chiếu.'
 if(grade.missesMate){
  return other+' có thể chiếu hết '+(after.best.mate===1?'ngay bằng '+first:'trong '+after.best.mate+' nước, bắt đầu với '+first)+'. '+(best?'Trước đó '+side+' có thể chọn '+best+' để tránh đòn này.':'')
 }
 if(after.end==='draw')return responseText(r)+(weakMove(grade)?' Trước đó '+best+' có triển vọng hơn.':'')
 if(grade.rank==='forced')return 'Chỉ có một nước hợp lệ để '+side+' tiếp tục ván cờ. '+explain(r.g,m,{moves:r.ms},r.ms.length)
 if(grade.rank==='tricky')return 'Quân ở '+m.to+' cùng lúc nhắm '+grade.targets.join(' và ')+'. '+other+' có thể hóa giải bằng '+first+'. Máy vẫn ưu tiên '+best+' cho '+side+'.'
 if(grade.rank==='brilliant'){
  if(extraTip(m))return side+' thí '+pieces[m.piece]+' ở '+m.to+'. '+extraTip(m)[0]
  const accept=next[0]?.san===grade.offer
  return side+' thí '+pieces[m.piece]+' ở '+m.to+'. '+other+' có thể bắt bằng '+grade.offer+(accept&&next[1]?', nhưng '+side+' tiếp tục '+next[1].san+(next[2]?' '+next[2].san:'')+'.':'. Máy vẫn đánh giá thế cờ của '+side+' ít nhất gần cân bằng.')
 }
 if(grade.rank==='book')return m.san+' xuất hiện trong '+count(book)+' trên '+count(total)+' ván tới thế trước đó trong mẫu TWIC mới. '+(extraTip(m)?.[0]||explain(r.g,m,{moves:r.ms},r.ms.length))
 if(grade.rank==='great')return 'Máy ưu tiên '+m.san+'. Phương án thứ hai '+lineAt(new Chess(m.before),r.before.candidates[1].pv)[0].san+' cho kết quả kém hơn rõ rệt. '+explain(r.g,m,{moves:r.ms},r.ms.length)
 if(weakMove(grade)){
  if(grade.missWin)return best+' mở ra chuỗi chiếu hết theo máy. Sau '+m.san+', máy chưa tìm lại được đòn đó.'
  if(!first)return 'Thử so với '+best+' ở thế trước.'
  let net=0,high=0,end=0
  for(const [j,x] of next.slice(0,6).entries()){
   net+=((quantity[x.captured]||0)+(x.promotion?quantity[x.promotion]-1:0))*(j%2?-1:1)
   if(net>high&&(!next[j+1]||!next[j+1].captured)){end=j;high=net}
  }
  const consequence=high>=1?'Trong ví dụ '+next.slice(0,end+1).map(x=>x.san).join(' ')+', '+other+' thu thêm khoảng '+high+' điểm vật chất.':other+' có thể đáp '+first+'. '+responseText(r)
  return (best?'Máy ưu tiên '+best+' thay cho '+m.san+'. ':'')+(extraTip(m)?.[0]||consequence)
 }
 return (grade.same?'Đây là lựa chọn đầu của máy. ':best?'Máy cũng cân nhắc '+best+'. ':'')+(extraTip(m)?.[0]||explain(r.g,m,{moves:r.ms},r.ms.length))
}
export const definitions={
 brilliant:'Thí mã, tượng, xe hoặc hậu với khả năng mất ròng ít nhất hai điểm quân. Nước đi thuộc nhóm đầu, giữ thế ít nhất gần cân bằng và lựa chọn khác chưa thắng rõ.',
 great:'Đứng đầu và hơn phương án thứ hai từ 13 điểm phần trăm theo thang của trang, giữ thế ít nhất gần cân bằng.',
 best:'Nước đứng đầu theo máy hoặc chiếu hết ngay.',
 excellent:'Giảm dưới 2 điểm phần trăm theo thang của trang.',
 good:'Giảm từ 2 đến dưới 5 điểm phần trăm.',
 book:'Trong 153.373 ván TWIC bổ sung, có ít nhất 30 ván và 1% lượt chọn tại thế đã ghi nhận. Mức giảm dưới 2 điểm phần trăm.',
 tricky:'Đòn chĩa mới, không bắt quân hay lùi, dưới 1% trong mẫu từ 100 ván. Giảm từ 2 đến dưới 10 điểm và hai nước đáp đầu cách nhau ít nhất 10 điểm phần trăm. Nước tốt nhất của bạn không có đòn chĩa tương tự.',
 inaccuracy:'Giảm từ 5 đến dưới 10 điểm phần trăm.',
 mistake:'Giảm từ 10 đến dưới 20 điểm phần trăm.',
 miss:'Bỏ lỡ chuỗi chiếu hết hoặc đánh mất ưu thế rõ ràng trong khi vẫn có phương án tốt hơn.',
 blunder:'Giảm từ 20 điểm phần trăm hoặc cho phép đối phương chiếu hết khi trước đó máy thấy cách tránh.',
 forced:'Lựa chọn duy nhất đúng luật ở thế trước.'
}
