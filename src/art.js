export function piece(key){
 const white=key[0]==='w',type=key[1],ink=white?'#282927':'#181917',hi=white?'#fffef8':'#484947',shade=white?'#ced0c9':'#242524',line=white?ink:'#999b95'
 const path=(d,c=hi,s=ink,w=3.4)=>`<path fill="${c}" stroke="${s}" stroke-width="${w}" d="${d}"/>`
 const glint=(d,c=shade)=>path(d,c,'none')
 const stripe=(d,w=2.8)=>path(d,'none',line,w)
 const base=(x=14,y=72)=>path(`M${x+8} ${y}H${92-x}Q${100-x} ${y+3} ${100-x} 86V89H${x}V86Q${x} ${y+3} ${x+8} ${y}Z`)+glint(`M${x+2} 85Q70 85 ${90-x} ${y+2}H${92-x}Q${98-x} ${y+4} ${98-x} 87H${x+2}Z`)+stripe(`M${x+8} ${y}H${92-x}`)
 let d=''
 if(type==='P'){
 d=path("M30 73Q39 64 39 50Q31 49 33 43L39 39A16.5 16.5 0 1 1 61 39L67 43Q69 49 61 50Q61 64 70 73Z")+glint("M62 16Q74 37 45 39L58 40Q70 32 62 16M53 50Q52 62 45 72H67Q60 64 59 50Z")+stripe("M39 50H61")+base(20,73)
 }
 if(type==='R') d=path('M18 13H31V24H43V13H57V24H69V13H82V36L72 46H28L18 36Z')+glint("M71 26H80V35L71 44H29L23 38Q67 37 71 26")+stripe('M19 36H81')+path("M29 46H71V65L77 73H23L29 65Z")+glint("M61 48H69V65L74 72H55Q63 68 61 48")+stripe("M29 65H71")+base(14,73)
 if(type==='N')d=path("M19 87C19 66 42 62 46 43Q39 48 29 49L21 58Q13 60 9 50L13 41L23 27L27 19L26 9Q33 10 38 16L47 15L50 7L56 16C80 21 88 49 84 87Z")+glint("M49 18C74 31 71 60 52 74L23 82L81 85Q87 26 49 18Z")+stripe("M47 39Q48 55 33 66M54 20Q77 32 75 61",3)+glint("M27 32L37 27Q37 34 27 32M14 49L19 44Q19 50 14 49",line)+base(15,78)
 if(type==='B')d=path("M27 72Q36 64 36 56C18 44 32 27 50 15C69 29 82 45 64 56Q64 64 73 72Z")+glint("M55 22Q70 47 43 54L54 59L49 71H69L62 57Q77 44 55 22Z")+stripe("M36 56H64M35 64H65M48 42L62 27",3.7)+`<circle cx="50" cy="13" r="6.2" fill="${hi}" stroke="${ink}" stroke-width="3"/>`+base(12,73)
 if(type==='Q')d=path("M27 71Q33 53 12 29L34 46L29 19L45 41L50 13L55 41L71 19L66 46L88 29Q67 53 73 71Z")+glint("M67 48L80 37Q69 55 71 70H56Q68 62 67 48Z")+stripe("M27 56Q50 50 73 56M29 64Q50 59 71 64")+[[12,29],[29,19],[50,13],[71,19],[88,29]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5.5" fill="${hi}" stroke="${ink}" stroke-width="3"/>`).join('')+base(13,72)
 if(type==='K')d=path('M50 8V27M41 16H59','none',ink,5.5)+path('M50 8V27M41 16H59','none',white?ink:hi,3)+path("M50 59C43 47 31 25 50 25S57 47 50 59Z")+path('M26 71L25 60C-8 27 30 13 50 52C70 13 108 27 75 60L74 71Z')+glint('M80 31Q92 49 54 58L64 60L53 70H72L73 59Q94 40 80 31Z')+stripe("M25 59Q50 52 75 59M26 66Q50 59 74 66")+base(14,72)
 return `<svg viewBox="0 0 100 100" class="piece" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">${d}</svg>`
}
const tree=(x,y,h)=>`<path d="M${x} ${y}q-1 -4 -4 -5q-6 -6 4 -${h}q10 ${h-6} 4 ${h}q-3 1 -4 5Z"/>`
const building=(x,y,w,h,roof)=>`<g transform="translate(${x},${y})"><rect width="${w}" height="${h}" fill="#f0bf7e"/><path d="M${w*.54} 0H${w}V${h}H${w*.54}Z" fill="#b46940"/><path d="M-3 1L${w*.25} -${roof}H${w*.75}L${w+3} 1Z" fill="#914634"/><path d="M-3 1L${w*.25} -${roof}H${w*.75}L${w*.54} 1Z" fill="#da7241"/>${[5,14,23,32,41].filter(i=>i<h-2).map(i=>`<path stroke="#5c4431" stroke-width="3" d="M5 ${i}v4M${w-4} ${i}v4"/>`).join('')}</g>`
export function landscape(italian){
return `<svg class="scene" preserveAspectRatio="xMaxYMid slice" viewBox="0 0 480 168" aria-hidden="true">
<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#8ab8ad"/><stop offset=".5" stop-color="#f9cd88"/><stop offset="1" stop-color="#fad18b"/></linearGradient><linearGradient id="fog"><stop stop-color="#21322b"/><stop offset=".28" stop-color="#21322b" stop-opacity=".95"/><stop offset=".63" stop-color="#21322b" stop-opacity=".12"/><stop offset="1" stop-color="#21322b" stop-opacity="0"/></linearGradient></defs>
<rect width="480" height="168" fill="url(#sky)"/><circle cx="337" cy="72" r="30" fill="#fff2bb"/>
<path fill="#ffe0ae" d="M180 55q49 -12 57 -10q22 -11 32 -3q13 -2 18 4l31 3zM333 31q25 -6 37 -5q16 -9 31 -2l28 3zM389 52l94 -11v9z"/>
<path fill="#a9a786" d="M0 80l203 -27 66 25 25 -7 30 7 17 -3 22 5 60 -23 57 18v93H0Z"/>
<path fill="#818e73" d="M0 102L192 74Q268 78 307 88T480 67V168H0Z"/>
<path fill="#5e7c64" d="M0 90Q265 76 320 103L480 78V168H0Z"/>
<path fill="#e6b458" d="M156 118Q243 112 283 100T480 95V168H156Z"/>
<path fill="#80904e" d="M172 149Q231 91 324 98T480 144V168H170Z"/>
<g fill="#385340">${[293,302,310,318,324,355,370,379,406,417,425,436,444].map((x,i)=>tree(x,108-i*.65,14+i*2%25)).join('')}</g>
${italian?building(316,91,24,24,7)+building(338,78,30,33,7)+building(366,46,17,59,16)+building(360,84,36,26,9)+building(398,86,20,19,5)+building(347,97,27,17,6):building(330,76,19,30,18)+building(365,56,22,50,25)+building(400,78,17,27,16)+building(341,85,64,28,9)}
<path fill="#374f32" d="M283 128Q297 105 338 109Q363 99 390 102Q413 92 457 95L480 138Z"/>
<path fill="#d6a344" d="M205 152Q352 96 480 108V168H205Z"/><path fill="#9a9c49" d="M195 159Q321 90 480 133V168H195Z"/>
<path fill="#557038" d="M207 165Q306 86 480 155V168H207Z"/>
<path fill="#f9c568" d="M384 106q-86 13 -25 21t-49 39h43q92 -39 17 -42t14 -18"/>
<path fill="#2e502f" d="M310 168Q411 128 480 120V168Z"/>
<g fill="#1d382a">${[[410,145,81],[429,147,61],[457,147,96],[475,145,67],[261,155,59],[276,147,45],[300,150,31]].map(a=>tree(...a)).join('')}
<path d="M0 123Q244 99 360 168H0ZM362 168Q393 142 427 146Q441 121 480 137V168Z"/></g>
<path stroke="#394d3e" stroke-width="1.5" fill="none" d="M280 33q6 0 9 5q3 -7 10 -7m-7 -10q5 0 7 4q2 -5 7 -5m-39 5q4 0 6 3q2 -4 6 -4"/>
<rect width="480" height="168" fill="url(#fog)"/></svg>`
}
