import queenIndex from './queen-index.json'
import decisions from './decisions.json'
import online from './online.json'
import {lines, families, sorted, norm, vietnam} from './lessons'
import {nodes, routes, counts, hits, groupct, bound, sample} from './meta.json'
import links from './learn.json'
import reading from './reading.json'
export {nodes,groupct,sample,routes,counts,bound}
export const levels=['Tất cả','Beginner','Intermediate','Master']
export const queen="Queen's Gambit"
const subfamilies=["Queen's Gambit Accepted","Queen's Gambit Declined","Slav Defense","Semi-Slav Defense","Semi-Slav Defense Accepted","Tarrasch Defense"]
export const isQueen=a=>a.family===queen||subfamilies.includes(a.family)||a.moves.slice(0,3).join(' ')==='d4 d5 c4'
const tree=lines.filter(isQueen)
export function group(f){return f===queen?tree:families[f]||[]}
const intro=['Italian Game','London System',queen,'Scotch Game','Caro-Kann Defense','Four Knights Game','Vienna Game','French Defense','Slav Defense',"Queen's Gambit Accepted","Queen's Gambit Declined","King's Pawn Game","Queen's Pawn Game",'Scandinavian Defense',"Petrov's Defense","Bishop's Opening","King's Knight Opening","King's Pawn Opening","Three Knights Opening"]
const preferred=['Italian Game',queen,'London System','Caro-Kann Defense','Sicilian Defense','Ruy Lopez','French Defense','Scotch Game','English Opening','Slav Defense',"King's Indian Defense",'Vienna Game','Four Knights Game','Scandinavian Defense','Nimzo-Indian Defense']
const expert=['Grünfeld Defense','Neo-Grünfeld Defense','Semi-Slav Defense','Benoni Defense','Catalan Opening',"King's Indian Defense",'Nimzo-Indian Defense','Benko Gambit Accepted']
const trapLevels=[1,2,1,1,2,2,2,2,1,1,1,2,2,2,3,2,2,1,1,2,1,1,3,1,1,2,3,2,3,2]
export function trapLevel(i){if(queenIndex[i])return queenIndex[i].lv;return [46,49,57,58,60,64,65,67,69].includes(i)?1:[47,52,56,62,66].includes(i)?3:trapLevels[i]||([32,33,39,41,42,44].includes(i)?3:2)}
export function baseLevel(f){return intro.includes(f)?1:expert.includes(f)?3:2}
export const starts=new Map(nodes.map(([key],i)=>[key,i]))
export const index=new Map()
export const keyOf=g=>g.fen().split(' ').slice(0,4).join(' ')
export const position=g=>starts.get(keyOf(g))
const checked=(i,j)=>decisions[i]?.[j]
const branchLoss=(r,j,i)=>{
 const pair=checked(i,j)
 return pair?pair[2]-pair[3]:Math.max(0,(nodes[r[j]][1]-nodes[r[j+1]][1])*(j%2?-1:1))
}
const landmarks=new Set(['e4 e5 Nf3 Nc6 Bc4 Bc5','e4 e5 Nf3 Nc6 Bc4 Nf6','d4 d5 c4 e6','d4 d5 c4 c6','d4 d5 c4 dxc4','d4 d5 Bf4','d4 d5 Nf3 Nf6 Bf4','e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O','e4 e5 Nf3 Nc6 Bb5 Nf6','e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6','e4 c5 c3','e4 c6 d4 d5 e5','e4 e6 d4 d5 e5','e4 e5 Nf3 Nc6 d4 exd4 Nxd4','e4 e5 Nc3 Nf6 f4'])
for(const a of lines){
 const {i,moves:ms,family:f}=a,r=routes[i]
 a.net=online.counts[i];a.freq=counts[i];a.origin=i<3865?'Lichess ECO':i<bound?'SCID + TWIC':'TWIC'
 a.route=r
 a.path=ms.join(' ')
 a.sample=landmarks.has(a.path)
 let worst=0
 for(let j=0;j<r.length;j++){
  if(!index.has(r[j]))index.set(r[j],[])
  index.get(r[j]).push([i,j])
  if(j<ms.length)worst=Math.max(worst,branchLoss(r,j,i))
 }
 a.loss=worst
 const risky=/(Poisoned Pawn|Botvinnik|Yugoslav|Najdorf|Dragon|Sveshnikov|Marshall Attack|Winawer|Anti-Meran|Fried Liver)/i.test(a.name)
 const complexity=ms.filter(m=>/[x+#]/.test(m)).length
 a.lv=ms.length>=17||complexity>=6||risky&&ms.length>=12||expert.includes(f)&&ms.length>=10?3:intro.includes(f)&&ms.length<=9&&complexity<3&&!risky&&worst<90?1:2
 if(a.sub==='Thế cờ cơ bản'&&families[f].some(b=>b.i!==i&&b.name===a.name&&b.moves.length<ms.length))a.sub='Nhánh '+Math.ceil(ms.length/2)+(ms.length%2?'. ':'...')+ms.at(-1)
 if(isQueen(a))a.search+=' gambit hau queens gambit'
 a.search+=' '+norm(a.origin)
 if(f==='Sicilian Defense')a.search+=' xixili xi xili xi xil ia sicily'
 if(f===queen||f.startsWith(queen))a.search+=' hau thi'
 if(f==='Ruy Lopez')a.search+=' tay ban nha'
 if(f==='Italian Game')a.search+=' italia y'
 if(f==='French Defense')a.search+=' phap'
 if(f==='English Opening')a.search+=' anh'
 if(f==='London System')a.search+=' luan don'
 if(a.name.includes('Najdorf'))a.search+=' nai do'
 if(f==='Scandinavian Defense')a.search+=' scandinavia scandinavian bac au'
 a.score= Math.log2(1+a.freq)*3.4+Math.log2(1+a.net)*.65-(decisions[i]?20:0)+ (a.sample?18:0)+(ms.length>=5&&ms.length<=12?10:0) - Math.max(0,worst-32)*.25 - (worst>105?110:0) - (a.freq===0?12:0) - (ms.length<=2?21:0) + (f===queen?10:0)
}
export function allowed(a,pref){return !pref||a.lv===pref}
export const groups=sorted.filter(f=>families[f]).map(f=>{
 const idx=preferred.indexOf(f),freq=groupct[f]||0
 const a=families[f].find(a=>a.name===f)||families[f][0]
 const list=group(f)
 return {f,a,idx:sorted.indexOf(f),net:online.groups[f]||0,freq,title:vietnam(f),lv:baseLevel(f),list,score:(idx>=0?120-idx*4:0)+Math.log2(1+freq)*2,listText:norm(vietnam(f)+' '+f)}
})
export function compare(sort){
 if(sort==='online')return (a,b)=>b.net-a.net||b.score-a.score||a.title.localeCompare(b.title,'vi')
 if(sort==='popular')return (a,b)=>b.freq-a.freq||b.score-a.score||a.title.localeCompare(b.title,'vi')
 if(sort==='abc')return (a,b)=>a.title.localeCompare(b.title,'vi')||(a.sub||'').localeCompare(b.sub||'','vi')
 if(sort==='level')return (a,b)=>a.lv-b.lv||b.score-a.score
 return (a,b)=>b.score-a.score||b.freq-a.freq
}
export function paths(id,level=0,query='',sort='best'){
 const map=new Map()
 for(const [i,j] of index.get(id)||[]){
  const a=lines[i],m=a.moves[j]
  if(!m||!allowed(a,level)||query&&!a.search.includes(norm(query)))continue
  const loss=branchLoss(a.route,j,i)
  const freq=hits[i][j]||0
  let x=map.get(m)
  if(!x){
   x={m,loss,a,j,net:online.paths[id]?.[m]||0,qty:0,best:!checked(i,j)&&nodes[id][2]===m,freq:0,seen:new Set(),title:m,lv:a.lv}
   map.set(m,x)
  }
  const key=a.moves.slice(0,j+1).join(' ')
  if(!x.seen.has(key)){x.seen.add(key);x.freq+=freq}
  x.qty++
  if(a.score>x.a.score){x.a=a;x.j=j;x.lv=a.lv}
 }
 for(const x of map.values())x.score=Math.log2(x.freq+1)*2.35 + (x.best?12:0) - .65*Math.max(0,x.loss-12) + x.a.score*.09
 return [...map.values()].sort(compare(sort))
}
export function dataLink(a){return a.i<3865?'https://github.com/lichess-org/chess-openings':a.i<bound?'https://github.com/JeffML/eco.json':'https://theweekinchess.com/twic'}
const courses={
 'Italian Game':0,'Ruy Lopez':6,'Sicilian Defense':13,"Queen's Gambit":14,"Queen's Gambit Declined":14,"Queen's Gambit Accepted":16,
 'Nimzo-Indian Defense':19,'London System':20,'Colle System':20,'French Defense':22,'Caro-Kann Defense':23,'English Opening':24,'Slav Defense':25,'Semi-Slav Defense':26,"King's Indian Defense":27,'Scotch Game':28,'Catalan Opening':29,'Scandinavian Defense':30,"Petrov's Defense":31,'Four Knights Game':32,'Grünfeld Defense':33,'Vienna Game':34,"Bishop's Opening":34,"Queen's Indian Defense":35,'Bogo-Indian Defense':36,'Benoni Defense':37,'Benko Gambit':38,'Pirc Defense':39,'Modern Defense':39,'Dutch Defense':40,'Alekhine Defense':41
}
const videos={'Italian Game':['fG52OQytDxc','Evans và Nakhmanson'], 'Caro-Kann Defense':['rmbU97iftC8','Caro-Kann'],'London System':['49H728S_VjM','Hệ thống London'],'Sicilian Defense':['qM4e7g2RukI','Sicilian'],'French Defense':['5pec-u6PSvA','Phòng thủ Pháp'],'Slav Defense':['cs54KXnGc-0','Slav'],"King's Indian Defense":['kK0cq6UBt1Y','Ấn Độ Vua'],'Vienna Game':['JVxENCPcCjU&t=45s','Gambit Vienna · 0:45'], "Queen's Gambit":['WU9ai7VYylk','Phản gambit Albin'],"Queen's Gambit Declined":['WU9ai7VYylk','Phản gambit Albin'],'Danish Gambit':['Nd7ZiSvdwN8','Gambit Đan Mạch']}
const book={'Italian Game':'Italian-Game','Ruy Lopez':'Ruy-Lopez-Opening','Sicilian Defense':'Sicilian-Defense','French Defense':'French-Defense','Caro-Kann Defense':'Caro-Kann-Defense','London System':'London-System',"Queen's Gambit":'Queens-Gambit',"Queen's Gambit Accepted":'Queens-Gambit',"Queen's Gambit Declined":'Queens-Gambit','Englund Gambit':'Englund-Gambit'}
Object.assign(book,reading,{'Alekhine Defense':reading["Alekhine's Defense"],'Bird Opening':reading["Bird's Opening"]})
export function resources(a){
 let n=a.name+' '+a.sub,f=a.family,course=courses[f],urls=[]
 if(a.trap){
 const j=a.tid
 if(a.trap[7]){
 const ref=a.trap[7]
 urls.push([(ref.includes('chessreps.com')?'Chessreps':'Chess.com')+' · Tham khảo chủ đề',ref.startsWith('https://')?ref:'https://www.chess.com/'+ref])
 }
 const trapPages={1:'openings/Italian-Game-Fried-Liver-Attack',2:'article/view/fastest-chess-checkmates',10:'article/view/fastest-chess-checkmates',11:'article/view/tactical-patterns-everyone-should-know-the-siberian-trap',15:'article/view/10-opening-traps-that-work',16:'openings/Englund-Gambit',20:'article/view/fastest-chess-checkmates',29:'article/view/the-magnus-smith-trap'}
 let page=trapPages[j]||([0,3,5,6,14,22,27,28].includes(j)?'article/view/the-10-best-chess-traps':null)
 if(page)urls.push(['Chess.com · Chủ đề chiến thuật','https://www.chess.com/'+page])
 if(j===28)urls.push(['ChessNetwork · Bẫy Rubinstein','https://www.youtube.com/watch?v=RCn1i2iZKqo'])
 if(j===27)urls.push(['ChessHut · Cambridge Springs','https://www.chesshut.app/traps/cambridge-springs-trap'])
 if(j===17)urls.push(['Gambit Hậu · Cấu trúc tốt','https://en.wikipedia.org/wiki/Queen%27s_Gambit'])
 if(j===13)urls.push(['Bẫy Voi · Sơ đồ và thứ tự nước','https://en.wikipedia.org/wiki/Elephant_Trap'])
 }
 if(f==='Italian Game')course=/Evans/.test(n)?2:/Two Knights/.test(n)?1:0
 if(f==='Ruy Lopez')course=/Berlin/.test(n)?3:/Marshall Attack/.test(n)?4:/Closed/.test(n)?5:6
 if(f==='Sicilian Defense')course=/Najdorf/.test(n)?7:/Rossolimo|Moscow/.test(n)?8:/Sveshnikov/.test(n)?9:/Dragon/.test(n)?10:/Alapin/.test(n)?12:/Closed/.test(n)?13:a.moves[3]==='e6'?11:null
 if(f==='French Defense'&&a.moves[4]==='Nc3')course=21
 if(f==="Queen's Gambit Declined")course=/Cambridge|Orthodox/.test(n)?18:/Exchange/.test(n)?15:14
 const parent=f.replace(/ (Accepted|Declined)$/,'')
 const slug=book[f]||book[parent]
 if(slug)urls.push(['Chess.com · '+vietnam(book[f]?f:parent),'https://www.chess.com/openings/'+slug])
 if(course!=null)urls.push(['Chess.com · '+links[course].replace(/^learn-the-/,'').replace(/-[12]$/,'').replaceAll('-',' ').replace(/(^| )[a-z]/g,x=>x.toUpperCase()),'https://www.chess.com/lessons/learn-the-openings/'+links[course]])
 const video=videos[f]||videos[parent];if(video)urls.push(['GothamChess · '+video[1],'https://www.youtube.com/watch?v='+video[0]])
 if(!urls.length)urls.push(['Chess.com · Nguyên tắc chung','https://www.chess.com/article/view/learn-chess-opening-principles'])
 return urls
}
