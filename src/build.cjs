const fs=require("fs"),esbuild=require("esbuild")
let base="node_modules/@fontsource-variable/nunito-sans/"
const read=p=>fs.readFileSync(p,'utf8'),url=(p,t)=>'data:'+t+';base64,'+fs.readFileSync(p).toString('base64')
const font=read(base+'wght.css').split('/* nunito-sans-vietnamese')[1].split('*/').slice(1).join('*/').replace(/url\(\.\/(.*?)\)/g,(_,p)=>'url('+url(base+p,'font/woff2')+')')
let licenses=read('LICENSE')+'\n'+['chess.js','lucide','@fontsource-variable/nunito-sans'].map(p=>p+'\n'+read('node_modules/'+p+'/LICENSE')).join('\n\n')
licenses+='\nStockfish 19 Lite WASM · Stockfish.js v19.0.1 (GPLv3) · Stockfish developers and Chess.com, LLC.\nhttps://github.com/nmrugg/stockfish.js/tree/v19.0.1\n'+read('sf19/Copying.txt')
const sf='sf19/stockfish-19-lite-single'
const brand=require('./move-icons/source.json')
const files=Object.fromEntries(Object.keys(brand.assets).map(k=>[k,url('move-icons/'+k+'.png','image/png')]))
licenses+='\nMove Classifications · Chess.com Brand Resources\n'+brand.source+'\n'
const js=esbuild.buildSync({entryPoints:['app.js'],bundle:true,minify:true,write:false,target:'es2020',define:{MOVE_FILES:JSON.stringify(files),SF_LOADER:JSON.stringify(read(sf+'.js')),SF_BINARY:JSON.stringify(fs.readFileSync(sf+'.wasm').toString('base64')),WOOD:JSON.stringify(url('wood.png','image/png')),LICENSES:JSON.stringify(licenses)}}).outputFiles[0].text
fs.writeFileSync('../index.html',`<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#222321"><title>QuanDepTrai • Học khai cuộc · 7.0</title><style>${font}\n${read('style.css')} .avatar{background-image:url(${url('avatar.png','image/png')})}</style></head><body><header></header><main><div id="crumb"></div><div id="layout"><section id="game"><div id="board" aria-label="Bàn cờ"></div><div id="controls"></div></section><section id="panel"></section></div></main><dialog></dialog><div id="toast" role="status"></div><script>${js}</script></body></html>`)
