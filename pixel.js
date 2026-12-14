const $=s=>document.querySelector(s),ink='#191333',ice='#d4ecff',white='#fff9ea',gold='#ffcd52',red='#ea3845',mint='#44e8ba',blue='#6997dc',shade='#475ba8',wood='#713547',dark='#391e37',lights=[red,gold,mint,'#ff81bc','#66dfff']
let c,t=0,seed=1,W,H,mobile
const R=()=> (seed=seed*16807%2147483647)/2147483647
function box(x,y,w,h,k){c.fillStyle=k;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function dot(x,y,k,s=1){box(x,y,s,s,k)}
function oval(x,y,a,b,k){for(let j=-b;j<=b;j++){let r=Math.floor(a*Math.sqrt(1-j*j/(b*b+.1)));box(x-r,y+j,2*r+1,1,k)}}
function star(x,y,r,k=gold){box(x-r,y,r*2+1,1,k);box(x,y-r,1,r*2+1,k);dot(x,y,white)}
function local(x,y,s,fn){c.save();c.translate(Math.round(x),Math.round(y));c.scale(s,s);fn();c.restore()}
function frame(x,y,w,h,k,b=ink){box(x-1,y,w+2,h,b);box(x,y-1,w,h+2,b);box(x,y,w,h,k)}
function pine(x,y,h,festive=false){
box(x-2,y-h*.78,5,h*.78+1,dark)
for(let n=3;n>=0;n--){
let a=Math.floor(h*(.255+.026*n)),b=Math.floor(h*(.17+.036*n)),v=y-h+Math.floor(n*h*.19)
for(let i=0;i<=a;i++){
let r=Math.floor(i*b/a),z=v+i
box(x-r,z,r*2+1,3,'#142855')
box(x-r,z,r*2+1,1,i>a*.8?'#12476a':'#197270')
if(i<a*.59||i<a*.74&&R()>.36)box(x-r,z,r*2+1,1,i<a*.4?ice:blue)
}
if(festive)for(let j=-b+2;j<b;j+=5){let q=v+a-3-Math.floor(Math.abs(j)/4);dot(x+j,q,lights[Math.abs(j+n+Math.floor(t/6))%5],2);dot(x+j,q,white)}
}
if(festive){star(x,y-h,5);dot(x-1,y-h-1,gold,3);dot(x,y-h,white)}
}
function present(x,y,k){frame(x,y-7,10,7,k);box(x-1,y-7,12,2,k);box(x+4,y-7,2,7,gold);dot(x+2,y-9,gold,2);dot(x+6,y-9,gold,2)}
function buddy(type,fur='#bc683e',nose=red,scarf='#30916b',hat=0,act=''){
let deer=type==='deer',pet=type==='pet',santa=type==='santa',jesus=type==='boss',human=santa||jesus
let hair=santa?white:'#743b30',face=jesus?'#ffdabf':human?'#efac72':deer?fur:'#45405b',coat=jesus?white:human?red:face
if(jesus){oval(0,-27,14,14,gold);oval(0,-27,12,12,'#ffeb85')}
for(let d of [-1,1]){frame(d*5-3,-6,6,6,pet?'#645874':dark);frame(d*9-2,-12+(act==='Play'?Math.round(Math.sin(t)*4):0),5,7,coat)}
frame(-7,-14,15,11,coat)
if(deer||pet)oval(0,-8,4,4,deer?'#ffe0ae':'#6b6381')
if(human){box(-7,-7,15,2,jesus?red:ink);dot(-1,-8,gold,3)}
if(jesus)for(let j=0;j<12;j++)box(j-6,-14+j,4,1,red)
local(0,t%15<7?0:1,1,()=>{
if(human)oval(0,-22,13,13,dark)
if(human)oval(0,-22,12,12,hair)
for(let d of [-1,1])local(0,0,1,()=>{
c.scale(d,1)
if(deer){
box(6,-36,3,10,dark);box(7,-36,6,3,dark);box(11,-40,3,7,dark);box(5,-39,3,6,dark);box(7,-35,6,1,'#ffc37c')
}
if(pet){oval(10,-31,6,6,ink);oval(10,-31,5,5,'#c57848');oval(10,-31,3,3,ink);box(6,-35,6,2,gold);box(14,-32,2,3,'#ffca79');dot(11,-31,'#da8c52',2)}
if(!human){frame(9,-26,7,5,face);dot(15,-28,ink,3);box(11,-25,5,2,'#ef8291')}
})
oval(0,-21,12,10,ink);oval(0,-21,11,9,face);frame(-9,-24,19,9,face,face)
if(human){oval(0,-16,9,5,hair);box(-8,-27,17,9,face);if(jesus){box(-10,-29,21,3,hair);box(-3,-27,4,2,hair)}}
if(deer)oval(0,-17,6,4,'#ffdfae')
for(let d of [-1,1]){
let x=d*5-1
if(t%34===0||act==='Hug'){box(x-1,-21,5,1,ink);dot(x,-22,ink,3);box(x,-21,3,2,face)}
else{box(x,-23,3,5,ink);dot(x,-23,white)}
box(d*8-1,-18,3,2,'#ff8591')
}
if(deer||santa){oval(0,-18,3,2,deer?nose:'#ef7b5e');dot(-1,-19,white)}
else{box(-3,-17,7,2,ink);box(-2,-15,5,1,'#f97283');if(pet){dot(-2,-17,white);dot(2,-17,white)}}
if(pet||deer){frame(-8,-13,17,3,pet?petScarf():scarf);box(5,-10,4,6,pet?petScarf():scarf);dot(-1,-11,gold,3);dot(0,-11,white)}
if(santa||hat===1){box(-9,-33,19,6,red);box(-5,-36,16,4,red);box(9,-34,4,7,red);frame(-10,-29,21,3,white);dot(12,-29,white,5)}
if(hat===2){dot(-6,-32,red,5);dot(2,-32,red,5);dot(-2,-31,gold,4)}
})}
function use(el){c=el.getContext('2d');c.imageSmoothingEnabled=false}
use($('#logo'));local(16,29,.77,()=>buddy('santa'))
function snowfall(){
 const layer=$('#flakes'),ctx=layer.getContext('2d'),quiet=matchMedia('(prefers-reduced-motion: reduce)')
 const snow=Array.from({length:180},(_,i)=>({x:Math.random(),y:Math.random(),speed:13+Math.random()*18,phase:Math.random()*6.28,kind:i%13}))
 let time=0,previous=0
 function drawSnow(now){
 requestAnimationFrame(drawSnow)
 if(document.hidden||document.getElementById('playfield')&&document.querySelector('dialog').open||!W||!H||now-previous<32)return
 if(layer.width!==W||layer.height!==H){layer.width=W;layer.height=H}
 time+=Math.min(100,now-previous)/1000
 previous=now;ctx.clearRect(0,0,W,H)
 const count=quiet.matches?(mobile?65:112):(mobile?100:180)
 for(let i=0;i<count;i++){
 const f=snow[i],x=Math.round((W*f.x+Math.sin(time*.9+f.phase)*5+time*2+W)%W),y=Math.round((H*f.y+time*f.speed)%(H+8))-4
 ctx.fillStyle=y>H*.55?'#ffffffeb':'#f1fcffcf'
 if(f.kind<3){
 ctx.fillRect(x-1,y,3,1);ctx.fillRect(x,y-1,1,3)
 if(f.kind===0)for(let a of [-2,2])for(let b of [-2,2])ctx.fillRect(x+a,y+b,1,1)
 }else ctx.fillRect(x,y,1,1)
 }
 }
 requestAnimationFrame(drawSnow)
}
snowfall()
