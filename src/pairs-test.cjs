const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--no-sandbox']})
 const page=await browser.newPage({viewport:{width:1366,height:830}}),errors=[]
 const L=s=>page.locator(s),c=a=>L('[data-a="'+a+'"]').first().click(),t=s=>L(s).first().innerText()
 const snap=async n=>{if(process.env.CAP7)await page.screenshot({path:path.join(process.env.CAP7,n+'.png')})}
 try{
  page.setDefaultTimeout(11000)
  page.on('pageerror',x=>{errors.push(x);console.error(x)})
  const url=process.argv[2]||'../index.html'
  if(!url.startsWith('http'))await page.context().setOffline(true)
  await page.goto(url.startsWith('http')?url:'file://'+path.resolve(url),{timeout:90000})
  await c('train');await c('duo');await L('.duoView').waitFor()
  assert.equal(await L('.duoView .switchTab').count(),2)
  assert.equal(await L('.duoView .switchTab small').count(),0)
  assert.match(await t('.duoView .forkHead'),/Bc5/)
  await c('duopick:1');assert.match(await t('.duoView .forkDetail'),/ưu tiên d4/)
  await page.keyboard.press('ArrowRight');assert.match(await t('.duoNote'),/Qxg5/)
  await snap('compare7')
  await c('duonext');await c('duopick:1')
  assert.match(await t('.duoView .forkDetail'),/mã g8/)
  for(const width of [320,360,390,430,490,590,901,1366]){
   await page.setViewportSize({width,height:844})
   const fail=await page.evaluate(()=>['.duoView','.forkContent','.forkNav','.forkHead','.forkActions','.switchTabs'].filter(s=>{const e=document.querySelector(s);return e.scrollWidth-e.clientWidth>2}))
   assert.deepEqual(fail,[])
   if(width===390)await snap('compare7phone')
  }
  await c('duopick:0');await c('duostep:2');await c('duolab')
  await L('.scoreLine').waitFor();assert.match(await t('.scoreLine'),/d3/)
  await c('labstep:1');await L('.scoreLine').waitFor();await c('duo');await L('.duoView').waitFor()
  await c('duopick:0')
  assert.match(await t('.duoView'),/Hai nước có điểm gần nhau/)
  await c('duoreset');assert.equal(await L('.duoView .switchTab small').count(),0)
  await c('duopick:1');await c('duolab');await L('.scoreLine').waitFor();assert.match(await t('.scoreLine'),/c5/)
  await c('studylist');assert(await L('.studyHistory .route').count()>0)
  await c('close');await c('labout');assert.match(await t('.coach strong'),/Bc4/)
  assert.deepEqual(errors,[])
  console.log('PASS · choose, refute, switch example, 8 widths, jump to live engine, close score, reset, history and restore')
 }catch(e){await snap('pairerr');throw e}finally{await browser.close()}
})()
