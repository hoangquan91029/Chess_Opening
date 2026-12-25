import {effect} from './insight'
import {extraNotes} from './coaching'
import db from './openings.json'
export const sides={w:"Trắng",b:"Đen",both:"Cả hai bên"}
export const pieces={p:'tốt',r:'xe',b:'tượng',q:'hậu',n:'mã',k:'vua'}
const names={
 "Queen's Indian Accelerated":"Phòng thủ Ấn Độ Hậu tăng tốc","Blumenfeld Countergambit":"Phản Gambit Blumenfeld","Formation":"Thế trận đặc biệt","English Orangutan":"Khai cuộc Anh kiểu Orangutan","Slav Indian":"Phòng thủ Slav Ấn Độ","Creepy Crawly Formation":"Thế trận Creepy Crawly","Lasker Simul Special":"Khai cuộc đấu đồng loạt của Lasker",
 "Italian Game":"Khai cuộc Ý","Ruy Lopez":"Khai cuộc Tây Ban Nha","English Opening":"Khai cuộc Anh","French Defense":"Phòng thủ Pháp","Scotch Game":"Khai cuộc Scotland","Scandinavian Defense":"Phòng thủ Bắc Âu","Four Knights Game":"Khai cuộc Bốn Mã","Three Knights Opening":"Khai cuộc Ba Mã","King's Pawn Game":"Khai cuộc Tốt Vua","King's Pawn Opening":"Khai cuộc Tốt Vua","Queen's Pawn Game":"Khai cuộc Tốt Hậu","King's Gambit":"Gambit Vua","Queen's Gambit":"Gambit Hậu","King's Indian Defense":"Phòng thủ Ấn Độ Vua","Queen's Indian Defense":"Phòng thủ Ấn Độ Hậu","Dutch Defense":"Phòng thủ Hà Lan","Bishop's Opening":"Khai cuộc Tượng","King's Knight Opening":"Khai cuộc Mã Vua","Center Game":"Khai cuộc Trung tâm","Indian Defense":"Phòng thủ Ấn Độ","King's Indian Attack":"Tấn công Ấn Độ Vua","Petrov's Defense":"Phòng thủ Petrov","Modern Defense":"Phòng thủ Hiện đại","Polish Opening":"Khai cuộc Ba Lan","Hungarian Opening":"Khai cuộc Hungary","Sicilian Defense":"Phòng thủ Sicilian","Danish Gambit":"Gambit Đan Mạch"
}
export function vietnam(f){
 if(names[f])return names[f]
 if(f.endsWith(' Accepted'))return vietnam(f.slice(0,-9))+' chấp nhận'
 if(f.endsWith(' Declined'))return vietnam(f.slice(0,-9))+' từ chối'
 if(f.includes(', with '))return vietnam(f.split(', with ')[0])+' với '+f.split(', with ')[1]
 for(const [k,v] of Object.entries({Game:"Khai cuộc",Gambit:"Gambit",Attack:"Tấn công",Defense:"Phòng thủ",Opening:"Khai cuộc",System:"Hệ thống"}))if(f.endsWith(' '+k))return v+' '+f.slice(0,-k.length-1)
 return f
}
export const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replaceAll('đ','d').replace(/[^a-z0-9]+/g,' ').trim()
export const families={},lines=db.map(([eco,name,pgn],i)=>{
 const [family,variation]=name.split(': '),title=vietnam(family),sub=variation||'Thế cờ cơ bản',moves=pgn.replace(/\d+\. /g,'').split(' ')
 const l={i,eco,name,title,sub,family,pgn,moves,search:norm([name,title,eco,sub,pgn,moves.join(' '),family=='Sicilian Defense'?'sicilia sicily xixilia':family=='Ruy Lopez'?'ruy lopez spanish':''].join(' '))}
 ;(families[family]??=[]).push(l)
 return l
})
for(const items of Object.values(families))items.sort((a,b)=>a.moves.length-b.moves.length||a.i-b.i)
export const order=['Italian Game','Sicilian Defense','Ruy Lopez',"Queen's Gambit",'Caro-Kann Defense','French Defense','London System',"King's Indian Defense",'Scotch Game','English Opening','Slav Defense','Scandinavian Defense']
export const sorted=[...new Set([...order,...Object.keys(families).sort((a,b)=>families[b].length-families[a].length)])]
const plans={
'Italian Game':'Đưa tượng lên c4 gây sức ép vào f7. Trắng có thể chơi c3 rồi d4 để mở trung tâm, hoặc d3 để giữ thế chắc và nhập thành sớm.',
'Ruy Lopez':'Tượng b5 gây sức ép lên mã c6 đang bảo vệ e5. Trắng thường nhập thành, đưa xe lên e1 rồi chuẩn bị đẩy d4.',
'Sicilian Defense':'Đen dùng tốt c để tranh ô d4. Nếu đổi tốt c lấy tốt d của Trắng, Đen có thể khai thác cột c bán mở trong khi Trắng phát triển nhanh ở cánh vua.',
'French Defense':'Đen chuẩn bị …d5 bằng …e6. Nếu Trắng đẩy e5, hãy tìm cách phản công vào gốc chuỗi tốt d4 bằng …c5.',
'Caro-Kann Defense':'Tốt c6 hỗ trợ …d5, đồng thời để ngỏ đường cho tượng c8. Đen thường muốn đưa tượng ra trước khi chơi …e6.',
'Scotch Game':'Trắng dùng d4 mở trung tâm sớm. Sau khi đổi tốt, hãy chú ý vị trí của mã d4 và tốc độ phát triển quân của cả hai bên.',
'London System':'Trắng thường đưa tượng c1 lên f4 trước khi chơi e3. Bộ ba tốt c3, d4, e3 tạo nền cho mã tiến lên e5.',
"King's Indian Defense":'Đen thường đặt tượng ở g7 và nhập thành ngắn. Khi Trắng đã chiếm trung tâm, Đen phản công bằng …e5 hoặc …c5.',
"Queen's Gambit":'Trắng mời Đen ăn tốt c4 để kéo tốt d5 ra khỏi trung tâm và tạo điều kiện cho e4.',
"Queen's Gambit Accepted":'Đen đổi quyền kiểm soát trung tâm lấy tốt c4. Ưu tiên phát triển và phản công bằng …c5 thay vì cố giữ tốt bằng mọi giá.',
"Queen's Gambit Declined":'Đen củng cố d5 bằng …e6. Hãy chú ý cách đưa tượng c8 vào cuộc và thời điểm dùng …c5 để phá trung tâm Trắng.',
'English Opening':'Tốt c4 khống chế d5. Trắng có thể phối hợp mã c3 với tượng g2 để tăng sức ép lên trung tâm từ cánh hậu.',
'Slav Defense':'Đen dùng …c6 bảo vệ d5 và giữ đường ra cho tượng c8. Nếu Đen ăn c4, hãy xem Trắng có thể lấy lại tốt thế nào.',
'Semi-Slav Defense':'Đen xây hệ thống tốt c6, d5 và e6. Trắng cần tính đến …dxc4 kèm …b5 trước khi di chuyển tượng f1.',
'Scandinavian Defense':'Đen đánh ngay vào e4 bằng …d5. Nếu hậu Đen ăn lại ở d5, Trắng có thể phát triển mã c3 đồng thời tấn công hậu.',
'Pirc Defense':'Đen cho phép Trắng dựng trung tâm rộng rồi dùng tượng g7 và đòn …e5 hoặc …c5 để gây sức ép từ xa.',
'Nimzo-Indian Defense':'Tượng b4 gây sức ép lên mã c3, hạn chế e4. Cân nhắc sự đánh đổi giữa cặp tượng của Trắng và cấu trúc tốt sau …Bxc3.',
'Grünfeld Defense':'Đen mời Trắng dựng trung tâm tốt rồi dùng tượng g7 và …c5 để gây sức ép vào d4.',
'Dutch Defense':'Tốt f5 kiểm soát e4 nhưng làm yếu đường chéo về phía vua Đen. Hãy cân bằng tấn công với an toàn của vua.',
'Vienna Game':'Mã c3 hỗ trợ e4 mà vẫn để tốt f tiến lên. Trắng có thể chọn phát triển nhẹ nhàng hoặc đẩy f4.',
'Four Knights Game':'Cả hai bên phát triển mã sớm. Để phá thế đối xứng, chú ý các ý tưởng Bb5 và d4.',
'Benoni Defense':'Đen tranh ô d4 bằng …c5. Nếu Trắng đẩy d5, hãy so sánh ưu thế không gian của Trắng với cơ hội phản công cánh hậu của Đen.',
'Alekhine Defense':'Đen dụ tốt Trắng tiến lên bằng cách tấn công e4. Theo dõi cách Đen quay lại công kích các tốt trung tâm đã tiến xa.',
'Catalan Opening':'Tượng g2 gây sức ép dọc đường chéo dài về phía cánh hậu Đen. Trắng kết hợp áp lực này với hai tốt d4 và c4.',
"Petrov's Defense":'Thay vì bảo vệ e5 ngay, Đen phản công tốt e4 bằng mã f6. Hãy chú ý thứ tự đổi tốt và các đòn chiếu trên cột e.',
'Réti Opening':'Trắng dùng mã f3 kiểm soát trung tâm trước, giữ quyền chọn cách bố trí các tốt c và d theo phản ứng của Đen.',
'Philidor Defense':'Tốt d6 giữ e5 vững nhưng hạn chế tượng f8. Trắng có thể tận dụng thêm không gian bằng cách đẩy d4.'
}
export function plan(l){
 if(l.sub==='Giuoco Piano')return 'Hai tượng đối diện cùng nhắm vào f7 và f2. Trắng có thể đi c3 chuẩn bị d4, hoặc chọn d3 để củng cố e4 và nhập thành.'
 if(l.sub.includes('Evans Gambit'))return 'Trắng thí tốt b4 để kéo tượng Đen khỏi c5, rồi dùng c3 và d4 chiếm trung tâm trong lúc Đen phải di chuyển tượng.'
 if(l.sub.includes('Najdorf'))return 'Nước …a6 ngăn quân Trắng lên b5, chuẩn bị …b5 và giữ cho Đen lựa chọn giữa …e5 và …e6.'
 if(l.sub.includes('Dragon Variation'))return 'Tượng g7 của Đen gây sức ép trên đường chéo dài. Khi hai bên nhập thành khác phía, hãy tính tốc độ tấn công tốt của mỗi bên.'
 if(l.family.startsWith("King's Gambit"))return 'Trắng đưa tốt f lên để thách thức e5 và tìm cách mở cột f. Hãy kiểm tra các đòn chiếu trên đường chéo h4–e1.'
 return plans[l.family]||''
}
const notes={...extraNotes,
'e4':'Tốt e4 kiểm soát d5 và f5, mở đường cho hậu và tượng cánh vua. Trắng có thể nhanh chóng đưa mã lên f3.',
'd4':'Tốt d4 kiểm soát e5 và c5. Hậu ở d1 bảo vệ tốt này, còn tượng c1 đã có đường ra.',
'c4':'Tốt c4 kiểm soát d5 từ bên cánh. Trắng vẫn có thể chọn đẩy tốt d một hoặc hai ô tùy cách Đen đáp lại.',
'Nf3':'Mã f3 kiểm soát d4 và e5. Trắng chưa cần quyết định sẽ đưa tốt trung tâm nào lên trước.',
'e4 e5':'Đen đáp trả ở trung tâm, kiểm soát d4 và f4. Hậu cùng tượng f8 đều có đường ra.',
'e4 e5 Nf3':'Mã f3 tấn công tốt e5 và kiểm soát d4. Nước này cũng đưa mã ra khỏi đường nhập thành ngắn.',
'e4 e5 Nf3 Nc6':'Mã c6 bảo vệ tốt e5, đồng thời gây sức ép lên d4. Trắng có thể đưa tượng lên c4 hoặc b5.',
'e4 e5 Nf3 Nc6 Bc4':'Tượng trắng lên c4, nhắm vào tốt f7 – điểm yếu chỉ được vua Đen bảo vệ. Trắng cũng đã mở đường nhập thành ngắn.',
'e4 e5 Nf3 Nc6 Bc4 Bc5':'Đen đưa tượng lên c5, nhắm vào tốt f2 và kiểm soát d4. Hai bên đã vào thế Giuoco Piano.',
'e4 e5 Nf3 Nc6 Bc4 Nf6':'Mã f6 tấn công tốt e4. Trắng có thể phòng thủ bằng d3 hoặc đưa mã lên g5 để tăng áp lực vào f7.',
'e4 e5 Nf3 Nc6 Bc4 Bc5 c3':'Tốt c3 hỗ trợ đòn đẩy d4. Đổi lại, mã b1 chưa thể phát triển đến ô c3.',
'e4 e5 Nf3 Nc6 Bc4 Bc5 d3':'Tốt d3 bảo vệ e4 và mở đường cho tượng c1. Trắng chọn cách phát triển chậm, giữ trung tâm ổn định.',
'e4 e5 Nf3 Nc6 Bb5':'Tượng b5 tấn công mã c6 đang bảo vệ e5. Nếu Đen đẩy tốt d, mã này có thể bị ghim vào vua.',
'e4 e5 Nf3 Nc6 d4':'Tốt d4 thách thức e5 ngay lập tức. Nếu Đen ăn, mã f3 có thể ăn lại và đứng giữa bàn cờ.',
'e4 c5':'Tốt c5 tranh ô d4 từ bên cánh. Nếu Trắng đẩy d4, Đen có thể đổi tốt c lấy một tốt trung tâm.',
'e4 c5 Nf3':'Mã f3 chuẩn bị đẩy d4. Nếu Đen đổi tốt ở d4, mã có thể ăn lại và chiếm vị trí trung tâm.',
'e4 e6':'Tốt e6 chuẩn bị …d5 để tấn công e4. Đổi lại, tượng c8 tạm thời bị hạn chế.',
'e4 c6':'Đen chuẩn bị đẩy d5 có tốt c6 hỗ trợ, đồng thời vẫn giữ đường ra cho tượng c8.',
'd4 d5':'Tốt d5 kiểm soát e4, ngăn Trắng dễ dàng xây dựng cặp tốt lớn ở trung tâm.',
'd4 d5 c4':'Tốt c4 thách thức tốt d5. Nếu Đen ăn, Trắng có cơ hội đưa tốt e lên chiếm thêm không gian.',
'd4 Nf6':'Mã f6 kiểm soát e4, ngăn Trắng tự do dựng cặp tốt trung tâm. Đen vẫn có thể chọn nhiều hệ thống phòng thủ.',
'e4 d5':'Đen tấn công trực tiếp tốt e4. Nếu Trắng ăn ở d5, Đen có thể dùng hậu ăn lại hoặc phát triển mã f6.',
'e4 e5 Nf3 Nf6':'Đen phản công tốt e4 bằng mã. Nếu Trắng ăn e5, hãy để ý cách …d6 buộc mã Trắng di chuyển.'
}
export function explain(g,m,l,i){
 if(!m)return plan(l)||'Bắt đầu với '+l.moves[0]+'. Quan sát cách hai bên tranh các ô d4, e4, d5 và e5, rồi tìm thời điểm đưa vua vào vị trí an toàn.'
 const note=notes[l.moves.slice(0,i).join(' ')]
 if(note)return note
 return effect(g,m)
}
