import queenIndex from './queen-index.json'
import {queenLessons,loadQueenLessons} from './resources'
import {forksReady,loadForks,loadPairs,pairs} from './resources'
import {available,pairAt,branchStory} from './pairs'
import {stopsFor,nearest,chooseRow,drillFor,frames,fromBoard,trapFrames,boardIndex} from './switch'
import trapNext from './trap-next.json'
import {moveIcon} from './move-icons.cjs'
import {extraTip} from './ideas'
import {assess,observations,labels,showScore,merit,infoURL,twicSample} from './engine'
import {weakMove,definitions,describe,responseText} from './verdict'
import {nextIdea,checkpoints,baseSize,addition,allMoves,analysisSize,analyze} from './transition'
import comparisons from './decisions.json'
import {pitfalls} from './pitfalls'
import online from './online.json'
import {updated} from './master.json'
import cases from './casebook.json'
import {reaction,road,milestones,part,chapters,topic,extendedMoves,spot,sourceAt,why,preview} from './tutor'
import {levels,queen,isQueen,groups,group,allowed,compare,position,index,paths,nodes,sample,bound,trapLevel,dataLink,resources} from './academy'
import {teaching} from './coaching'
import {Chess} from 'chess.js'
import {source,carved,grain,woodURL} from './wood'
import {landscape} from './art'
import {norm,vietnam,lines,families,sorted,explain,plan,sides,pieces} from './lessons'
import {traps,cont,legacy} from './practice.json'
import {Heart,Microscope,Plus,Copy,EyeOff,UserRound,BookOpen,Swords,Target,ChartNoAxesColumn,Search,Bookmark,ChevronRight,ChevronDown,ChevronLeft,ChevronsLeft,ChevronsRight,Play,Pause,Settings,Maximize,Minimize,ArrowDownUp,CircleHelp,Lightbulb,GitFork,GraduationCap,Grid2X2,X,Check,RotateCcw,Shuffle,ArrowRight,Eye,Flame,Star,Clock3,Brain,Shield,ArrowLeft,BookOpenCheck,Info,TriangleAlert,List,CheckCheck,MoveRight,PanelTopOpen,History,Route,ShieldCheck} from 'lucide'
const $=s=>document.querySelector(s)
const icon=(i,size=20)=>`<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${i.map(([tag,a])=>'<'+tag+' '+Object.entries(a).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')}</svg>`
const E=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(action,txt,cls='',title='',off=false)=>`<button data-a="${action}" class="${cls}" ${title?'title="'+E(title)+'" aria-label="'+E(title)+'"':''} ${off?'disabled':''}>${txt}</button>`
const ib=(a,i,label,cls='',size=21,off=false)=>btn(a,icon(i,size),'ib '+cls,label,off)
const num=n=>n.toLocaleString('vi-VN')
const dlg=$('dialog'),board=$('#board'),panel=$('#panel')
document.body.insertAdjacentHTML('afterbegin',source())
document.head.appendChild(document.createElement('style')).textContent='#board.theme1 .sq,.forkGrid.theme1 .sq{background-image:url('+woodURL+')}';
let returnTo=null
const key='Quandeptrai.1'
let mem={grading:true,book:[],log:{},coords:true,arrows:true,speed:1700,theme:1}
try{Object.assign(mem,JSON.parse(localStorage.getItem(key)||'{}'))}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(mem));return true}catch{toast('Trình duyệt chưa cho phép lưu tiến độ.')}}
let toastTime
function toast(s){clearTimeout(toastTime);$('#toast').textContent=s;$('#toast').className='visible';toastTime=setTimeout(()=>$('#toast').className='',2800)}
const notation=(i,m)=>(1+Math.floor(i/2))+(i%2?'...':'. ')+m
const pgn=ms=>ms.map((m,i)=>i%2?m:notation(i,m)).join(' ')
const countClassic=traps.filter(t=>t[4]).length
function trapName(t){
 let [i,n,ms,g,nm]=t
 return nm||(ms.at(-1).endsWith('#')?'Đòn chiếu hết':ms[n+1].includes('+')?'Chiếu phản công':ms[n+1].includes('x')?'Khai thác sơ hở':'Giành ưu thế')+' · '+notation(n,ms[n])+'?'
}
const puzzles=traps.map((t,j)=>{
 let l=lines[t[0]],sub=trapName(t)
 const special=queenIndex[j]
 return {...l,net:online.traps[j][1],i:j<27?'t'+j:'new'+j,tid:j,lv:trapLevel(j),score:60-trapLevel(j)*10+Math.log2(1+l.freq),sub,moves:t[2],trap:t,search:norm(l.search+' '+sub+' '+pgn(t[2])+(special?' thi quan doat hau bay hau '+special.piece+' '+special.motif+' '+sides[special.side]:''))}
})
const byId=k=>String(k).startsWith('new')?puzzles[+k.slice(3)]:String(k).startsWith('t')?(retired(k)?lines[legacy[+k.slice(1)]]:puzzles[+k.slice(1)]):lines[+k]
if(retired(mem.last)){mem.last=legacy[+String(mem.last).slice(1)];mem.at=0}
mem.book=[...new Set(mem.book.map(k=>retired(k)?String(byId(k)?.i):k).filter(k=>byId(k)))]
if(!mem.courseEdition){
 const changed=new Set(updated)
 if(changed.has(+mem.last)&&mem.at>lines[+mem.last].moves.length)mem.at=lines[+mem.last].moves.length
 for(const r of Object.values(mem.log))if(changed.has(+r.id)&&/^(long|spot|respond|judge)/.test(r.kind)){
  r.previousEdition={level:r.level,next:r.next};r.level=0;r.next=0
 }
 mem.courseEdition=3
}
const homeLine=lines.find(l=>l.name==='Italian Game: Giuoco Piano')
let l=byId(mem.last)??homeLine,moves=(mem.at>baseSize(l)?allMoves(l):extendedMoves(l)),pos=Math.min(mem.at??5,moves.length),tab='lesson',flip=queenIndex[l.tid]?.side==='b',game=new Chess(),last,selection=null,targets=[],hint=false,playing=null,bot=null,drill=null,feedback='',defending=false,pressed=null,anim=null
function rebuild(){
 pointerSquare=''
 game=new Chess();last=null
 moves.slice(0,pos).forEach(m=>last=game.move(m))
 selection=null;targets=[];hint=false
}
const trapsFor=f=>puzzles.filter(p=>p.family===f||f===queen&&isQueen(p)||f==='Scandinavian Defense'&&p.tid===19||f==='Budapest Defense'&&[15,22,71].includes(p.tid)||f==='Italian Game'&&p.tid===3||f==='Scandinavian Defense'&&p.trap[0]===240||f==='London System'&&p.trap[0]===4418||f==='Blackmar-Diemer Gambit'&&p.trap[0]===6863)
const trapList=()=>trapsFor(l.family).sort(compare('best'))
const inBook=id=>mem.book.includes(String(id))
function bookmark(id,cls=''){return ib('mark:'+id,Bookmark,inBook(id)?'Bỏ lưu':'Lưu bài',cls+(inBook(id)?' marked':''))}
let previousHeader=''
function header(){
 const active=lab?.study?3:drill?2:l.trap?1:0
 if(active===previousHeader)return
 previousHeader=active
 $('header').innerHTML=`<div class="top">${btn('library','<span class="avatar"></span><span>Quan<b>DepTrai</b></span>','brand','QuanDepTrai · Thư viện')}<nav>${[['library',BookOpen,'Khai cuộc'],['traps',Swords,'Bẫy khai cuộc'],['train',Target,'Luyện tập'],['research',Microscope,'Nghiên cứu'],['donate',Heart,'Donate']].map(([a,i,t],j)=>btn(a,icon(i)+'<span>'+t+'</span>',j===active?'active':'',a==='research'?'Nghiên cứu bàn cờ':'')).join('')}</nav><div class="actions">${btn('search',icon(Search,18)+'<span>Tìm khai cuộc...</span><kbd>/</kbd>','search','Tìm khai cuộc')}${ib('saved',Bookmark,'Đã lưu','saved')}${btn('profile','<span class="miniuser">'+icon(UserRound,20)+'</span>'+icon(ChevronDown,16),'profile','Hồ sơ và cài đặt')}</div></div>`
}
function crumbs(){
 if(lab?.study){
  $('#crumb').innerHTML='<div class="studyCrumb">'+icon(Microscope,21)+'<strong>Nghiên cứu bàn cờ</strong></div><div>'+btn('studyhide',icon(mem.quiet?Eye:EyeOff,17)+(mem.quiet?'Hiện gợi ý':'Ẩn gợi ý'),'studyToggle')+'<i></i>'+ib('settings',Settings,'Cài đặt bàn cờ','',20)+'</div>'
  return
 }
 $('#crumb').innerHTML=`<div>${btn(l.trap?'traps':'library',icon(Grid2X2,17)+(l.trap?'Kho bẫy':'Thư viện khai cuộc'))}${icon(ChevronRight,16)}${btn('family',E(l.title)+icon(ChevronDown,16),'family')}</div><div>${btn('courses',icon(Route,18)+'Lộ trình','pathbtn')}<i></i>${btn('help',icon(CircleHelp,18)+'<span>Hướng dẫn</span>','help','Hướng dẫn sử dụng')}<i></i>${ib('settings',Settings,'Cài đặt bàn cờ','',20)}</div>`
}
// Preserve the original line while experimenting with legal alternatives.
let lab=null,serial=0,jobTimer,judged=null,trial=null
const keyReview=ms=>ms.join(' ')
const titleGrade=(key,expanded=false)=>{
 const [label,vn,tint]=labels[key]
 return '<span style="--tint:'+tint+'" class="gradeFace">'+moveIcon(key)+'<b>'+label+'</b>'+(expanded?'<em>'+vn+'</em>':'')+'</span>'
}
function gradeMark(){
 $('.moveFlag')?.remove()
 if(!judged?.grade||selection||drill||!lab&&tab!=='lesson'||(!lab&&mem.grading===false))return
 if(judged.ms.length!==pos||last?.san!==judged.played.san)return
 const [label,vn,tint]=labels[judged.grade.rank]
 const cell=$('[data-s="'+last.to+'"]')
 if(cell)cell.insertAdjacentHTML('beforeend','<span class="moveFlag" aria-label="'+label+' · '+vn+'" style="--tint:'+tint+'" >'+moveIcon(judged.grade.rank)+'</span>')
}
function miniGrade(){
 if(!pos||mem.grading===false)return ''
 return btn('lab','<span class="thinking">•••</span>','gradeClick','Phân tích nước vừa đi với Stockfish')
}
function trapVerdict(r){
 if(!r?.played||!r.grade)return ''
 const tr=traps[spot(new Chess(r.played.before))]
 if(!tr)return ''
 const [,n,line,safe]=tr,played=r.played.san
 if(played===safe[0]&&weakMove(r.grade))return played+' tránh được đòn trong bài. Máy vẫn đánh giá '+r.alt[0].san+' cao hơn ở mức tính này.'
 if(played===line[n]&&!weakMove(r.grade))return 'Nhãn '+labels[r.grade.rank][0]+' phản ánh điểm của thế ngay sau '+played+'. Bẫy minh họa rủi ro khi đối thủ đáp '+line[n+1]+', chưa chắc đã thua ngay.'
 return ''
}
function trapContext(r,mini=false){
 const note=trapVerdict(r)
 if(!note)return ''
 return '<div class="trapContext">'+E(note)+(r.n===64000?' '+btn(mini?'labverify':'labdeep','Tính sâu '+icon(ArrowRight,14),'verifyDepth'):'')+'</div>'
}
function syncMini(){
 const el=$('.gradeClick')
 if(el&&judged?.grade){
  el.innerHTML=titleGrade(judged.grade.rank)
  for(const button of document.querySelectorAll('.lesson .strip .now,dialog .fullmoves .now')){
   if(button.querySelector('.moveIcon')?.dataset.grade===judged.grade.rank)continue
   button.querySelector('.moveIcon')?.remove()
   button.insertAdjacentHTML('beforeend',moveIcon(judged.grade.rank))
  }
  const coach=el.closest('.coach')
  coach?.querySelector('.trapContext')?.remove()
  coach?.insertAdjacentHTML('beforeend',trapContext(judged,true))
  el.title=el.ariaLabel=labels[judged.grade.rank][1]+' · Xem phân tích Stockfish'
 }
 gradeMark()
}
function clearAnalysis(){
 ++serial;clearTimeout(jobTimer);judged=null
 if(lab){clearTimeout(lab.response);lab.wait=false;lab.pending=false;lab.pick=0;lab.error=false}
}
function queueReview(){
 const stamp=++serial
 clearTimeout(jobTimer)
 if(drill){
  if(!drill.test&&trial&&mem.grading!==false)scorePractice(stamp)
  return
 }
 if(!lab&&(tab!=='lesson'||!pos||mem.grading===false))return
 const current=moves.slice(0,pos),n=lab?.nodes||64000
 if(judged&&judged.n===n&&keyReview(judged.ms)===keyReview(current)){
  if(!lab)syncMini()
  return
 }
 judged=null
 if(lab)lab.pending=true
 jobTimer=setTimeout(async()=>{
  if(stamp!==serial)return
  try{
   const r=await assess(current,n,()=>stamp===serial)
   if(stamp!==serial||drill)return
   judged=r
   if(lab){
    lab.pending=false;lab.error=false;lab.seen.set(keyReview(current),r)
    updateLab()
    if(lab.auto&&game.turn()!==lab.auto&&pos===moves.length&&r.candidates.length){
     lab.wait=true
     lab.response=setTimeout(()=>{if(stamp===serial&&lab?.auto){lab.wait=false;playEngine(0)}},1050)
    }
   }else syncMini()
  }catch{
   if(stamp!==serial)return
   if(lab){lab.pending=false;lab.auto=null;lab.error=true;updateLab()}
   else if($('.gradeClick'))$('.gradeClick').innerHTML='Chấm lại'
  }
 },lab?35:185)
}
function scorePractice(stamp){
 const sample=trial
 const show=r=>{
  const out=$('.trialGrade')
  if(!out||trial!==sample||!drill||drill.test)return
  const different=sample.different
  out.innerHTML='<div><b>'+E(r.played.san)+'</b>'+titleGrade(r.grade.rank)+'</div><p>'+E(different&&!weakMove(r.grade)?'Máy đánh giá nước này vẫn ổn. Thử nhớ nước trong bài để luyện đúng biến.':describe(r))+'</p>'
  if(trapVerdict(r))out.insertAdjacentHTML('beforeend','<p>'+E(trapVerdict(r))+'</p>')
  out.hidden=false
 }
 if(sample.result)return show(sample.result)
 jobTimer=setTimeout(async()=>{
  try{
   const result=await assess(sample.ms,64000,()=>stamp===serial)
   if(stamp===serial&&sample===trial){sample.result=result;show(result)}
  }catch{}
 },100)
}
// The research board shares the engine but owns a separate timeline, including branches.
// Compare two legal continuations. The candidate score always uses the side choosing.
let pairStudy
function whenLoaded(load, action){
 const boardAt=game, currentDialog=dlg.firstElementChild, wasOpen=dlg.open
 toast('Đang tải dữ liệu…')
 load().then(()=>{
  if(game===boardAt&&dlg.firstElementChild===currentDialog&&dlg.open===wasOpen){
   $('#toast').className=''
   action()
  }
 }).catch(()=>toast('Chưa tải được dữ liệu. Hãy thử lại.'))
}
function startPair(){
 if(!pairs){whenLoaded(loadPairs,startPair);return}
 const activeLab=!!lab
 if(activeLab){lab.auto=null;lab.wait=false;clearTimeout(lab.response);updateLab()}
 const base=activeLab?moves.slice():l.moves.slice()
 const anchors=activeLab?[{id:boardIndex(game),at:pos}]:l.route.map((id,at)=>({id,at})).filter(r=>available(r.id)).reverse()
 if(!anchors.length||!available(anchors[0].id)){toast('Thế này chưa có bài so hai nước.');return}
 pairStudy={base,anchors,activeLab}
 pairQuestion(0)
}
function pairQuestion(index){
 const ps=pairStudy
 const {id,at}=ps.anchors[index],g=new Chess()
 for(const san of ps.base.slice(0,at))g.move(san)
 const item=pairAt(id)
 const order=Math.random()<.5?[1,0]:[0,1]
 Object.assign(ps,{id,at,index,g,item,order,chosen:null,view:null,step:0,stories:item.choices.map(([,ms])=>branchStory(g.fen(),ms))})
 pairView()
}
const pairScore=x=>Math.abs(x)>29000?(x<0?'−':'')+'M'+(30000-Math.abs(x)):(x>0?'+':'')+(x/100).toFixed(2).replace('.',',')
function pairView(){
 const {id,index,at,anchors,g,item,order,chosen,view,base,step,stories,activeLab}=pairStudy
 const side=sides[g.turn()],revealed=chosen!=null
 const heading=at?'Sau '+notation(at-1,base[at-1]):'Thế ban đầu'
 const frame=revealed&&step?stories[view].frames[step-1]:null
 const lastMove=frame?frame.m:g.history({verbose:true}).at(-1)
 const board=frame?new Chess(frame.m.after):g
 const display='<div class="forkFig"><div class="forkGrid theme'+mem.theme+'" role="img" aria-label="'+E(frame?frame.m.san:heading)+'">'+squaresHTML(board,lastMove,true)+'</div></div>'
 const tabs=order.map(i=>{
  const [value,ms]=item.choices[i]
  const picked=i===view
  return btn('duopick:'+i,'<b>'+ms[0]+'</b>'+(revealed?'<small>'+pairScore(value)+(i===chosen?' · Bạn chọn':'')+'</small>':''),'switchTab '+(picked?'picked':''))
 }).join('')
 const best=item.choices[item.top][1][0]
 const verdict=item.close?'Hai nước có điểm gần nhau':chosen===item.top?'Bạn chọn đúng nước được ưu tiên':'Máy ưu tiên '+best
 const next=anchors.length>1?btn('duonext','Thế khác '+icon(ChevronRight,16),'chip'):''
 const header='<div class="forkHead"><b>'+heading+' · '+side+' đi</b>'+next+'</div>'
 const lesson=frame?frame.text:'Chạm vào nước đi bên dưới để xem từng lượt.'
 const summary=item.teaching||stories[view]?.result||lesson
 const detail=revealed?'<strong>'+verdict+'</strong><p>'+E(summary)+'</p>'+(frame&&lesson!==summary?'<p class="duoNote"><b>'+notation(at+step-1,lastMove.san)+'</b> · '+E(lesson)+'</p>':''):'<strong>Bạn chọn nước nào?</strong><p>Thử tính một nước đáp cho mỗi phương án. Chọn nước bạn muốn đi để so sánh hai nhánh.</p>'
 let rest=''
 if(revealed){
  const seq=item.choices[view][1]
  const strip=[btn('duostep:0','Đầu',step===0?'at':'')].concat(seq.map((m,k)=>btn('duostep:'+(k+1),notation(at+k,m),step===k+1?'at':''))).join('')
  rest='<div class="forkNav">'+ib('duostep:'+(step-1),ChevronLeft,'Lùi một lượt','',21,!step)+'<div class="forkStrip">'+strip+'</div>'+ib('duostep:'+(step+1),ChevronRight,'Tiến một lượt','',21,step===seq.length)+'</div>'+
  '<div class="forkSource">Điểm theo bên '+side+' · Stockfish 17.1 · '+num(item.budget)+' nút mỗi nước ứng viên. '+(item.close?'Chênh dưới 0,70. Không tính sai.':'Chỉ so hai nước này.')+'</div>'+
  '<div class="forkActions">'+btn('duoreset',icon(RotateCcw,16)+'Thử lại','soft')+btn('duolab',icon(Microscope,17)+'Nghiên cứu','primary','Mở nhánh này ở đúng nước đang xem')+'</div>'
 }
 const content='<div class="forkView duoView">'+header+'<div class="forkContent">'+display+'<div class="forkDetail">'+detail+'</div></div><div class="switchTabs">'+tabs+'</div>'+rest+'</div>'
 if(!dlg.open||!$('.duoView'))modal('Chọn nước',content)
 else $('.duoView').outerHTML=content
 const line=$('.duoView .forkStrip')
 if(line)line.scrollLeft=Math.max(0,line.querySelector('.at').offsetLeft-line.clientWidth*.42)
}
function pairHandler(a,b){
 if(a==='duo'){startPair();return true}
 if(!a.startsWith('duo')||!pairStudy||!$('.duoView'))return false
 const ps=pairStudy
 if(a==='duonext'){pairQuestion((ps.index+1)%ps.anchors.length);return true}
 if(a==='duoreset'){pairQuestion(ps.index);return true}
 if(a==='duopick'){
  if(ps.chosen==null)ps.chosen=+b
  ps.view=+b;ps.step=1
 }else if(a==='duostep'&&ps.view!=null)ps.step=Math.max(0,Math.min(+b,ps.item.choices[ps.view][1].length))
 else if(a==='duolab'&&ps.view!=null){
  const ms=ps.base.slice(0,ps.at).concat(ps.item.choices[ps.view][1])
  if(!lab?.study)research(true)
  changeStudy({ms,at:ps.at+ps.step})
  return true
 }else return false
 pairView();return true
}

function currentSequence(){
 if(drill)return {ms:moves.slice(0,pos),at:pos}
 return {ms:(lab||l.trap?moves:allMoves(l)).slice(),at:pos}
}
function validStudy(x){
 if(!x||!Array.isArray(x.ms)||!Number.isInteger(x.at)||x.at<0||x.at>x.ms.length)return false
 try{const b=new Chess();for(const san of x.ms)if(typeof san!=='string'||b.move(san,{strict:true}).san!==san)return false;return true}catch{return false}
}
function rememberStudy(){
 if(!lab?.study)return
 mem.study={ms:moves.slice(),at:pos,flip}
 save()
}
function stashStudy(toEnd=false){
 if((!lab?.study&&!lab?.free)||!moves.length)return
 saveVariation(moves.slice(),toEnd?moves.length:pos)
}
function saveVariation(ms,at){
 mem.variations=[{ms,at,flip},...(mem.variations||[]).filter(x=>keyReview(x.ms)!==keyReview(ms))].slice(0,12)
 return save()
}
function research(openHere=false){
 if(lab?.study){researchList();return}
 const origin=currentSequence(),inLab=!!lab,prior=mem.study
 if(drill){
  const item=l.trap?l:byId(l.i)
  load(item,Math.min(pos,baseSize(item)))
 }
 if(!lab)enterLab([])
 lab.study=true
 lab.source=origin
 if(openHere||inLab){
  if(validStudy(prior)&&prior.ms.length&&keyReview(prior.ms)!==keyReview(origin.ms)){
   mem.variations=[prior,...(mem.variations||[]).filter(x=>keyReview(x.ms)!==keyReview(prior.ms))].slice(0,12)
  }
  changeStudy(origin,false)
 }else if(validStudy(prior))changeStudy(prior,false)
 else changeStudy({ms:[],at:0,flip:false},false)
}
function changeStudy(item,stash=true){
 if(!validStudy(item)){toast('Không thể đọc dãy nước đi này.');return}
 if(stash)stashStudy()
 close();lab.compare=null;lab.auto=null;lab.pick=0
 moves=item.ms.slice();flip=item.flip??flip
 visitLab(item.at);window.scrollTo(0,0)
}
function studyTools(){
 return '<div class="researchTools">'+btn('studynew',icon(Plus,17)+'Ván mới','chip')+btn('studyfrom',icon(PanelTopOpen,16)+'Từ ván hiện tại','chip','Lấy danh sách nước đi từ bàn trước khi mở Nghiên cứu')+btn('studylist',icon(List,16)+'Danh sách','chip','Danh sách nước đi và các nhánh')+'</div>'
}
function studyMoves(seq,active,action){
 const options=seq.map((m,i)=>{
  const k=keyReview(seq.slice(0,i+1)),label=lab?.seen.get(k)?.grade?.rank
  return (i%2?'':'<small>'+(1+i/2)+'.</small>')+btn(action+':'+(i+1),E(m)+(label?moveIcon(label):''),'studyMove '+(active===i+1?'current':''))
 }).join('')
 return '<div class="studyMoves">'+options+'</div>'
}
function researchList(from=false){
 lab.auto=null;lab.wait=false;clearTimeout(lab.response);updateLab()
 const {ms,at}=from?lab.source:currentSequence()
 const tail=(mem.variations||[]).map((x,i)=>({x,i})).filter(({x})=>keyReview(x.ms)!==keyReview(ms))
 const history=tail.length?'<h3>Các nhánh gần đây</h3><div class="studyHistory">'+tail.map(({x,i})=>btn('studypast:'+i,'<span><b>'+E(pgn(x.ms).slice(-68))+'</b><small>'+x.at+' / '+x.ms.length+' lượt</small></span>'+icon(ChevronRight,16),'route')).join('')+'</div>':''
 const meta=at?'Sau '+notation(at-1,ms[at-1]):'Thế xuất phát'
 const intro='<div class="studyMeta"><b>'+meta+'</b><small>'+at+' / '+ms.length+' lượt</small></div>'
 const buttons=from?'<div class="choices studyOptions">'+btn('studycut:'+at,'Đến đây · '+at,'primary','Chỉ lấy các nước tới vị trí đang xem')+btn('studyfull','Cả dãy · '+ms.length,'soft','Giữ toàn bộ danh sách và mở ở nước đang xem')+'</div>':'<div class="choices studyOptions">'+btn('studyappend',icon(Plus,16)+'Thêm nước','primary')+btn('labinput','Nhập PGN','soft')+'</div>'
 const tools=from?'':'<div class="choices studyOptions">'+btn('studyscan',icon(ChartNoAxesColumn,17)+'Chấm cả ván','soft','',!ms.length)+btn('studycopy',icon(Copy,16)+'Sao chép PGN','soft','',!ms.length)+'</div>'
 modal(from?'Từ ván hiện tại':'Danh sách nước đi',intro+buttons+tools+'<p class="muted">'+(from?'Chọn một nước bất kỳ để lấy từ đầu ván đến nước đó. Bài học gốc vẫn được giữ nguyên.':ms.length?'Chạm một nước để trở lại thế đó. Đi nước khác để tách nhánh.':'Hãy đi quân trên bàn hoặc nhập dãy nước.')+'</p>'+studyMoves(ms,at,from?'studycut':'studygoto')+(from?'':history))
 const selected=$('.studyMove.current')
 if(selected)selected.parentElement.scrollTop=Math.max(0,selected.offsetTop-selected.parentElement.clientHeight*.42)
}
function studyAppend(){
 const tag=pos?notation(pos-1,moves[pos-1]):'thế xuất phát'
 const example=game.moves().slice(0,1)[0]
 modal('Thêm nước đi','<p>Tiếp tục từ <b>'+tag+'</b>. Đến lượt '+sides[game.turn()]+'.</p><textarea id="studyInput" spellcheck="false" rows="3" aria-label="Các nước tiếp theo" placeholder="'+(example?'Ví dụ '+example:'Ván đã kết thúc')+'"></textarea><p id="studyError" role="alert"></p>'+btn('studyadd','Thêm vào bàn','primary','',game.isGameOver())+'<p class="muted">Dùng ký hiệu quốc tế như Nf3 hoặc tọa độ như g1f3. Có thể nhập nhiều nước, cách nhau bằng dấu cách. Nếu đi từ giữa ván, nhánh trước được giữ trong Danh sách.</p>')
 $('#studyInput').focus()
}
function addStudyMoves(){
 const raw=$('#studyInput').value.trim()
 const parts=raw.replace(/\d+\.(?:\.\.)?/g,' ').replace(/\.{2,}/g,' ').trim().split(/\s+/).filter(Boolean)
 const g=new Chess()
 for(const m of moves.slice(0,pos))g.move(m)
 if(!parts.length){$('#studyError').textContent='Hãy nhập ít nhất một nước.';return}
 for(const s of parts){
  try{
   if(g.isGameOver())throw Error()
   g.move(s.replace(/0/g,'O'))
  }catch{$('#studyError').textContent='Không thể đi '+s+' ở lượt '+(g.history().length+1)+'. Dãy nước cũ vẫn được giữ.';return}
 }
 const ms=g.history()
 changeStudy({ms,at:ms.length},pos<moves.length)
}
function handleResearch(a,b){
 if(a==='research'||a==='studyhere'){research(a==='studyhere');return true}
 if(!lab?.study)return false
 if(a==='studynew')changeStudy({ms:[],at:0,flip:false})
 else if(a==='studylist'||a==='studyfrom')researchList(a==='studyfrom')
 else if(a==='studyfull')changeStudy(lab.source)
 else if(a==='studycut')changeStudy({ms:lab.source.ms.slice(0,+b),at:+b})
 else if(a==='studypast')changeStudy(mem.variations[+b])
 else if(a==='studygoto'){close();lab.auto=null;visitLab(+b)}
 else if(a==='studyappend')studyAppend()
 else if(a==='studyadd')addStudyMoves()
 else if(a==='studyscan'){labFile();importGame(true)}
 else if(a==='studycopy'){
  const text=pgn(moves)
  navigator.clipboard?.writeText(text).then(()=>{$('.studyMeta b').textContent='Đã sao chép PGN'}).catch(()=>{labFile();$('#labPgn').select()})
  if(!navigator.clipboard){labFile();$('#labPgn').select()}
 }
 else if(a==='studyhide'){mem.quiet=!mem.quiet;save();crumbs();updateLab()}
 else return false
 return true
}

// Keep the actual sequence, even when another move order leads to a known position.
function matchingOpening(){
 if(!pos)return null
 const entries=index.get(position(game))
 if(!entries)return null
 const level=preferences().level
 let best=null
 for(const [i,j] of entries){
  const a=lines[i]
  const exact=j===pos&&a.moves.slice(0,j).every((m,k)=>moves[k]===m)
  const score=a.score+(allowed(a,level)?35:0)+(a.moves.length===j?120:0)
  if(!best||(exact&&!best.exact)||(exact===best.exact&&score>best.score))best={a,j,exact,score}
 }
 return best
}
function tryBranch(seq=moves.slice(0,pos)){
 if(lab||bot||drill?.test||drill?.done||drill?.reading)return
 enterLab(seq,true)
}
function freePanel(){
 if(!lab.free||lab.study)return ''
 const {origin:o,match}=lab
 const base=o.moves[o.pos]||(!o.l.trap&&!o.paused&&o.pos===baseSize(o.l)?addition(o.l)[0]:null)
 const samePrefix=pos>=o.pos&&o.moves.slice(0,o.pos).every((s,i)=>moves[i]===s)
 const choice=samePrefix&&pos>o.pos?moves[o.pos]:null
 const title=choice&&base&&choice!==base?'Bạn đi '+notation(o.pos,choice)+' · Bài gốc '+base:
  samePrefix&&base?'Đi tự do · Bài gốc '+notation(o.pos,base):'Đi tự do'
 const name=match?match.a.title+(match.j===match.a.moves.length&&match.a.sub!=='Thế cờ cơ bản'?' · '+match.a.sub:''):''
 return '<div class="freePanel"><div><strong>'+icon(GitFork,15)+E(title)+'</strong>'+
 btn('keepbranch',icon(Bookmark,14)+'Lưu nhánh','chip','Lưu vào Nghiên cứu → Danh sách',!pos)+'</div>'+
 (match?btn('followbranch',(match.exact?'':'Chuyển vị · ')+E(name)+icon(ChevronRight,15),'knownLine','Mở bài học tương ứng · '+name):
 '<small>'+(pos?'Ngoài thư viện. Bạn có thể tiếp tục đi cho cả hai bên.':'Đi nước mở đầu bất kỳ trên bàn cờ.')+'</small>')+'</div>'
}
function enterLab(seq=null,free=false){
 if(drill&&!free)return
 const paused=drill?{drill,trial,feedback,hint}:null
 if(paused){drill=null;trial=null;feedback='';hint=false}
 close();pause();document.body.classList.remove('zoom')
 if(!lab){
  lab={origin:{l,moves,pos,flip,defending,returnTo,paused},nodes:64000,seen:new Map(),pick:0,auto:null,original:moves.slice(0,pos)}
 }
 lab.free=free
 if(lab.study&&seq)stashStudy()
 const arr=seq||moves.slice(0,pos)
 lab.compare=null;lab.auto=null;tab='lab';moves=arr.slice();defending=false
 visitLab(moves.length)
 window.scrollTo(0,0)
}
function leaveLab(which='lesson'){
 if(!lab)return
 close();clearAnalysis()
 const o=lab.origin
 l=o.l;moves=o.moves;pos=o.pos;flip=o.flip;defending=o.defending;returnTo=o.returnTo
 if(o.paused){
  drill=o.paused.drill;trial=o.paused.trial;feedback=o.paused.feedback;hint=o.paused.hint
 }
 lab=null;tab=which;rebuild();render()
}
function visitLab(n,move=null){
 clearAnalysis()
 pos=Math.min(moves.length,Math.max(0,n))
 rebuild();anim=move;rememberStudy()
 lab.match=lab.free&&!lab.study?matchingOpening():null
 judged=lab.seen.get(keyReview(moves.slice(0,pos)))||null
 if(judged?.n!==lab.nodes||lab.auto)judged=null
 lab.pending=!judged
 render()
}
function playLabMove(m){
 if(!m||game.isGameOver())return
 if((lab.study||lab.free)&&moves[pos]===m.san&&!lab.auto)return visitLab(pos+1,m)
 if(pos<moves.length)stashStudy(true)
 moves=moves.slice(0,pos).concat(m.san)
 visitLab(moves.length,m)
}
function playEngine(pick=0){
 if(!lab)return
 const m=judged?.candidates[pick]?.line[0]
 if(m)playLabMove(m)
}
function updateLab(){
 if(!lab)return
 const wrap=$('.labBody')
 const scroll=wrap?.scrollTop||0
 panel.innerHTML=labView()
 $('.labBody').scrollTop=scroll
 draw();controls()
 scrollLab()
}
addEventListener('resize',()=>{if(lab)scrollLab()})
function scrollLab(){
 const bar=$('.labStrip')
 if(bar)bar.scrollLeft=bar.scrollWidth-bar.clientWidth>0&&bar.querySelector('.at')?Math.max(0,bar.querySelector('.at').offsetLeft-bar.clientWidth*.68):0
}
function labControls(){
 const hidden=lab.study&&mem.quiet
 return ib('flip',ArrowDownUp,'Đảo bàn cờ (F)','',21)+'<div>'+ib('labstep:0',ChevronsLeft,'Đầu ván','',24,!pos)+ib('labstep:'+(pos-1),ChevronLeft,'Lùi một lượt','',26,!pos)+(hidden?ib('studylist',List,'Danh sách nước đi','play',19):ib('labhint',Lightbulb,'Thử nước gợi ý','play',19,!judged?.candidates.length))+ib('labstep:'+(pos+1),ChevronRight,'Tiến một lượt','',26,pos>=moves.length)+ib('labstep:'+moves.length,ChevronsRight,'Cuối ván','',24,pos>=moves.length)+'</div>'+ib('zoom',document.body.classList.contains('zoom')?Minimize:Maximize,'Phóng to hoặc thu nhỏ','',20)
}
function labStrip(){
 return '<div class="labStrip">'+(moves.length?moves.map((m,j)=>{
  const done=lab.seen.get(keyReview(moves.slice(0,j+1)))?.grade
  return (j%2?'':'<small>'+(1+j/2)+'.</small>')+btn('labstep:'+(j+1),E(m)+(done?moveIcon(done.rank):''),j===pos-1?'at':'')
 }).join(''):'<small>Đi một nước trên bàn cờ để bắt đầu.</small>')+'</div>'
}
function labGuide(){
 modal('Cách chấm nước', '<article><p>Stockfish 19 Lite chạy ngay trên thiết bị. Trang dùng ba phương án ở mỗi thế nếu máy tìm đủ, với giới hạn '+num(lab?.nodes||64000)+' nút mỗi thế. Điểm dương nghiêng về Trắng, điểm âm nghiêng về Đen. M2 nghĩa là có chuỗi chiếu hết trong hai nước của bên tấn công.</p><p>Hình minh họa lấy từ '+citation('Chess.com · Move Classifications','https://www.chess.com/article/view/chess-com-brand-resources#Classifications')+'. QuanDepTrai tự tính các nhãn từ điểm Stockfish. Kết quả có thể khác Chess.com. Điểm của bên vừa đi được đổi theo công thức 1 / (1 + exp(−0,0037 × centipawn)). Trang so sánh trước và sau nước đi. Đây là thang quy đổi cố định, không dự báo xác suất thắng của bạn. Các nhãn đặc biệt có thể thay thế nhãn theo mức giảm. '+citation('Tiêu chí Chess.com để tham khảo',infoURL)+'.</p>'+Object.keys(labels).map(k=>'<div class="legendGrade">'+titleGrade(k,true)+'<p>'+E(definitions[k])+'</p></div>').join('')+'<h3>Dữ liệu và giới hạn</h3><p>Mẫu mới gồm '+num(twicSample)+' ván giải từ '+citation('TWIC 1612–1635','https://theweekinchess.com/twic')+'. Số đếm tính đến khi chuỗi rời các đường đã lập chỉ mục, tối đa 42 lượt. Mỗi ván chỉ tính một lần cho mỗi thế. Chỉ hiện nước có từ 3 ván trong mẫu. Đánh giá hữu hạn có thể thay đổi khi tính sâu. Chỉ sử dụng để học và phân tích sau ván.</p><p>'+citation('Mã nguồn Stockfish.js 19.0.1 · GPLv3','https://github.com/nmrugg/stockfish.js/tree/v19.0.1')+'</p></article>'+btn('close','Đã hiểu','primary'))
}
// Match by board, side, castling and en-passant rights, including transpositions.
function trapMatch(){
 if(game.isGameOver()&&!last)return
 const id=spot(game)
 if(id!=null&&!game.isGameOver())return {id,start:pos}
 if(last){
  const j=spot(new Chess(last.before))
  if(j!=null&&traps[j][2][traps[j][1]]===last.san)return {id:j,start:pos-1,caught:true}
 }
}
function labDanger(){
 const match=trapMatch()
 if(!match)return ''
 const {id,caught}=match,[,n,line,safe,name,note,avoid]=traps[id]
 return '<aside class="labDanger"><b>'+icon(TriangleAlert,17)+E(name)+'</b><p>'+E(caught?note:'Nếu đi '+line[n]+', đối thủ có '+line[n+1]+'. '+avoid)+'</p><div>'+btn('labtrap:bad',icon(Swords,15)+'Xem '+line[n]+'?','chip')+btn('labtrap:safe',icon(ShieldCheck,15)+'Tránh · '+safe[0],'chip')+'</div></aside>'
}
function exploreTrap(safe){
 const match=trapMatch()
 if(!match)return
 const {start,id}=match,[,n,line,avoid]=traps[id]
 if(!lab.compare)lab.compare={ms:moves.slice(),at:pos}
 const tail=(safe?avoid:line.slice(n)).concat(trapNext[id][safe?1:0])
 moves=moves.slice(0,start).concat(tail)
 lab.auto=null;visitLab(start+(safe?1:2))
}
function labView(){
 const r=judged,side=game.turn(),chosen=r?.candidates[lab.pick],first=chosen?.line[0]
 const rating=r?showScore(r.after.best,side):'…',old=r?.grade?showScore(r.before.best,last.color):''
 const head='<div class="labTop">'+btn('labout',icon(ArrowLeft,18)+(lab.origin.paused?'Bài tập':lab.free?'Biến gốc':'Bài học'),'backLab')+'<b>'+icon(ChartNoAxesColumn,18)+'Stockfish 19 Lite</b><div class="labTools">'+btn('labinput',icon(List,16)+'PGN','chip pgnAccess','Nhập biên bản hoặc xem lại từng nước')+ib('labhelp',CircleHelp,'Tiêu chí chấm điểm','',19)+'</div></div>'
 const score=r?'<div class="scoreLine"><span>'+(r.grade?'<b>'+notation(pos-1,last.san)+'</b>'+titleGrade(r.grade.rank):'<b>Thế xuất phát</b>')+'</span>'+btn('labhelp',(old?'<small>'+old+'</small>'+icon(ArrowRight,14):'')+'<b>'+rating+'</b>','evalNumber','Đánh giá theo phía Trắng')+'</div>':''
 const evalbar=r?'<div class="evalScale"><div style="width:'+Math.max(1,Math.min(99,100*merit((side==='w'?1:-1)*r.after.best.cp)))+'%"></div></div>':''
 const tryAgain=r?.grade&&!r.grade.same&&r.alt.length&&!lab.auto
 const note=r?'<div class="reviewNote"><p>'+E(describe(r))+(extraTip(r.played)?' '+citation('Bài liên quan','https://www.chess.com/'+extraTip(r.played)[1]):'')+'</p>'+trapContext(r)+(tryAgain?btn('replaceMove',icon(RotateCcw,15)+'Thử '+r.alt[0].san+' thay cho '+last.san,'tryInstead'):'')+'</div>':''
 const best=r?.candidates.length?'<section class="recommend"><div class="recTitle"><b>'+sides[side]+' đi tiếp</b><small>Độ sâu '+r.after.best.depth+'</small></div><div class="engineOptions">'+r.candidates.map(({line,...x},i)=>btn('pickline:'+i,'<b>'+E(line[0].san)+'</b><small>'+showScore(x,side)+'</small>','optLine '+(i===lab.pick?'chosen':''))).join('')+'</div><p>'+E(responseText(r,lab.pick))+'</p><div class="previewLine">'+chosen.line.slice(0,8).map((m,i)=>btn('lineTo:'+i,notation(pos+i,m.san),'pvStep','Đi đến '+notation(pos+i,m.san))).join('')+'</div></section>':''
 const [total,opts]=observations(game)
 const played=r&&!r.after.end&&opts.length?'<section class="twicBox">'+((!forksReady()||fromBoard(game,pos))?btn('labforks',icon(GitFork,15)+'Xem biến','switchBtn'):'')+'<b>Trong '+num(total)+' ván giải tới đây</b><div>'+opts.slice(0,5).map(([m,count],i)=>btn('sampleMove:'+i,E(m)+' <small>'+num(count)+'</small>','chip')).join('')+'</div></section>':''
 const busy=lab.error?'<div class="busy">Stockfish chưa chạy được trên trình duyệt này. '+btn('recalc','Thử lại','soft')+'</div>':'<div class="busy" role="status"><i></i> Stockfish đang tính…</div>'
 const levels='<div class="labModes">'+btn('labauto',icon(Brain,16)+(lab.auto?'Máy cầm '+sides[lab.auto==='w'?'b':'w']:'Máy tự đáp'),'chip '+(lab.auto?'picked':''),lab.free&&!lab.study&&pos>lab.origin.pos?'Máy đáp nước vừa đi và tiếp tục cầm bên đó':'Bạn đi trước, máy đáp bằng nước đề xuất',game.isGameOver()&&!lab.auto)+btn('labdeep',icon(ChartNoAxesColumn,16)+'Tính sâu','chip '+(lab.nodes>64000?'picked':''),'Đổi giữa 64.000 và 400.000 nút mỗi thế')+(lab.study&&(!pairs&&position(game)!=null||available(boardIndex(game)))&&!game.isGameOver()?btn('duo','So hai nước','chip'):'')+'</div>'
 const foot='<div class="labFoot">'+btn('labstep:'+(pos-1),icon(RotateCcw,17)+'Đi lại','soft','Lùi một lượt',!pos)+btn(r?.after.end?'labstep:0':'labhint',r?.after.end?'Về đầu':lab.auto?'Tắt máy đáp':first?'Đi '+first.san+' '+icon(ArrowRight,18):'Chờ gợi ý','primary','',!first&&!r?.after.end&&!lab.auto)+'</div>'
 const restore=lab.compare?btn('labback',icon(ArrowLeft,15)+'Trở lại ván đang xem','backGame'):''
 const hidden=lab.study&&mem.quiet
 const footer=hidden?'<div class="labFoot">'+btn('labstep:'+(pos-1),icon(RotateCcw,17)+'Đi lại','soft','',!pos)+btn('studyhide',icon(Eye,17)+'Xem gợi ý','primary')+'</div>':foot
 return head+(lab.study?studyTools():'')+labStrip()+restore+'<div class="labBody">'+freePanel()+refusalNote()+(r?score+evalbar+(lab.study?levels:'')+(hidden?'<p class="quietPlay">'+(game.isGameOver()?'Ván đã kết thúc.':('Lượt '+sides[side]+'. Bạn có thể tự đi cả hai bên hoặc bật Máy tự đáp.'))+'</p>':note+labDanger()+best):busy)+(!lab.study||!r?levels:'')+(hidden?'':played)+'<p class="labCaption">'+(lab.study?'Tự lưu trên thiết bị này. Mở Danh sách để thêm nước hoặc đổi nhánh.':'Chạm nước gợi ý để xem hướng đi. Đi quân bất kỳ để thử nhánh khác.')+'</p></div>'+footer
}
let reviewPass=0
function labFile(){
 if(!lab)return
 lab.auto=null;clearTimeout(lab.response);lab.wait=false;updateLab()
 const prev=mem.lastAnalysis
 modal('Phân tích ván cờ','<p>Nhập PGN hoặc dãy nước từ thế xuất phát. Dùng ký hiệu quốc tế, ví dụ 1. e4 e5 2. Nf3 Nc6.</p><div class="examplePgn"><span>Thử mẫu</span>'+btn('pgntip:1',moveIcon('brilliant')+'Thí mã','chip')+btn('pgntip:20',moveIcon('blunder')+'Hở vua','chip')+'</div><textarea id="labPgn" spellcheck="false" rows="5" aria-label="Dãy nước hoặc PGN">'+E(pgn(moves))+'</textarea><p id="pgnError" role="alert"></p><div class="choices">'+btn('labread','Mở trên bàn','primary')+btn('laball','Chấm từng nước','soft')+'</div><div class="choices">'+btn('labnew','Ván mới','soft')+btn('labstore','Lưu dãy nước','soft','',!moves.length)+(prev?.length?btn('labrestore','Mở đã lưu','soft'):'')+'</div><div id="gradedGame"></div>')
}
async function importGame(all){
 const b=new Chess()
 try{
  const raw=$('#labPgn').value.trim()
  if(!raw||/\[FEN |\[SetUp\s+"1"/i.test(raw))throw Error()
  b.loadPgn(raw)
  if(!b.history().length)throw Error()
 }catch{$('#pgnError').textContent='Chưa đọc được biên bản. Kiểm tra từng nước, dùng N cho mã và O-O khi nhập thành. Hãy bắt đầu từ thế xuất phát.';return}
 const ms=b.history()
 if(!all){enterLab(ms);return}
 const request=++reviewPass,root=$('#gradedGame'),chosen=lab
 $('#pgnError').textContent=''
 const box=$('#labPgn')
 box.disabled=true
 const used=lab.seen
 const count={},timeline=[]
 root.innerHTML='<div class="scanStatus"></div><progress class="scanTrack" max="'+ms.length+'" value="0"></progress><div class="scanList"></div>'
 const status=$('.scanStatus'),list=$('.scanList'),bar=$('.scanTrack')
 lab.batch=ms
 const active=()=>dlg.open&&root.isConnected&&request===reviewPass&&lab===chosen
 for(let j=0;j<ms.length;j++){
  if(!active())return
  status.textContent='Đang chấm lượt '+(j+1)+' / '+ms.length+' · Đóng để dừng'
  let r
  try{r=await assess(ms.slice(0,j+1),64000,active)}catch{if(active()){status.textContent='Máy tạm ngừng. Chọn Chấm từng nước để thử lại.';box.disabled=false}return}
  if(!active())return
  if(!r.grade)continue
  const rank=r.grade.rank;count[rank]=(count[rank]||0)+1
  used.set(keyReview(r.ms),r)
  bar.value=j+1;timeline.push(r)
  list.insertAdjacentHTML('beforeend',btn('graded:'+j,'<b>'+notation(j,ms[j])+'</b>'+titleGrade(rank)+'<small>'+showScore(r.after.best,r.g.turn())+'</small>'+icon(ChevronRight,15),'scanRow'))
 }
 if(active()){
  box.disabled=false
  const errors=timeline.filter(x=>weakMove(x.grade)).length
  status.textContent='Đã chấm '+ms.length+' lượt · '+errors+' lượt cần xem lại'
  list.insertAdjacentHTML('beforebegin','<div class="scanTags">'+btn('scanpick:all','Tất cả','chip picked')+Object.entries(count).map(([k,n])=>btn('scanpick:'+k,moveIcon(k)+labels[k][0]+' · '+n,'chip')).join('')+'</div>')
  lab.batchGrades=timeline.map(x=>x.grade.rank)
 }
}
function handleLab(a,b){
 if(!lab)return false
 const navigate=n=>{lab.auto=null;visitLab(n)}
 if(a==='labout'||a==='lesson'||a==='variants'||a==='near'){leaveLab(a==='labout'?'lesson':a);return true}
 if(a==='followbranch'&&lab.match){
  const {a:line,j}=lab.match,orientation=flip
  load(line,j);flip=orientation;draw();return true
 }
 if(a==='keepbranch'&&lab.free&&pos){
  if(saveVariation(moves.slice(0,pos),pos))toast('Đã lưu nhánh trong Nghiên cứu → Danh sách.')
  return true
 }
 if(a==='labnew'){enterLab([]);return true}
 if(a==='labrestore'){enterLab(mem.lastAnalysis);return true}
 if(a==='labstore'){mem.lastAnalysis=moves.slice();save();$('#pgnError').textContent='Đã lưu dãy nước đang có trên bàn vào trình duyệt này.';return true}
 if(a==='pgntip'){
  const [,n,seq]=traps[+b]
  const box=$('#labPgn')
  if(box&&!box.disabled){
   box.value=pgn(seq.slice(0,n+(+b===1?2:1)))
   $('#pgnError').textContent='';$('#gradedGame').innerHTML=''
  }
  return true
 }
 if(a==='labread'||a==='laball'){importGame(a==='laball');return true}
 if(a==='labtrap'){exploreTrap(b==='safe');return true}
 if(a==='labback'&&lab.compare){const saved=lab.compare;lab.compare=null;moves=saved.ms;navigate(saved.at);return true}
 if(a==='graded'){stashStudy();close();lab.compare=null;lab.nodes=64000;moves=lab.batch.slice();navigate(+b+1);return true}
 if(a==='scanpick'){
  dlg.querySelectorAll('.scanTags button').forEach(el=>el.classList.toggle('picked',el.dataset.a==='scanpick:'+b))
  dlg.querySelectorAll('.scanRow').forEach((el,i)=>el.hidden=b!=='all'&&lab.batchGrades[i]!==b)
  return true
 }
 if(a==='labhelp'){labGuide();return true}
 if(a==='labinput'){labFile();return true}
 if(a==='labstep'){navigate(+b);return true}
 if(a==='labauto'){
  if(!lab.auto&&pos!==moves.length){stashStudy();moves=moves.slice(0,pos);rememberStudy()}
  if(!lab.auto&&lab.free&&!lab.study&&pos>lab.origin.pos){
   lab.auto=last.color;visitLab(pos);return true
  }
  lab.auto=lab.auto?null:game.turn();clearTimeout(lab.response);lab.wait=false;updateLab();return true
 }
 if(a==='labhint'){
  if(lab.auto){lab.auto=null;clearTimeout(lab.response);lab.wait=false;updateLab()}
  else playEngine(lab.pick)
  return true
 }
 if(a==='labdeep'||a==='recalc'){
  if(a==='labdeep')lab.nodes=lab.nodes===64000?400000:64000
  lab.auto=null;visitLab(pos);return true
 }
 if(a==='pickline'){lab.pick=+b;updateLab();return true}
 if(a==='lineTo'){
  const seq=judged?.candidates[lab.pick]?.line
  if(seq){if(pos<moves.length)stashStudy(true);moves=moves.slice(0,pos).concat(seq.map(m=>m.san));navigate(pos+1+Number(b))}
  return true
 }
 if(a==='replaceMove'){
  const m=judged?.alt[0]
  if(m&&pos){stashStudy();moves=moves.slice(0,pos-1).concat(m.san);navigate(pos)}
  return true
 }
 if(a==='sampleMove'){
  const san=observations(game)[1][+b]?.[0]
  if(san){const m=game.move(san);game.undo();lab.auto=null;playLabMove(m)}
  return true
 }
 if(['prev','next','first','end','play'].includes(a)){
  if(a==='play'){if(!lab.study||!mem.quiet)playEngine(lab.pick)}
  else navigate(({first:0,prev:pos-1,next:pos+1,end:moves.length})[a])
  return true
 }
 if(['train','start','random','blind','review','repeat','guide','focus','find','respond','judge','seek','incident','learn','resume','practical','alternative'].includes(a))leaveLab()
 return false
}

function point(s){
 let x=s.charCodeAt(0)-97,y=8-Number(s[1])
 return flip?[7-x,7-y]:[x,y]
}
function arrow(a,b){
 let [x,y]=point(a),[u,v]=point(b),dx=(u-x)*100,dy=(v-y)*100,d=Math.hypot(dx,dy)
 return `<svg class="arrow" viewBox="0 0 800 800"><path transform="translate(${x*100+50},${y*100+50}) rotate(${Math.atan2(dy,dx)*180/Math.PI})" d="M29 -8H${d-48}V-27L${d-6} 0L${d-48} 27V8H29Z"/></svg>`
}
let pointerSquare=''
function withSquares(text){
 return E(text).replace(/[a-h][1-8](?!\d)/g,s=>btn('pin:'+s,s,'sqref','Đánh dấu ô '+s+' trên bàn cờ'))
}
function visualize(){
 if(selection||drill)return ''
 if(lab){
  if(lab.study&&mem.quiet)return ''
  const m=judged?.candidates[lab.pick]?.line?.[0]
  return m&&mem.arrows?arrow(m.from,m.to).replace('class="arrow"','class="arrow engineArrow"'):''
 }
 if(queenIndex[l.tid]&&mem.arrows&&!pointerSquare&&pos<moves.length){
  const next=expected()
  if(next)return arrow(next.from,next.to)
 }
 const from=last?.to,color=last?.color
 const targets=pointerSquare?[pointerSquare]:last&&mem.arrows?lessonText().match(/[a-h][1-8](?!\d)/g)||[]:[]
 if(!targets.length)return ''
 const t=targets.find(s=>s!==from&&from&&(pointerSquare||s!==last.from)&&game.attackers(s,color).includes(from))
 const marker=pointerSquare||t
 if(!marker)return ''
 const type=game.get(marker)?.color===color?'guard':game.get(marker)?'hit':'space'
 let html=''
 if(pointerSquare){
  const [x,y]=point(marker)
  html=type==='hit'?'<svg class="arrow ring hit" viewBox="0 0 800 800"><rect x="'+(x*100+6)+'" y="'+(y*100+6)+'" width="88" height="88" rx="14"/></svg>':'<svg class="arrow" viewBox="0 0 800 800"><circle cx="'+(x*100+50)+'" cy="'+(y*100+50)+'" r="43" fill="#ffb234" opacity=".42"/></svg>'
 }
 if(t&&mem.arrows)html+=arrow(from,t).replace('class="arrow"','class="arrow '+type+'"')
 return html
}
function expected(){const target=moves[pos]||(!drill&&!l.trap&&pos===baseSize(l)?addition(l)[0]:null);return target?game.moves({verbose:true}).find(a=>a.san===target):null}
function squaresHTML(game,last,preview=false,split=false){
 const squares=[]
 const tag=preview?'span':'button'
 for(let i=0;i<64;i++){
 let x=i%8,y=i>>3,file='abcdefgh'[flip?7-x:x],rank=flip?y+1:8-y,s=file+rank,p=game.get(s),mark=(last&&(s===last.from||s===last.to))?' moved':''
 if(p?.type==='k'&&p.color===game.turn()&&game.isCheck())mark+=' check'
 if(!preview&&s===selection)mark+=' picked'
 if(!preview&&targets.includes(s))mark+=p?' capture':' dot'
 squares.push(`<${tag} ${mem.theme===1?grain(x,y):''} class="sq ${(x+y)%2?'dark':'light'}${mark}" ${preview?"data-preview":"data-s"}="${s}" aria-label="${s} ${p?pieces[p.type]+' '+sides[p.color]:''}">${mem.coords?(!x?'<em>'+rank+'</em>':'')+(y===7?'<u>'+file+'</u>':''):''}${p?carved(p.color+p.type.toUpperCase()):''}</${tag}>`)
 }
 return split?squares:squares.join('')
}
let previousSquares=[],boardLayout,previousOverlay=''
function draw(){
 const layout=[mem.theme,mem.coords,flip].join('/')
 const squares=squaresHTML(game,last,false,true)
 if(layout!==boardLayout){
  board.className='theme'+mem.theme
  board.innerHTML=squares.join('')
  boardLayout=layout
  previousOverlay=''
 }else{
  const children=board.children
  squares.forEach((markup,index)=>{
   if(markup!==previousSquares[index])children[index].outerHTML=markup
  })
 }
 previousSquares=squares
 const suggested=hint&&expected()
 const overlay=suggested?arrow(suggested.from,suggested.to):visualize()
 if(overlay!==previousOverlay){
  board.querySelectorAll(':scope > svg').forEach(el=>el.remove())
  if(overlay)board.insertAdjacentHTML('beforeend',overlay)
  previousOverlay=overlay
 }
 gradeMark()
 if(anim&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
 let [x,y]=point(anim.from),[u,v]=point(anim.to)
 board.querySelector('[data-s="'+anim.to+'"] .piece')?.animate([{transform:'translate('+(x-u)*100+'%,'+(y-v)*100+'%)'},{transform:'translate(0,0)'}],{duration:155,easing:'ease-out'})
 anim=null
 }
}
function controls(){
 if(lab){$('#controls').innerHTML=labControls();return}
 const zoom=document.body.classList.contains('zoom')
 $('#controls').innerHTML=ib('flip',ArrowDownUp,'Đảo bàn cờ (F)','',21)+'<div>'+(drill?btn('stop',icon(ArrowLeft,18)+' Bài học')+btn('restart',icon(RotateCcw,18)+' Làm lại')+btn('hint',icon(Lightbulb,18)+' Gợi ý','hintbtn','',drill.done||drill.reading||!!bot||drill.test):
 ib('first',ChevronsLeft,'Về đầu (Home)','',25,!pos)+ib('prev',ChevronLeft,'Lùi một nước (←)','',27,!pos)+ib('play',playing?Pause:Play,playing?'Tạm dừng':'Tự động phát','play',21)+ib('next',ChevronRight,'Tiếp một nước (→)','',27,pos===(l.trap?moves.length:allMoves(l).length))+ib('end',ChevronsRight,'Tới cuối (End)','',25,pos===moves.length))+'</div>'+ib('zoom',zoom?Minimize:Maximize,zoom?'Thu nhỏ':'Phóng to bàn cờ','',20)
}
function hero(){
 const course=topic(l)
 const chapter=course&&(course.anchor===l.i||pos>l.moves.length)?course.title:''
 const onBranch=drill?.kind.startsWith('fork_')&&drillFor(l,drill.kind)
 if(onBranch){
  const {selected,at}=onBranch
  return '<div class="hero other">'+landscape(false)+'<div class="htext"><div class="tag">Đổi biến</div><div class="heading">Sau '+notation(at-1,selected.san)+'</div><div class="sub">Bài gốc · '+E(l.title)+'</div></div></div>'
 }
 const subtitle=drill?.test&&!drill.done?(l.trap?'Thử thách chiến thuật':'Tìm nước đi'):chapter&&pos>l.moves.length?chapter:l.sub
 return `<div class="hero ${l.family==='Italian Game'?'':'other'}">${landscape(l.family==='Italian Game')}<div class="htext"><div class="tag">${l.family==='Italian Game'?'<i class="flag"></i>':''}<span>${l.eco}</span>${l.trap?'<small>'+ (l.trap[4]?'Bẫy tiêu biểu':'Bài chiến thuật')+'</small>':''}</div>${btn('family',E(l.title),'heading',l.title)}${btn('variants','<span>'+E(subtitle)+'</span>'+icon(ChevronDown,16),'sub',drill?.test&&!drill.done?'Chọn biến':subtitle)}</div>${bookmark(l.i,'heroMark')}</div>`
}
function tabs(){
 return '<div class="tabs">'+[['lesson',BookOpen,'Bài học'],['variants',GitFork,'Các biến'],['near',Swords,'Bẫy'],['lab',ChartNoAxesColumn,'Phân tích']].map(([a,i,s])=>btn(a,icon(i,18)+s+(a==='variants'?'<small>'+num(currentGroup().length)+'</small>':''),tab===a?'sel':'')).join('')+'</div>'
}
function moveList(full=false){
 const list=full&&!l.trap?allMoves(l):moves
 let html=''
 for(let i=0;i<list.length;i+=2){
  let cells=''
  for(let j=i;j<i+2;j++){
   const m=list[j]
   if(!m)continue
   const bad=l.trap&&!defending&&l.trap[1]===j,pc=m.match(/^[BRKNQ]/)?.[0]
   const currentBadge=j+1===pos&&judged?.grade&&mem.grading!==false&&judged.played.san===m?moveIcon(judged.grade.rank):''
   cells+=btn((full?'seek:':'go:')+(j+1),(full&&pc?carved((j%2?'b':'w')+pc):'')+'<b>'+m+(bad?'?':'')+'</b>'+currentBadge,(pos===j+1?'now ':'')+(bad?'bad ':'')+(!l.trap&&j>=baseSize(l)?'midpart':!l.trap&&j>=l.moves.length?'tail':''),notation(j,m)+' · '+sourceAt(l,j+1))
  }
  html+='<div class="turn"><span>'+(i/2+1)+'.</span>'+cells+'</div>'
 }
 return '<div class="moves '+(full?'fullmoves':'strip')+'">'+html+'</div>'
}
function movePopup(){
 let text='<p class="muted">Chọn một nước để xem thế cờ và lời giải thích tương ứng.</p>'
 text+=btn('studyhere',icon(Microscope,18)+'Nghiên cứu từ đây','soft wide')
 if(!l.trap)text+=originDetails(l)+middleLink(l)
 modal('Toàn bộ nước đi',text+moveList(true))
 const h=$('.fullmoves .now')
 if(h)h.scrollIntoView({block:'center'})
}
function originDetails(a){
 let [qty,freq,j]=part[a.i],c=topic(a),n=a.moves.length,u=cont[a.i].length
 return '<div class="legend"><b>'+n+' lượt gốc · '+E(a.origin)+'</b>'+(qty?'<p>Tiếp '+qty+' lượt '+(c&&!c.mixed?'theo bài “'+E(c.title)+'”.':'phổ biến trong mẫu TWIC.')+(freq?' Có '+num(freq)+' ván trong mẫu khớp đến đây.':'')+'</p>':'')+(u>qty?'<p>'+(u-qty)+' lượt thuộc phần Stockfish của bài cơ bản.</p>':'')+(addition(a).length?'<p class="midlegend">Trung cuộc · Thêm '+addition(a).length+' lượt minh họa do Stockfish 17.1 phân tích ở mức '+num(analysisSize(a))+' nút mỗi đoạn.</p>':'')+'</div>'
}
function queenActions(){
 const q=queenIndex[l.tid]
 if(!q)return ''
 return '<div class="queenActions">'+btn('sacsolve',icon(Target,15)+'Tự tìm đòn','chip')+
 btn('sacavoid',icon(ShieldCheck,15)+'Tránh bẫy','chip')+btn('sacbranch',icon(GitFork,15)+'Nếu không ăn?','chip')+'</div>'
}
function queenSources(){
 const q=queenLessons?.[l.tid]
 if(!q)return ''
 if(q.url)return citation(q.source,q.url)
 if(l.tid===70)return citation(q.source,'https://youtube.com/shorts/3IyzD0m5_Y0')+citation('ChessAtlas · Dinic','https://chessatlas.net/traps/dinic')
 if(l.tid>70)return citation('Bill Wall · 700 Opening Traps · '+q.source,'https://www.indianchess.org/assets/docs/700_Opening_Traps.8494311.pdf')
 return ''
}
function queenBranch(){
 if(!queenLessons){whenLoaded(loadQueenLessons,queenBranch);return}
 const {at,alt,note}=queenLessons[l.tid]
 const seq=l.moves.slice(0,at).concat(alt)
 enterLab(seq)
 lab.refusal={at,seq,note}
 visitLab(at+1)
}
function refusalNote(){
 const r=lab.refusal
 if(!r||pos<=r.at||pos>r.seq.length||!moves.slice(0,pos).every((m,i)=>m===r.seq[i]))return ''
 return '<div class="refusal"><b>'+notation(r.at,r.seq[r.at])+' · Nhánh khác</b><p>'+E(r.note)+'</p>'+
 btn('labstep:'+(r.at+1),icon(RotateCcw,14)+'Đầu nhánh','chip')+
 (pos<r.seq.length&&moves[pos]===r.seq[pos]?btn('labstep:'+(pos+1),'Tiếp · '+r.seq[pos]+icon(ArrowRight,14),'chip'):'')+'</div>'
}
function preloadLesson(){
 const current=l
 if(!queenIndex[l.tid]||queenLessons)return
 loadQueenLessons().then(()=>{
  if(current===l&&!lab&&!drill&&tab==='lesson'&&!playing&&!selection){
   paintPanel()
  }
 }).catch(()=>toast('Chưa tải được diễn giải chi tiết. Bạn vẫn có thể luyện trên bàn.'))
}
function lessonText(){
 const tr=l.trap
 if(!tr&&!pos&&!topic(l))return targetText(l)
 if(!tr)return why(game,last,l,moves,pos)
 const [i,n,ms,good,title,note,defense]=tr
 if(!defending&&queenLessons?.[l.tid]?.steps[pos])return queenLessons[l.tid].steps[pos]
 if(pos===n)return 'Đến lượt '+sides[game.turn()]+'. Nếu chơi '+ms[n]+' thì đối phương có '+ms[n+1]+'. Thử so sánh với '+good[0]+'.'
 if(defending&&pos===n+1)return defense
 if(!defending&&pos===n+1)return note
 return why(game,last,l,moves,pos)
}
// Each alternative is tied to its actual position, independently of ECO naming.
let turnStudy=null
const compactLesson=matchMedia('(max-width:900px)')
compactLesson.addEventListener('change',()=>{
 const action=$('.lesson .switchBtn')
 if(!action)return
 if(compactLesson.matches)$('.lesson .lensbtn')?.before(action)
 else $('.lesson .nextidea')?.prepend(action)
})
function switchButton(){
 if(l.trap)return ''
 const r=nearest(l,pos)
 if(!r&&forksReady())return ''
 const here=!r||r.at===pos
 return btn('forks',icon(GitFork,15)+(here?'Đổi biến':'Các chỗ rẽ'),'switchBtn',here?'Nếu '+sides[game.turn()]+' đi khác thì sao?':'Xem các lựa chọn thường gặp trong bài')
}
function openChoices(at=nearest(l,pos)?.at,to,step=0,detour=null){
 if(drill||!lab&&l.trap)return
 const row=lab?fromBoard(game,pos):chooseRow(l,at,to)?.row
 if(!row){toast('Thế này chưa có nhánh luyện thêm.');return}
 const options=row.choices.slice()
 if(preferences().sort!=='popular')options.sort((a,b)=>a.score-b.score||b.n-a.n)
 const selected=options.find(x=>x.to===to)||options.find(x=>x.san!==row.normal)
 const {san,n,nodes:budget,pv,kind}=selected
 const rows=lab?[]:stopsFor(l),idx=rows.indexOf(row)
 const ordinary=frames(row,selected)
 const trace=detour?trapFrames(ordinary,detour.anchor,traps[detour.id],detour.safe):ordinary
 const j=Math.max(detour?.anchor??0,Math.min(trace.length-1,step)),f=trace[j]
 turnStudy={at,to:selected.to,j,trace,kind,detour}
 const base=(lab?moves:allMoves(l)).slice(0,at)
 const turn=sides[at%2?'b':'w']
 const labels=rows.map(r=>'<option value="'+r.at+'" '+(r.at===at?'selected':'')+'>'+notation(r.at,r.normal)+' trong bài</option>').join('')
 const tabs=options.map(x=>btn('forkpick:'+x.to,'<b>'+x.san+'</b><small>'+Math.round(100*x.n/row.count)+'%</small>','switchTab '+(x===selected?'picked':''),num(x.n)+' ván chọn '+x.san)).join('')
 const line=trace.map((x,i)=>detour&&i<detour.anchor?'':btn('forkstep:'+i,notation(x.n,x.move.san),i===j?'at':'')).join('')
 const book=detour?.id??spot(new Chess(f.move.after)),trap=book!=null&&traps[book]
 const alert=trap?'<div class="forkWarning"><b>'+icon(TriangleAlert,15)+' '+E(trap[4])+'</b><div>'+
  btn('detour:bad','Bẫy · '+trap[2][trap[1]]+'?',detour&&!detour.safe?'on':'')+
  btn('detour:safe','Tránh · '+trap[3][0],detour?.safe?'on':'')+'</div></div>':''
 const used=mem.log[l.i+'-'+kind]
 const diagram='<div class="forkGrid theme'+mem.theme+'" role="img" aria-label="'+notation(f.n,f.move.san)+'">'+squaresHTML(new Chess(f.move.after),f.move,true)+'</div>'
 const choice=lab?'<small>'+turn+' đi · Ván đang xem</small>':'<div class="forkPicker">'+ib('forkpoint:-1',ChevronLeft,'Chỗ rẽ trước','',20,idx===0)+'<select aria-label="Chọn chỗ rẽ" id="forkPoint">'+labels+'</select>'+ib('forkpoint:1',ChevronRight,'Chỗ rẽ sau','',20,idx===rows.length-1)+'</div>'
 const head='<div class="forkHead"><b>Sau '+notation(at-1,base.at(-1))+'</b>'+choice+'</div>'
 const sources=detour?'<div class="forkSource">Ví dụ trong Kho bẫy · '+(detour.safe?'Cách tránh':'Cách khai thác')+'</div>':'<div class="forkSource">'+(row.small?'<strong>Mẫu nhỏ · </strong>':'')+num(n)+' / '+num(row.count)+' ván '+citation('TWIC','https://theweekinchess.com/twic')+' · Đáp án mẫu từ Stockfish 17.1 · '+num(budget)+' nút'+(used?' · Đã luyện '+num(used.plays)+' lần':'')+'</div>'
 const intro='<div class="switchTabs">'+tabs+'</div>'
 const body='<div class="forkContent"><div class="forkFig">'+diagram+'</div><div class="forkDetail"><strong>'+notation(f.n,f.move.san)+' · '+(detour?(j===detour.anchor?'Trước bẫy':detour.safe?'Cách tránh':'Diễn biến bẫy'):j?'Lượt '+j+'/'+pv.length:lab?'Trong ván giải':san===row.normal?'Nước trong bài':'Thay cho '+row.normal)+'</strong><p>'+E(f.text)+(f.url?' '+citation('Đọc thêm','https://www.chess.com/'+f.url):'')+'</p>'+alert+'</div></div>'
 const steps='<div class="forkNav">'+ib('forkstep:'+(j-1),ChevronLeft,'Lùi một lượt','',23,j===(detour?.anchor??0))+'<div class="forkStrip">'+line+'</div>'+ib('forkstep:'+(j+1),ChevronRight,'Tiến một lượt','',23,j===trace.length-1)+'</div>'
 const end=detour?'<div class="forkActions">'+btn('detour:back',icon(ArrowLeft,16)+'Về nhánh','soft')+btn(lab?'applyfork':'forklab',icon(ChartNoAxesColumn,17)+(lab?'Thử trên bàn':'Phân tích'),'primary')+'</div>':lab?'<div class="forkActions">'+btn('close','Quay lại','soft')+btn('applyfork',icon(ArrowRight,17)+'Thử trên bàn','primary')+'</div>':'<div class="forkActions">'+btn('forklab',icon(ChartNoAxesColumn,17)+'Phân tích','soft')+btn('forkplay',icon(Target,18)+'Tự đáp · '+Math.ceil(pv.length/2)+' nước','primary')+'</div>'
 const title=lab?'Các nước thường gặp':'Nếu '+turn+' đi khác?'
 if(!dlg.open||!$('.forkView'))modal(title,'<div class="forkView"></div>')
 $('.dialogtitle h2').textContent=title
 $('.forkView').innerHTML=head+intro+body+steps+sources+end
 if(!lab)$('#forkPoint').onchange=e=>openChoices(+e.target.value)
 const strip=$('.forkStrip'),now=strip.querySelector('.at')
 strip.scrollLeft=Math.max(0,now.offsetLeft-strip.clientWidth/2+now.offsetWidth/2)
}
function handleChoices(a,b){
 if(!forksReady()&&['labforks','forks','randomfork','forkreplay'].includes(a)){
  whenLoaded(loadForks,()=>handleChoices(a,b))
  return true
 }
 if(a==='labforks'&&lab){lab.auto=null;lab.wait=false;clearTimeout(lab.response);updateLab();openChoices(pos);return true}
 if(a==='forks'){openChoices();return true}
 if(a==='forkreplay'&&drill){
  const [,at,to]=drill.kind.split('_').map(Number)
  restoreBranch()
  openChoices(at,to,1)
  return true
 }
 if(a==='randomfork'){
  const side=$('#roles .picked')?.dataset.a.split(':')[1]
  const opts=stopsFor(l).filter(r=>side==='both'||(r.at%2?'w':'b')===side).flatMap(r=>r.choices.filter(x=>x.san!==r.normal))
  if(!opts.length){toast('Không có nhánh đổi nước cho màu này. Chọn Hai bên.');return true}
  const pick=opts.sort((x,y)=>(mem.log[l.i+'-'+x.kind]?.next||0)-(mem.log[l.i+'-'+y.kind]?.next||0))
  const untaken=pick.filter(x=>!mem.log[l.i+'-'+x.kind])
  const choice=untaken.length?untaken[Math.floor(Math.random()*untaken.length)]:pick[0]
  if(choice)start(choice.kind,$('.modes .picked')?.dataset.a==='mode:test')
  return true
 }
 if(!turnStudy||!dlg.open||!$('.forkView'))return false
 const {at,to,j,trace,kind,detour}=turnStudy
 if(a==='detour'){
  const anchor=detour?.anchor??j
  if(b==='back')openChoices(at,to,anchor)
  else openChoices(at,to,anchor+1,{anchor,id:spot(new Chess(trace[anchor].move.after)),safe:b==='safe'})
  return true
 }
 if(a==='applyfork'&&lab){
  stashStudy()
  if(!lab.compare)lab.compare={ms:moves.slice(),at:pos}
  close();moves=moves.slice(0,at).concat(trace.map(f=>f.move.san));visitLab(at+j+1)
 }else if(a==='forkpoint')openChoices(stopsFor(l)[stopsFor(l).findIndex(r=>r.at===at)+Number(b)]?.at)
 else if(a==='forkpick')openChoices(at,+b)
 else if(a==='forkstep')openChoices(at,to,+b,detour)
 else if(a==='forkplay')start(kind)
 else if(a==='forklab'){
  const ms=allMoves(l).slice(0,at).concat(trace.map(x=>x.move.san))
  enterLab(ms);visitLab(at+j+1)
 }else return false
 return true
}
function lesson(){
 const tr=l.trap,atEnd=pos===moves.length,focus=!tr&&spot(game),trap=typeof focus==='number'&&puzzles[focus]
 const title=pos?notation(pos-1,moves[pos-1]):'Mục tiêu'
 const bad=tr&&pos===tr[1]+1&&!defending
 const more=!tr&&pos===baseSize(l)&&addition(l).length>0,deep=!tr&&pos>baseSize(l),branch=!tr&&comparisons[l.i]?.[pos]
 const next=preview(game,more?allMoves(l):moves,pos,l),caseNow=!tr&&cases[position(game)]
 const model=!tr&&topic(l)?.forks?.[pos+1],net=!tr&&online.cases[position(game)]
 const warning=branch?btn('practical:'+pos+':line',icon(TriangleAlert,16)+'So '+branch[0][0]+' với '+branch[1][0],'redirect risk'):model?btn('practical:'+pos+':model',icon(TriangleAlert,16)+'Ván mẫu đi '+model[0][0]+' · So với '+model[1][0],'redirect risk'):net&&net[0]>=10&&net[0]*100>=net[1]?btn('practical:'+pos+':online',icon(TriangleAlert,16)+'Dễ nhầm '+net[2][0]+'? · '+num(net[0])+' ván online','redirect risk'):''
 const label=tr&&pos>(defending?tr[1]+tr[3].length:tr[2].length)?'Stockfish 19 Lite':tr?(defending?'Cách tránh bẫy':'Diễn biến bẫy'):sourceAt(l,pos)
 const action=tr?btn('alternative',icon(defending?Swords:ShieldCheck,17)+(defending?'Xem bẫy · '+tr[2][tr[1]]+'?':'Cách tránh · '+tr[3][0]),'redirect'):trap?btn('warning:'+trap.i,icon(TriangleAlert,17)+'Coi chừng '+trap.trap[2][trap.trap[1]]+'? · Xem bẫy','redirect risk'):model||branch?warning:caseNow&&caseNow[0]>=3?btn('practical:'+pos,icon(TriangleAlert,16)+'So sánh với '+caseNow[1][0]+'? · '+num(caseNow[0])+' ván TWIC','redirect risk'):warning
 const section=tr&&!defending&&queenLessons?.[l.tid]?.steps[pos+1]|| (tr&&pos===tr[1]?(defending?tr[6]:tr[5]):next)
 const cap=more?'Sang trung cuộc':branch?'Nước cần xem lại':model?'Nước trong ván mẫu':tr&&pos===tr[1]?(defending?'Cách tránh':'Sai lầm'):atEnd?'Ghi nhớ':'Tiếp theo'
 const past=tr&&defending&&pos>tr[1]+1
 return '<div class="lesson">'+
 '<div class="movetitle">'+btn('timeline',icon(List,17)+label+' <small>'+pos+'/'+moves.length+'</small>','timebtn','Xem toàn bộ nước đi')+btn('guide',icon(GraduationCap,17)+'Kế hoạch & nguồn','guidebtn')+'</div>'+
 moveList()+
 '<div class="coach '+(bad?'alert':'')+'"><strong>'+icon(bad?TriangleAlert:past?ShieldCheck:Lightbulb,20)+title+(bad?'? · Mắc bẫy':'')+miniGrade()+(compactLesson.matches?switchButton():'')+(!tr?btn('lens',icon(Eye,16)+'Đọc thế','lensbtn','Xem kế hoạch hai bên tại thế này'):'')+'</strong><p>'+withSquares(lessonText())+'</p>'+
 '</div>'+queenActions()+action+
 '<div class="nextidea">'+(compactLesson.matches?'':switchButton())+'<strong>'+cap+(!atEnd||more?' · '+notation(pos,more?allMoves(l)[pos]:moves[pos]):'')+'</strong><p>'+E(section)+'</p>'+(!game.isGameOver()?btn('freeplay',icon(GitFork,14)+'Đi tự do','freeLink','Đi nước khác từ thế này'):'')+'</div>'+(tr&&returnTo?btn('backlesson',icon(ArrowLeft,16)+'Trở lại '+E(returnTo.l.title),'selfcheck'):'')+(!tr&&!trap&&!model&&!branch?(!pos?'<div class="startActions">'+btn('mainposition',icon(Route,16)+'Tới thế chính · '+l.moves.at(-1),'selfcheck')+btn('focus',icon(Brain,16)+'Tự kiểm tra','selfcheck')+'</div>':deep&&pos<moves.length?btn('predict:'+pos,icon(Brain,17)+'Thử nước tiếp theo','selfcheck'):btn('focus',icon(Brain,17)+'Tự kiểm tra'+icon(ChevronRight,16),'selfcheck')):'')+'</div>'+
 '<div class="foot lessonfoot">'+btn('train',icon(Target,21)+'Luyện tập','soft','Luyện tập biến này')+btn(atEnd&&!more?'first':'next',more?'Sang trung cuộc '+icon(ArrowRight,18):atEnd?icon(RotateCcw,18)+' Xem lại':'Tiếp · '+moves[pos]+icon(ArrowRight,19),'primary')+'</div>'
}
function chapterList(){
 const logs=taskList(),taken=new Set(logs.filter(r=>/^(whole_|long_)/.test(r.kind)&&!r.previousEdition).map(r=>+r.id))
 const list=chapters.map((c,j)=>({c,j,a:lines[c.anchor],at:mem.read?.[c.anchor]||0,done:taken.has(c.anchor)}))
 const count=list.filter(x=>x.done).length
 modal('Lộ trình khai cuộc','<div class="field">'+icon(Search,18)+'<input type="search" id="cq" aria-label="Tìm bài trong lộ trình" placeholder="Tên bài, khai cuộc, ECO, nước đi…"></div>'+selectors()+'<div class="rbar"><div class="resultcount"></div>'+btn('remaining','Chưa luyện khai cuộc','chip')+'</div><progress class="studyprogress" max="'+list.length+'" value="'+count+'"></progress><div class="results"></div>',true)
 let hide=false
 const order=()=>{
  const q=$('#cq').value,level=preferences().level,sort=preferences().sort
  const compareCourse=compare(sort)
  const arr=list.filter(x=>(!hide||!x.done)&&allowed(x.a,level)&&matches(x.a,q)).sort((x,y)=>sort==='best'?Number(x.done)-Number(y.done)||x.a.lv-y.a.lv||y.a.score-x.a.score:sort==='abc'?x.c.title.localeCompare(y.c.title,'vi'):compareCourse(x.a,y.a))
  const pick=arr.find(x=>x.a===l&&x.at&&!x.done)||arr.find(x=>x.at&&!x.done)||arr.find(x=>!x.done)
  const box=$('.results')
  const resume=pick&&pick.at<allMoves(pick.a).length
  const suggested=pick&&!q?btn(resume?'resume:'+pick.a.i:'learn:'+pick.a.i,icon(resume?BookOpen:Target,23)+'<div><small>'+(resume?(pick.at?'Học tiếp · Lượt '+(pick.at+1):'Bắt đầu từ đây'):'Đã đọc xong · Luyện cả bài')+'</small><b>'+E(pick.c.title)+'</b></div>'+icon(ArrowRight,21),'resume'):''
  const content=arr.map(({c,a,at,done})=>btn('load:'+a.i,diagram(a)+'<div><b>'+E(c.title)+'</b><small>'+levelBadge(a)+(done?'Đã luyện khai cuộc':at?'Đã xem tới '+at+'/'+allMoves(a).length:allMoves(a).length+' lượt')+' · '+(sort==='popular'||sort==='online'?freqLabel(a):Object.keys(c.notes).length+' mốc')+'</small></div>'+icon(done?BookOpenCheck:ChevronRight,18),'courseRow'+(done?' taken':''))).join('')
  box.innerHTML=suggested+(content?'<div class="courseList">'+content+'</div>':'<p class="empty">Không có bài phù hợp. Hãy thử bỏ bộ lọc.</p>')
  $('.resultcount').textContent=arr.length+' bài · Đã luyện '+count+'/'+list.length
  box.scrollTop=0
 }
 const filter=dlg.querySelector('[data-a="remaining"]')
 filter.onclick=()=>{hide=!hide;filter.classList.toggle('picked',hide);order()}
 $('#cq').oninput=order;bindSelectors(dlg,order);order()
}
function attachList(){
 const near=tab==='near',area=$('.listarea'),arr=near?trapList():currentGroup()
 area.innerHTML='<div class="field">'+icon(Search,17)+'<input id="filter" aria-label="Lọc danh sách" placeholder="'+(near?'Tìm bẫy...':'Tên biến, mã ECO hoặc dãy nước...')+'"></div>'+selectors(near,true)+'<div class="filters">'+btn('all',near?'Cùng nhóm':'Cả nhóm','chip')+btn('linked',near?'Tất cả bẫy':'Từ thế này','chip')+btn('guide','Kế hoạch','chip')+'</div><div class="items"></div>'
 let linked=!near&&pos>0&&paths(position(game)).length>0
 function filter(){
 const q=$('#filter').value,el=$('.items')
 for(let a of ['all','linked'])area.querySelector('[data-a='+a+']').classList.toggle('picked',linked===(a==='linked'))
 if(!near&&linked)return branchRows(el,position(game),q)
 populate(el,linked?puzzles:arr,q,true)
 if(!linked&&near&&!arr.length&&!q)el.innerHTML='<div class="empty">Chưa có bài bẫy riêng cho nhóm này. Hãy xem kế hoạch và các nhánh thường gặp.<br><br>'+btn('guide','Xem kế hoạch','soft')+'</div>'
 if(!linked&&near&&!l.trap&&!q)el.insertAdjacentHTML('afterbegin',reactionLink(l)+caseLinks(l)+btn('errors','Tìm lỗi thực chiến','soft wide'))
 }
 $('#filter').oninput=filter
 for(let a of ['all','linked'])area.querySelector('[data-a='+a+']').onclick=()=>{linked=a==='linked';filter()}
 bindSelectors(area,filter);filter()
}

function paintPanel(){
 if(lab){panel.innerHTML=labView();scrollLab();queueReview();return}
  panel.innerHTML=hero()+(drill?trainPanel():tabs()+(tab==='lesson'?lesson():'<div class="listarea"></div>'))
 if(!drill&&tab!=='lesson')attachList()
 if(drill&&!drill.test&&trial&&mem.grading!==false)$('.training').insertAdjacentHTML('beforeend','<div class="trialGrade" hidden></div>')
 queueReview()
 const now=$('.moves .now')
 if(now){const area=$('.moves');area.scrollLeft=now.offsetLeft<area.clientWidth*.72?0:now.offsetLeft-area.clientWidth/2+now.offsetWidth/2}
}
function render(){
 header();crumbs();draw();controls();paintPanel()
 if(!drill&&!defending&&!lab){
  mem.last=l.i;mem.at=pos
  if(topic(l)?.anchor===l.i){mem.read??={};mem.read[l.i]=pos}
  save()
 }
}
function pause(){
 clearInterval(playing);playing=null
}
function cancel(){clearAnalysis();lab=null;trial=null;pause();clearTimeout(bot);bot=null;drill=null;feedback='';hint=false}
function load(line,where){
 if(line?.trap&&!l?.trap&&!drill)returnTo={l,pos,flip}
 if(!line?.trap)returnTo=null
 $('#toast').className=''
 close();cancel();l=line;moves=where>baseSize(l)?allMoves(l):extendedMoves(l);defending=false;tab='lesson';pos=where??(l.trap?l.trap[1]+1:0)
 flip=queenIndex[l.tid]?.side==='b';preloadLesson();document.body.classList.remove('zoom')
 rebuild();render();window.scrollTo(0,0)
}
function go(n,auto=false){
 clearAnalysis()
 if(!auto)pause()
 const diff=n-pos
 if(!l.trap&&n>baseSize(l))moves=allMoves(l)
 if(!l.trap&&n<=0)moves=extendedMoves(l)
 pos=Math.max(0,Math.min(moves.length,n))
 rebuild()
 if(diff===1)anim=last
 if(pos===moves.length&&(!auto||l.trap||pos>=allMoves(l).length))pause()
 render()
}
function play(){
 if(playing){pause();controls();return}
 if(pos===moves.length)go(!l.trap&&pos===baseSize(l)&&addition(l).length?pos+1:0)
 playing=setInterval(()=>go(pos+1,true),mem.speed);controls()
}
function tryMove(from,to,drag=false,promotion){
 if(!promotion&&game.get(from)?.type==='p'&&['1','8'].includes(to[1])&&game.moves({square:from,verbose:true}).some(m=>m.to===to&&m.promotion)){
  modal('Phong cấp','<div class="choices promo">'+['q','r','b','n'].map(p=>btn('promote:'+from+to+':'+p,carved(game.turn()+p.toUpperCase())+pieces[p],'option')).join('')+'</div>');return
 }
 let m
 try{m=game.move({from,to,promotion:promotion||'q'});game.undo()}catch{toast('Nước đi không hợp lệ. Hãy thử lại.');return}
 if(lab){playLabMove(m);return}
 if(drill&&!drill.test)trial={ms:moves.slice(0,pos).concat(m.san),different:m.san!==moves[pos]}
 if(!drill?.parent&&drill?.kind.startsWith('find')&&m.san!==moves[pos]){
 const candidate=paths(position(game)).find(x=>x.m===m.san)
 if(candidate&&(candidate.best||candidate.loss<=38)){
   moves=[...moves.slice(0,pos),m.san]
   l=candidate.a
   drill.kind='find'+candidate.j
   if(pos!==candidate.j){if(drill.failed.has(pos))drill.failed.add(candidate.j);pos=candidate.j;drill.at=pos;moves=l.moves.slice(0,pos+1)}
 }
 }
 if(!drill&&!l.trap&&pos===baseSize(l)&&m.san===addition(l)[0])return go(pos+1)
 if(m.san===moves[pos]){
 if(!drill){go(pos+1);return}
 if(!drag)anim=m
 if(!drill.failed.has(pos))drill.correct++
 feedback='Đúng rồi! '+m.san+' · '+explainAfter(m)
 step();return
 }
 if(drill){
 drill.failed.add(pos);drill.wrong++;hint=false
 feedback='Nước '+m.san+' hợp lệ nhưng khác đáp án của bài. Thử lại nhé!'
 if(!drill.test){
  const hit=online.cases[position(game)]
  if(hit&&hit[2][0]===m.san){
   const tip=pitfalls[position(game)+' '+m.san+' '+hit[3][0]]
   feedback='Cẩn thận với '+m.san+'. '+(tip?tip[1]:'Đối phương có thể đáp '+hit[2][1]+'. Hãy thử cách khác trong bài.')
  }
 }
 if(defending&&pos===l.trap[1]&&m.san===l.trap[2][l.trap[1]])feedback='Bạn vừa mắc bẫy! Đối thủ có thể đáp '+l.trap[2][l.trap[1]+1]+'. Hãy thử cách khác.'
 if(!drill.test&&drill.wrong>=2){hint=true;drill.hints++}
 paintPanel();draw();return
 }
 tryBranch(moves.slice(0,pos).concat(m.san))
}
function explainAfter(m){game.move(m.san);let str=defending&&pos===l.trap[1]?l.trap[6]:why(game,m,/^(repair|punish|fork_)/.test(drill.kind)?{...l,trap:true}:l,!l.trap&&['points','predict'].includes(drill.kind.split('_')[0])?allMoves(l):moves,pos+1);game.undo();return str}
function select(s){
 selection=s;targets=s?game.moves({square:s,verbose:true}).map(a=>a.to):[];draw()
}
function canPlay(){if(lab)return !lab.wait&&!game.isGameOver()&&(!lab.auto||game.turn()===lab.auto);return !drill||(!drill.done&&!drill.reading&&!bot)}
board.onpointerdown=e=>{
 if(e.button!==0||!canPlay()||pressed)return
 let s=e.target.closest('[data-s]')?.dataset.s
 if(!s)return
 pause();controls()
 let ours=game.get(s)?.color===game.turn()
 if(!ours&&selection){let from=selection;select(null);tryMove(from,s);return}
 if(!ours)return
 let prev=selection;select(s)
 pressed={s,x:e.clientX,y:e.clientY,prev,id:e.pointerId}
 board.setPointerCapture(e.pointerId)
}
board.onpointermove=e=>{
 if(!pressed||pressed.id!==e.pointerId)return
 let dx=e.clientX-pressed.x,dy=e.clientY-pressed.y
 if(Math.hypot(dx,dy)>5)pressed.drag=true
 if(pressed.drag){
 const p=board.querySelector('.picked .piece')
 if(p){p.style.transform='translate('+dx+'px,'+dy+'px) scale(1.12)';p.style.zIndex=7}
 }
}
board.onpointerup=e=>{
 if(!pressed||pressed.id!==e.pointerId)return
 let {s,prev,drag}=pressed;pressed=null
 if(drag){
 let dest=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-s]')?.dataset.s
 select(null);if(dest&&dest!==s)tryMove(s,dest,true)
 }else if(s===prev)select(null)
}
board.onpointercancel=()=>{pressed=null;select(null)}
board.onclick=e=>{
 if(e.detail||!canPlay())return
 let s=e.target.closest('[data-s]')?.dataset.s
 if(!s)return
 if(selection&&game.get(s)?.color!==game.turn()){let from=selection;select(null);tryMove(from,s)}
 else if(game.get(s)?.color===game.turn())select(s===selection?null:s)
}
const taskList=()=>Object.values(mem.log).filter(x=>!retired(x.id)&&byId(x.id)).sort((a,b)=>b.time-a.time)
const due=()=>taskList().filter(x=>x.next<=Date.now()).sort((a,b)=>a.next-b.next)
const guided=()=>!drill||!drill.test
function checkpointButton(){
 const n=checkpoints(l).length
 if(l.trap)return ''
 return '<div class="studyTests">'+(n?btn('points',icon(Brain,18)+'Ôn nhanh · '+n+' mốc chính','soft pointButton','Tự đi những nước quan trọng cho cả hai bên'):'')+btn('duo',icon(GitFork,17)+'Chọn nước','soft pointButton','So sánh hai nước ở thế chính')+'</div>'
}
function syncForkRole(){
 const el=$('.randomfork')
 if(!el)return
 const side=$('#roles .picked')?.dataset.a.split(':')[1]
 const ok=!forksReady()||stopsFor(l).some(r=>side==='both'||(r.at%2?'w':'b')===side)
 el.disabled=!ok
 el.innerHTML=icon(Shuffle,16)+(ok?'Đối thủ đổi biến · '+(side==='both'?'Màu ngẫu nhiên':'Cầm '+sides[side]):'Chọn màu khác để luyện đổi biến')
}
function trainSetup(){
 const deep=!l.trap&&pos>=baseSize(l)&&addition(l).length>0
 const size=deep?allMoves(l).length:baseSize(l)
 modal('Luyện tập',`<div class="intro trainingTitle"><b>${E(l.title)} · ${l.eco}</b><p>${E(topic(l)?.title||l.sub)}</p></div>${checkpointButton()}
 <h3>${l.trap?'Chọn vai luyện tập':'Bạn muốn cầm quân nào?'}</h3>
 <div class="choices" id="roles">${(l.trap?[['attack','Khai thác'],['avoid','Tránh bẫy'],['full','Cả chuỗi']]:[['w','Trắng'],['b','Đen'],['both','Hai bên']]).map(([v,t],j)=>btn('role:'+v,t,'option '+(j===(l.trap&&defending?1:0)?'picked':''),'',v==='b'&&l.moves.length===1&&pos<=l.moves.length)).join('')}</div>
  ${l.trap?'<div id="defensechoice" '+(defending?'':'hidden')+'><label><input id="deepavoid" type="checkbox"> Luyện tiếp 6 lượt sau khi tránh bẫy</label><label><input id="longavoid" type="checkbox"> Luyện trọn 17 lượt, gồm 10 lượt nâng cao</label></div>':cont[l.i].length||addition(l).length?'<h3>Phạm vi luyện</h3><div id="scope" class="choices">'+btn('scope:base','Biến gốc · '+l.moves.length,'option '+(pos>l.moves.length?'':'picked'))+btn('scope:long','Khai cuộc · '+extendedMoves(l).length,'option '+(pos>l.moves.length&&!deep?'picked':''))+(addition(l).length?btn('scope:middle','Trung cuộc · '+addition(l).length,'option '+(deep?'picked':''))+btn('scope:whole','Cả bài · '+allMoves(l).length,'option'):'')+(pos>0&&pos<size&&pos!==baseSize(l)?btn('scope:spot','Từ đây · '+(size-pos)+' lượt','option'):'')+'</div>':''}
 <div class="choices modes">${btn('mode:guided',icon(Lightbulb)+'<div><b>Có hướng dẫn</b><small>Cho phép gợi ý và thử lại</small></div>','option picked')}${btn('mode:test',icon(Brain)+'<div><b>Kiểm tra trí nhớ</b><small>Tự đi mà không xem gợi ý</small></div>','option')}</div>
 ${btn('start',icon(Play,18)+'Bắt đầu luyện','primary')}
 ${!drill&&!game.isGameOver()?btn('freeplay',icon(GitFork,17)+'Đi tự do từ thế đang xem','soft wide freePlay'):''}
 ${!l.trap&&(!forksReady()||stopsFor(l).length)?btn('randomfork',icon(Shuffle,16)+'Đối thủ đổi biến · Tự tìm cách đáp','soft wide randomfork'):''}
 <p class="muted">${l.trap?'Khai thác từ ngay sau sai lầm hoặc tìm nước phòng tránh. Cả chuỗi cho bạn luyện lại từ đầu, kể cả nước sai trong ví dụ.':'Mỗi lượt là một nước của một bên. Máy đi thay đối phương khi bạn chọn một màu.'}</p>
 <div class="choices">${btn('random',icon(Shuffle,17)+'Biến bất kỳ','soft')}${btn('review',icon(Clock3,17)+'Ôn tập ('+due().length+')','soft','',!due().length)}</div>
 ${(trapList().some(a=>allowed(a,preferences().level))?btn('blind',icon(Swords,18)+'Đố nhanh · '+E(l.title),'soft wide','Luyện một bẫy ngẫu nhiên của khai cuộc này'):btn('traps',icon(Swords,18)+'Khám phá kho bẫy','soft wide'))}`)
 if(!l.trap)syncForkRole()
 if(l.trap)for(const box of [$('#deepavoid'),$('#longavoid')])box.onchange=()=>{if(box.checked)$(box.id==='deepavoid'?'#longavoid':'#deepavoid').checked=false}
 if(deep)run('scope','middle')
}
function restoreBranch(){
 const origin=drill?.origin
 const at=+drill.kind.split('_')[1]
 load(l,origin?.pos??at)
 flip=origin?.flip||false;draw()
}
function start(kind,test=false){
 if(kind.startsWith('fork_')&&!forksReady()){
  whenLoaded(loadForks,()=>start(kind,test))
  return
 }
 const origin=drill?.origin||{pos,flip}
 close();cancel();document.body.classList.remove('zoom')
 let side=kind,at=0
 moves=l.moves;defending=['avoid','defense','defend17'].includes(kind);tab='lesson'
 if(kind.startsWith('fork_')){
  const problem=drillFor(l,kind)
  if(!problem){load(l);toast('Bài đã đổi. Hãy chọn lại chỗ rẽ.');return}
  moves=problem.ms;at=problem.at;side=at%2?'b':'w'
 }
 if(kind.startsWith('long')||kind.startsWith('spot')){
  side=kind.split('_')[1]
  moves=extendedMoves(l)
  if(kind.startsWith('spot'))at=Number(kind.split('_')[2])
 }
 if(kind.startsWith('whole_')){moves=allMoves(l);side=kind.split('_')[1]}
 if(kind==='points'){
  const list=checkpoints(l)
  side='both';at=list[0];moves=allMoves(l).slice(0,list.at(-1)+1)
 }
 if(kind.startsWith('mid_')||kind.startsWith('more_')){
  moves=allMoves(l);side=kind.split('_')[1];at=kind.startsWith('mid_')?baseSize(l):+kind.split('_')[2]
 }
 if(kind.startsWith('predict_')){
  at=+kind.split('_')[1];side=at%2?'b':'w';moves=allMoves(l).slice(0,at+1)
 }
 if(kind.startsWith('repair')||kind.startsWith('punish')){
  const n=+kind.split('_')[1],example=exampleAt(l,n,kind.split('_')[2])
  const hit=kind.startsWith('punish')
  moves=allMoves(l).slice(0,n).concat(example[hit?1:2])
  at=n+Number(hit);side=at%2?'b':'w'
 }
 if(kind.startsWith('respond')){
  at=+kind.slice(7);side=at%2?'b':'w';moves=extendedMoves(l).slice(0,at+1)
 }
 if(kind.startsWith('judge')){
  at=+kind.slice(5);side=at%2?'b':'w';moves=extendedMoves(l).slice(0,at+1)
 }
 if(kind.startsWith('find')){
  at=+kind.slice(4);side=at%2?'b':'w';moves=l.moves.slice(0,at+1)
 }
 if(l.trap){
 let n=l.trap[1]
 if(kind==='sacrifice'){
  at=queenIndex[l.tid].sac;side=at%2?'b':'w'
  const trace=new Chess()
  const won=moves.findIndex(s=>{const step=trace.move(s);return step.color===side&&step.captured==='q'})
  moves=moves.slice(0,won+1)
 }
 if(kind==='attack'){at=n+1;side=at%2?'b':'w'}
 if(defending){at=n;side=at%2?'b':'w';moves=[...moves.slice(0,n),...(kind==='avoid'?l.trap[3].slice(0,1):kind==='defend17'?l.trap[3].concat(trapNext[l.tid][1]):l.trap[3])]}
 if(kind==='full')side='both'
 }
 pos=at;flip=side==='b'
 drill={kind,test,at,side,correct:0,failed:new Set(),wrong:0,hints:0,done:false,total:moves.slice(at).filter((_,j)=>side==='both'||side===((j+at)%2?'b':'w')).length}
 if(kind.startsWith('fork_'))drill.origin=origin
 if(kind==='points'){drill.list=checkpoints(l);drill.total=drill.list.length;drill.idx=0}
 rebuild();advance();window.scrollTo(0,0)
}
// Isolated retries never count as a complete spaced-repetition review.
function retryOne(n){
 trial=null
 if(!drill?.done)return
 const parent=drill.parent||{kind:drill.kind,origin:drill.origin,ms:moves.slice(),defending,todo:[...drill.failed].filter(i=>i<moves.length)}
 if(!parent.todo.includes(n))return
 pause();close();feedback=''
 moves=parent.ms.slice(0,n+1);pos=n;defending=parent.defending
 const side=n%2?'b':'w'
 flip=side==='b'
 drill={kind:parent.kind,origin:parent.origin,test:false,at:n,side,correct:0,failed:new Set(),wrong:0,hints:0,done:false,total:1,parent}
 rebuild();render();window.scrollTo(0,0)
}
function retryLinks(){
 const items=drill.parent?.todo||[...drill.failed].filter(i=>i<moves.length)
 if(!items.length)return drill.parent?'<p class="good tip">Đã sửa hết các mốc. Ôn trọn bài để cập nhật lịch.</p>':''
 return '<div class="retryBox"><b>Thử lại từng nước</b><div>'+items.map(j=>btn('retry:'+j,'Lượt '+(j+1),'chip')).join('')+'</div></div>'
}
function step(){
 pos++;rebuild();if(!anim)anim=last;advance()
}
function advance(){
 if(pos===moves.length){
  drill.done=true
  if(drill.parent){
   if(!drill.failed.size)drill.parent.todo=drill.parent.todo.filter(j=>j!==drill.at)
   feedback=drill.failed.size?'Thử lại lần nữa':'Chính xác!'
   render();return
  }
  let id=l.i+'-'+drill.kind
  const flawless=!drill.wrong&&!drill.hints
  let prev=mem.log[id]
  let level=flawless?Math.min(6,(prev?.level||0)+Number(!prev||prev.next<=Date.now())):0
  let time=Date.now(),next=level?time+86400000*[0,1,3,7,14,30,60][level]:time
  if(flawless&&prev?.next>time)next=prev.next
  mem.log[id]={id:l.i,kind:drill.kind,time,next,level,plays:(prev?.plays||0)+1,wrong:drill.wrong,hints:drill.hints}
  feedback=flawless?'Chính xác!':'Hoàn thành'
  save()
 }else if(drill.list&&pos===drill.list[drill.idx]+1){
  drill.reading=true
 }else if(drill.side!=='both'&&game.turn()!==drill.side){
  bot=setTimeout(()=>{bot=null;step()},550)
 }
 render()
}
function label(k){if(k.startsWith('fork_')){
 const [,at]=k.split('_')
 return 'Đáp biến · lượt '+(+at+1)
}if(k==='points')return 'Ôn nhanh';if(k.startsWith('predict_'))return 'Đọc thế';if(/^(mid|more)_/.test(k))return 'Trung cuộc · '+sides[k.split('_')[1]];if(k.startsWith('respond'))return 'Phản ứng';if(k.startsWith('repair'))return 'Cách xử lý';if(k.startsWith('punish'))return 'Khai thác lỗi';if(k.startsWith('judge'))return 'Mốc quan trọng';if(k.startsWith('whole_'))return 'Cả bài · '+sides[k.split('_')[1]];if(k.startsWith('long'))return 'Khai cuộc · '+sides[k.split('_')[1]];if(k.startsWith('spot'))return 'Từ lượt '+(+k.split('_')[2]+1)+' · '+sides[k.split('_')[1]];if(k==='defend17')return 'Hóa giải · 17 lượt';if(k==='defense')return 'Hóa giải';if(k.startsWith('find'))return 'Tìm nước đi';return {sacrifice:'Tự tìm đòn',avoid:'Tránh bẫy',attack:'Khai thác',full:'Cả chuỗi',...sides}[k]}
function trainPanel(){
 let {done,correct,wrong,hints,total,side,kind,at,test}=drill
 let completed=moves.slice(at,pos).filter((_,j)=>side==='both'||side===((j+at)%2?'b':'w')).length
 if(drill.list){
  completed=done?total:drill.idx+Number(!!drill.reading)
  if(drill.reading)return '<div class="training"><div class="movetitle"><strong>Ôn nhanh</strong><span>'+completed+' / '+total+'</span></div><progress max="'+total+'" value="'+completed+'"></progress><h2>'+icon(CheckCheck,21)+' Đúng nước trong bài</h2><div class="coach"><strong>'+notation(pos-1,last.san)+'</strong><p>'+E(why(game,last,l,allMoves(l),pos))+'</p></div><p class="muted">Đọc lời giải rồi chuyển sang thế tiếp theo. Bàn cờ sẽ tự bỏ qua các nước ở giữa.</p></div><div class="foot">'+btn('nextpoint','Mốc tiếp theo '+icon(ArrowRight,19),'primary')+btn('stop','Quay lại bài học','soft wide')+'</div>'
 }
 const real=/^(repair|punish)/.test(kind)
 const ref=real&&exampleAt(l,+kind.split('_')[1],kind.split('_')[2])
 const tip=ref&&pitfalls[routeOf(l)[+kind.split('_')[1]]+' '+ref[1][0]+' '+ref[2][0]]
 const reply=kind.startsWith('fork_')&&drillFor(l,kind)
 const fork=!reply&&!l.trap&&!real&&(comparisons[l.i]?.[pos]||topic(l)?.forks?.[pos+1])
 let goal=drill.parent?'Nhớ lại nước trong bài ở lượt '+(at+1)+'. Bài ôn nhanh này không đổi lịch ôn trọn bài.':fork&&!test?'Đang tái hiện biến. Bài đi '+moves[pos]+', còn Stockfish ưu tiên '+fork[1][0]+'. Bạn có thể so hai cách trong phần Bẫy & lỗi.':kind==='points'?'Mốc '+(drill.idx+1)+' · '+(pos?'Sau '+notation(pos-1,last.san):'Thế xuất phát')+'. Hãy nhớ lại nước tiếp theo trong bài.':kind.startsWith('predict_')?'Tự tìm nước trong ví dụ. Thử nhớ quân nào cần bảo vệ hoặc mục tiêu nào đang bị đánh.':kind.startsWith('respond')?reaction(l).note:real?(kind.startsWith('punish')?'Khai thác lỗi vừa xảy ra.':'Tìm cách phòng ngừa.')+' Đi theo ví dụ Stockfish đã phân tích.':kind.startsWith('judge')?'Tìm nước theo bài học. '+milestones(l).quiz.title+'.':kind.startsWith('find')?'Tìm một nước tốt trong thư viện. Bài chấp nhận cả các phương án được đánh giá gần tương đương.':kind==='sacrifice'?'Tìm chuỗi thí quân đoạt hậu trong bài. Hãy tính cả nước đáp của đối thủ.':kind==='attack'?'Khai thác sai lầm của đối thủ.':defending?'Chọn nước tránh bẫy theo bài học.':kind==='full'?'Tái hiện cả hai bên trong ví dụ.':'Đi theo biến đã học. Chọn quân rồi chọn ô đích hoặc kéo thả quân.'
 if(reply&&!drill.parent&&!done){
  goal=bot?'Đợi phản ứng của đối thủ.':notation(pos-1,last.san)+' · '+(test?'Tự tìm nước đáp trong biến đã học.':why(game,last,{...l,trap:true},moves,pos))
 }
 let outcome=done?mem.log[l.i+'-'+kind]:null
 let partner=kind==='sacrifice'?puzzles.filter(a=>queenIndex[a.tid]):l.trap?trapList():currentGroup().filter(x=>allowed(x,preferences().level)).sort(compare(preferences().sort));if(!partner.length)partner=[l]
 let nextItem=partner[(partner.indexOf(l)+1)%partner.length]
 return `<div class="training"><div class="movetitle"><strong>${drill.parent?'Sửa lỗi':test?'Kiểm tra':'Luyện tập'} · ${label(kind)}</strong><span>${completed} / ${total}</span></div><progress value="${completed}" max="${total}"></progress>
 <h2>${done?feedback:bot?'Máy đang đi…':'Lượt '+sides[game.turn()]}</h2>
 <p>${done&&drill.parent?'Lượt '+(at+1)+' · '+notation(at,last.san)+' · '+E(why(game,last,{...l,trap:true},moves,pos)):done?'Đúng ngay lần đầu '+correct+'/'+total+' lượt. '+wrong+' lần đi khác đáp án, '+hints+' lần gợi ý. '+(outcome.level?'Ôn lại vào '+new Date(outcome.next).toLocaleDateString('vi-VN')+'.':'Bài này đã vào danh sách cần ôn.'):goal}</p>
 ${!done&&feedback?'<p class="feedback '+(feedback.startsWith('Đúng')?'good':'')+'">'+E(feedback)+'</p>':''}
 ${!test&&!done&&!bot?btn(trial?.different?'tryplayed':'freeplay',icon(GitFork,16)+(trial?.different?'Đi tiếp với '+E(trial.ms.at(-1)):'Đi tự do từ đây'),'soft wide freePlay'):''}
 ${hint&&expected()?'<p class="tip">Thử '+moves[pos]+'. Đi '+pieces[expected().piece]+' từ '+expected().from+' đến '+expected().to+'.</p>':''}
 ${done?retryLinks():''}
 ${done&&reply&&!drill.parent?btn('forkreplay',icon(GitFork,16)+'Xem lại từng nước đáp','soft wide'):''}
 ${drill.parent&&done?'':done?'<div class="coach"><strong>'+icon(BookOpenCheck)+'Ghi nhớ</strong><p>'+E(reply?'Sau '+notation(reply.at-1,reply.selected.san)+', bạn đáp '+reply.selected.pv[0]+'. '+frames(reply.row,reply.selected)[1].text:kind==='points'||kind.startsWith('predict_')?notation(pos-1,last.san)+' · '+why(game,last,l,allMoves(l),pos):kind.startsWith('respond')?notation(pos-1,last.san)+' · '+reaction(l).answer:real?tip?.[1]||why(game,last,{...l,trap:true},moves,pos):kind.startsWith('judge')?notation(pos-1,last.san)+' · '+why(game,last,l,moves,pos):kind.startsWith('find')?notation(pos-1,last.san)+' · '+explain(game,last,{...l,moves},pos):l.trap?(defending?l.trap[6]:l.trap[5]):topic(l)?.plan||plan(l)||why(game,last,l,moves,pos))+'</p></div>':(!test?btn('hint',icon(Lightbulb,18)+'Gợi ý nước đi','soft','',!!bot):'')}
 </div><div class="foot">${done?btn('restart',icon(RotateCcw,19)+'Luyện lại','primary')+'<div class="choices">'+btn('stop','Xem bài','soft')+(due().length?btn('review','Ôn tiếp '+icon(ArrowRight,17),'soft'):btn('load:'+nextItem.i,'Bài tiếp '+icon(ArrowRight,17),'soft'))+'</div>':btn('stop',icon(ArrowLeft,18)+'Quay lại bài học','soft wide')}</div>`
}
function modal(title,html,wide=false){
 pause();controls()
 dlg.className=wide?'wideDialog':''
 dlg.innerHTML='<div class="dialogtitle"><h2>'+E(title)+'</h2>'+ib('close',X,'Đóng')+'</div><div class="body">'+html+'</div>'
 if(!dlg.open)dlg.showModal()
 dlg.querySelector('.body').scrollTop=0
}
function close(){if(dlg.open)dlg.close();dlg.innerHTML=''}
// The topic has independent controls so opening a puzzle preserves catalog filters.
const topicFilter={sort:'best',level:0}
function preferences(){
 if(dlg.open&&dlg.classList.contains('queenView'))return topicFilter
 return {sort:mem.sort||'best',level:Number(mem.level)||0}
}
const levelBadge=(a,lv=a.lv)=>'<span class="grade g'+lv+'">'+levels[lv]+'</span>'
const frequency=n=>n?num(n)+' ván':'Chưa gặp trong mẫu'
const netOrder=()=>preferences().sort==='online'
const sampleLabel=()=>netOrder()?'Online '+num(online.sample)+' ván':'TWIC '+num(sample)+' ván'
const freqLabel=a=>frequency(netOrder()?a.net:a.freq)
const citation=(t,u)=>'<a target="_blank" rel="noopener noreferrer" href="'+E(u)+'">'+E(t)+' ↗</a>'
const countName=(a)=>a.trap?'Thế trước bẫy':a.origin
const currentGroup=()=>group(l.family)
const nextEntries=(id=position(game),q='')=>paths(id,preferences().level,q,preferences().sort)
function retired(id){return String(id).startsWith('t')&&+String(id).slice(1)>=27}
function selectors(tactics=false,compact=false){
 const {sort,level}=preferences()
 return '<div class="optionsbar '+(compact?'compact':'')+'">'+(compact?'<select class="levelpick" aria-label="Trình độ">'+levels.map((t,j)=>'<option value="'+j+'" '+(level===j?'selected':'')+'>'+t+'</option>').join('')+'</select>':'<div class="levelrow">'+levels.map((t,j)=>btn('lv:'+j,t,'lv '+(level===j?'selected':'')+' lvl'+j)).join('')+'</div>')+'<select aria-label="Sắp xếp" class="sortpick">'+[['best','Đề xuất'],['popular',tactics?'Phổ biến · biến gốc TWIC':'Phổ biến nhất · TWIC'],['online',tactics?'Hay mắc · online':'Phổ biến · online'],['level','Trình độ tăng dần'],['abc','Tên A–Z']].map(([v,t])=>'<option value="'+v+'" '+(sort===v?'selected':'')+'>'+t+'</option>').join('')+'</select></div>'
}
function bindSelectors(root,cb){
 const set=(k,v)=>{
  if(preferences()===topicFilter)topicFilter[k]=v
  else{mem[k]=v;save()}
  root.querySelectorAll('.lv').forEach((x,i)=>x.classList.toggle('selected',i===preferences().level));cb()}
 root.querySelector('.sortpick').onchange=e=>set('sort',e.target.value)
 root.querySelectorAll('.lv').forEach((x,i)=>x.onclick=()=>set('level',i))
 const select=root.querySelector('.levelpick')
 if(select)select.onchange=e=>set('level',+e.target.value)
}
function installSymbols(){
 let body=''
 for(let c of ['w','b'])for(let t of 'PNBRQK')body+='<symbol id="tiny'+c+t+'" viewBox="0 0 100 100">'+carved(c+t).replace('<svg ','<svg width="100" height="100" ')+'</symbol>'
 document.body.insertAdjacentHTML('afterbegin','<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><pattern id="checks" width="20" height="20" patternUnits="userSpaceOnUse"><path fill="#ead3b0" d="M0 0h20v20H0z"/><path fill="#a77859" d="M10 0h10v10H10zM0 10h10v10H0z"/></pattern>'+body+'</defs></svg>')
}
installSymbols()
const diagramCache=new Map()
function diagram(a,reverse=false){
 const key=reverse?~a.i:a.i
 if(diagramCache.has(key))return diagramCache.get(key)
 const img=tinyBoard(nodes[a.route.at(-1)][0],nodes[a.route.at(-2)][0],a.pgn,reverse)
 diagramCache.set(key,img);return img
}
function tinyBoard(fen,previous,label,reverse=false){
 const sqs=k=>k.split(' ')[0].replaceAll('/','').replace(/[1-8]/g,d=>'.'.repeat(+d))
 const current=sqs(fen),prev=sqs(previous)
 let img='<svg viewBox="0 0 80 80" class="openingIcon" role="img" aria-label="'+E(label)+'"><rect width="80" height="80" fill="url(#checks)"/>'
 for(let j=0;j<64;j++){
 const p=current[j],place=reverse?63-j:j,x=place%8*10,y=(place>>3)*10
 if(p!==prev[j])img+='<rect x="'+x+'" y="'+y+'" width="10" height="10" fill="#dfec60"/>'
 if(p!=='.')img+='<use x="'+(x-.6)+'" y="'+(y-.6)+'" width="11.2" height="11.2" href="#tiny'+(p===p.toUpperCase()?'w':'b')+p.toUpperCase()+'"/>'
 }
 return img+'</svg>'
}
function analyzeInput(raw){
 let s=raw.trim()
 if(!s)return null
 if(s.split(' ')[0].split('/').length===8){
 try{const b=new Chess(s.split(/\s+/).length===4?s+' 0 1':s);return {id:position(b),turn:b.turn(),description:'Thế FEN'}}catch{return {err:'Kiểm tra chuỗi FEN, gồm cả bên tới lượt và quyền nhập thành.'}}
 }
 if(!/^(?:\[|\d+\.|[a-h][34]\b|N[acfh]3\b)/.test(s))return null
 try{
  const b=new Chess()
  if(s.length>30000)throw Error()
  b.loadPgn(s)
  const h=b.history()
  if(!h.length)return null
  let i=h.length
  while(i&&position(b)===undefined){b.undo();i--}
  if(!i)return {err:'Chưa tìm thấy thế sau nước đầu trong thư viện.'}
  return {id:position(b),turn:b.turn(),description:'Khớp '+i+'/'+h.length+' lượt · '+(i<h.length?'thế gần nhất · ':'')+notation(i-1,h[i-1])}
 }catch{return {err:'Dãy nước chưa hoàn chỉnh. Thử 1.d4 d5 2.c4 hoặc d4 d5 c4.'}}
}
function branchRows(el,id,q='',description=''){
 if(id===undefined){el.innerHTML='<div class="empty">Thế này nằm ngoài chỉ mục biến gốc. Quay về bài học để luyện tiếp theo nhánh hiện tại.</div>';return 0}
 const xs=nextEntries(id,q),all=index.get(id)||[],end=all.filter(([i,j])=>lines[i].moves.length===j).map(([i])=>lines[i]).sort(compare('best'))[0]
 const side=nodes[id][0].split(' ')[1]
 const exact=end?end.title+(end.sub==='Thế cờ cơ bản'?'':' · '+end.sub):''
 let html='<div class="situation">'+(description?'<small>'+E(description)+'</small>':'')+(end?btn('jump:'+end.i+':'+end.moves.length,E(exact)+icon(ChevronRight,15),'exact'):'')+'<small>'+sides[side]+' đi · '+xs.length+' lựa chọn'+(nodes[id][2]?' · Stockfish gợi ý '+E(nodes[id][2]):'')+'</small></div>'
 const first=(preferences().sort==='best'?xs:paths(id,preferences().level,q,'best')).find(x=>x.best||x.loss<=38)
 if(first)html+='<div class="situation">'+btn('find:'+first.a.i+':'+first.j,icon(Target,16)+'Luyện từ thế này','startpos')+'</div>'
 html+=xs.map((x,i)=>{
 let a=x.a
 return btn('jump:'+a.i+':'+(x.j+1),'<b class="san">'+E(x.m)+'</b><div><strong>'+E(a.title)+'</strong><small>'+E(a.sub)+'</small><small>'+levelBadge(a)+' '+freqLabel(x)+(netOrder()?' online':' TWIC')+' · '+x.qty+' dòng</small></div>'+(x.best?icon(Star,17):icon(ChevronRight,15)),'branch '+(i===0&&preferences().sort==='best'?'best':''),a.pgn)
 }).join('')
 if(!xs.length)html+='<p class="empty">'+(preferences().level||q?'Không có nhánh phù hợp. Thử bỏ bộ lọc.':'Đã hết nhánh trong thư viện. Bạn có thể luyện lại biến này.')+'</p>'
 el.innerHTML=html;el.scrollTop=0
 return xs.length
}
function matchQuery(query){
 const q=norm(query),terms=q.split(' ')
 return a=>!q||a.search.includes(q)||terms.every(w=>a.search.startsWith(w)||a.search.includes(' '+w))
}
const matches=(a,query)=>matchQuery(query)(a)
function item(a,compact,featured=false){
 const tr=a.trap,q=queenIndex[a.tid],desc=q?a.title+' · '+sides[q.side]+' thí '+q.piece.toLowerCase().replace(' + ',' và '):tr?a.title+' · '+lines[tr[0]].sub:a.pgn
 const meta=q&&!netOrder()?q.motif:tr?netOrder()?'Nước lỗi · '+frequency(a.net):'Biến gốc · '+frequency(a.freq):freqLabel(a)+' · '+a.origin
 return '<div class="entry '+(a===l?'current':'')+'">'+btn('load:'+a.i,'<div><strong>'+(!tr&&(!compact||l.family!==a.family)?E(a.title)+' · ':'')+E(a.sub)+'</strong><small>'+a.eco+' · '+E(desc)+'</small><small class="entrymeta">'+levelBadge(a)+E(meta)+(a.loss>120&&!tr?' · Cần thận trọng':'')+'</small></div>'+(compact?icon(ChevronRight,16):''),'entrymain')+(featured?btn('solvefrom:'+a.i,icon(Target,15)+'Tự giải','chip sacQuiz'):'')+(compact?'':bookmark(a.i))+'</div>'
}
function populate(el,arr,query='',compact=false,ignore=false,featured=false){
 const {level,sort}=preferences(),match=matchQuery(query)
 let result=arr.filter(a=>(ignore||allowed(a,level))&&match(a)).sort(compare(sort))
 if(featured&&sort==='best')result.sort((a,b)=>(b.tid===70)-(a.tid===70)||a.lv-b.lv||b.net-a.net)
 let idx=0,pageSize=result.every(a=>a.trap)?result.length:35
 el.innerHTML=result.length?'':'<div class="empty">Không có bài phù hợp. Thử bỏ bộ lọc hoặc tìm bằng mã ECO.</div>'
 el.scrollTop=0
 function more(){
  el.querySelector('.more')?.remove()
  el.insertAdjacentHTML('beforeend',result.slice(idx,idx+pageSize).map(a=>item(a,compact,featured)).join(''))
  idx+=pageSize
  if(idx<result.length){el.insertAdjacentHTML('beforeend',btn('more','Xem thêm · Còn '+num(result.length-idx),'soft more'));el.querySelector('.more').onclick=more}
 }
 more();return result.length
}
// The index retains the original row IDs for bookmarks, drills and transpositions.
let catalog
function catalogIndex(){
 if(catalog)return catalog
 const byFirst=new Map(),replies=new Map()
 for(const a of lines){
  const [first,next]=a.moves
  if(!byFirst.has(first)){byFirst.set(first,[]);replies.set(first,new Map())}
  byFirst.get(first).push(a)
  const counts=replies.get(first)
  if(next)counts.set(next,(counts.get(next)||0)+1)
 }
 for(const [m,freq] of replies)replies.set(m,[...freq.keys()].sort((a,b)=>freq.get(b)-freq.get(a)))
 const choices=[...byFirst.keys()].sort((a,b)=>byFirst.get(b).length-byFirst.get(a).length)
 const families=groups.map(g=>({...g,tactics:trapsFor(g.f)}))
 catalog={choices,byFirst,replies,families}
 return catalog
}
function browseControls(){
 const {choices,replies}=catalogIndex()
 const black=mem.side==='b',mode=mem.browse||'side'
 const button=(name,text,on)=>btn(name,text,'browsePick'+(on?' on':'')).replace('<button ','<button aria-pressed="'+on+'" ')
 const head='<div class="browseTabs">'+[['side',Grid2X2,'Theo màu quân'],['level',GraduationCap,'Theo trình độ'],['popular',Flame,'Phổ biến nhất']].map(([k,i,t])=>button('browse:'+k,icon(i,17)+t,k===mode)).join('')+'</div>'
 if(mode==='level')return head+'<div class="browseTools roadmap">'+icon(Route,18)+'<span>'+['Học từ cơ bản đến nâng cao','Nắm trung tâm, phát triển quân và nhập thành','Chọn kế hoạch theo cách đối thủ đáp','So sánh biến khó và chuyển sang trung cuộc'][mem.level||0]+'</span>'+btn('courses','Lộ trình '+icon(ChevronRight,15),'chip')+'</div>'
 if(mode==='popular')return head+'<div class="browseTools sources">'+['popular','online'].map((k,j)=>button('source:'+k,j?'Online · '+num(online.sample):'Giải đấu · '+num(sample),mem.sort===k)).join('')+'</div>'
 const first=mem.firstMove||'',respond=mem.replyMove||''
 const menu=(key,label,values,current)=>'<select id="'+key+'" aria-label="'+label+'"><option value="">'+label+'</option>'+values.map(s=>'<option '+(current===s?'selected':'')+' value="'+s+'">'+(key==='firstMove'?'1. ':'1…')+s+'</option>').join('')+'</select>'
 const repliesHere=first?replies.get(first):[]
 return head+'<div class="browseTools">'+['w','b'].map((k,j)=>button('side:'+k,'<i class="pieceDot '+k+'"></i>'+sides[k],j===Number(black))).join('')+
 menu('firstMove',black?'Đối thủ mở đầu':'Nước mở đầu',choices,first)+(first?menu('replyMove',black?'Bạn đáp':'Đối thủ đáp',repliesHere,respond):'')+'</div>'
}
function library(mode='library',family='',scoped=false){
 const trapsMode=mode==='traps',saved=mode==='saved',home=!trapsMode&&!saved&&!family
 const list=trapsMode?puzzles:saved?mem.book.map(byId).filter(Boolean):lines
 let filter=trapsMode||saved?'all':family?'fam':'group'
 const opts=trapsMode?[['all','Tất cả bẫy'],['queen','Thí quân đoạt hậu'],['mate','Chiếu hết'],['here','Cùng khai cuộc']]:saved?[['all','Tất cả'],['books','Khai cuộc'],['t','Bẫy']]:family?[['group','‹ Thư viện'],['fam','Các biến'],['here','Bẫy liên quan']]:[['group','Theo nhóm'],['all','Tất cả biến'],['position','Thế trên bàn']]
 modal(trapsMode?'Kho bẫy khai cuộc':saved?'Đã lưu':family?vietnam(family):'Thư viện khai cuộc',`
 ${home?'<div class="browse"></div>':''}
 <div class="field">${icon(Search,19)}<input aria-label="Tìm kiếm" placeholder="${trapsMode?'Tên bẫy, khai cuộc, mã ECO...':'Tên, ECO, dãy nước đi, PGN hoặc FEN…'}" id="q" autocomplete="off">${ib('clear',X,'Xóa tìm kiếm','clear',16)}</div>
 ${selectors(trapsMode)}
 <div class="filters" id="filt">${opts.map(([k,t])=>btn('filter:'+k,(k==='queen'?icon(Swords,15):'')+t,'chip')).join('')}${trapsMode?btn('errors','Lỗi thực chiến · '+num(Object.keys(online.cases).length),'chip incidentChip'):''}${home?'<select class="ecoSelect" aria-label="Nhóm ECO"><option value="group">ECO</option>'+[...'ABCDE'].map(c=>'<option>'+c+'</option>').join('')+'</select>':''}</div>
 <div class="rbar"><div class="resultcount"></div>${ib('method',CircleHelp,'Cách xếp hạng và nguồn','',17)}</div><div class="results"></div>`,true)
 dlg.classList.add('libraryView')
 const res=$('.results'),qField=$('#q'),sorter=dlg.querySelector('.sortpick'),browse=dlg.querySelector('.browse')
 const scope=()=> (home||scoped)&&(mem.browse||'side')==='side'&&mem.firstMove
 const fits=a=>!scope()||a.moves[0]===mem.firstMove&&(!mem.replyMove||a.moves[1]===mem.replyMove)
 function sync(){
  if(!browse)return
  browse.innerHTML=browseControls()
  sorter.value=preferences().sort
  sorter.hidden=mem.browse==='popular'
  dlg.querySelectorAll('.lv').forEach((b,i)=>b.classList.toggle('selected',i===preferences().level))
 }
 function update(){
  const q=qField.value.trim(),counter=$('.resultcount')
  $('.clear').style.visibility=q?'visible':'hidden'
  dlg.querySelectorAll('#filt .chip').forEach(b=>b.classList.toggle('picked',b.dataset.a==='filter:'+filter))
  dlg.classList.toggle('queenView',filter==='queen')
  const pref=preferences()
  if(trapsMode){
   sorter.value=pref.sort
   dlg.querySelectorAll('.lv').forEach((b,i)=>b.classList.toggle('selected',i===pref.level))
  }
  if(home)dlg.querySelector('.ecoSelect').value=filter.length===1?filter:'group'
  const read=!saved&&!trapsMode?analyzeInput(q):null
  if(read||filter==='position'){
   if(read?.err){res.innerHTML='<div class="empty">'+read.err+'</div>';counter.textContent='Nhận diện thế cờ';return}
   const n=branchRows(res,read?read.id:position(game),read?'':q,read?.description||'Thế hiện tại')
   counter.textContent='Tìm theo vị trí · '+n+' nước tiếp theo'
   return
  }
  if(filter==='group'&&!q){
   const pool=scope()?catalogIndex().byFirst.get(mem.firstMove):lines
   const eligible=x=>allowed(x,pref.level)&&fits(x)
   const gs=[]
   for(const g of catalogIndex().families){
    const rows=g.list.filter(eligible)
    if(!rows.length)continue
    const a=eligible(g.a)?g.a:rows.reduce((x,y)=>x.score>=y.score?x:y)
    const count=g.tactics.filter(eligible).length
    const defense=mem.browse!=='level'&&mem.side==='b'&&pref.sort==='best'&&/Defense|Gambit Declined/.test(g.f)
   const bonus=defense?75:0
    gs.push({...g,a,total:rows.length,count,score:g.score+bonus})
   }
   const order=mem.browse==='level'&&!pref.level&&pref.sort==='best'?'level':pref.sort
   gs.sort(compare(order))
   res.innerHTML=gs.length?'<div class="groups"></div>':'<div class="empty">Không có nhóm phù hợp. Hãy đổi nước đi hoặc chọn tất cả trình độ.</div>'
   let page=0
   function more(){
    res.querySelector('.more')?.remove()
    res.querySelector('.groups').insertAdjacentHTML('beforeend',gs.slice(page,page+12).map(g=>btn('group:'+g.idx,diagram(g.a,mem.side==='b'&&(mem.browse||'side')==='side')+'<div><b>'+E(g.title)+'</b><small>'+E(g.f)+'</small><small class="entrymeta">'+levelBadge(g,pref.level||g.lv)+'<span>'+num(g.total)+' biến · '+g.count+' bẫy</span></small>'+(pref.sort==='popular'||pref.sort==='online'?'<small class="gameCount">'+freqLabel(g)+'</small>':'')+'</div>'+icon(ChevronRight,17),'group',g.a.pgn)).join(''))
    page+=12
    if(page<gs.length){res.insertAdjacentHTML('beforeend',btn('more','Xem thêm · Còn '+num(gs.length-page)+' nhóm','soft more'));res.querySelector('.more').onclick=more}
   }
   if(gs.length)more()
   counter.textContent=num(pool.filter(eligible).length)+' biến · '+gs.length+' nhóm'+(pref.sort==='popular'||pref.sort==='online'?' · '+sampleLabel():'')
   res.scrollTop=0;return
  }
  let subset=filter==='fam'?group(family):filter==='here'?trapsFor(family||l.family):filter==='queen'?puzzles.filter(p=>queenIndex[p.tid]):filter==='mate'?puzzles.filter(p=>p.moves.at(-1).endsWith('#')):filter==='books'?list.filter(a=>!a.trap):filter==='t'?list.filter(a=>a.trap):filter.length===1?lines.filter(a=>a.eco[0]===filter):list
  if(scope()&&mode!=='search')subset=subset.filter(fits)
  const n=populate(res,subset,q,false,false,filter==='queen')
  counter.textContent=num(n)+(filter==='queen'?' bài · Thí quân đoạt hậu':' kết quả'+(filter==='here'||trapsMode?(netOrder()?' · Nước lỗi trong mẫu online':' · Biến gốc trong TWIC'):' · '+sampleLabel()))
  if(!n&&!q&&!pref.level&&(filter==='here'||trapsMode))res.innerHTML='<div class="empty">Chưa có bẫy được biên soạn cho nhóm này.<br><br>'+btn('traps','Mở kho bẫy','soft')+'</div>'
  if(saved&&!n&&!mem.book.length)res.innerHTML='<div class="empty">Nhấn biểu tượng đánh dấu trên bài học để lưu vào đây.</div>'
 }
 if(home){
  browse.onclick=e=>{
   const key=e.target.closest('button')?.dataset.a
   if(!key)return
   const [k,v]=key.split(':')
   if(k==='browse'){
    const prev=mem.browse||'side'
    mem.views??={}
    mem.views[prev]={level:mem.level||0,sort:mem.sort||'best'}
    mem.browse=v;mem.sort=v==='popular'?mem.source||'popular':mem.views[v]?.sort||'best'
    mem.level=mem.views[v]?.level||0;filter='group';qField.value=''
   }else if(k==='source'){mem.sort=mem.source=v}
   else if(k==='side'){mem.side=v;filter='group';qField.value=''}
   else return
   save();sync();update()
  }
  browse.onchange=e=>{
   if(!['firstMove','replyMove'].includes(e.target.id))return
   mem[e.target.id]=e.target.value
   if(e.target.id==='firstMove')mem.replyMove=''
   qField.value='';filter='group';save();sync();update()
  }
  dlg.querySelector('.ecoSelect').onchange=e=>{filter=e.target.value;qField.value='';update()}
  if(mem.browse==='popular')mem.sort=mem.source||'popular'
 }
 res.onclick=e=>{
  const a=e.target.closest('button')?.dataset.a
  if(a?.startsWith('group:')){e.stopPropagation();return library('library',sorted[+a.split(':')[1]],true)}
  if(a?.startsWith('load:')&&(home||scoped)&&mem.side==='b'&&(mem.browse||'side')==='side'){
   e.stopPropagation();load(byId(a.split(':')[1]));flip=true;draw()
  }
 }
 qField.oninput=update;$('.clear').onclick=()=>{qField.value='';update();qField.focus()}
 $('#filt').onclick=e=>{
  const choice=e.target.closest('button')?.dataset.a
  if(!choice?.startsWith('filter:'))return
  filter=choice.split(':')[1]
  if(['group','position','queen'].includes(filter))qField.value=''
  if(filter==='group'&&family)return library()
  if(filter==='queen')Object.assign(topicFilter,{sort:'best',level:0})
  update()
 }
 bindSelectors(dlg,()=>{sync();update()})
 sync();update();if(mode==='search')qField.focus()
}
function donate(){
 modal('Ủng hộ QuanDepTrai', '<div class="donateContent"><p>Nếu QuanDepTrai giúp bạn học cờ, bạn có thể ủng hộ để mình tiếp tục phát triển trang.</p><div class="donateCard"><img src="'+DONATE_IMAGE+'" width="1013" height="1107" alt="Mã QR MoMo nhận ủng hộ của KIEU HOANG QUAN"></div><strong>MoMo · KIEU HOANG QUAN</strong><p>Quét bằng MoMo hoặc ứng dụng ngân hàng hỗ trợ VietQR.</p><a class="donateDownload" href="'+DONATE_IMAGE+'" download="QuanDepTrai-MoMo.png">Lưu ảnh QR</a></div>')
}
function settings(){
 modal('Cài đặt bàn cờ',`<h3>Màu bàn cờ</h3><div class="choices">${['Xanh lá','Gỗ','Xanh lam'].map((t,j)=>btn('theme:'+j,'<i class="swatch theme'+j+'"></i>'+t,'option '+(mem.theme===j?'picked':''))).join('')}</div>
 <h3>Tốc độ tự phát</h3><div class="choices">${[[2600,'Chậm'],[1700,'Vừa'],[900,'Nhanh']].map(([k,t])=>btn('speed:'+k,t,'option '+(mem.speed===k?'picked':''))).join('')}</div>
 ${[['coords','Hiện tọa độ'],['arrows','Mũi tên minh họa'],['grading','Tự chấm nước đi bằng Stockfish']].map(([k,t])=>btn('toggle:'+k,t+'<span class="toggle '+(mem[k]?'on':'')+'"></span>','pref')).join('')}
 ${btn('close','Xong','primary')}<p class="buildInfo">QuanDepTrai 8.1</p>`)
}
function help(){
 modal('Hướng dẫn sử dụng',`<article><h3>1. Chọn khai cuộc</h3><p>Mở Lộ trình để chọn trong ${chapters.length} bài có chú giải ở các thời điểm then chốt. Dùng ô tìm kiếm hoặc phím / để tìm tên tiếng Việt, tên quốc tế, mã ECO hoặc dãy nước. Dán PGN hoặc FEN để nhận diện thế cờ. Mở “Các biến” → “Từ thế này” để xem các nước tiếp theo, kể cả qua chuyển vị. Khi chọn nhánh, trang mở thứ tự chuẩn của dòng đó.</p>
 <h3>2. Học trên bàn cờ</h3><p>Bấm Tiếp để vừa đi vừa đọc lời giải. Chọn dòng có biểu tượng danh sách để nhảy đến bất kỳ nước nào. Dùng ← → hoặc nút phát để xem liên tục. Màu bàn thay đổi độc lập với bộ quân gỗ. Home và End đi về đầu hoặc cuối. F đảo bàn cờ. Hai ô vàng là nước vừa đi. Chạm tên ô gạch chân trong lời giảng để đánh dấu trên bàn. Chạm lại để bỏ dấu. Mũi tên từ quân vừa đi dùng màu cam cho tấn công, xanh lá cho bảo vệ và xanh lam cho ô trống mà quân đó khống chế.</p><p>Chọn quân rồi chọn ô đích hoặc kéo thả. Khi đi sang một nhánh có trong thư viện, bài học sẽ chuyển sang nhánh đó. Chọn Đọc thế để so sánh hai bên và tự đi thử. Tới thế chính đưa bạn thẳng đến vị trí đặc trưng. Khi tới cuối bài cơ bản, chọn Sang trung cuộc để học tiếp hoặc mở Luyện tập → Trung cuộc. Trong mục Bẫy có thêm lỗi thực chiến ở các thế đã có dữ liệu.</p>
 <h3>Đi khác biến gốc</h3><p>Trong bài học, đi nước hợp lệ khác để mở nhánh tự do. Bạn có thể đi cả hai bên hoặc bật Máy tự đáp. Bấm Biến gốc để trở về ngay trước nước rẽ. Lưu nhánh giữ dãy nước đến vị trí hiện tại trong Nghiên cứu → Danh sách. Bấm tên khai cuộc nếu muốn chuyển sang bài tương ứng.</p>
 <h3>3. Luyện lại và tránh bẫy</h3><p>Muốn tự tìm nước tốt, chọn “Các biến” → “Từ thế này” → “Luyện từ thế này”. Chọn Luyện tập, chọn màu và phạm vi. Biến gốc luyện các nước nhận diện khai cuộc. Khai cuộc học thêm đoạn phát triển. Trung cuộc luyện đoạn nối do máy phân tích. Cả bài ghép cả hai đoạn. Từ đây bắt đầu tại thế đang xem. Ôn nhanh chọn những mốc chính cho cả hai màu. Sau mỗi đáp án đúng, đọc lời giải rồi chọn Mốc tiếp theo. Phần ôn này có lịch riêng. Mục Bẫy khai cuộc → Lỗi thực chiến cho phép lọc theo nước thường mắc và tập cách phòng tránh hoặc khai thác. Bài bẫy cho phép tập từ trước hoặc sau sai lầm. Ký hiệu ? chỉ nước mắc bẫy. Dòng minh họa có thể gồm nhiều sai lầm liên tiếp. Một nước khác đáp án vẫn có thể là nước tốt.</p>
 <h3>Nghiên cứu bàn cờ</h3><p>Chọn Nghiên cứu để mở bàn tự do. Đi quân cho cả hai bên hoặc bật Máy tự đáp. Chọn Từ ván hiện tại để lấy một phần hay toàn bộ danh sách nước đi của bài vừa xem. Trong Danh sách, bạn có thể thêm nước bằng ký hiệu, dán PGN, chấm cả ván hoặc trở về một nhánh trước đó. Ẩn gợi ý giúp tự tìm nước nhưng vẫn chấm nước vừa đi.</p><h3>Chọn nước</h3><p>Trong Luyện tập, chọn Chọn nước để so hai cách chơi tại thế chính. Điểm dương ở bài này có lợi cho bên đang lựa chọn. Khi chênh dưới 0,70, trang không tính sai. Bấm Nghiên cứu để đi tiếp ở vị trí bất kỳ. Trên bàn nghiên cứu, điểm luôn theo phía Trắng.</p><h3>Nếu đối thủ đổi biến</h3><p>Chọn Đổi biến cạnh nước tiếp theo, hoặc cạnh Đọc thế trên điện thoại. Ở những thế ít gặp, Các chỗ rẽ đưa bạn tới mốc gần trong bài. Chọn một nước trong mẫu TWIC, dùng mũi tên xem tiếp hoặc chọn Tự đáp. Phần trăm thể hiện tần suất trong mẫu ván tới thế đó. Mặc định ưu tiên đánh giá tốt cho bên đi, còn chế độ Phổ biến nhất · TWIC ưu tiên số ván. Tối đa năm nước được hiển thị. Mẫu nhỏ chỉ giúp tham khảo. Stockfish 17.1 tính phần đáp minh họa. Muốn thử mà chưa xem lời giải, chọn Luyện tập → Đối thủ đổi biến. Để thử nước khác ngoài mẫu, vào Phân tích.</p><h3>4. Phân tích nước đi</h3><p>Chạm nhãn cạnh ký hiệu nước để xem lý do, nước thay thế và ba phương án đáp nếu có. Chọn Phân tích để tự đi cả hai bên, kể cả ngoài bài. Nút Máy tự đáp cho bạn cầm bên tới lượt. Dùng nút PGN trên thanh tiêu đề để dán một ván, chấm từng nước, lưu dãy đang xem hoặc mở ván mới. Chọn Bài học để trở lại đúng vị trí cũ. Chế độ kiểm tra ẩn đánh giá.</p>${btn('labhelp','Cách chấm nước','soft wide')}
 <h3>5. Ôn cách quãng</h3><p>Mở Tiến độ để luyện lại đúng lịch. Tiến độ và dấu trang được lưu trên trình duyệt của máy này.</p></article><div class="choices">${btn('basics','Kiến thức cơ bản','soft')}${btn('info','Dữ liệu và nguồn','soft')}</div>`)
}
function basics(){
 modal('Nền tảng khai cuộc',`<article><h3>Chiếm trung tâm</h3><p>Để ý d4, e4, d5 và e5. Tốt ở giữa vừa chiếm không gian vừa mở đường cho quân khác. Bạn cũng có thể gây áp lực từ xa bằng tượng và mã.</p><h3>Phát triển quân và đưa vua tới nơi an toàn</h3><p>Đưa mã, tượng vào cuộc và chuẩn bị nhập thành. Trước khi đi cùng một quân nhiều lần, hãy kiểm tra đối thủ có thể tranh thủ phát triển hay không.</p><h3>Kiểm tra đòn chiến thuật</h3><p>Sau mỗi nước của đối thủ, hãy tìm các nước chiếu, bắt quân và đe dọa của cả hai bên. Trước khi ăn quân tưởng như miễn phí, kiểm tra đường vừa mở về phía vua hoặc hậu.</p><h3>Đọc ký hiệu</h3><p>K là vua, Q là hậu, R là xe, B là tượng, N là mã. Tốt chỉ ghi tên ô đích. Ví dụ 3.Bc4 là Trắng đưa tượng lên c4 ở nước thứ ba, 3...Bc5 là Đen đáp lại.</p><p>× hoặc x là bắt quân, + là chiếu, # là chiếu hết. O-O là nhập thành ngắn và O-O-O là nhập thành dài.</p></article>${btn('load:'+homeLine.i,'Bắt đầu với khai cuộc Ý','primary')}`)
}
function compareLesson(a){
 if(a.moves.length<3)return ''
 const picks=[]
 for(let j=a.moves.length-1;j>=Math.max(2,a.moves.length-6);j--){
  const options=paths(a.route[j])
  const other=options.find(x=>x.m!==a.moves[j]&&x.freq>=3&&x.loss<=55)
  const shown=options.find(x=>x.m===a.moves[j])
  if(shown&&other)picks.push({j,shown,other})
 }
 if(!picks.length)return ''
 const {j,shown,other}=picks[0]
 const compareRow=x=>btn('jump:'+x.a.i+':'+(x.j+1),'<b>'+E(x.m)+'</b><small>'+num(x.freq)+' ván</small>','soft')
 return '<h3>So sánh ở nước '+(Math.floor(j/2)+1)+'</h3><p>Sau '+E(notation(j-1,a.moves[j-1]))+', '+sides[j%2?'b':'w']+' có thể chọn '+E(shown.m)+' như trong bài hoặc thử '+E(other.m)+'. Xem mỗi nước thay đổi ô nào rồi so sánh phản ứng của đối thủ.</p><div class="quick">'+btn('jump:'+a.i+':'+(j+1),'<b>'+E(shown.m)+'</b><small>'+num(shown.freq)+' ván</small>','soft')+compareRow(other)+'</div>'
}
function roadMap(a){
 const ended=pos>=allMoves(a).length,n=ended?Math.max(0,pos-6):pos
 const rows=road(a,n,allMoves(a))
 let out='<h3>'+(ended?'Kế hoạch ở đoạn cuối':'Kế hoạch từ thế đang xem')+'</h3>'
 for(const c of (n%2?['b','w']:['w','b'])){
  const xs=rows[c]
  if(!xs.length)continue
  const moment=xs.reduce((a,b)=>a.weight>b.weight?a:b)
  out+='<div class="sideplan"><div><b>'+sides[c]+'</b>'+xs.map(x=>btn('seek:'+(x.j+1),notation(x.j,x.m),'planmove '+(moment===x?'leadmove':''))).join('')+'</div><p>'+E(moment.hint)+'</p></div>'
 }
 return out
}
function reactionLink(a){
 const x=reaction(a)
 if(!x)return ''
 return '<h3>Phản ứng trong biến này</h3>'+btn('respond:'+x.i,icon(ShieldCheck,19)+'<div><b>'+E(x.note)+'</b><small>Thử trên bàn · Lượt '+(x.i+1)+'</small></div>'+icon(ChevronRight,16),'route response')
}
const knownPaths=new Map()
function routeOf(a){
 if(knownPaths.has(a.i))return knownPaths.get(a.i)
 const board=new Chess(),route=[a.route[0]]
 for(const m of allMoves(a)){board.move(m);route.push(position(board))}
 knownPaths.set(a.i,route)
 return route
}
function exampleAt(a,j,src){
 const id=routeOf(a)[j]
 if(src==='line')return [0,...comparisons[a.i][j]]
 if(src==='model')return [topic(a).freq,...topic(a).forks[j+1]]
 if(src==='online'){
  const [n,total,...other]=online.cases[id]
  return [n,...other.slice(0,4),total]
 }
 return cases[id]
}
const errorState={q:'',level:0,sort:'count',scroll:0}
function errorList(from){
 if(!from)Object.assign(errorState,{q:'',level:preferences().level,sort:'count',scroll:0})
 const state=errorState
 const all=Object.entries(online.cases).map(([id,[n,total,bad,alt,x,y,i,j]])=>{
  const a=lines[i],ms=a.moves.slice(0,j),title=a.title+' · '+notation(j,bad[0])+'?'
  const search=norm([a.title,a.name,a.eco,ms.join(' '),bad[0],alt[0],vietnam(a.family)].join(' '))
  return {id,n,total,bad,alt,i,j,a,x,y,ms,title,search,lv:a.lv}
 })
 modal('Lỗi thực chiến', '<div class="field">'+icon(Search,18)+'<input type="search" id="eq" aria-label="Tìm lỗi thực chiến" placeholder="Tìm khai cuộc, ECO, nước lỗi…" value="'+E(state.q)+'"></div><div class="optionsbar"><div class="levelrow">'+levels.map((t,j)=>btn('elv:'+j,t,'lv lvl'+j)).join('')+'</div><select aria-label="Thứ tự lỗi" class="errororder"><option value="count">Mắc nhiều nhất</option><option value="loss">Thiệt hại lớn nhất</option><option value="early">Gặp sớm nhất</option></select></div><div class="rbar"><div class="resultcount"></div>'+btn('traps','Kho bẫy','chip')+'</div><div class="results errorRows"></div>',true)
 const box=$('.errorRows')
 function renderList(){
  const list=all.filter(x=>allowed(x,state.level)&&matches(x,state.q)).sort((a,b)=>(state.sort==='early'?a.j-b.j:state.sort==='loss'?b.x-b.y-a.x+a.y:0)||b.n-a.n)
  dlg.querySelectorAll('.lv').forEach((el,j)=>el.classList.toggle('selected',state.level===j))
  $('.resultcount').textContent=num(list.length)+' thế · Mẫu online '+num(online.sample)+' ván'
  box.innerHTML=list.length?list.map(({id,n,total,bad,alt,i,j,a,ms,title})=>btn('incident:'+id,'<div><b>'+E(title)+'</b><small>'+levelBadge(a)+num(n)+'/'+num(total)+' ván đi '+bad[0]+' · Thử '+alt[0]+'</small><small>'+E(pgn(ms))+'</small></div>'+icon(ChevronRight,17),'incidentRow')).join(''):'<p class="empty">Chưa tìm thấy lỗi phù hợp. Hãy thử tên khác hoặc bỏ bộ lọc.</p>'
  box.scrollTop=state.scroll
 }
 function update(values){Object.assign(state,values,{scroll:0});renderList()}
 $('#eq').oninput=e=>update({q:e.target.value})
 dlg.querySelectorAll('.lv').forEach((el,j)=>el.onclick=()=>update({level:j}))
 $('.errororder').value=state.sort;$('.errororder').onchange=e=>update({sort:e.target.value})
 box.onclick=()=>{state.scroll=box.scrollTop}
 renderList()
}
function examples(a){
 const entries=[]
 for(const source of ['','model','line','online']){
  const opts=[]
  routeOf(a).forEach((id,j)=>{
   if(source==='line'?comparisons[a.i]?.[j]:source==='online'?online.cases[id]:source==='model'?topic(a)?.forks?.[j+1]:cases[id])opts.push({j,source,d:exampleAt(a,j,source)})
  })
  entries.push(...opts.reverse())
 }
 return entries
}
function practical(j,src='',fromList=false){
 const info=exampleAt(l,j,src),suffix=src?':'+src:'',prefix=allMoves(l).slice(0,j)
 if(!info)return
 const [count,wrong,good,x,y,total]=info,side=sides[j%2?'b':'w']
 function variation(steps,err){
  const example=new Chess()
  prefix.forEach(m=>example.move(m))
  const notes=[]
  let list=steps.map((s,i)=>{
   const m=example.move(s)
   if(i<2)notes.push('<p><b>'+notation(i+j,s)+'</b> · '+E(err&&i===0&&src==='model'?topic(l).notes[j+1]:why(example,m,{...l,trap:true},prefix.concat(steps),j+i+1))+'</p>')
   return (i&&(j+i)%2===1?'':1+Math.floor((i+j)/2)+((j+i)%2?'...':'. '))+s
  })
  return '<section class="case '+(err?'warn':'')+'"><h3>'+(err?src==='line'?'Nước trong bài':'Nước gặp trong mẫu':'Phương án thay thế')+'</h3><strong>'+list.join(' ')+'</strong>'+notes.join('')+btn((err?'punish:':'repair:')+j+suffix,icon(err?Swords:ShieldCheck,17)+(err?'Luyện khai thác':'Luyện cách xử lý'),'soft wide')+'</section>'
 }
 const verdict=y< -5000?'có thể bị chiếu hết':x>5000?'bỏ lỡ đòn chiếu hết':'giảm khoảng '+((x-y)/100).toLocaleString('vi-VN',{maximumFractionDigits:2})+' tốt so với '+good[0]
 const key=routeOf(l)[j]+' '+wrong[0]+' '+good[0]
 const tip=pitfalls[key]
 const insight=tip?'<div class="pitfall"><b>'+E(tip[0])+'</b><p>'+E(tip[1])+'</p>'+citation('Đọc thêm về khai cuộc · Chess.com','https://www.chess.com/openings/'+tip[2])+'</div>':''
 const origin=src==='line'?'trong biến này':src==='online'?'trong '+num(count)+' trên '+num(total)+' ván online ở thế này':src==='model'?'trong bài mẫu TWIC':'trong '+num(count)+' ván của mẫu TWIC tại thế này'
 modal(src==='line'?'So sánh hai cách đi':src==='model'?'So sánh với ván mẫu':'Sai lầm trong ván thực','<article>'+(fromList?btn('errors:back',icon(ArrowLeft,16)+'Danh sách lỗi','chip'):'')+'<p>'+(j?'Sau '+notation(j-1,prefix[j-1])+', ':'Từ thế đầu, ')+side+' chơi <b>'+wrong[0]+'</b> '+origin+'. Theo Stockfish, bên đi '+verdict+'.</p><div class="choices casechoice">'+btn('punish:'+j+suffix,icon(Swords,17)+'Khai thác','soft')+btn('repair:'+j+suffix,icon(ShieldCheck,17)+'Phòng tránh','soft')+'</div>'+btn('seek:'+j,icon(ArrowLeft,15)+'Xem thế trước nước này','soft wide')+insight+variation(wrong,true)+variation(good,false)+'<p class="muted">'+(src==='line'?'Nước đầu ở khung trên là nước trong bài. ':'Chỉ nước đầu ở khung trên được trích từ ván thực. ')+'Phản ứng và phương án thay thế là ví dụ do Stockfish 17.1 tính trước. Luyện theo đúng chuỗi hiển thị.</p></article>')
}
function caseLinks(a){
 const options=examples(a)
 if(!options.length)return ''
 return '<h3>Những lựa chọn cần cân nhắc</h3>'+options.map(({j,source,d:[count,bad,alt,x,y,total]})=>btn('practical:'+j+(source?':'+source:''),icon(TriangleAlert,17)+'<div><b>'+notation(j,bad[0])+(source==='model'?' · So với ':'? · Thử ')+alt[0]+'</b><small>'+(source==='online'?num(count)+'/'+num(total)+' ván online':source==='line'?'Trong bài':source==='model'?'Ván mẫu TWIC':num(count)+' ván TWIC')+' · Luyện hai cách</small></div>'+icon(ChevronRight,15),'route')).join('')
}
function focusTest(){
 const {quiz,reply}=milestones(l)
 const q=quiz
 const question='Đến lượt '+q.turn+'. '+q.title+'. Tìm nước đã học trong biến này.'
 modal('Tự kiểm tra', '<div class="intro"><b>'+E(l.title)+'</b><p>'+question+'</p></div><p class="muted">Bạn sẽ được đưa tới ngay trước lượt '+q.n+'. Hãy tự đi trên bàn. Các nước khác vẫn có thể hợp lệ.</p>'+btn('judge:'+q.i,icon(Target,19)+'Thử trên bàn cờ','primary')+checkpointButton()+'<details class="ask"><summary>Xem đáp án và diễn biến</summary><p><b>'+notation(q.i,q.m.san)+'</b> · '+E(q.text)+'</p>'+(reply?'<p><b>'+notation(reply.i,reply.m.san)+'</b> · '+E(reply.text)+'</p>':'')+'</details>')
}
function courseMoments(a){
 const {steps,traps:linked}=milestones(a)
 const danger=linked.map(i=>puzzles[i]).filter(Boolean)
 let text='<h3>Điểm cần nhớ trong biến này</h3>'+btn('focus',icon(Target,17)+'Tự kiểm tra trên bàn','soft wide')
 text+=steps.map(x=>btn('seek:'+x.n,'<b>'+notation(x.i,x.m.san)+'</b><span><strong>'+x.title+'</strong>'+E(x.text)+'</span>','moment')).join('')
 if(danger.length)text+='<h3>Bẫy tại thế đã đi qua</h3>'+danger.map(p=>btn('load:'+p.i,icon(TriangleAlert,16)+E(p.sub)+icon(ChevronRight,15),'route')).join('')
 return text
}
function middleLink(a){
 if(a.trap||!addition(a).length)return ''
 return btn('seek:'+(baseSize(a)+1),icon(Route,20)+'<div><b>Học tiếp trung cuộc</b><small>Lượt '+(baseSize(a)+1)+'–'+allMoves(a).length+' · Stockfish 17.1</small></div>'+icon(ChevronRight,17),'route deepLink')
}
function openLens(n){
 if(l.trap||drill)return
 const {ms,at,fen,previous,plans,turn,before,end}=analyze(l,n)
 const card=x=>'<section class="readSide"><h3>'+carved(x.color+'N')+sides[x.color]+'<small>'+(x.past?'Nhìn lại':turn===x.color?'Đến lượt':'Đối phương')+'</small></h3><p>'+E(x.summary)+'</p><b>'+E(x.reason)+'</b><p>'+E(x.text)+'</p><div>'+btn('seek:'+(x.j+1),icon(Eye,16)+'Xem '+x.san,'soft')+btn('predict:'+x.j,icon(Target,16)+'Tự đi thử','soft')+'</div></section>'
 const jumps=[[l.moves.length,'Thế chính'],[baseSize(l),addition(l).length?'Trung cuộc':'Kết thúc'],[pos,'Đang học']].filter(([j],k,arr)=>arr.findIndex(([x])=>x===j)===k)
 const movesbar=ib('lens:'+Math.max(0,at-1),ChevronLeft,'Lùi một lượt','',20,!at)+'<b>'+before+'</b>'+ib('lens:'+Math.min(ms.length,at+1),ChevronRight,'Tiếp một lượt','',20,at===ms.length)
 const head='<section class="readHead">'+tinyBoard(fen,previous,before)+'<div><small>'+E(l.title)+' · '+at+'/'+ms.length+'</small><div class="readNav">'+movesbar+'</div>'+btn('seek:'+at,icon(ArrowLeft,17)+'Mở trên bàn cờ','soft')+'</div></section>'
 modal('Đọc thế cờ',head+'<div class="readSteps">'+jumps.map(([j,t])=>btn('lens:'+j,t,'chip '+(j===at?'picked':''))).join('')+'</div><div class="readPlans">'+plans.map(card).join('')+'</div><p class="muted">Gợi ý tự động từ thế cờ và các nước trong bài. '+(end?'Đây là thế cuối ván.':'Đối thủ có thể chọn hướng khác.')+'</p>',true)
}
const goalTexts=new Map()
function targetText(a){
 if(!goalTexts.has(a.i)){
  const {plans,before}=analyze(a,a.moves.length),x=plans[0]
  goalTexts.set(a.i,(x.past?'Đến '+before+', cùng xem lại đòn quyết định. ':'Sau '+before+', theo dõi cách '+sides[x.color]+' chơi trong biến này. ')+x.text)
 }
 return goalTexts.get(a.i)
}
function guide(){
 const a=l.trap?lines[l.trap[0]]:l,ch=topic(l)
 const lesson=teaching[a.family]
 const options=paths(position(game),preferences().level,'','best').slice(0,3)
 const tactical=trapList().filter(x=>allowed(x,preferences().level)).slice(0,5)
 const sections=l.trap?[['plan','Cơ chế'],['issues','Hóa giải'],['refs','Nguồn']]:[['plan','Kế hoạch'],['points','Mốc chính'],['issues','Bẫy & lỗi'],['refs','Nguồn']]
 let text='<div class="jumpbar">'+sections.map(([k,t],i)=>btn('section:'+k,t,'chip'+(!i?' picked':''))).join('')+'</div><article><div class="overview anchor" id="sec-plan">'+diagram(a)+'<div><b>'+E(l.title)+'</b><small>'+E(l.sub)+'</small><small>'+levelBadge(l)+a.eco+' · '+frequency(a.freq)+' TWIC</small></div></div>'
 text+='<h3>'+(l.trap?'Cơ chế của bẫy':ch?E(ch.title):'Kế hoạch')+'</h3><p>'+E(l.trap?l.trap[5]:ch?.plan||targetText(a))+'</p>'
 if(l.trap){
  const extra=queenLessons?.[l.tid]
  if(extra){
   const [before,after,safe,won]=extra.scores
   const score=n=>(n>0?'+':'')+(n/100).toFixed(2).replace('.',',')
   text+='<h3>Thí quân đoạt hậu</h3><p>'+E(queenIndex[l.tid].motif)+' · '+sides[queenIndex[l.tid].side]+' thí '+queenIndex[l.tid].piece.toLowerCase().replace(' + ',' và ')+'.</p><p>'+E(extra.note)+'</p>'+btn('sacbranch',icon(GitFork,16)+'Thử '+notation(extra.at,extra.alt[0]),'soft wide')+'<p class="muted">Stockfish 19 Lite · 360.000 nút mỗi thế · Điểm theo bên thí quân. Trước sai lầm '+score(before)+', sau sai lầm '+score(after)+', nếu tránh '+score(safe)+', sau chuỗi đoạt hậu '+score(won)+'. Điểm trực tiếp trong Phân tích luôn theo phía Trắng.</p>'
  }
  const [total,wrong,hit]=online.traps[l.tid],trace=online.mateTrace?.[l.tid]
  text+='<h3 class="anchor" id="sec-issues">Phòng tránh</h3><p>Thay vì '+notation(l.trap[1],l.trap[2][l.trap[1]])+', tập thử '+l.trap[3][0]+'. '+E(l.trap[6])+' Một số thế đã kém trước sai lầm. Tránh đòn chưa chắc giúp cân bằng lại.</p>'+btn('alternative',icon(defending?Swords:ShieldCheck,16)+(defending?'Xem diễn biến bẫy':'Xem nước tránh bẫy'),'soft wide')+'<p>Học đến 17 lượt tính từ chỗ rẽ. Đoạn nối của Stockfish 19 Lite là một phương án minh họa, tính lại sau mỗi hai lượt ở mức 165.000 nút. Chọn Luyện tập → Tránh bẫy để tự đi cả nhánh phòng thủ.</p><h3>Thực tế chơi online</h3><p>'+(total?'Có '+num(total)+' ván đi tới đây theo đúng thứ tự trong bài và có nước tiếp theo. Trong đó '+num(wrong)+' ván đi '+l.trap[2][l.trap[1]]+' và '+num(hit)+' ván còn được đáp bằng '+l.trap[2][l.trap[1]+1]+'.':'Chưa thấy đúng dãy nước dẫn đến quyết định này trong mẫu.')+(trace!=null?(trace?' Có '+num(trace)+' ván đi hết đúng chuỗi tới chiếu hết.':' Đây là bẫy minh họa. Mẫu chưa ghi nhận chuỗi chiếu hết này.'):'')+' Mẫu có '+num(online.sample)+' ván.</p>'
 }else{
  if(ch)text+='<details class="ask"><summary>'+E(ch.quiz[0])+'</summary><p>'+E(ch.quiz[1])+'</p></details>'
  if(!ch&&plan(a))text+='<p>'+E(plan(a))+'</p>'
  if(!ch&&lesson)text+='<details class="ask"><summary>'+E(lesson[0])+'</summary><p>'+E(lesson[1])+'</p></details><p>'+E(lesson[2])+'</p>'
  text+=btn('lens',icon(Eye,16)+'Đọc thế cờ hai bên','soft wide')+roadMap(l)+middleLink(l)
  if(options.length)text+='<h3>Nhánh gợi ý từ thế hiện tại</h3><div class="quick">'+options.map(x=>btn('jump:'+x.a.i+':'+(x.j+1),E(x.m)+'<small>'+num(x.freq)+' TWIC</small>','soft')).join('')+'</div>'
  text+='<section id="sec-points" class="anchor">'
  if(ch)text+='<h3>Mốc quan trọng</h3>'+Object.entries(ch.notes).map(([n,t])=>btn('seek:'+n,'<b>'+notation(n-1,ch.ms[n-1])+'</b><span>'+E(t)+'</span>','moment')).join('')
  const detail=nextIdea(l)
  if(detail)text+='<h3>Ý tưởng trung cuộc</h3>'+btn('seek:'+detail.n,'<b>'+notation(detail.n-1,detail.line[detail.n-1])+'</b><span>'+E(detail.note)+'</span>','moment continuation')
  text+=courseMoments(l)+compareLesson(a)+'</section><section class="anchor" id="sec-issues">'+reactionLink(l)+caseLinks(l)
  if(tactical.length)text+='<h3>Bẫy liên quan</h3>'+tactical.map(x=>btn('load:'+x.i,icon(Swords,16)+E(x.sub)+icon(ChevronRight,15),'route')).join('')
  text+=btn('errors',icon(Swords,17)+'Tìm lỗi thực chiến','soft wide')+'</section>'
 }
 text+='<section id="sec-refs" class="anchor"><h3>Bài học và video liên quan</h3><div class="refs">'+(ch?citation('Chess.com · '+ch.title,'https://www.chess.com/openings/'+ch.slug):'')+queenSources()+resources(l).map(([name,url])=>citation(name,url)).join('')+'</div><p class="muted">Các liên kết mở khi có mạng. Một số bài trên Chess.com yêu cầu tài khoản hoặc gói học.</p><h3>Nguồn của biến gốc</h3>'+(!l.trap?originDetails(l):'')+'<p>'+citation(a.origin,dataLink(a))+' · '+E(a.pgn)+'</p><p>'+frequency(a.freq)+' trong mẫu '+num(sample)+' ván '+citation('TWIC','https://theweekinchess.com/twic')+'. '+frequency(a.net)+' trong mẫu '+num(online.sample)+' ván '+citation('online','https://database.lichess.org/')+'.</p></section></article>'
 modal('Kế hoạch và nguồn học',text+btn('train',icon(Target,18)+'Luyện ngay','primary'))
 const container=dlg.querySelector('.body')
 container.onscroll=()=>{
  if(!container.isConnected)return
  const bar=dlg.querySelector('.jumpbar'),top=bar.getBoundingClientRect().bottom+18
  const key=container.scrollTop+container.clientHeight>=container.scrollHeight-2?'refs':sections.filter(([k])=>dlg.querySelector('#sec-'+k).getBoundingClientRect().top<=top).at(-1)?.[0]||'plan'
  bar.querySelectorAll('button').forEach(x=>x.classList.toggle('picked',x.dataset.a==='section:'+key))
 }
}
function info(){
 modal('Cách xếp hạng và nguồn',`<article><h3>Chấm trực tiếp</h3><p>Stockfish 19 Lite tính trên thiết bị khi bạn đi quân. Đánh giá trực tiếp có thể khác các ví dụ được tính sẵn. Xem ${citation('cách ôn khai cuộc','https://www.chess.com/article/view/practical-chess-tips-how-to-review-your-openings')}, ${citation('khai thác lỗi','https://www.chess.com/lessons/exploiting-typical-opening-errors')} hoặc ${citation('GothamChess · Cách học khai cuộc','https://www.youtube.com/watch?v=6IegDENuxU4')}.</p>${btn('labhelp','Nhãn nước đi và nguồn Stockfish','soft wide')}<h3>Đề xuất</h3><p>Thứ tự nhóm ưu tiên các hệ thống có bài nhập môn. Trong từng nhóm, các biến có ví dụ điển hình, nhiều ván thực tế và ít nước làm xấu đánh giá của bên đi được xếp trước. Từ một thế cờ, trang ưu tiên nước Stockfish chọn và các nước gần mức đó có nhiều ván. Các nước đã kiểm tra sâu và thấy kém từ 0,9 tốt được hạ thứ hạng.</p>
 <p>Đánh giá được tính sẵn cho ${num(nodes.length)} vị trí bằng ${citation('Stockfish 17.1','https://stockfishchess.org/')} với 19.000 nút mỗi thế và 48.000 nút ở 5 lượt đầu. Đây là gợi ý ở độ sâu hữu hạn. “Luyện từ thế này” nhận nước máy chọn và các phương án trong thư viện có mức giảm tối đa 0,38 tốt theo đánh giá đã tính. Nhãn “Cần thận trọng” xuất hiện khi có nước làm giảm đánh giá hơn 1,2 tốt.</p>
 <h3>Phổ biến nhất</h3><p>Mẫu gồm ${num(sample)} ván hoàn tất từ ${citation('The Week in Chess, số 1600–1611','https://theweekinchess.com/twic')} (7–9/2025), tối thiểu 6 lượt, loại trùng theo người chơi, ngày và nước đi. Đây là mẫu giải đấu, không đại diện cho mọi nhóm Elo.</p>
 <p>Một dòng tính số ván có cùng thứ tự từ đầu. Một nhóm tính theo dòng dài nhất nhận diện được. Gambit Hậu bao gồm cả các nhánh con nên có chồng lấp. Trong tìm kiếm theo thế, số ván cộng các thứ tự đã biết dẫn đến cùng nước đi trong 20 lượt đầu. Với bẫy, cột TWIC tính số ván theo biến gốc. Chọn Hay mắc · online để xem số ván đi đúng nước lỗi.</p>
 <h3>Phổ biến online</h3><p>Mẫu ${num(online.sample)} ván xếp hạng tiêu chuẩn từ ${citation('kho ván Lichess','https://database.lichess.org/')} (CC0), lấy lần lượt từ đầu các tệp tháng 7, 8 và 9 năm 2025. Ván có kết quả, tối thiểu 4 lượt, có Elo hai phía, thời gian ban đầu cộng 40 lần gia số từ 3 phút. Mỗi ván được tính một lần tại một thế theo thứ tự đã biết, tối đa 29 lượt đầu. Mẫu đầu tháng có thể thiên lệch.</p><p>Trong Kho bẫy, “Hay mắc · online” đếm ván có đúng dãy nước tới sai lầm đầu tiên. Mục “Lỗi thực chiến” gom các thứ tự đã biết dẫn đến cùng thế, giữ một lỗi thường gặp trong số lỗi đạt ngưỡng mỗi thế. Mỗi vị trí có từ 10 ván, nước lỗi có từ 3 ván. Stockfish kiểm tra lại với 175.000 nút, đối chiếu phương án thay thế với 140.000 nút và giữ chênh lệch từ một tốt. Số đếm không nói lên xác suất thắng.</p>
 <h3>Trình độ</h3><p>Beginner học thế ngắn, ít đổi quân. Intermediate học nhánh nhiều lựa chọn. Master tập trung các biến dài từ 17 lượt, giàu chiến thuật hoặc có cấu trúc phức tạp. Đây là phân loại sư phạm của trang. Mỗi lượt là một nước của một bên. Bộ lọc áp dụng cho từng dòng trong nhóm.</p>
 <h3>Học tiếp sau khai cuộc</h3><p>${chapters.length} tuyến mẫu có chú thích theo từng mốc. Những dòng khác ưu tiên nước tiếp theo phổ biến nhất còn ít nhất 10 ván khớp chính xác trong TWIC. Khi không còn đủ ví dụ, Stockfish 17.1 bổ sung nước luyện bằng phân tích 48.000 nút ở đoạn đầu và 24.500 nút ở các đoạn kế. Sau 58 bài mẫu đầu, phần nối tiếp dùng 120.000 nút mỗi đoạn. 34 bài bổ sung được chọn theo tần suất trong hai mẫu, tính mỗi ván giải bằng bốn ván online. Phần Trung cuộc dùng 36.000, 75.000 hoặc 175.000 nút mỗi đoạn tối đa 8 lượt. Tại thế lặp ba lần, bài dừng để xem lại khả năng yêu cầu hòa. Mỗi bài trong lộ trình có thêm một lời giảng cho trung cuộc. Bài Ôn nhanh chọn tối đa 8 mốc và bỏ qua các lỗi đã đánh dấu trong biến. Đọc thế tự tìm dấu hiệu trên bàn và chủ đề trong tối đa 10 lượt lân cận. Dòng máy có tính minh họa. Nhấn vào danh sách nước đi để xem nguồn từng đoạn.</p><p>Bài tránh bẫy có thêm nhánh luyện 7 lượt. Các lượt đáp sau nước tránh là ví dụ do Stockfish tính trước. 24 bài mới lấy trọn chuỗi chiếu hết đã xuất hiện ít nhất hai lần trong mẫu online. Một bài Caro-Kann minh họa lỗi ăn hậu. Một số vị trí đã bất lợi ngay trước nước mắc bẫy.</p><p>Sai lầm trong ván thực gồm ${Object.keys(cases).length} thế. Từ lượt 4 đến 28, đếm các ván đi qua tiền tố có trong danh mục rồi đi nước đó. Các ví dụ đã được sàng lọc, kiểm tra lại ở 160.000 nút và so phương án thay thế ở 125.000 nút. Chỉ giữ các chênh lệch từ 0,9 tốt. Nước hiếm trong mẫu không đại diện cho lỗi thường gặp ở mọi trình độ.</p><p>So sánh trong biến dùng Stockfish để kiểm tra lại những nước đáng ngờ ở 175.000 nút trước và sau nước đi và 150.000 nút ở nhánh thay thế. Giữ các trường hợp chênh từ 0,9 tốt. Mức đánh giá có thể thay đổi khi phân tích sâu hơn.</p><h3>Nguồn dữ liệu</h3><p>3.865 dòng từ ${citation('Lichess ECO','https://github.com/lichess-org/chess-openings')} (CC0), ${num(bound-3865)} dòng SCID từ ${citation('eco.json','https://github.com/JeffML/eco.json')} đối chiếu với ván thực và ${num(lines.length-bound)} nhánh mở rộng có ít nhất 10 ván trong TWIC. Mã ECO của nhánh thực chiến kế thừa dòng gốc gần nhất. Nhiều thứ tự có thể dẫn đến một thế.</p>
 <p>${traps.length} bài chiến thuật có chú thích riêng. Lời giải tiếng Việt kết hợp bài biên soạn và phân tích đường đi của quân. Mở “Kế hoạch và nguồn học” để xem bài ${citation('Chess.com','https://www.chess.com/lessons/learn-the-openings')} và video liên quan khi có. Hình đại diện và bàn gỗ do người dùng cung cấp.</p><details><summary>Giấy phép dữ liệu, thư viện và phông chữ</summary><pre>${E(LICENSES)}</pre></details></article>`)
}

function profile(){modal('Hồ sơ của bạn',`<div class="person"><span class="avatar"></span><div><b>Kỳ thủ</b><small>Lưu trên trình duyệt này</small></div></div>${[['donate',Heart,'Donate'],['saved',Bookmark,'Đã lưu ('+mem.book.length+')'],['settings',Settings,'Cài đặt bàn cờ'],['help',CircleHelp,'Hướng dẫn sử dụng'],['info',Info,'Dữ liệu và nguồn']].map(([a,i,t])=>btn(a,icon(i)+t,'route')).join('')}`)}
function run(a,b,c){
 if(a==='freeplay')return tryBranch()
 if(a==='tryplayed'&&trial?.different)return tryBranch(trial.ms)
 if(a==='solvefrom'){load(byId(b));return start('sacrifice',true)}
 if(a==='sacsolve')return start('sacrifice',true)
 if(a==='sacavoid')return start('avoid',true)
 if(a==='sacbranch')return queenBranch()
 if(a==='guide'&&queenIndex[l.tid]&&!queenLessons){whenLoaded(()=>loadQueenLessons().catch(()=>null),guide);return}
 if(pairHandler(a,b))return
 if(handleResearch(a,b))return
 if(handleChoices(a,b))return
 if(a==='labhelp'){labGuide();return}
 if(a==='labverify'){enterLab();lab.nodes=400000;visitLab(pos);return}
 if(a==='lab'){enterLab();return}
 if(lab&&handleLab(a,b))return
 if(a==='pin'){
  if(drill)return
  pause();controls();pointerSquare=pointerSquare===b?'':b;select(null)
  document.querySelectorAll('.sqref').forEach(el=>el.classList.toggle('lit',el.dataset.a==='pin:'+pointerSquare))
  const rect=board.getBoundingClientRect()
  if(rect.top<0||rect.bottom>innerHeight)board.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
  return
 }
 if(a==='points'&&checkpoints(l).length)return start('points',$('.modes .picked')?.dataset.a==='mode:test')
 if(a==='nextpoint'&&drill?.reading){
  drill.idx++;pos=drill.list[drill.idx];drill.reading=false;feedback='';rebuild();render();window.scrollTo(0,0);return
 }
 if(a==='lens')return openLens(b!=null?+b:pos)
 if(a==='predict'){close();return start('predict_'+b,true)}
 if(a==='find'){load(lines[+b],+c);return start('find'+c,true)}
 if(a==='focus')return focusTest()
 if(a==='respond')return start('respond'+b,true)
 if(a==='judge')return start('judge'+b,true)
 if(a==='courses')return chapterList()
 if(a==='learn'){load(lines[+b],mem.read?.[b]||0);trainSetup();return run('scope',addition(l).length?'whole':'long')}
 if(a==='resume')return load(lines[+b],mem.read?.[b]||0)
 if(a==='errors')return errorList(b)
 if(a==='section'){
  const target=dlg.querySelector('#sec-'+b)
  if(target){target.scrollIntoView({block:'start'});dlg.querySelectorAll('.jumpbar button').forEach(x=>x.classList.toggle('picked',x.dataset.a==='section:'+b))}
  return
 }
 if(a==='timeline')return movePopup()
 if(a==='mainposition')return run('seek',l.moves.length)
 if(a==='seek'){close();tab='lesson';go(+b);if(innerWidth<=900)window.scrollTo(0,0);return}
 if(a==='incident'){
  const row=online.cases[b];load(lines[row[6]],row[7]);return practical(row[7],'online',true)
 }
 if(a==='practical')return practical(+b,c)
 if(a==='repair'||a==='punish')return start(a+'_'+b+(c?'_'+c:''))
 if(a==='backlesson'&&returnTo){
  const back=returnTo;load(back.l,back.pos);flip=back.flip;draw();return
 }
 if(a==='warning'){const t=byId(b);load(t,t.trap[1]+1);return}
 if(a==='guide')return guide()
 if(a==='method')return info()
 if(a==='jump'){const old=flip;load(lines[+b],+c);flip=old;draw();return}
 if(a==='promote'){close();return tryMove(b.slice(0,2),b.slice(2),false,c)}
 if(a==='blind'){
  const list=trapList().filter(x=>allowed(x,preferences().level));if(!list.length)return library('traps')
  const x=list[Math.floor(Math.random()*list.length)]
  load(x);start(Math.random()<.5?'attack':'avoid',true);return
 }
 if(['library','search','saved','traps'].includes(a))return library(a)
 if(a==='family')return library('library',l.family)
 if(a==='group')return library('library',sorted[+b])
 if(a==='load')return load(byId(b))
 if(a==='close'){close();if(!lab&&!drill&&tab!=='lesson')attachList();return}
 if(a==='mark'){
 let id=String(b)
 if(inBook(id))mem.book=mem.book.filter(v=>v!==id);else mem.book.unshift(id)
 save();document.querySelectorAll('[data-a="mark:'+id+'"]').forEach(x=>{x.classList.toggle('marked',inBook(id));x.title=inBook(id)?'Bỏ lưu':'Lưu bài';x.ariaLabel=x.title})
 if(dlg.open&&$('.dialogtitle h2').textContent==='Đã lưu')library('saved')
 toast(inBook(id)?'Đã lưu bài học':'Đã bỏ lưu');return
 }
 if(['profile','settings','donate','help','info','basics','train'].includes(a))return ({profile,settings,donate,help,info,basics,train:trainSetup})[a]()
 if(['theme','speed','toggle'].includes(a)){
 if(a==='toggle')mem[b]=!mem[b];else mem[a]=+b
 save();draw();if(!lab)paintPanel();settings();return
 }
 if(a==='scope'){
  const side=$('#roles .picked').dataset.a.split(':')[1],size=b==='base'?l.moves.length:b==='whole'||b==='middle'||b==='spot'&&pos>=baseSize(l)?allMoves(l).length:baseSize(l),at=b==='spot'?pos:b==='middle'?baseSize(l):0
  for(const el of document.querySelectorAll('#scope button'))el.classList.toggle('picked',el.dataset.a==='scope:'+b)
  for(const el of document.querySelectorAll('#roles button')){
   const x=el.dataset.a.split(':')[1]
   el.disabled=size-at===1&&x!=='both'&&x!==(at%2?'b':'w')
  }
  if($('#roles .picked').disabled)run('role',at%2?'b':'w')
  return
 }
 if(a==='role'||a==='mode'){
 if(a==='role'&&l.trap)$('#defensechoice').hidden=b!=='avoid'
 let parent=a==='role'?$('#roles'):$('.modes')
 parent.querySelectorAll('button').forEach(x=>x.classList.toggle('picked',x.dataset.a===a+':'+b));syncForkRole();return
 }
 if(a==='start'){
 const role=$('#roles .picked').dataset.a.split(':')[1],scope=$('#scope .picked')?.dataset.a.split(':')[1]
 let kind=scope==='whole'?'whole_'+role:scope==='middle'?'mid_'+role:scope==='long'?'long_'+role:scope==='spot'?(pos>=baseSize(l)?'more_':'spot_')+role+'_'+pos:role==='avoid'&&$('#longavoid')?.checked?'defend17':role==='avoid'&&$('#deepavoid')?.checked?'defense':role
 return start(kind,$('.modes .picked').dataset.a==='mode:test')
 }
 if(a==='random'){const best=lines.filter(a=>allowed(a,preferences().level)&&a.loss<90&&a.freq>=5).sort(compare('best')).slice(0,200);load(best[Math.floor(Math.random()*best.length)]);return start('both',false)}
 if(a==='review'||a==='repeat'){
 let r=a==='review'?due()[0]:{id:b,kind:c}
 if(r){load(byId(r.id));start(r.kind,true)}return
 }
 if(a==='stop'){
 const k=drill?.kind||''
 if(k.startsWith('fork_'))return restoreBranch()
 return load(l,k==='points'?pos:/^(repair|punish)/.test(k)?+k.split('_')[1]:/^(respond|judge|find|spot|mid_|more_|predict_)/.test(k)?drill.at:undefined)
 }
 if(a==='retry')return retryOne(+b)
 if(a==='restart'&&drill)return start(drill.kind,drill.test)
 if(a==='hint'&&drill&&!drill.reading&&!drill.done&&!bot){
 if(drill.test)return toast('Chế độ kiểm tra không dùng gợi ý.')
 if(!hint){drill.failed.add(pos);drill.hints++}
 hint=true;draw();paintPanel();return
 }
 if(a==='flip'){flip=!flip;rememberStudy();select(null);return}
 if(a==='zoom'){document.body.classList.toggle('zoom');controls();return}
 if(drill&&a==='variants')return library('library',l.family)
 if(drill)return
 if(['lesson','variants','near'].includes(a)){pause();tab=a;controls();paintPanel();return}
 if(a==='alternative'){close();defending=!defending;let t=l.trap;moves=defending?[...t[2].slice(0,t[1]),...t[3],...trapNext[l.tid][1]]:extendedMoves(l);go(t[1]+1);return}

 if(a==='play')return play()
 if(['first','prev','next','end','go'].includes(a))go(({first:0,prev:pos-1,next:pos+1,end:moves.length,go:+b})[a])
}
document.addEventListener('click',e=>{
 let a=e.target.closest('[data-a]')?.dataset.a
 if(a)run(...a.split(':'))
 if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}
})
document.addEventListener('keydown',e=>{
 if(dlg.open&&$('.duoView')&&['ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault();pairHandler('duostep',pairStudy.step+(e.key==='ArrowLeft'?-1:1));return
 }
 if(dlg.open&&$('.forkView')&&e.target.tagName!=='SELECT'&&['ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault();const {at,to,j}=turnStudy;openChoices(at,to,j+(e.key==='ArrowLeft'?-1:1),turnStudy.detour);return
 }
 if(dlg.open||e.ctrlKey||e.metaKey||e.altKey||e.target.tagName==='INPUT'||pressed)return
 if(e.key==='Escape'&&lab&&!document.body.classList.contains('zoom'))return leaveLab()
 if(e.key==='Escape'&&document.body.classList.contains('zoom'))return run('zoom')
 let a=({'/':'search',ArrowLeft:'prev',ArrowRight:'next',Home:'first',End:'end',f:'flip',F:'flip',' ':'play'})[e.key]
 if(a&&!(e.key===' '&&e.target.closest('button'))){e.preventDefault();run(a)}
})
rebuild();render()
preloadLesson()
