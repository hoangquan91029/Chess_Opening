const {chromium}=require('playwright'),{Chess}=require('chess.js')
const assert=require('node:assert/strict'),path=require('node:path')
const idx=require('./queen-index.json'),details=require('./queen-lessons.json'),{traps}=require('./practice.json')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--no-sandbox']})
 const p=await b.newPage({viewport:{width:1366,height:820}}),errors=[],resources=[]
 const web=process.argv[2],loc=s=>p.locator(s),action=a=>'[data-a="'+a+'"]'
 const c=a=>loc(action(a)).first().click(),tx=s=>loc(s).first().innerText()
 const shot=async name=>{if(process.env.CAP8)await p.screenshot({path:path.join(process.env.CAP8,name+'.png')})}
 const size=width=>p.setViewportSize({width,height:width<600?844:820})
 const check=async()=>assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('dialog[open],.browse,.browseTools,.wideDialog .body,.filters,.group,.optionsbar,.results,.queenActions,.entry')].filter(x=>x.scrollWidth>x.clientWidth+2).map(x=>x.className)),[])
 const open=async()=>{await c('traps');await c('filter:queen')}
 p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>resources.push(r.url()))
 p.setDefaultNavigationTimeout(60000);p.setDefaultTimeout(16000)
 try{
  if(!web)await p.context().setOffline(true)
  await p.goto(web||'file://'+path.resolve('../index.html'))
  assert.match(await p.title(),/8\.1/)
  await c('library');assert.match(await tx('.browseTabs .on'),/màu quân/)
  assert.match(await tx('.resultcount'),/10.196 biến · 147 nhóm/);await shot('Thu-vien')
  await c('side:b');await loc('#firstMove').selectOption('e4');await loc('#replyMove').selectOption('c6')
  for(const w of [320,360,390,425,768,900,1100]){await size(w);await check();assert(await loc('#replyMove').evaluate(n=>n.clientWidth>90))}
  await size(390);await shot('Chon-mau');await p.reload();await c('library')
  assert.equal(await loc('#replyMove').inputValue(),'c6')
  assert.equal(await loc('.group').count(),1);assert.match(await tx('.group'),/Caro-Kann/)
  await loc('.group').click();await loc('.results .entrymain').first().click()
  assert.equal(await loc('#board .sq').first().getAttribute('data-s'),'h1')
  await c('library');await c('browse:level')
  for(let j=1;j<=3;j++){await c('lv:'+j);await check();assert(await loc('.group .g'+j).count()>0)}
  await c('lv:1');await loc('dialog '+action('courses')).click();assert(await loc('.courseRow').count()>0);await c('close')
  await c('library');await c('browse:popular');await check()
  for(const k of ['online','popular']){
   await c('source:'+k);const nums=(await loc('.group .gameCount').allTextContents()).map(s=>Number(s.replace(/\D/g,'')))
   assert(nums.length>5&&nums[0]>0&&nums.every((x,i)=>!i||nums[i-1]>=x))
  }
  await c('browse:level');assert.match(await tx('.lv.selected'),/Beginner/)
  await c('browse:side');await c('side:w');await loc('#firstMove').selectOption('')
  for(const q of ['C50','khai cuoc y','Sicilian Najdorf','Dinic']){await loc('#q').fill(q);assert(await loc('.entry').count()>0,q)}
  await loc('#q').fill('1.e4 c6 2.Nf3');assert(await loc('.branch').count()>0)
  await c('close');await open();await check()
  assert.equal(await loc('.sacQuiz').count(),22);assert.match(await tx('.results .entry'),/Dinic/)
  assert(!resources.some(x=>x.includes('queen-lessons.')));await shot('Thi-quan')
  await c('solvefrom:new70');assert.equal(await loc('#board .arrow').count(),0)
  assert(!/Nxf7/.test(await tx('.training')))
  for(const [from,to] of [['g5','f7'],['d3','g6'],['d1','d8']]){
   await loc('[data-s="'+from+'"]').click();await loc('[data-s="'+to+'"]').click()
   await p.waitForTimeout(730)
  }
  assert.match(await tx('.training'),/Chính xác/);await c('stop');await c('sacavoid')
  assert.equal(await loc('#board .sq').first().getAttribute('data-s'),'h1')
  await cSquare('b8');await cSquare('d7');assert.match(await tx('.training'),/Chính xác/);await c('stop')
  async function cSquare(s){await loc('#board [data-s="'+s+'"]').click()}
  await size(1366);await loc('.gradeClick [data-grade]').first().waitFor();await shot('Gambit-Dinic')
  await c('guide');assert.match(await tx('.refs'),/Saly/);await c('close')
  for(const key of [70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,19,22,29,37]){
   const id=(key<27?'t':'new')+key
   if(key!==70){await open();await c('load:'+id)}
   if(key>=78){await c('guide');assert((await tx('.refs')).includes(details[key].source));await c('close')}
   await c('sacbranch');await loc('.refusal').waitFor()
   assert((await tx('.refusal')).includes(details[key].alt[0]))
   if(key===78)await shot('Smith-Morra');if(key===70){await loc('.scoreLine [data-grade]').first().waitFor();await shot('Tu-choi-ma')}
   await c('labstep:'+(details[key].at+2));await c('labout')
   await c('sacsolve')
   const g=new Chess()
   for(const m of traps[key][2].slice(0,idx[key].sac))g.move(m)
   const legal=g.move(traps[key][2][idx[key].sac])
   await cSquare(legal.from);await cSquare(legal.to)
   assert(!/khác đáp án/.test(await tx('.training')))
   await c('stop')
  }
  if(web)assert.equal(resources.filter(s=>s.includes('queen-lessons.')).length,1)
  assert.deepEqual(errors,[])
  console.log('PASS 8.1 · modes, views, saved filters, 22 sacrifices and alternatives, Dinic and Nd7, Stockfish, lazy load',web||'offline')
 }catch(e){console.error(errors,e);await shot('error8');process.exitCode=1}finally{await b.close()}
})()
