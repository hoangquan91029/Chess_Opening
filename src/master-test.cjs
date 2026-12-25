const {chromium}=require('playwright'),{Chess}=require('chess.js'),path=require('path'),assert=require('node:assert/strict'),db=require('./openings.json'),{chapters,part}=require('./master.json'),{cont,traps}=require('./practice.json'),cases=require('./casebook.json'),{routes}=require('./meta.json')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--no-sandbox']})
 const p=await b.newPage({viewport:{width:1366,height:830}}),err=[]
 p.setDefaultNavigationTimeout(20000);p.setDefaultTimeout(3500);p.on('pageerror',e=>{console.error(e);err.push(e)})
 const L=s=>p.locator(s),action=a=>'[data-a="'+a+'"]',click=(a,root='')=>L(root+' '+action(a)).first().click(),mv=async m=>{for(const x of [m.from,m.to])await L('[data-s="'+x+'"]').click()},t=s=>L(s).first().innerText(),open=async i=>{await click('courses');await click('load:'+i,'dialog')},go=async j=>{await click('timeline');await click('seek:'+j,'dialog')},close=()=>click('close')
 const line=i=>db[i][2].replace(/\d+\. /g,'').split(' ').concat(cont[i])
 const pre=(ms,j)=>{let g=new Chess();for(const m of ms.slice(0,j))g.move(m);return g}
 try{
  await p.goto('file://'+path.resolve(process.argv[2]||'../index.html'))
  const set=()=>L('#board .woodpiece').evaluateAll(arr=>arr.map(el=>el.outerHTML))
  const before=await set()
  for(const c of [2,0,1]){await click('settings');await click('theme:'+c);await close();assert.equal(await L('#board').getAttribute('class'),'theme'+c);assert.deepEqual(await set(),before)}
  for(let w of [320,360,390,430,768,901,1150,1440]){
   await p.setViewportSize({width:w,height:w===390?844:800})
   let size=await p.evaluate(()=>{let v=s=>document.querySelector(s).getBoundingClientRect();return [document.body.scrollWidth-innerWidth,v('.lesson .coach').bottom,v('nav').top]})
   assert(size[0]<=1);if(w===390)assert(size[1]<size[2])
  }
  await p.setViewportSize({width:1366,height:830})
  for(const c of chapters){
   await open(c.anchor)
   assert.equal(await t('.lesson .coach p'),c.plan)
   await click('guide')
   assert((await t('dialog')).includes(c.title));assert((await L('.moment').count())>=5)
   const last=Object.keys(c.notes).at(-1)
   await L('dialog '+action('seek:'+last)).last().click()
   assert.equal(await t('.lesson .coach p'),c.notes[last])
   await click('guide');await L('dialog .continuation').click()
   assert.equal(await t('.lesson .coach p'),c.deep.note)
  }
  console.log('Pass: '+chapters.length+' course plans, key notes, all three themes, responsive layout.')
  await open(2446);await go(26);await p.reload();assert.match(await t('.movetitle'),/26\/28/)
  await click('train','.lessonfoot');await click('scope:spot');await click('role:both');await click('start')
  const gs=pre(line(2446),26)
  for(let s of line(2446).slice(26))await mv(gs.move(s))
  assert.match(await t('.training'),/Chính xác/);await click('stop');assert.match(await t('.movetitle'),/26\/28/)
  await click('train');await click('scope:long');await click('role:both');await click('start')
  const g=new Chess()
  for(let s of line(2446))await mv(g.move(s))
  assert.match(await t('.training'),/28\/28/);await click('stop')
  await click('focus');let q=await L('dialog [data-a^="judge:"]').getAttribute('data-a'),j=+q.split(':')[1]
  await click(q);await mv(pre(line(2446),j).move(line(2446)[j]));assert.match(await t('.training'),/Chính xác/);await click('stop')
  console.log('Pass: reload, training at current position, all 28 plies, hidden move.')
  await open(1125);await go(7);await click('warning:new30');await click('backlesson')
  assert.match(await t('.movetitle'),/7\/28/);await click('warning:new30');await click('alternative');assert.match(await t('.coach'),/h5/)
  await click('train');await L('#deepavoid').check();await click('start')
  let g2=pre(traps[30][2],7)
  for(const [i,s] of traps[30][3].entries()){const m=g2.move(s);if(i%2===0){await mv(m);if(i<6)await p.waitForTimeout(650)}}
  assert.match(await t('.training'),/Chính xác/);await click('stop')
  await click('traps');assert.equal(await L('.results .entry').count(),traps.length);await close()
  const ch=chapters.find(c=>routes[c.anchor].some(k=>cases[k]))
  assert(ch);await open(ch.anchor);await click('guide')
  let a=await L('dialog [data-a^="practical:"]').first().getAttribute('data-a')
  j=+a.split(':')[1];const example=cases[routes[ch.anchor][j]]
  await click(a,'dialog');assert.match(await t('dialog'),/TWIC/);await click('punish:'+j)
  const gx=pre(line(ch.anchor),j);for(const [i,s] of example[1].entries()){const m=gx.move(s);if(i%2===1){await mv(m);if(i+1<example[1].length)await p.waitForTimeout(680)}}
  assert.match(await t('.training'),/Chính xác/);await click('stop')
  await click('guide');await click(a,'dialog');await click('repair:'+j)
  let gy=pre(line(ch.anchor),j);for(const [i,s] of example[2].entries()){const m=gy.move(s);if(i%2===0){await mv(m);if(i+1<example[2].length)await p.waitForTimeout(680)}}
  assert.match(await t('.training'),/Chính xác/)
  assert.equal(await p.evaluate(()=>Object.keys(JSON.parse(localStorage.getItem('Quandeptrai.1')).log).length),6)
  await click('stop');await open(2446)
  await click('near');const task=await L('[data-a^="respond:"]').first().getAttribute('data-a'),r=+task.split(':')[1]
  await click(task);await mv(pre(line(2446),r).move(line(2446)[r]));assert.match(await t('.training'),/Chính xác/);await click('stop')
  await go(15);await click('guide')
  assert.equal(await L('.sideplan').count(),2);await L('.planmove').first().click();assert.match(await t('.movetitle'),/16\/28/)
  await p.setViewportSize({width:390,height:844});await p.evaluate(()=>window.scrollTo(0,0));await click('first')
  await go(5);assert(await p.evaluate(()=>document.querySelector('.lessonfoot .primary').getBoundingClientRect().bottom<document.querySelector('nav').getBoundingClientRect().top))
  await click('next','.lessonfoot');await click('next','.lessonfoot');assert.match(await t('.movetitle'),/7\/28/)
  assert.equal(err.length,0);console.log('Pass: reactions, clickable plans, return, mobile next, trap alert, all 7 defense plies, actual mistake and alternative, 6 reviews.')
 }catch(e){console.error(e);await p.screenshot({path:'master-failed.png'});process.exitCode=1}finally{await b.close()}
})()
