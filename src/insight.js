// Explain the concrete effects of a move. All targets here come from live board geometry.
import {Chess} from 'chess.js'
import {pieces,sides} from './lessons'
const label=p=>pieces[p.type]+' '+p.square
const upper=t=>t[0].toUpperCase()+t.slice(1)
const value={k:10,q:9,r:5,b:3,n:3,p:1}
const center=['d4','e4','d5','e5']
const text=xs=>xs.slice(0,2).join(' và ')
function rays(g,s,t,c){
 const out=[],x=s.charCodeAt(0),y=+s[1]
 for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){
  if(!dx&&!dy||t==='b'&&(!dx||!dy)||t==='r'&&dx&&dy)continue
  const line=[]
  for(let i=1;i<=7;i++){
   let a=String.fromCharCode(x+dx*i)+(y+dy*i)
   if(!/^[a-h][1-8]$/.test(a))break
   let p=g.get(a)
   if(p){if(p.color===c)break;line.push({...p,square:a})}
   if(line.length===2)break
  }
  if(line.length===2&&value[line[1].type]>value[line[0].type]&&value[line[1].type]>=5)out.push(line)
 }
 return out[0]
}
export function effect(g,m){
 const prev=new Chess(m.before),side=sides[m.color],other=g.turn(),sq=m.to,who=upper(pieces[m.piece])+' '+sq
 const all=g.board().flat().filter(Boolean),at=g.get(sq).type,desc=p=>label(p)
 const enemy=all.filter(p=>p.color===other),ally=all.filter(p=>p.color===m.color)
 const hit=[],guard=[],opened=[],stopped=[],central=[]
 const order=(a,b)=>value[b.type]-value[a.type]
 for(let p of enemy){
  const attack=g.attackers(p.square,m.color)
  if(attack.includes(sq))hit.push(p)
  for(let s of attack)if(s!==sq&&prev.get(s)?.color===m.color&&!prev.attackers(p.square,m.color).includes(s))opened.push([{...g.get(s),square:s},p])
 }
 for(let p of ally){
  if(p.square===sq||p.type==='k')continue
  if(g.attackers(p.square,m.color).includes(sq)&&g.isAttacked(p.square,other))guard.push(p)
  if(prev.isAttacked(p.square,other)&&!g.isAttacked(p.square,other))stopped.push(p)
 }
 hit.sort(order);guard.sort(order);stopped.sort(order)
 for(let c of center)if(g.attackers(c,m.color).includes(sq))central.push(c)
 const king=enemy.find(p=>p.type==='k')
 const checks=g.attackers(king.square,m.color)
 const wasCheck=prev.isCheck(),prompt=wasCheck?' để thoát chiếu':''
 if(g.isCheckmate())return side+' chiếu hết. Vua '+king.square+' không thể thoát, và không có nước bắt quân chiếu hay chắn đường chiếu hợp lệ.'
 if(g.isStalemate())return 'Đối thủ hết nước đi hợp lệ dù vua không bị chiếu. Ván cờ kết thúc hòa do hết nước đi.'
 if(m.isEnPassant())return 'Tốt '+m.from+' bắt qua đường, loại tốt '+sq[0]+m.from[1]+' dù ô '+sq+' đang trống. Chỉ có thể thực hiện ngay sau khi tốt kia đi hai ô.'
 if(m.promotion)return side+' phong tốt thành '+pieces[m.promotion]+' ở '+sq+(checks.length?' với nước chiếu':'')+'. '+(hit.length>1?'Các mục tiêu lúc này là '+text(hit.map(desc))+'.':'Hãy so tầm hoạt động của quân mới với các ô thoát của vua.')
 if(m.isKingsideCastle()||m.isQueensideCastle()){
  const dst=(m.isKingsideCastle()?'f':'d')+sq[1]
  return side+' đưa vua tới '+sq+' và xe tới '+dst+'. '+(m.isKingsideCastle()?'Xe đã ở gần cột e, sẵn sàng tham gia nếu trung tâm mở.':'Xe lập tức có mặt trên cột d. Cần chú ý đường mở bên cánh hậu vì vua đã sang đó.')
 }
 const head=m.captured?upper(pieces[m.piece])+' từ '+m.from+' bắt '+pieces[m.captured]+' ở '+sq+prompt+'. ':wasCheck?who+' giúp '+side+' thoát chiếu. ':''
 if(checks.length){
  const replies=g.moves()
  return head+(checks.length>1?'Chiếu đôi buộc vua phải di chuyển. ':checks[0]!==sq?'Nước này mở đường cho '+pieces[g.get(checks[0]).type]+' '+checks[0]+' chiếu vua. ':who+' chiếu vua '+king.square+'. ')+(replies.length===1?'Chỉ có '+replies[0]+' hợp lệ.':hit.filter(p=>p.type!=='k').length?'Ngoài vua, '+pieces[at]+' còn đánh '+label(hit.find(p=>p.type!=='k'))+'.':'Đối thủ phải giải chiếu trước khi tiếp tục kế hoạch. Có '+replies.length+' cách hợp lệ.')
 }
 const pin='brq'.includes(at)&&rays(g,sq,at,m.color)
 if(pin)return head+who+' ghim '+desc(pin[0])+' vào '+desc(pin[1])+'. '+(pin[1].type==='k'?'Quân bị ghim không thể rời đường này nếu để lộ vua.':'Trước khi bỏ chạy, quân bị ghim phải tính đến giá trị của quân phía sau.')
 if(opened.length){const [a,b]=opened.sort((a,b)=>order(a[1],b[1]))[0];return head+'Ô '+m.from+' vừa được giải phóng, mở đường cho '+desc(a)+' tấn công '+desc(b)+'.'+(hit.length?' Đồng thời '+pieces[at]+' nhắm vào '+desc(hit[0])+'.':'')}
 const actions=[]
 if(hit.length)actions.push('đánh '+text(hit.map(desc)))
 if(guard.length)actions.push('giữ '+text(guard.map(desc))+' đang bị tấn công')
 if(stopped.length&&!m.captured)actions.push('chặn đường tấn công vào '+desc(stopped[0]))
 if(central.length&&!central.some(x=>[...hit,...guard].some(p=>p.square===x)))actions.push('kiểm soát '+text(central))
 let unlocked=[]
 if(at==='p'){
  const own=ally.filter(p=>'bqr'.includes(p.type))
  for(const p of own){
   if(!prev.attackers(m.from,m.color).includes(p.square))continue
   const dx=Math.sign(m.from.charCodeAt(0)-p.square.charCodeAt(0)),dy=Math.sign(+m.from[1]-p.square[1])
   const next=String.fromCharCode(m.from.charCodeAt(0)+dx)+(+m.from[1]+dy)
   if(/^[a-h][1-8]$/.test(next)&&!g.get(next)&&g.attackers(next,m.color).includes(p.square))unlocked.push(label(p))
  }
  if(unlocked.length)actions.push('mở đường cho '+text(unlocked))
 }
 const under=prev.isAttacked(m.from,other)&&!g.isAttacked(sq,other)
 if(under&&!head&&at!=='p')actions.unshift('thoát khỏi đòn đánh trên '+m.from)
 if(actions.length)return head+who+' '+actions.slice(0,2).join(' và ')+'.'
 if(at==='p'){
  const next=+sq[1]+(m.color==='w'?1:-1)
  const fields=[-1,1].map(dx=>String.fromCharCode(sq.charCodeAt(0)+dx)+next).filter(x=>/^[a-h][1-8]$/.test(x))
  const to=sq[0]+next
  return head+who+' kiểm soát '+text(fields)+'. '+(g.get(to)?.color===other?'Tốt đối phương trên '+to+' bị chặn bước tiến.':'Nếu đối phương đặt quân lên đó, hãy kiểm tra khả năng đổi tốt trước khi tiến tiếp.')
 }
 if(at==='k')return head+side+' đưa vua khỏi '+m.from+'. '+(prev.getCastlingRights(m.color).k||prev.getCastlingRights(m.color).q?'Từ đây '+side+' mất quyền nhập thành.':'Vua ở '+sq+' có thể hỗ trợ các quân ở ô liền kề nếu ô đó an toàn.')
 if(at==='r'){
  const pawns=all.filter(p=>p.type==='p'&&p.square[0]===sq[0])
  return head+'Xe chuyển tới cột '+sq[0]+'. '+(!pawns.length?'Cột này không còn tốt, thuận lợi cho xe xâm nhập.':!pawns.some(p=>p.color===m.color)?'Không có tốt cùng bên cản xe trên cột này.':'Quan sát khi nào có thể đổi tốt trên cột này để mở đường cho xe.')
 }
 const spots=[]
 for(let r=3;r<=6;r++)for(let f of 'decfbgah'){
  const s=f+r
  if(!g.get(s)&&g.attackers(s,m.color).includes(sq)&&!prev.attackers(s,m.color).includes(m.from))spots.push(s)
 }
 return head+(spots.length?who+' nay kiểm soát thêm '+text(spots)+'. Hãy xét những ô này khi chọn đường phát triển cho đối thủ.':who+' rời '+m.from+'. '+(g.isAttacked(sq,other)?'Ô mới đang bị đối phương khống chế, cần tính cách ăn lại nếu xảy ra đổi quân.':'Ô mới nằm ngoài tầm tấn công hiện tại của đối phương.'))
}
