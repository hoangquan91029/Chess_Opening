// Official Chess.com Move Classifications. See move-icons/source.json for original PNG URLs.
const icons={
 brilliant:['Brilliant','Xuất sắc','#20bfac'],
 great:['Great','Nước hay','#85abce'],
 best:['Best','Tốt nhất','#83b341'],
 excellent:['Excellent','Rất tốt','#6ca349'],
 good:['Good','Tốt','#74996e'],
 book:['Book','Lý thuyết','#d0a47e'],
 forced:['Forced','Bắt buộc','#88b74b'],
 inaccuracy:['Inaccuracy','Thiếu chính xác','#e4ae30'],
 mistake:['Mistake','Sai lầm','#ed882c'],
 blunder:['Blunder','Sai lầm lớn','#e45353'],
 miss:['Miss','Bỏ lỡ cơ hội','#df714c'],
 tricky:['Tricky','Gài đòn','#8976eb']
}
function moveIcon(k){
 const [name,vn]=icons[k]
 return '<img class="moveIcon" data-grade="'+k+'" src="'+MOVE_FILES[k]+'" width="24" height="24" alt="'+name+' · '+vn+'" title="'+name+' · '+vn+'" draggable="false">'
}
module.exports={icons,moveIcon}
