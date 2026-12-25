const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('path'),{Chess}=require('chess.js'),db=require('./openings.json'),online=require('./online.json'),{chapters,part,updated}=require('./master.json'),{routes,nodes}=require('./meta.json'),{traps,cont}=require('./practice.json')
const rows=Object.entries(online.cases).sort((x,y)=>y[1][0]-x[1][0])
const moves=i=>db[i][2].replace(/\d+\. /g,'').split(' ')
const position=ms=>{const g=new Chess();ms.forEach(s=>assert.equal(g.move(s,{strict:true}).san,s));return g}
assert.equal(online.counts.length,db.length)
assert.equal(online.traps.length,traps.length)
assert.equal(new Set(traps.map(([i,n,ms])=>ms.slice(0,n).join(' '))).size,traps.length)
for(const [t,w,h] of online.traps)assert(t>=w&&w>=h&&h>=0)
for(const [id,[n,total,bad,safe,x,y,i,j]] of rows){
 assert.equal(+id,routes[i][j]);assert(n>=3&&total>=10&&n<=total&&total<=online.sample&&x-y>=100)
 const ms=moves(i).slice(0,j)
 assert.equal(position(ms).fen().split(' ').slice(0,4).join(' '),nodes[id][0])
 assert(bad.length>1&&bad[0]!==safe[0])
 for(const branch of [bad,safe])position(ms.concat(branch))
}
for(const c of chapters){
 assert.deepEqual(moves(c.anchor).concat(cont[c.anchor]).slice(0,c.ms.length),c.ms)
 for(const [k,[bad,good,x,y]] of Object.entries(c.forks||{})){
  assert.equal(c.ms[k-1],bad[0]);assert(x>y)
  for(const line of [bad,good])position(c.ms.slice(0,k-1).concat(line))
 }
}
console.log({sample:online.sample,online:rows.length,linked:routes.filter(r=>r.some(id=>online.cases[id])).length,chapters:chapters.length,notes:chapters.reduce((n,c)=>n+Object.keys(c.notes).length,0),mapped:part.filter(x=>x[2]>=0).length,changed:updated.length})
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--no-sandbox']})
 const p=await browser.newPage({viewport:{width:1366,height:830}}),errors=[]
 p.setDefaultNavigationTimeout(20000);p.setDefaultTimeout(4700)
 p.on('pageerror',e=>{console.error(e);errors.push(e)})
 const loc=s=>p.locator(s),click=(a,root='')=>loc(root+' [data-a="'+a+'"]').first().click(),first=s=>loc(s).first().innerText(),img=async name=>{if(process.env.CAPTURE){await p.waitForTimeout(100);await p.screenshot({path:path.join(process.env.CAPTURE,name+'.png')})}}
 const fit=async()=>assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('dialog,.results,.body,.rbar,.levelrow,.jumpbar,.optionsbar')].filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>el.className)),[])
 const action=async (prefix,branch,hit)=>{
  let g=position(prefix)
  for(const [i,s] of branch.entries()){
   let m=g.move(s)
   if(i%2===Number(hit)){
    if(i>=2)await p.waitForTimeout(680)
    for(const x of [m.from,m.to])await loc('[data-s="'+x+'"]').click()
   }
  }
  await loc('.training h2').filter({hasText:'Chính xác'}).waitFor()
  await click('stop')
 }
 try{
  await p.goto('file://'+path.resolve(process.argv[2]||'../index.html'))
  await click('pin:f7')
  assert.equal(await loc('.ring.hit').count(),1);await img('marked')
  await click('flip');assert.equal(await loc('.ring rect').getAttribute('x'),'206');await click('flip')
  await click('pin:f7');assert.equal(await loc('.ring').count(),0)
  await click('library');await loc('.sortpick').selectOption('online')
  assert.match(await first('.resultcount'),/Online/);assert((await first('.group')).includes(Math.max(...Object.values(online.groups)).toLocaleString('vi-VN')))
  await loc('#q').fill('1. e4 e5 2. Nf3');assert.match(await first('.branch'),/online/)
  await click('close');await click('traps');assert.match(await first('.entry'),/Nước lỗi/)
  await click('errors');assert.equal(await loc('.incidentRow').count(),rows.length)
  assert((await first('.incidentRow')).includes(rows[0][1][0].toLocaleString('vi-VN')+'/'));await img('incidents')
  await loc('#eq').fill('petrov');assert.match(await first('.incidentRow'),/Petrov/i)
  await loc('.incidentRow').first().click();await click('errors:back');assert.equal(await loc('#eq').inputValue(),'petrov')
  await loc('#eq').fill('');await loc('.errororder').selectOption('loss');await loc('.errororder').selectOption('count')
  const [id,[n,total,bad,good,x,y,i,j]]=rows[0],prefix=moves(i).slice(0,j)
  await click('incident:'+id);assert.match(await first('dialog'),/online/);assert.equal(await loc('.pitfall').count(),1);await img('pitfall')
  await click('punish:'+j+':online');await action(prefix,bad,true);await click('guide');await click('section:issues')
  await click('practical:'+j+':online','dialog');await click('repair:'+j+':online');await action(prefix,good,false)
  await click('courses');await loc('.sortpick').selectOption('best');await img('map')
  assert.equal(await loc('.courseRow').count(),chapters.length)
  for(let j=1;j<=3;j++){await click('lv:'+j);assert((await loc('.courseRow').count())>0);assert.equal(await loc('.courseRow').count(),await loc('.courseRow .g'+j).count())}
  await click('lv:0');await loc('#cq').fill('Larsen');await click('load:152','dialog')
  await click('guide');await click('section:issues');await click('practical:20:model','dialog')
  assert.match(await first('dialog'),/Qxd4/);await click('repair:20:model')
  const ch=chapters.find(c=>c.anchor===152);await action(ch.ms.slice(0,20),ch.forks[21][1],false)
  await click('courses');await click('resume:152');assert.match(await first('.movetitle'),/20\//)
  const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('Quandeptrai.1')))
  assert.equal(Object.keys(saved.log).length,3)
  assert(saved.log['152-repair_20_model'])
  await p.evaluate(mem=>{
   for(const r of Object.values(mem.log))r.next=r.kind==='repair_20_model'?1:Date.now()+86400000
   localStorage.setItem('Quandeptrai.1',JSON.stringify(mem))
  },saved)
  await p.reload()
  await click('train','header');await click('review','dialog');await action(ch.ms.slice(0,20),ch.forks[21][1],false)
  for(const width of [320,375,390,740,768,1190]){
   await p.setViewportSize({width,height:width===390?844:790})
   await click('courses');await fit();await click('close')
   await click('traps');await click('errors');await fit();await click('incident:'+id);await fit();await click('close')
   await click('guide');await fit();await click('section:refs');await click('close')
  }
  await click('traps');await click('load:t0');await click('train');await click('role:avoid');await click('start')
  for(const x of ['f3','e5','f3','d4'])await loc('[data-s="'+x+'"]').click()
  const log=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('Quandeptrai.1')).log['t0-avoid'])
  let r=await log()
  assert.equal(r.level,0)
  await click('retry:'+traps[0][1]);await loc('[data-s="f3"]').click();await loc('[data-s="d4"]').click()
  assert.match(await first('.training'),/Đã sửa hết/);assert.deepEqual(await log(),r)
  await click('stop')
  assert.equal(errors.length,0)
  console.log('PASS: board markers, mobile, roadmap, popular online, real-game error drill, alternatives, saved progress and repeat.')
 }catch(e){console.error(e);await p.screenshot({path:'v3-failed.png'});process.exitCode=1}
 finally{await browser.close()}
})()
