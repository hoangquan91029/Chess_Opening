const {chromium}=require('playwright'), {Chess}=require('chess.js')
const {traps}=require('./practice.json'),trapNext=require('./trap-next.json')
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--no-sandbox']})
 const p=await browser.newPage({viewport:{width:1366,height:830}}),err=[]
 try{
 await p.context().setOffline(true)
 p.on('pageerror',e=>{console.error(e);err.push(e)})
 p.setDefaultTimeout(12500)
 const L=s=>p.locator(s),A=a=>'[data-a="'+a+'"]',c=(a,r='')=>L(r+' '+A(a)).first().click()
 const grade=async rank=>{for(const key of ['.scoreLine','.moveFlag'])await L(key+' [data-grade="'+rank+'"]').waitFor()}
 const input=async (v,action='labread')=>{await c('labinput');await L('#labPgn').fill(v);await c(action)}
 const line='1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.exd5 Nxd5 6.Nxf7'
 await p.goto('file://'+path.resolve(process.argv[2]||'../index.html'))
 await L('.gradeClick .moveIcon[data-grade=book]').waitFor()
 const orig='data:image/png;base64,'+fs.readFileSync(path.join(__dirname,'move-icons/book.png')).toString('base64')
 const verifyBook=async selectors=>{
  for(const sel of selectors){
   const im=L(sel+' .moveIcon')
   await im.waitFor()
   assert.equal(await im.count(),1)
   assert.equal(await im.getAttribute('src'),orig,sel)
   assert.equal(await im.evaluate(async im=>{await im.decode();return im.naturalWidth}),512)
  }
 }
 for(const theme of [0,2,1]){
  await c('settings');await c('theme:'+theme);await c('close','dialog')
  await verifyBook(['[data-s="c4"] .moveFlag','.lesson .gradeFace','.strip .now'])
  await c('timeline');await verifyBook(['.fullmoves .now']);await c('close','dialog')
 }
 console.log('PASS · c4, coach, active move and history all show the official Book PNG on three boards')
 await c('lab');await grade('book')
 await verifyBook(['.labStrip .at','.scoreLine .gradeFace','[data-s="c4"] .moveFlag'])
 await c('labhelp')
 const pictures=await L('dialog .legendGrade img').evaluateAll(async imgs=>Promise.all(imgs.map(async i=>{await i.decode();return [i.dataset.grade,i.naturalWidth,i.naturalHeight,i.src]})))
 assert.equal(pictures.length,12)
 assert.equal(new Set(pictures.map(x=>x[3])).size,12)
 for(let [key,w,h,src] of pictures){
  assert.equal(w,512);assert.equal(h,512)
  assert.equal(src,'data:image/png;base64,'+fs.readFileSync(path.join(__dirname,'move-icons',key+'.png')).toString('base64'))
 }
 await c('close','dialog')
 console.log('PASS · 12 original PNGs matched byte for byte offline')
 await input('1. e5');assert.match(await L('#pgnError').innerText(),/Chưa/)
 await L('#labPgn').fill('1. f3 e5 2. g4 Qh4#');await c('laball')
 await L('.scanTags').waitFor()
 assert.equal(await L('.scanRow').count(),4)
 await c('scanpick:blunder');assert.equal(await L('.scanRow:visible').count(),1)
 await c('graded:2');await grade('blunder')
 assert.match(await L('.labDanger').innerText(),/Fool/)
 await c('labtrap:safe');await L('.scoreLine').waitFor()
 assert.match(await L('.scoreLine').innerText(),/Nc3/)
 await c('labback');await grade('blunder');await c('labtrap:bad');await grade('great')
 await c('labback');await grade('blunder');await c('labhint');await grade('great')
 assert.match(await L('.labBody').innerText(),/chiếu hết/)
 await input('1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Bxc6 dxc6 5. Nxe5')
 await grade('good');assert.match(await L('.trapContext').innerText(),/Qd4/)
 await c('labdeep','.trapContext');await grade('inaccuracy');assert.equal(await L('.trapContext').count(),0)
 await c('labdeep','.labModes');await grade('good')
 await input('1. e4 c5 2. d4 cxd4 3. c3 dxc3 4. Nxc3 Nc6 5. Nf3 e6 6. Bc4 Qc7 7. Qe2 Nf6 8. O-O Ng4 9. Nd5')
 await grade('inaccuracy');assert.match(await L('.trapContext').innerText(),/tránh được/)
 await c('labinput');await c('pgntip:20')
 assert.match(await L('#labPgn').inputValue(),/g4$/)
 await c('pgntip:1');assert.match(await L('#labPgn').inputValue(),/Nxf7$/)
 await c('labread');await grade('brilliant')
 await c('labdeep');await grade('brilliant')
 assert.match(await L('.reviewNote').innerText(),/chĩa hậu/)
 for(const width of [320,360,390,430,768,901,1080,1366]){
  await p.setViewportSize({width,height:844})
  const dims=await p.evaluate(()=>[document.body.scrollWidth-innerWidth,...['.labTop','.labModes','.scoreLine','.labBody'].map(sel=>{const el=document.querySelector(sel);return el.scrollWidth-el.clientWidth})])
  assert(Math.max(...dims)<3,JSON.stringify({width,dims}))
 }
 await c('labdeep');await grade('brilliant')
 await c('labauto');await L('[data-s="e8"]').click();await L('[data-s="f7"]').click()
 await L('.labStrip .at').filter({hasText:'Qf3+'}).waitFor();await L('.scoreLine').waitFor()
 await c('labout');await L('.gradeClick .moveIcon[data-grade=book]').waitFor()
 console.log('PASS · PGN, filter, trap, variations, restore, mate, sacrifice, deep, auto-reply and 8 widths')
 await c('traps');await c('load:t1','dialog');await c('alternative')
 await c('timeline');await c('seek:26','dialog')
 assert.match(await L('.coach').innerText(),/c6/)
 await c('train');await L('#longavoid').check();await c('start')
 const [,n,s,def]=traps[1],g=new Chess()
 for(const m of s.slice(0,n))g.move(m)
 for(const [i,m] of def.concat(trapNext[1][1]).entries()){
  const play=g.move(m)
  if(i%2===0){
   for(const sq of [play.from,play.to])await L('[data-s="'+sq+'"]').click()
   if(i<16)await p.waitForTimeout(720)
  }
 }
 assert.match(await L('.training').innerText(),/Chính xác/)
 assert.deepEqual(err,[])
 console.log('PASS · 17 plies of Fried Liver defense on board, no JS errors')
 }finally{await browser.close()}
})()
