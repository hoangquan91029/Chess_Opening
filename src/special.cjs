const {chromium}=require('playwright'),assert=require('assert'),path=require('path')
;(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--no-sandbox']})
const p=await b.newPage({viewport:{width:1366,height:768}})
p.setDefaultNavigationTimeout(20000);p.setDefaultTimeout(4000)
const err=[]
p.on('pageerror',e=>err.push(e))
const c=a=>p.locator('[data-a="'+a+'"]').first().click(),m=async(a,b)=>{for(let q of [a,b])await p.locator('[data-s="'+q+'"]').click()}
try{
await p.goto('file://'+path.resolve('../index.html'))
await c('train');await c('blind');assert((await p.locator('.training').innerText()).includes('Kiểm tra'))
await c('stop');await c('traps');await c('load:t14');await c('train');await c('start')
await m('e3','f2');await p.waitForTimeout(710);await m('f2','g1');await c('promote:f2g1:n');await p.waitForTimeout(710);await m('c8','g4')
assert((await p.locator('.training').innerText()).includes('Chính xác'))
await c('stop');await c('end');await c('zoom');await c('flip');await c('zoom')
console.log('underpromotion, blind test and zoom OK')
for(let width of [320,375,430,600,850,901,960,1024,1150,1265,1440,1920]){
 await p.setViewportSize({width,height:800})
 let check=await p.evaluate(()=>({scroll:document.body.scrollWidth-window.innerWidth,header:document.querySelector('.top').scrollWidth-document.querySelector('.top').clientWidth,board:document.querySelector('#board').clientWidth-document.querySelector('#board').clientHeight}))
 console.log(width,check)
}
assert.equal(err.length,0)
}finally{await b.close()}
})()
