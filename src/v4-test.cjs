const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('path'),{Chess}=require('chess.js')
const data=require('./openings.json'),middle=require('./middle.json'),{cont,traps}=require('./practice.json'),branches=require('./decisions.json')
const moves=i=>data[i][2].replace(/\d+\. /g,'').split(' ').concat(cont[i],middle[i][0])
const pre=(ms,at)=>{let g=new Chess();for(const s of ms.slice(0,at))g.move(s);return g}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--no-sandbox']})
 const p=await browser.newPage({viewport:{width:1366,height:830}}),errors=[]
 p.setDefaultNavigationTimeout(20000);p.setDefaultTimeout(4800)
 p.on('pageerror',e=>{console.error(e);errors.push(e)})
 const L=s=>p.locator(s),A=a=>'[data-a="'+a+'"]',click=(a,root='')=>L(root+' '+A(a)).first().click()
 const t=s=>L(s).first().innerText(),close=()=>click('close'),open=async i=>{await click('courses');await click('load:'+i,'dialog')},seek=async n=>{await click('timeline');await click('seek:'+n,'dialog')}
 const sq=x=>L('[data-s="'+x+'"]'),play=async m=>{for(const x of [m.from,m.to])await sq(x).click()}
 const capture=async name=>{if(process.env.CAPTURE){await p.waitForTimeout(240);await p.screenshot({path:path.join(process.env.CAPTURE,name+'.png')})}}
 const fit=async()=>assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('dialog[open],dialog[open] .body,.readPlans,.readSide,.readNav,.lessonfoot,.lesson,.readHead,#scope,.choices,.startActions')].filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>[el.className,el.scrollWidth-el.clientWidth])),[])
 try{
  await p.goto('file://'+path.resolve(process.argv[2]||'../index.html'))
  await open(2446);await click('end');assert.match(await t('.lessonfoot'),/Sang trung cuộc/)
  await click('next','.lessonfoot');assert.match(await t('.movetitle'),/Trung cuộc\s*29\/44/)
  await p.reload();assert.match(await t('.movetitle'),/29\/44/);await capture('middle-study')
  await click('lens');assert.equal(await L('.readSide').count(),2);await fit()
  await click('lens:30');assert.match(await t('.readHead'),/30\/44/);await close()
  await click('lens');await capture('lens')
  const predict=await L('.readSide [data-a^="predict:"]').first().getAttribute('data-a'),at=+predict.split(':')[1]
  const ms=moves(2446)
  await click(predict,'dialog');assert.match(await t('.training'),/Đọc thế/);await play(pre(ms,at).move(ms[at]));assert.match(await t('.training'),/Chính xác/);await click('stop')
  await seek(29);await click('train','.foot');assert.equal(await L('#scope .picked').getAttribute('data-a'),'scope:middle')
  await click('role:both');await click('start')
  const g=pre(ms,28);for(const s of ms.slice(28))await play(g.move(s))
  assert.match(await t('.training'),/16\s*\/\s*16/);assert.match(await t('.training'),/Chính xác/);await click('stop')
  assert.match(await t('.movetitle'),/28\/28/);await play(pre(ms,28).move(ms[28]));assert.match(await t('.movetitle'),/29\/44/)
  await click('train','.foot');await click('scope:spot');await click('role:both');await click('start');assert.match(await t('.training'),/0\s*\/\s*15/);await click('stop')
  console.log('OK · prediction, attached moves, replay, first ply on board, 16-ply test')
  await open(5694);await seek(19);await sq('c4').dragTo(sq('d3'));assert.match(await t('.movetitle'),/20\/28/);assert.equal(await L('[data-s="d4"] .woodpiece').count(),0);assert.match(await t('.coach'),/qua đường/);await capture('moscow')
  await open(1087);await seek(15);await click('warning:new69');await click('guide')
  assert.match(await t('dialog'),/bẫy minh họa/);await close();await click('alternative');assert.match(await t('.coach'),/e6/)
  await click('alternative');await click('train','.foot');await click('role:attack');await click('start')
  await play(pre(traps[69][2],16).move('Bxf7#'));assert.match(await t('.training'),/Chính xác/);await click('stop')
  await open(3000);await seek(18);await click('practical:18:line');assert.match(await t('dialog'),/O-O/);await capture('fork')
  let j=18;const branch=branches[3000][j][1],b=pre(moves(3000),j)
  await click('repair:18:line')
  for(const [k,s] of branch.entries()){const m=b.move(s);if(!(k%2))await play(m);else await L('.training h2').filter({hasText:'Lượt'}).waitFor()}
  assert.match(await t('.training'),/Chính xác/);await click('stop')
  console.log('OK · en passant, mate, defense, Stockfish alternative')
  for(const width of [320,375,390,430,768,901,1440]){
   await p.setViewportSize({width,height:844})
   await open(2446);await fit();await click('end');await fit();await click('next','.lessonfoot');await fit()
   await click('train','.foot');await fit();await close()
   await click('lens');await fit();if(width===390)await capture('lens-phone');await close()
  }
  await p.setViewportSize({width:1366,height:830})
  await open(2446);await click('mainposition');assert.match(await t('.movetitle'),/6\/28/);await click('train','.foot');await capture('options')
  await click('scope:whole');await click('role:both');await click('start')
  assert.match(await t('.training'),/Cả bài/);const allBoard=new Chess()
  for(const s of ms)await play(allBoard.move(s))
  assert.match(await t('.training'),/44\s*\/\s*44/);assert.match(await t('.training'),/Chính xác/);await click('stop')
  await click('train','.foot')
  const pack=new (require('node:module'))('drills')
  pack._compile(require('esbuild').buildSync({stdin:{contents:"export {checkpoints} from './transition';export {lines} from './lessons'",resolveDir:__dirname},bundle:true,format:'cjs',platform:'node',minify:true,write:false}).outputFiles[0].text,'drills.cjs')
  const pts=pack.exports.checkpoints(pack.exports.lines[2446])
  assert.equal(await t('.pointButton'),'Ôn nhanh · '+pts.length+' mốc chính')
  await click('points','dialog')
  for(const [index,j] of pts.entries()){
   const state=pre(ms,j),m=state.move(ms[j])
   if(index===0){await click('hint','.training');assert.match(await t('.training'),/Thử/)}
   await play(m)
   if(index+1<pts.length){
    assert.match(await t('.training'),/Đúng nước trong bài/)
    assert.equal(await L('#controls [data-a="hint"]').isDisabled(),true)
    if(index===2)await capture('fast')
    await click('nextpoint')
   }
  }
  assert.match(await t('.training'),/Hoàn thành/);assert.equal(await L('.retryBox button').count(),1)
  await click('retry:'+pts[0]);await play(pre(ms,pts[0]).move(ms[pts[0]]));assert.match(await t('.training'),/Chính xác/)
  await click('stop');await click('train','.foot');await click('review','dialog');assert.match(await t('.training'),/Ôn nhanh/)
  await click('stop');await open(2446);await seek(29)
  assert.match(await t('.coach'),/Hai hậu đã rời bàn/)
  await open(3000);await click('focus');await click('points')
  assert.equal(await L('.training [data-a="hint"]').count(),1)
  await click('stop')
  console.log('OK · rapid review, skipped plies, hints, missed move, spaced review, new notes')
  assert.deepEqual(errors,[]);console.log('OK · seven widths')
 }catch(e){await p.screenshot({path:'v4-failed.png'});throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
