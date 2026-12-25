const fs = require('node:fs')
const path = require('node:path')
const {createHash} = require('node:crypto')
const esbuild = require('esbuild')
const read = file => fs.readFileSync(file, 'utf8')
const inline = (file, type) => 'data:' + type + ';base64,' + fs.readFileSync(file).toString('base64')
const hash = bytes => createHash('sha256').update(bytes).digest('hex').slice(0, 12)
const base = 'node_modules/@fontsource-variable/nunito-sans/'
const brand = require('./move-icons/source.json')
const stockfish = 'sf19/stockfish-19-lite-single'
const directory = process.argv[2]
if (directory) fs.mkdirSync(path.join(directory,'assets'), {recursive:true})
function publish(file, bytes) {
 fs.writeFileSync(path.join(directory,file), bytes)
 return './' + file
}
function asset(file, type) {
 if (!directory) return inline(file, type)
 const bytes = fs.readFileSync(file)
 const {name,ext} = path.parse(file)
 return publish('assets/' + name + '.' + hash(bytes) + ext, bytes)
}
const cssUrl = url => directory ? './'+path.basename(url) : url
const font = read(base+'wght.css').split('/* nunito-sans-vietnamese')[1].split('*/').slice(1).join('*/')
 .replace(/url\(\.\/(.*?)\)/g,(_,file)=>'url('+cssUrl(asset(base+file,'font/woff2'))+')')
const licenses = read('LICENSE')+'\n'+['chess.js','lucide','@fontsource-variable/nunito-sans']
 .map(pkg=>pkg+'\n'+read('node_modules/'+pkg+'/LICENSE')).join('\n\n')
 +'\nStockfish 19 Lite WASM · Stockfish.js v19.0.1 (GPLv3) · Stockfish developers and Chess.com, LLC.\n'
 +'https://github.com/nmrugg/stockfish.js/tree/v19.0.1\n'+read('sf19/Copying.txt')
 +'\nMove Classifications · Chess.com Brand Resources\n'+brand.source+'\n'
let web = false
if (directory) {
 const enginePath = 'assets/stockfish-' + hash(fs.readFileSync(stockfish+'.wasm')) + '/'
 fs.mkdirSync(path.join(directory,enginePath),{recursive:true})
 const worker = publish(enginePath+path.basename(stockfish)+'.js',fs.readFileSync(stockfish+'.js'))
 publish(enginePath+path.basename(stockfish)+'.wasm',fs.readFileSync(stockfish+'.wasm'))
 web = {worker, ...Object.fromEntries(['fresh','answers','pairs','queen-lessons'].map(name => [name,asset(name+'.json','application/json')]))}
}
const values = {
 WEB_BUILD:Boolean(directory), WEB_ASSETS:web, TWIC_SAMPLE:require('./fresh.json').sample,
 MOVE_FILES:Object.fromEntries(Object.keys(brand.assets).map(k=>[k,asset('move-icons/'+k+'.png','image/png')])),
 SF_LOADER:directory?'':read(stockfish+'.js'),
 SF_BINARY:directory?'':fs.readFileSync(stockfish+'.wasm').toString('base64'),
 DONATE_IMAGE:asset('donate.png','image/png'),
 WOOD:asset('wood.png','image/png'), LICENSES:licenses
}
async function build() {
 const result = await esbuild.build({
  entryPoints:['app.js'], bundle:true,minify:true,write:false,target:'es2020',
  define:Object.fromEntries(Object.entries(values).map(([key,value])=>[key,JSON.stringify(value)])),
  plugins:directory?[{name:'fast-json',setup(build){
   build.onLoad({filter:/(openings|meta|middle|practice|online)\.json$/},async ({path:file})=>{
    // JSON.parse avoids compiling thousands of object and array literals as JavaScript.
    const data=JSON.parse(read(file))
    const source=JSON.stringify(JSON.stringify(data))
    const named=Array.isArray(data)?'':Object.keys(data).map(key=>'export const '+key+'=data.'+key+';').join('')
    return {contents:'const data=JSON.parse('+source+');export default data;'+named,loader:'js'}
   })
  }}]:[]
 })
 const js=result.outputFiles[0].text
 const avatar=asset('avatar-small.webp','image/webp')
 const css=font+'\n'+read('style.css')+' .avatar{background-image:url('+cssUrl(avatar)+');background-position:center;background-size:cover}'
 const scripts=directory?'<link rel="stylesheet" href="'+publish('assets/app.'+hash(css)+'.css',css)+'"><script defer src="'+publish('assets/app.'+hash(js)+'.js',js)+'"></script>':'<style>'+css+'</style>'
 const page='<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#222321"><title>QuanDepTrai • Học khai cuộc · 8.0</title><link rel="icon" href="'+avatar+'">'+scripts+'</head><body><header></header><main><div id="crumb"></div><div id="layout"><section id="game"><div id="board" aria-label="Bàn cờ"></div><div id="controls"></div></section><section id="panel"></section></div></main><dialog></dialog><div id="toast" role="status"></div>'+(directory?'':'<script>'+js+'</script>')+'</body></html>'
 if(directory)publish('index.html',page)
 else fs.writeFileSync('../index.html',page)
}
build().catch(error=>{console.error(error);process.exitCode=1})
