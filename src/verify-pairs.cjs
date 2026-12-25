const assert=require('node:assert/strict'),Module=require('module'),{Chess}=require('chess.js'),{routes,nodes}=require('./meta.json'),pairs=require('./pairs.json'),notes=require('./duo-notes.json')
const m=new Module('compare')
m._compile(require('esbuild').buildSync({entryPoints:['pairs.js'],write:false,format:'cjs',platform:'node',bundle:true,minify:true}).outputFiles[0].text,'compare.js')
const {pairAt,branchStory}=m.exports
let exact=0,close=0,plies=0,hand=0
for(const r of routes){
 const j=r.findLast(x=>pairs[x]);assert(j!=null)
 if(j===r.at(-1))exact++
 else assert(new Chess(nodes[r.at(-1)][0]+' 0 1').moves().length<2)
}
for(const j of Object.keys(pairs)){
 const item=pairAt(j)
 assert(item.budget>=23000)
 if(item.close)close++
 const [a,b]=item.choices
 assert(a[1][0]!==b[1][0])
 if(notes[j+' '+a[1][0]+' '+b[1][0]])hand++
 assert.equal(item.choices[item.top][0],Math.max(a[0],b[0]))
 for(const [,seq] of item.choices){
  const story=branchStory((nodes[j]?.[0]||require('./fresh.json').nodes[j-nodes.length])+' 0 1',seq)
  assert(story.frames.length>=7||story.frames.at(-1).m.san.endsWith('#'))
  for(const f of story.frames){assert(f.text?.length>7&&!/undefined|NaN|\[object/.test(f.text));plies++}
 }
}
assert.equal(Object.keys(notes).length,hand)
console.log({lines:routes.length,exact,positions:Object.keys(pairs).length,plies,close,hand})
