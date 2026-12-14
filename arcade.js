const winterArcade=(()=>{
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),rand=n=>Math.floor(Math.random()*n)
const titles=['Frost Maze','Candy Cane Racer','Reindeer Crossing','Gift Catch','Snow Match','Cookie Studio']
const dirs=[[-1,0],[0,-1],[0,1],[1,0]]
const palettes=[['#ffdfbe','#f9ba89','#d99060','#b66845','#84432c','#562d26'],['#302336','#77382a','#d95530','#ffcf71','#eee5dc','#c85384'],['#c92441','#087859','#347ad2','#9b50b6','#ea6e9b','#e58c27'],['#118366','#d23145','#376acf','#874bbd','#ee7aa2','#d28026']]
function elf(x,y,away=false,walk=0){
 const e=state.elf||{},[skin,hair,hat,coat]=['Skin','Hair','Hat','Coat'].map((k,i)=>palettes[i][e[k]||0])
 local(x,y,1,()=>{
 oval(0,0,8,2,'#5375a3')
 if(e.Back===2)for(let d of [-1,1])for(let j=0;j<3;j++)box((6+j)*d-1,-10-j,3,7-j,white)
 if(e.Back===3)box(-7,-10,15,7,red)
 for(const d of [-1,1]){box(d*3-2,-3+(walk===d?-1:0),5,4,ink);box(d*3-2,-4,4,2,white)}
 frame(-5,-10,11,6,coat);box(-5,-6,11,1,ink);dot(-1,-7,gold,2)
 if(e.Gender===1){box(-4,-5,9,2,'#323054')}else{box(-6,-5,13,2,coat);box(-6,-4,13,1,white)}
 const style=e.Style||0
 frame(-6,-16,13,7,away?hair:skin)
 if(away&&(style===3||style===4))box(-5,-12,11,6,hair)
 if(style===5){box(6,-15,4,8,hair);dot(6,-15,hat,3);dot(7,-8,hair,3)}
 for(const d of [-1,1]){
  dot(d*7-1,-15,skin,2);box(d*6-1,-17,2,[5,8,10,11,9,5,5,7,4,6,5,2][style],hair)
  if(style===2)box(d*6-1,-8,2,1,hat)
  if(style===1)box(d*6-1,-12,3,3,hair)
  if(style===4||style===7)for(let j=0;j<3;j++)dot(d*(7+j%2)-1,-15+j*3,hair,3)
  if(style===6){box(d*8-1,-13,3,6,hair);dot(d*8-1,-14,hat,2)}
  if(style===10)dot(d*2,-15,hair,2)
  if(!away)box(d*3-1,-14,2,3,ink)
 }
 if(style===9||style===8||style===5)for(let i=0;i<3;i++)box(i*2-1,-16,3,i+1,hair)
 if(style!==11)box(-6,-17,13,2,hair);box(-6,-20,13,3,hat);box(-4,-22,11,3,hat);dot(6,-21,gold,3);box(-7,-18,15,2,white)
 const glove=[hat,white,red,mint,'#723d91'][e.Mittens||0]
 for(let d of [-1,1]){
  box(6*d-1,-7,3,3,glove)
  if(e.Earrings!==4)dot(d*8-1,-13,[gold,white,gold,red][e.Earrings||0],2)
  if(e.Pin===4){box(d*6,-23,1,6,wood);box(6*d-1,-22,4,1,wood)}
  if(e.Glasses&&!away){
   const k=[ink,ink,gold,red,ink][e.Glasses]
   box(d*3-2,-15,5,1,k);box(d*3-2,-11,5,1,k)
   box(d*3-2,-14,e.Glasses===4?5:1,3,k);box(d*3+2,-14,1,3,k);dot(0,-14,k)
  }
 }
 if(!away){
  if(!e.Pin){dot(3,-19,'#177d6e',3);dot(4,-18,red,2)}
  if(e.Pin===1||e.Pin===3)star(4,-18,2,e.Pin===1?white:gold)
  if(e.Pin===2){box(2,-19,6,3,red);dot(4,-19,gold,2)}
  if(!e.Neck||e.Neck===1){box(-5,-10,11,2,e.Neck?red:hat);if(e.Neck)for(let j=-4;j<=4;j+=3)dot(j,-10,white,1)}
  if(e.Neck===2){box(-3,-10,7,2,red);dot(0,-10,gold,2)}
  if(e.Neck===3)dot(-1,-10,gold,3)
 }else if(e.Back===1)present(-5,-3,red)
 else if(e.Back===3){box(-5,-10,11,7,red);box(-6,-4,13,1,gold)}
 })
}
function buck(x,y,d,phase){
 local(x,y,1,()=>{
 c.scale(d,1)
 oval(0,0,13,2,'#354b89')
 for(let j=0;j<4;j++)box(-10+(j%2)*13+Math.floor(j/2)*3,-7,2,7-(j%2===phase?2:0),dark)
 dot(-14,-11,creamColor,4);frame(-11,-12,18,8,'#bd6537');box(-9,-6,13,2,'#eda572')
 box(4,-15,5,9,'#cb7743');box(3,-12,7,2,red);dot(8,-11,gold,2)
 frame(3,-18,10,7,'#de8c4e');dot(9,-17,ink,2);box(11,-14,5,3,creamColor);dot(14,-15,red,3)
 box(4,-22,2,5,dark);box(1,-21,6,2,dark);box(1,-23,2,3,dark)
 })
}
const creamColor='#ffe4ad'
function cane(x,y){
 local(x,y,1,()=>{
 frame(-5,-6,4,15,white);frame(-4,-9,8,4,white);box(-5,-6,5,3,white)
 frame(3,-6,4,5,white);box(-4,-6,10,2,white)
 for(let j=-3;j<9;j+=5){box(-5,j,2,2,red);box(-3,j-1,2,2,red)}
 box(-2,-9,3,5,red);box(3,-7,4,3,red)
 })
}
function lodge(x,y){
 local(x,y,1,()=>{
 frame(-13,-15,27,16,'#b53b46');box(7,-25,4,12,wood)
 for(let j=0;j<12;j++){box(-j*1.4,-26+j,2.8*j+1,3,'#77364a');dot(-j*1.4,-27+j,white,3);dot(j*1.4,-27+j,white,3)}
 frame(-3,-9,7,10,'#ffac3f')
 for(let d of [-1,1])dot(d*9-2,-10,gold,5)
 star(0,-23,3)
 })
}
function menu(){
 const wins=n=>(n||0)+(n===1?' win':' wins')
 let records=[wins(state.mazes),state.fast?state.fast.toFixed(1)+'s':'Race!',wins(state.crossings),'Best '+state.best,wins(state.pairs),(state.cookies||0)+' baked']
 titles.forEach((title,i)=>{
  const b=document.createElement('button')
  b.setAttribute('aria-label',title)
  b.innerHTML='<canvas width="36" height="36"></canvas>'+title+'<small>'+records[i]+'</small>'
  $('#cabinet').append(b);use(b.firstChild)
  if(i===0){pine(14,31,28,true);pine(24,32,18)}
  if(i===1)local(18,18,1.52,()=>cane(0,0))
  if(i===2)buck(17,30,1,0)
  if(i===3)local(18,25,2,()=>present(-5,0,red))
  if(i===4){frame(6,5,15,21,shade);frame(14,11,15,21,red);star(21,21,5)}
  if(i===5){oval(18,19,15,15,wood);oval(18,17,14,13,'#f3ac51');oval(18,17,11,10,white);for(const [x,y,k] of [[12,13,red],[20,10,mint],[17,21,red],[24,17,gold],[10,18,gold]])dot(x,y,k,4)}
  b.onclick=[()=>play(0),()=>play(1),()=>play(2),catchGame,matchGame,cookieStudio][i]
 })
}
function play(index){
 const notes=['Pick up all three gifts, then find the cabin. Tap a path or use the arrows.','Steer between lanes. Candy canes boost your sled. Snowmen slow you down!','Hop past the herds to the cabin. The middle snowbank saves your spot.']
 board(titles[index],'<canvas id="playfield" width="240" height="216" tabindex="0" aria-label="'+titles[index]+'"></canvas><div id="arrows"></div>',notes[index])
 const field=$('#playfield'),stats=$('#stats'),note=$('#gameNote'),start=$('#again'),id=round
 let running=false,ended=false,prev=0,last=0,held=-1,paused=false
 const write=s=>{if(stats.textContent!==s)stats.textContent=s}
 function finish(n,summary){
  if(ended)return
  ended=true;running=false;held=-1
  if(n)award(n,()=>play(index))
  else{start.textContent='Try again';start.onclick=()=>play(index);note.textContent=summary}
  if(n)note.textContent=summary+' '+note.textContent
  start.hidden=false
  $('#arrows').hidden=true;$('#arrows').style.display='none'
  save()
 }
 const game=[maze,race,crossing][index](write,finish)
 function paint(){use(field);game.paint()}
 function step(now){
  if(!running||round!==id||!dialog.open)return
  if(document.hidden){pause();return}
  const dt=prev?Math.min(index===0?.65:.18,(now-prev)/1000):0
  prev=now
  if(held>=0&&now-last>190&&index!==1){last=now;game.move(...dirs[held])}
  for(let left=dt;left>0&&!ended;left-=.04)game.tick(Math.min(left,.04))
  paint()
  if(!ended)gameLoop=requestAnimationFrame(step)
 }
 function run(){
  running=true;prev=0;paused=false;start.textContent='Pause'
  note.textContent=notes[index];field.focus({preventScroll:true})
  gameLoop=requestAnimationFrame(step)
 }
 function pause(){
  running=false;held=-1;paused=true;cancelAnimationFrame(gameLoop)
  start.textContent='Resume';note.textContent='Paused. Ready when you are!'
 }
 start.onclick=()=>running?pause():run()
 function input(i,hold){
  if(ended||paused||id!==round)return
  if(!running)run()
  held=hold?i:-1;last=performance.now()
  game.move(...dirs[i]);paint()
 }
 for(let i of index===1?[0,3]:[0,1,2,3]){
  let b=document.createElement('button');b.innerHTML='<span aria-hidden="true" style="--turn:'+[-90,0,180,90][i]+'deg"></span>'
  b.setAttribute('aria-label',['Left','Up','Down','Right'][i])
  b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);input(i,true)}
  b.onlostpointercapture=b.onpointerup=b.onpointercancel=()=>held=-1
  b.onclick=e=>{if(e.detail===0)input(i,false)}
  $('#arrows').append(b)
 }
 const keys={ArrowLeft:0,ArrowUp:1,ArrowDown:2,ArrowRight:3,a:0,w:1,s:2,d:3}
 dialog.onkeydown=e=>{
  const i=keys[e.key];if(i===undefined)return
  e.preventDefault();if(!e.repeat)input(i,true)
 }
 dialog.onkeyup=e=>{if(keys[e.key]===held)held=-1}
 const touch=e=>{
  const b=field.getBoundingClientRect()
  return [(e.clientX-b.left)*240/b.width,(e.clientY-b.top)*216/b.height]
 }
 let origin
 field.onpointerdown=e=>{
  if(paused||ended)return
  field.setPointerCapture(e.pointerId);origin=touch(e)
  if(!running)run()
  if(index!==2)game.tap(...origin)
 }
 field.onpointermove=e=>{if(index===1&&running&&field.hasPointerCapture(e.pointerId))game.tap(...touch(e))}
 field.onpointerup=e=>{
  if(index!==2||!running||!origin)return
  const [x,y]=touch(e),dx=x-origin[0],dy=y-origin[1]
  if(Math.hypot(dx,dy)<10)game.tap(x,y)
  else input(Math.abs(dx)>Math.abs(dy)?dx<0?0:3:dy<0?1:2,false)
  origin=null
 }
 paint()
}
function maze(write,finish){
 const cells=Array.from({length:90},()=>[]),neighbors=i=>[i>=10?i-10:-1,i<80?i+10:-1,i%10?i-1:-1,i%10<9?i+1:-1].filter(j=>j>=0)
 const link=(a,b)=>{cells[a].push(b);cells[b].push(a)}
 const stack=[80],seen=new Set(stack)
 while(stack.length){
  const a=stack.at(-1),opts=neighbors(a).filter(b=>!seen.has(b))
  if(!opts.length){stack.pop();continue}
  const b=opts[rand(opts.length)];seen.add(b);stack.push(b);link(a,b)
 }
 for(let i=0;i<9;i++){
  const a=rand(90),opts=neighbors(a).filter(b=>!cells[a].includes(b))
  if(opts.length)link(a,opts[rand(opts.length)])
 }
 const gifts=new Set([rand(3)*10+rand(3),33+rand(3)*10+rand(4),67+rand(3)*10+rand(3)])
 let pos=80,steps=0,path=[],clock=0,elapsed=0,trail=new Set([80])
 const xy=i=>[i%10*24+12,Math.floor(i/10)*24+12]
 function visit(to){
  pos=to;steps++;trail.add(pos);gifts.delete(pos)
  if(pos===9&&!gifts.size){
   state.mazes=(state.mazes||0)+1;path=[];finish(steps<=65?5:4,'All gifts delivered!')
  }
 }
 function tap(x,y){
  const goal=Math.floor(x/24)+10*Math.floor(y/24),queue=[pos],prev=new Map([[pos,null]])
  while(queue.length){
   const v=queue.shift()
   for(const n of cells[v])if(!prev.has(n)){prev.set(n,v);queue.push(n)}
  }
  if(!prev.has(goal))return
  path=[];for(let j=goal;j!==pos;j=prev.get(j))path.unshift(j)
 }
 function move(dx,dy){path=[];const next=pos+dx+10*dy;if(cells[pos].includes(next))visit(next)}
 function hedge(x,y,w,h){
  box(x,y,w,h,'#163c51');box(x,y,w-1,h-1,'#187065');box(x,y,w,2,white)
  if(w>7){dot(x+5,y+2,red,2);dot(x+13,y+2,mint)}
 }
 function paint(){
  box(0,0,240,216,'#b9ddeb')
  for(let i=0;i<90;i++){
   const [x,y]=xy(i)
   if(!cells[i].includes(i-10))hedge(x-12,y-12,26,5)
   if(!cells[i].includes(i-1))hedge(x-12,y-12,5,27)
   if(trail.has(i))box(x,y+2,3,2,'#759eca')
   if(path.includes(i))dot(x,y,gold,4)
   if(gifts.has(i))local(x+2,y+6+Math.sin(elapsed*5),1.2,()=>present(-5,0,red))
  }
  hedge(236,0,4,216);hedge(0,212,240,4)
  local(229,22,.64,()=>lodge(0,0))
  if(!gifts.size)star(229,5,4)
  const [x,y]=xy(pos);local(x+2,y+10,.8,()=>elf(0,0,false,steps%2?1:-1))
  write('Gifts '+(3-gifts.size)+'/3   ·   '+steps+' steps'+(!gifts.size?'   ·   Cabin!':''))
 }
 return {move,tap,paint,tick(dt){elapsed+=dt;clock=path.length?clock+dt:0;if(path.length&&clock>=.083){clock-=.083;visit(path.shift())}}}
}
function race(write,finish){
 const length=900,items=[]
 let elapsed=0,dist=0,boost=0,slow=0,collected=0,lane=0,x=0,hits=0
 for(let z=65;z<length-20;z+=53){
  const lane=rand(3)-1
  items.push({z,lane,kind:'snow'})
  items.push({z,lane:(lane+1+rand(2)+1)%3-1,kind:'cane'})
 }
 function tick(dt){
  elapsed+=dt;boost=Math.max(0,boost-dt);slow=Math.max(0,slow-dt)
  x+=clamp(lane-x,-dt*6.5,dt*6.5)
  const prev=dist;dist+=dt*(slow?14:boost?55:33)
  for(let p of items)if(p.z>prev&&p.z<=dist&&Math.abs(x-p.lane)<.52){
   p.used=true
   if(p.kind==='cane'){boost=1.6;slow=0;collected++}
   else{slow=1.04;boost=0;hits++}
  }
  if(dist>=length){
   dist=length
   const best=!state.fast||elapsed<state.fast
   if(best)state.fast=elapsed
   finish(elapsed<23?5:elapsed<28?4:2,(best?'New record! ':'Finish! ')+elapsed.toFixed(1)+'s · '+collected+' canes.')
  }
 }
 function paint(){
  seed=492
  for(let y=0;y<64;y+=4)box(0,y,240,4,['#1c1c58','#353678','#544b94','#8f6baf','#ffb9a2'][Math.min(4,Math.floor(y/12))])
  oval(184,27,15,15,'#fff6af')
  for(let i=0;i<29;i++)dot(R()*240,R()*47,white)
  for(let i=-1;i<8;i++)for(let j=0;j<38;j++){
   let z=35*i-dist*.016%35
   box(z-j,26+(i%2)*7+j,j*2+1,2,j<11?ice:'#6662a0')
  }
  box(0,60,240,156,ice)
  const bend=q=>120+Math.sin(dist*.017+.35)*46*(1-q)**2
  const proj=z=>193/(193+z*2.7)
  const road=q=>99*q+6
  for(let y=60;y<216;y++){
   const q=(y-60)/127,d=(1/Math.max(q,.03)-1)*71.48,mid=bend(q),w=road(q)
   box(mid-w-7*q,y,2*w+14*q,1,Math.floor((d+dist)/6)%2?red:white)
   box(mid-w,y,2*w,1,Math.floor((d+dist)/4)%2?'#667bc3':'#6274b8')
   if(Math.floor((d+dist)/9)%2)for(let s of [-1,1])box(mid+w*s/3-q,y,2*q+1,1,white)
   if(d+dist>length&&d+dist<length+12)for(let k=0;k<12;k++)box(mid-w+w*k/6,y,w/6+1,1,(k+Math.floor((d+dist)/6))%2?white:ink)
  }
  for(let i=19;i>=0;i--){
   let q=proj(i*19-dist%19),py=60+127*q
   for(let d of [-1,1]){
    let px=bend(q)+d*(road(q)+21*q)
    if(i%2)pine(px,py,Math.floor(54*q),false)
    else{box(px-3*q,py-36*q,6*q,36*q,red);for(let j=0;j<4;j++)box(px-3*q,py-(9*j+6)*q,6*q,4*q,white);oval(px,py-36*q,Math.ceil(4*q),Math.ceil(4*q),gold)}
   }
  }
  for(let i=items.length-1;i>=0;i--){
   let p=items[i],delta=p.z-dist
   if(p.used||delta< -9||delta>340)continue
   let q=proj(delta),py=60+127*q,px=bend(q)+p.lane*road(q)*.664
   local(px,py,Math.max(.26,q*1.6),()=>{
    if(p.kind==='cane'){cane(0,-13);star(9,-17,2)}
    else{
     oval(0,-7,10,8,ink);oval(0,-7,9,7,white);oval(0,-18,8,8,ink);oval(0,-18,7,7,white)
     box(-9,-14,18,3,red);box(-9,-25,18,2,ink);box(-5,-30,10,6,ink);dot(-4,-20,ink,2);dot(3,-20,ink,2);box(-2,-17,5,2,'#f07728')
    }
   })
  }
  local(120+x*67,188+(slow?Math.sin(elapsed*32)*3:0),1.4,()=>{
   oval(0,3,17,4,'#3e457b')
   for(let d of [-1,1]){
    if(boost)box(11*d-2,0,4,9+4*Math.sin(elapsed*32),mint)
    frame(12*d-2,-16,4,20,white)
    for(let j=-16;j<=1;j+=6)box(12*d-2,j,4,3,red)
   }
   elf(0,-6,true);frame(-11,-8,22,9,red);box(-10,-6,20,2,gold);star(0,-4,3)
  })
  frame(8,7,224,5,'#383568');box(8,7,224*dist/length,5,gold)
  if(boost||slow){c.font='bold 12px monospace';c.textAlign='center';c.fillStyle=white;c.fillText(slow?'SNOW BUMP!':'SUGAR RUSH!',120,28)}
  write(Math.floor(dist)+' / 900 m · '+elapsed.toFixed(1)+'s · '+collected+' canes')
 }
 return {tick,paint,move(dx){lane=clamp(lane+dx,-1,1)},tap(px){lane=clamp(Math.floor(px/80)-1,-1,1)}}
}
function crossing(write,finish){
 let col=4,row=8,checkpoint=8,hearts=3,time=0,hop=0,flash=0,from=[4,8],bank=4,prizes=[[2,4],[6,4]],bonus=0
 const lanes=[1,2,3,5,6,7].map((row,i)=>({row,offset:rand(120),speed:[47,-57,40,-51,39,-35][i],spacing:[102,122,98,110,121,115][i]}))
 function herd(f){
  for(let lane of lanes){
   let base=((lane.offset+lane.speed*time)%lane.spacing+lane.spacing)%lane.spacing
   for(let x=base-lane.spacing;x<260;x+=lane.spacing)f(x,lane.row,Math.sign(lane.speed))
  }
 }
 function move(dx,dy){
  if(hop>.06||flash>1)return
  const a=clamp(col+dx,0,8),b=clamp(row+dy,0,8)
  if(!b&&a!==4)return
  if(a===col&&b===row)return
  from=[col,row];col=a;row=b;hop=.137
  if(row===4){checkpoint=4;bank=col}
  prizes=prizes.filter(([x,y])=>{if(x===col&&y===row){bonus++;return false}return true})
 }
 function tick(dt){
  time+=dt;hop=Math.max(0,hop-dt);flash=Math.max(0,flash-dt)
  if(hop>0)return
  if(!row){
   state.crossings=(state.crossings||0)+1;finish(2+bonus+(hearts===3?1:0),'Home safe!');return
  }
  if(!flash)herd((x,r)=>{
   if(row!==r||Math.abs(x-(24+col*24))>17)return
   hearts--;flash=1.32;row=checkpoint;col=bank
   if(!hearts)finish(0,'Out of hearts. Try hopping just after a herd passes!')
  })
 }
 function paint(){
  seed=516;box(0,0,240,216,'#284677')
  for(let r=0;r<=8;r++){
   const y=r*24
   if(r%4===0){
    box(0,y,240,24,ice);box(0,y+21,240,3,blue)
    for(let j=0;j<14;j++)box(R()*240,y+R()*20,4,1,white)
   }else{
    box(0,y,240,23,r%2?'#5168aa':'#3f5893')
    for(let x=0;x<240;x+=19)box(x,y+22,10,1,'#92addc')
   }
  }
  for(let i=0;i<10;i++)if(i!==4&&i!==5)pine(12+i*24,22,22+rand(7))
  local(120,22,.93,()=>lodge(0,0))
  for(let x of [5,234]){pine(x,113,22);pine(x,213,28)}
  for(const [x,y] of prizes)present(24+x*24-5,y*24+16,red)
  if(checkpoint===4)star(120,103,4,gold)
  herd((x,r,d)=>buck(x,r*24+22,d,Math.floor(time*6)%2))
  const k=hop/.137
  if(!flash||Math.floor(time*10)%2||!hearts)elf(24+(col+(from[0]-col)*k)*24,21+(row+(from[1]-row)*k)*24-6*Math.sin(k*Math.PI),true)
  write('♥'.repeat(hearts)+'♡'.repeat(3-hearts)+'   ·   Gifts '+bonus+'/2   ·   '+(!row?'Home!':checkpoint===4?'Halfway!':'Cross safely'))
 }
 return {tick,paint,move,tap(x,y){
  const a=x-24-col*24,b=y-12-row*24
  if(Math.abs(a)>Math.abs(b))move(Math.sign(a),0);else move(0,Math.sign(b)||-1)
 }}
}
return {menu}
})()
