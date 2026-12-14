// Perspective software rasterizer. Reciprocal depth lets moving actors pass behind scenery.
const winterWorld=(()=>{
const canvas=$('#world'),g=canvas.getContext('2d',{alpha:false})
let w,h,frame,pixels,depth,base,baseZ,cam,sin,cos,yaw=0,cy,sy,light,randomSeed
const rnd=()=> (randomSeed=randomSeed*16807%2147483647)/2147483647
const tau=Math.PI*2, PI=Math.PI
const snow='#e6f6ff',shadow='#91b5e3',pine='#155669',leaf='#177d6e',scarlet='#dc2642',cream='#ffedcc',coal='#251b32',mahogany='#683340',timber='#9a4936',yellow='#ffbf36'
const bulbs=['#ff5865','#ffdf58','#51ffc6','#ffa3f0','#ffd455']
function view(d,pitch,f,x,y){
 cam={d,f,x:w*x,y:h*y};cos=Math.cos(pitch);sin=Math.sin(pitch);cy=Math.cos(yaw);sy=Math.sin(yaw)
}
function project(x,y,z){
 let a=x*cy-z*sy,b=z*cy+x*sy,inv=1/Math.max(.05,cam.d-y*sin-b*cos)
 return [cam.x+cam.f*a*inv,cam.y+cam.f*(b*sin-y*cos)*inv,inv]
}
function ground(x,y){
 const k=(y*h-cam.y)/cam.f,b=cam.d*k/(sin+k*cos),a=(x*w-cam.x)*(cam.d-b*cos)/cam.f
 return [a*cy+b*sy,b*cy-a*sy]
}
function shade(color,v){
 const n=parseInt(color.slice(1),16)
 return (255<<24)|(Math.min(255,(n&255)*(.32+v*.72))<<16)|(Math.min(255,((n>>8)&255)*v)<<8)|Math.min(255,(n>>16)*v)
}
function tri(a,b,c,col){
 if(a[2]>10||b[2]>10||c[2]>10)return
 let ax=a[0],ay=a[1],bx=b[0],by=b[1],cx=c[0],yy=c[1]
 let l=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),r=Math.min(w-1,Math.floor(Math.max(ax,bx,cx)))
 let u=Math.max(0,Math.ceil(Math.min(ay,by,yy))),v=Math.min(h-1,Math.floor(Math.max(ay,by,yy)))
 if(l>r||u>v)return
 let det=(by-yy)*(ax-cx)+(cx-bx)*(ay-yy)
 if(Math.abs(det)<.00001)return
 let ix=(by-yy)/det,iy=(cx-bx)/det,jx=(yy-ay)/det,jy=(ax-cx)/det
 for(let y=u;y<=v;y++){
  let i=ix*(l-cx)+iy*(y-yy),j=jx*(l-cx)+jy*(y-yy)
  for(let x=l,id=y*w+l;x<=r;x++,id++,i+=ix,j+=jx){
   if(i<-.00001||j<-.00001||i+j>1.00001)continue
   const z=c[2]+i*(a[2]-c[2])+j*(b[2]-c[2])
   if(z>depth[id]){depth[id]=z;pixels[id]=col}
  }
 }
}
let transform=[0,0,0,1,0,1]
function vertex(x,y,z){
 const [a,b,c,s,t,k]=transform
 return [a+x*s+z*t,b+y*k,c+z*s-x*t]
}
function group(x,y,z,angle,k,fn){
 const old=transform,[s,t]=[Math.cos(angle)*k,Math.sin(angle)*k]
 transform=[...vertex(x,y,z),old[3]*s-old[4]*t,old[4]*s+old[3]*t,old[5]*k]
 fn();transform=old
}
function face(color,points,brightness){
 if(collectMesh){collectMesh(color,points,brightness);return}
 let [a,b,c]=points
 if(!brightness){
 const i=b[0]-a[0],j=b[1]-a[1],k=b[2]-a[2],p=c[0]-a[0],q=c[1]-a[1],r=c[2]-a[2]
 let x=j*r-k*q,y=k*p-i*r,z=i*q-j*p
 const mag=Math.hypot(x,y,z)||1
 brightness=.76+.37*(-.56*x+.73*y+.39*z)/mag
 }
 const col=shade(color,brightness),verts=points.map(p=>project(...p))
 for(let i=2;i<verts.length;i++)tri(verts[0],verts[i-1],verts[i],col)
}
function ring(x,y,z,rx,rz,n,offset=0){
 return Array.from({length:n},(_,i)=>vertex(x+Math.sin(tau*i/n+offset)*rx,y,z+Math.cos(tau*i/n+offset)*rz))
}
function join(a,b,color,lit){
 for(let i=0;i<a.length;i++){
 const j=(i+1)%a.length
 face(color,[a[i],a[j],b[j],b[i]],lit)
 }
}
function drum(x,y,z,down,up,height,color,n=10,squash=1,lit){
 let a=ring(x,y,z,down,down*squash,n),b=ring(x,y+height,z,up,up*squash,n)
 join(a,b,color,lit);if(up)face(color,b,lit||1.06)
}
function ball(x,y,z,r,color,ry=r,rz=r,n=9,lit){
 let last
 for(const [a,b] of [[-.99,.15],[-.65,.78],[0,1],[.65,.78],[.99,.15]]){
 let next=ring(x,y+ry*a,z,r*b,rz*b,n)
 if(last)join(last,next,color,lit)
 last=next
 }
 face(color,last,lit||1.09)
}
function cube(x,y,z,sx,sy,sz,color,tilt=0,lit){
 const cs=Math.cos(tilt),sn=Math.sin(tilt)
 const rect=d=>[[-1,1],[1,1],[1,-1],[-1,-1]].map(([a,b])=>vertex(x+(a*sx*cs-d*sy*sn)/2,y+(a*sx*sn+d*sy*cs)/2,z+b*sz/2))
 let a=rect(-1),b=rect(1)
 join(a,b,color,lit);face(color,b,lit);face(color,a.reverse(),lit)
}
function patch(x,z,r,sz,color,y=.018){
 face(color,ring(x,y,z,r,sz,20),1)
}
function glow(x,y,z,r,color){
 const v=project(...vertex(x,y,z)),size=cam.f*transform[5]*r*v[2]
 if(size<=1||size>w)return
 const grad=g.createRadialGradient(v[0],v[1],0,v[0],v[1],size)
 grad.addColorStop(0,color+'88');grad.addColorStop(1,color+'00')
 g.fillStyle=grad;g.fillRect(v[0]-size,v[1]-size,size*2,size*2)
}
function gift(x,z,size,color){
 group(x,.035,z,rnd()*.8-.4,size,()=>{
 cube(0,.45,0,1,.9,1,color);cube(0,.85,0,1.05,.18,1.05,color)
 cube(0,.5,0,.17,.95,1.07,yellow);cube(0,.5,0,1.07,.95,.17,yellow)
 for(let d of [-1,1])cube(.15*d,1.05,0,.39,.12,.15,yellow,.46*d)
 })
}
function topper(x,y,z,r){
 const pts=Array.from({length:10},(_,i)=>{
 const a=i*PI/5,s=i%2?.46*r:r
 return vertex(x+Math.sin(a)*s,y+Math.cos(a)*s,z)
 })
 for(let i=0;i<10;i++)face(i%2?'#ffdb4e':'#fff6a0',[pts[i],pts[(i+1)%10],vertex(x,y,z+r*.36)],1)
 light.push([vertex(x,y,z),r*2.3,'#ffcc33'])
}
function tree(x,z,size,lit=false){
 group(x,0,z,rnd()*.12,size,()=>{
 patch(0,0,.32,.24,shadow)
 drum(0,0,0,.055,.035,.32,mahogany,7)
 for(let i=0;i<4;i++){
 const r=.31-i*.05,y=.14+i*.182
 drum(0,y,0,r,.008,.34,i%2?leaf:pine,9)
 drum(0,y+.048,0,r*.91,.004,.319,snow,9)
 if(lit)for(let j=0;j<10;j++){
 const a=(j+i*.35)*tau/10
 const xx=Math.sin(a)*r*.96,zz=Math.cos(a)*r*.96
 ball(xx,y+.04,zz,.02,bulbs[(i+j)%5],.022,.02,5,1.15)
 if(zz>0)light.push([vertex(xx,y+.04,zz),.068*size,bulbs[(i+j)%5]])
 }
 }
 if(lit)topper(0,1.07,0,.096)
 })
}
function post(x,z){
 patch(x,z,.48,.34,shadow);drum(x,0,z,.18,.11,.35,coal);drum(x,.3,z,.071,.071,1.72,coal)
 drum(x,1.91,z,.14,.24,.14,coal);drum(x,2.05,z,.19,.23,.45,'#fff4ad',6,1,1.18)
 drum(x,2.5,z,.32,.06,.21,coal,6);drum(x,2.56,z,.26,.03,.18,snow,6)
 light.push([[x,2.28,z],.91,'#ffb134'])
}
function deer(x,z){
 const fur=colors.Coat[state.Coat],nose=colors.Nose[state.Nose]
 group(x,0,z,.28,.79,()=>{
 patch(0,0,.92,.48,shadow)
 for(let d of [-1,1])for(let f of [-1,1]){
 cube(d*.27,.47,f*.44,.21,.93,.24,fur);cube(d*.27,.14,f*.44,.24,.24,.27,coal)
 }
 ball(0,1.01,0,.49,fur,.56,.86)
 drum(0,1.1,.5,.4,.32,.8,fur);drum(0,1.44,.5,.43,.43,.19,colors.Scarf[state.Scarf]);ball(0,1.45,.96,.108,yellow)
 ball(0,2,.59,.59,fur,.56,.54)
 ball(0,1.84,1.02,.4,cream,.269,.328);ball(0,1.96,1.32,.144,nose)
 for(let d of [-1,1]){
 ball(.29*d,2.1,1.036,.083,coal,.119,.06)
 cube(.62*d,2.24,.56,.45,.24,.16,fur,d*.37)
 cube(.41*d,2.7,.45,.12,.89,.13,mahogany,-d*.23)
 cube(.65*d,2.79,.45,.45,.12,.14,mahogany,d*.5)
 cube(.83*d,2.97,.45,.11,.25,.12,mahogany)
 }
 })
}
const rooms={
 deer:['Reindeer Stable','Reindeer Studio'],
 flight:['Santa’s Workshop','Santa Tracker'],
 boss:['Christmas Chapel','Talk to Jesus']
}
let inside='',crossing=null,doorProgress=0,porch=null
const portals={}
function door(id,amount){
 const [x,z,a,k]=portals[id]
 group(x,0,z,a,k,()=>{
  group(-.645,0,2.285,-amount*1.63,1,()=>{
   cube(.645,1.23,0,1.29,2.4,.17,'#883244')
   for(let j=1;j<5;j++)cube(.259*j,1.23,.089,.016,2.35,.012,'#64203a')
   ball(1.074,1.15,.159,.106,yellow)
   for(let j=0;j<12;j++)ball(.645+.33*Math.sin(j*PI/6),1.84+.33*Math.cos(j*PI/6),.166,.136,j%4?leaf:scarlet)
  })
 })
}
function host(santa,time){
 const coat=santa?scarlet:cream,skin=santa?'#efb089':'#ffdabf',hair=santa?snow:'#63302c'
 group(-1.25,.064,-.86,.32,.98,()=>{
  patch(0,0,1,.57,'#5c2334')
  for(const d of [-1,1])cube(d*.33,.22,0,.48,.4,.63,santa?coal:timber)
  drum(0,.36,0,.93,.63,1.63,coat,14,.8)
  if(santa){
   drum(0,.35,0,.945,.936,.17,snow,14,.8)
   drum(0,.81,0,.893,.858,.25,coal,14,.8)
   cube(0,.934,.718,.38,.265,.07,yellow);cube(0,.934,.766,.25,.14,.035,coal)
  }else cube(-.06,1.22,.634,.33,1.89,.116,'#b9273b',-.524)
  for(let d of [-1,1]){
   const wave=d===-1?.18*Math.sin(time*3):0
   cube(d*.919,1.49+wave,0,.45,1.067,.56,coat,d*(.51+wave))
   ball(d*1.167,1.06+wave,.081,.23,santa?leaf:skin)
  }
  group(0,2.52+.04*Math.sin(time*2.46),0,0,1,()=>{
   ball(0,0,-.14,.934,hair,1,.842)
   if(!santa)for(let d of [-1,1])ball(d*.737,-.145,.007,.257,hair,.941,.45)
   ball(0,.023,.168,.799,skin,.78,.72,14)
   ball(0,-.476,.493,.763,hair,santa?.684:.47,.427)
   for(let d of [-1,1]){
    ball(d*.322,.126,.837,.074,coal,.113,.063)
    ball(d*.31,.341,.807,.187,hair,.054,.06)
    ball(d*.17,-.227,.922,.228,hair,.126,.071)
   }
   ball(0,-.088,.93,.149,skin,.123,.12)
   ball(0,-.386,.929,.12,'#7e2434',.05,.036)
   if(santa){
    drum(0,.569,0,.966,.102,.946,scarlet,14)
    drum(0,.48,0,.986,.945,.26,snow,14)
    ball(0,1.51,0,.202,snow)
   }else for(let i=0;i<40;i++)ball(1.17*Math.sin(i*PI/20),.15+1.17*Math.cos(i*PI/20),-.38,.103,yellow,.1,.1,6,1.23)
  })
 })
}
function roomView(){
 const chapel=inside==='boss',barn=inside==='deer'
 view(13,.367,mobile?Math.min(1.42*w,1.07*h):Math.min(1.18*w,1.18*h),.5,mobile?.584:.592)
 g.fillStyle='#341e33';g.fillRect(0,0,w,h)
 frame=g.getImageData(0,0,w,h);pixels=new Uint32Array(frame.data.buffer)
 for(let i=0;i<25;i++){
  cube(0,-.117,i*.63-4.49,42,.22,.618,['#ba7147','#b06944','#bd7447'][i%3])
  cube(0,i*.47,-4.86,42,.465,.35,chapel?(i%2?'#674063':'#704966'):barn?'#934d34':i%2?'#22716c':'#246764')
 }
 for(let i=-4;i<=4;i++)cube(i*3.66,3.6,-4.569,.314,12,.266,'#602c31')
 for(let y of [.3,5.79,7.2])cube(0,y,-4.41,33,.35,.32,mahogany)
 for(let i=-2;i<=2;i++){
  let x=i*3.66
  if(!i)continue
  cube(x,3.52,-4.25,2.46,3.51,.22,mahogany)
  cube(x,3.49,-4.1,2.203,3.211,.148,chapel?'#7354b9':'#253272')
  for(let j=0;j<21;j++)ball(x+rnd()*2-1,2.06+rnd()*2.93,-4,.034,cream,.035,.035,4,1.3)
  for(let k of [-1,0,1])drum(x+k*.62,1.96,-3.98,.409,0,.73+rnd()*.58,snow,6,.092)
  cube(x,3.56,-3.913,.101,3.38,.126,timber);cube(x,3.54,-3.91,2.31,.13,.123,timber)
  cube(x,1.8,-3.96,2.75,.194,.591,mahogany)
 }
 for(let i=-24;i<=24;i++){
  let x=.386*i,y=5.453-.43*Math.cos(x*1.74)
  ball(x,y,-3.67,.288,i%2?leaf:pine,.241,.243,7)
  const color=bulbs[(i+25)%5]
  ball(x,y-.209,-3.448,.093,color,.125,.092,6,1.27)
  light.push([[x,y-.209,-3.419],.39,color])
 }
 const rug=chapel?'#653782':barn?'#207369':'#ae263b'
 patch(0,.48,3.72,3.08,mahogany,.018);patch(0,.48,3.62,2.99,yellow,.023)
 patch(0,.48,3.5,2.87,rug,.029);patch(0,.48,3.18,2.52,'#eea344',.034);patch(0,.48,3.122,2.466,rug,.04)
 for(let i=0;i<12;i++)patch(2.75*Math.cos(i*PI/6),.48+2.04*Math.sin(i*PI/6),.081,.081,cream,.046)
 if(chapel){
  cube(0,3.756,-4.054,.307,2.72,.283,yellow,0,1.17);cube(0,4.249,-4.054,1.806,.312,.31,yellow,0,1.17)
  light.push([[0,4.05,-3.8],2.37,'#ffc547'])
  cube(0,1.115,-3.351,4.02,.95,.94,cream);cube(0,1.62,-3.352,4.16,.193,1.151,timber)
  for(let d of [-1,1]){
   for(let i=0;i<3;i++){
    let x=d*(1.01+i*.34),y=2.04+.12*i
    drum(x,1.71,-3.23,.105,.105,y-1.71,cream);ball(x,y+.139,-3.23,.073,yellow,.135,.08,6,1.3)
    light.push([[x,y+.116,-3.23],.43,'#ffae42'])
   }
   for(let z of [1.6,3.43,5.26]){
    cube(d*4.19,.543,z,3.23,.229,.786,timber);cube(d*4.19,.947,z+.41,3.23,.93,.163,mahogany)
    for(let leg of [-1,1])cube(d*4.19+leg*1.304,.24,z,.16,.48,.58,mahogany)
   }
  }
 }else if(barn){
  for(let d of [-1,1]){
   for(let y of [.68,1.39])cube(d*2.76,y,-2.99,4.67,.265,.18,'#dd9654')
   for(let x of [.59,2.71,4.99])cube(d*x,1.02,-2.97,.26,2.06,.279,mahogany)
   for(let j=0;j<3;j++){
    const x=d*(3.27+j*.71),z=-1.51+j*.363
    cube(x,.471,z,1.53,.91,1.1,'#eda944')
    for(let offset of [-.48,.48])cube(x+offset,.481,z,.085,.963,1.18,mahogany)
   }
   deer(d*4.18,-2.59)
  }
  for(let j=0;j<=18;j++)ball(1.02*Math.cos(PI*(.8+j/13)),3.89+1.08*Math.sin(PI*(.8+j/13)),-4.01,.18,yellow)
  for(let i=0;i<4;i++)ball(2.931+i*.22,1.005,-1.083,.17,scarlet)
 }else{
  tree(2.87,-2.47,4.38,true)
  for(let j=0;j<6;j++)gift(1.9+j*.5,-1.22+rnd()*.65,.55+rnd()*.292,bulbs[j%5])
  cube(-.5,.912,-3.2,4.71,.197,1.32,timber)
  for(let d of [-1,1])cube(-.5+d*1.9,.463,-3.2,.238,.921,1,mahogany)
  for(let j=0;j<3;j++)group(-2+j*.91,1,-3.04,.08,.68,()=>gift(0,0,.911,bulbs[j]))
  ball(0,3.36,-4.125,1.27,yellow,1.27,.19);ball(0,3.36,-3.98,1.132,cream,1.132,.178)
  cube(0,3.72,-3.782,.122,.814,.084,coal);cube(.305,3.36,-3.775,.71,.112,.093,coal)
  for(let d of [-1,1])for(let i=0;i<6;i++)gift(d*(4.7+rnd()*2),rnd()*4,.63+rnd()*.66,bulbs[i%5])
 }
 for(let d of [-1,1]){post(d*5.28,-1.27);tree(d*6.41,-2.23,5.04,true)}
}

function house(x,z,kind,angle){
 if(!studio)portals[kind]=[x,z,angle,kind==='flight'?1.16:1]
 group(x,0,z,angle,kind==='flight'?1.16:1,()=>{
 const chapel=kind==='boss',wall=chapel?'#fff1cd':kind==='flight'?'#bb2d44':'#b05d3d',trim=chapel?'#5669a1':mahogany
 patch(0,0,4.1,2.8,shadow)
 cube(0,1.55,0,5.7,3.1,4.1,wall)
 cube(0,.21,0,5.94,.4,4.3,trim)
 face(wall,[vertex(-2.85,3.08,2.05),vertex(2.85,3.08,2.05),vertex(0,5.15,2.05)],.95)
 for(let d of [-1,1]){
 cube(1.58*d,3.97,0,4.11,.38,5.05,trim,-d*.62)
 cube(1.58*d,4.22,0,4.09,.32,5.15,snow,-d*.62)
 cube(2.71*d,1.6,2.09,.24,3.2,.21,trim)
 cube(1.79*d,1.6,2.09,1.17,1.63,.19,trim)
 cube(1.79*d,1.61,2.21,.92,1.4,.09,'#ffcd66',0,1.21)
 cube(1.79*d,1.62,2.28,.09,1.42,.09,trim)
 cube(1.79*d,1.62,2.29,.94,.09,.09,trim)
 cube(1.79*d,.8,2.25,1.32,.16,.39,snow)
 light.push([vertex(1.79*d,1.6,2.34),1.43,'#ff962c'])
 for(let j=1;j<11;j++){
 const a=j*.30,b=4.85-a*.715
 ball(d*a,b,2.55,.088,bulbs[j%5],.105,.09,6,1.15)
 light.push([vertex(d*a,b,2.55),.29,bulbs[j%5]])
 }
 for(let j=0;j<12;j++)cube(.87*d,.14+j*.221,2.18,.21,.227,.24,j%2?scarlet:cream)
 }
 cube(0,1.28,2.12,1.55,2.55,.19,trim)
 cube(0,1.23,2.22,1.26,2.395,.025,studio?'#883244':'#ffe097',0,1.19)
 cube(0,.09,2.62,2.2,.18,.86,snow)
 if(chapel){
 cube(0,5,0,1.45,2.8,1.42,wall);drum(0,6.35,0,1.24,.05,1.91,trim,4)
 cube(0,8.44,0,.14,1.45,.14,yellow,0,1.2);cube(0,8.63,0,1,.14,.14,yellow,0,1.2)
 light.push([vertex(0,8.6,0),1.24,'#ffdd66'])
 }else{
 cube(1.72,4.57,-.7,.78,2.22,.78,trim);cube(1.72,5.69,-.7,.95,.24,.96,snow)
 }
 if(kind==='flight'){
 ball(0,3.68,2.2,.74,yellow,.74,.14)
 ball(0,3.68,2.28,.64,cream,.64,.14)
 cube(0,3.89,2.43,.075,.5,.06,coal)
 cube(.13,3.68,2.43,.34,.075,.06,coal)
 }else topper(0,3.69,2.18,.56)
 })
}
function elfAccessories(ear,eyes,pin,neck,back,hat,sway){
 const ruby='#ee2e49',pearl='#fff9ef',brass='#ffcc42'
 function jewel(x,y,z,r,color){
  ball(x,y,z,r,color,r,r,8)
  ball(x-r*.32,y+r*.37,z+r*.85,r*.22,pearl)
 }
 function smallStar(x,y,z,r){
  for(let i=0;i<10;i++){
   const v=j=>vertex(x+Math.sin(j*PI/5)*r*(j%2?.48:1),y+Math.cos(j*PI/5)*r*(j%2?.48:1),z)
   face(i%2?'#ffb51e':'#ffeb76',[v(i),v(i+1),vertex(x,y,z+.065)],1.06)
  }
 }
 function bow(x,y,z,r){
  for(let d of [-1,1]){
   cube(x+d*r*.63,y-r*.67,z,r*.62,r*.93,.08,scarlet,d*.33)
   cube(x+d*r*.7,y+r*.09,z+.04,r*1.17,r*.93,.134,ruby,d*.18)
  }
  jewel(x,y,z+.127,r*.43,brass)
 }
 for(const d of [-1,1]){
  const x=1.043*d
  if(ear==='Gold studs'||ear==='Pearls')jewel(x,2.211,.142,.088,ear==='Pearls'?pearl:brass)
  if(ear==='Stars'||ear==='Ruby drops'){
   jewel(x,2.241,.161,.055,brass)
   cube(x+sway*.2,2.149,.174,.023,.18,.027,brass,sway*2)
   if(ear==='Stars')smallStar(x+sway*.42,2.019,.205,.157)
   else{
    drum(x+sway*.42,1.924,.207,.011,.115,.114,ruby,7)
    drum(x+sway*.42,2.038,.207,.115,.018,.15,'#bd1643',7)
    ball(x+sway*.42-.025,2.072,.295,.026,pearl)
   }
  }
  if(eyes!=='None'){
   const rim=eyes==='Gold rims'?brass:eyes==='Red frames'?ruby:coal
   const n=eyes==='Red frames'?8:16
   const cx=.348*d
   if(eyes==='Shades'){
    ball(cx,2.313,.916,.292,'#252748',.226,.061,12)
    cube(cx-.048,2.382,.978,.14,.034,.02,'#82cbff',.61)
   }
   for(let j=0;j<n;j++){
    const a=(j+.5)*tau/n
    cube(cx+.285*Math.cos(a),2.319+.256*Math.sin(a),.928,.046,1.84/n,.053,rim,a)
   }
   cube(.769*d,2.377,.51,.048,.05,.996,rim)
   cube(.688*d,2.377,.921,.212,.053,.058,rim)
   cube(0,2.354,.927,.149,.048,.046,rim)
  }
  if(back==='Angel wings'){
   for(let j=0;j<4;j++){
    const a=.869+.145*j
    cube(d*a,1.24+j*.115,-.657,.325,.73+j*.065,.26,j%2?'#e7e9ff':pearl,-d*.54)
    ball(d*(a-.127),1.12+j*.093,-.515,.211,pearl,.238,.113)
   }
  }
  if(pin==='Antlers'){
   const horn='#a6532c'
   cube(d*.858,3.435,.041,.118,.979,.133,horn,-d*.51)
   cube(d*1.15,3.746,.05,.55,.125,.124,horn,d*.226)
   cube(d*1.376,3.971,.053,.126,.465,.126,horn,-d*.185)
   cube(d*.974,3.971,.06,.124,.458,.13,horn,d*.115)
   jewel(d*1.396,4.189,.059,.098,ruby)
   jewel(d*.951,4.18,.059,.091,brass)
  }
 }
 if(back==='Gift pack'){
  cube(0,1.159,-.734,1.22,.987,.719,'#c31b39')
  cube(0,1.591,-.734,1.288,.18,.758,ruby)
  cube(0,1.175,-.734,.184,1.032,.782,brass)
  cube(0,1.175,-.734,1.251,.16,.762,brass)
  bow(0,1.55,-1.15,.187)
 }else if(back==='Cape'){
  for(let i=-4;i<=4;i++){
   const top=vertex(i*.112,1.701,-.37),top2=vertex((i+1)*.112,1.701,-.37)
   const edge=(j,y)=>vertex(j*.229-.11+sway,y,-.884-.08*Math.cos(j*PI))
   face(i%2?'#b8213e':'#e23948',[top,top2,edge(i+1,.49),edge(i,.49)],.96)
   face(brass,[edge(i,.49),edge(i+1,.49),edge(i+1,.41),edge(i,.41)],1)
  }
 }
 if(neck==='Bow tie')bow(0,1.508,.56,.21)
 if(neck==='Jingle bell'){
  drum(0,1.571,0,.611,.567,.107,leaf,12,.914)
  jewel(0,1.427,.574,.182,brass)
  cube(0,1.363,.747,.199,.028,.021,coal)
  ball(0,1.367,.76,.038,coal)
 }
 if(neck==='Scarf'||neck==='Candy stripe'){
  const color=neck==='Scarf'?hat:ruby
  drum(0,1.59,0,.61,.54,.184,color,12,.88)
  cube(-.345,1.43,.467,.193,.48,.115,color,-.15)
  cube(-.367,1.25,.467,.196,.056,.12,cream,-.15)
  if(neck==='Candy stripe'){
   drum(0,1.648,0,.603,.587,.066,pearl,12,.88)
   for(let i=0;i<2;i++)cube(-.349+i*.021,1.39+i*.139,.476,.2,.063,.129,pearl,-.15)
  }
 }
 if(pin==='Holly'){
  for(let i=0;i<6;i++)ball(.514+i*.048,3.086-i*.067,.834-i*.042,.073,leaf)
  for(let i=0;i<3;i++)ball(.575+i*.106,3.01+(i%2)*.095,.864-i*.036,.081,scarlet)
 }else if(pin==='Snowflake'){
  for(let j=0;j<3;j++)cube(.514,3.048,.904,.399,.046,.056,pearl,j*PI/3)
  jewel(.514,3.048,.935,.072,'#70e2ff')
 }else if(pin==='Red bow')bow(.513,3.067,.92,.209)
 else if(pin==='Gold star')smallStar(.493,3.057,.932,.259)
}
function elfModel(look,stride,blink){
 const [skin,hair,style,hat,coat,gender,ear='Gold studs',eyes='None',pin='Holly',neck='Scarf',back='None',mittens='Matching']=look
 const glove=({Cream:cream,Berry:scarlet,Mint:'#37d6bb',Plum:'#723d91'})[mittens]||hat
 const girl=gender!=='Male',sway=stride*.082
 const boots='#60283b'
 for(let d of [-1,1]){
 const z=stride*d*.26,y=Math.max(0,d*stride)*.13
 cube(d*.22,.25+y,z+.087,.378,.37,.61,boots)
 cube(d*.22,.12+y,z+.09,.39,.09,.64,coal)
 cube(d*.22,.40+y,z,.39,.13,.47,'#934535')
 for(let i=0;i<4;i++)cube(d*.22,.52+y+i*.093,z*(1-i*.2),.25,.094,.28,i%2?cream:scarlet)
 }
 const lift=.038*Math.abs(stride)
 group(0,lift,0,0,1,()=>{
 if(girl){
  drum(0,.695,0,.71,.49,.437,coat,12,.788)
  drum(0,.682,0,.724,.68,.09,cream,12,.788)
 }else{
  for(const d of [-1,1])cube(d*.21,.722,d*stride*.109,.351,.356,.359,'#323054')
  drum(0,.766,0,.606,.602,.11,cream,12,.79)
 }
 drum(0,.78,0,.588,girl?.45:.53,.92,coat,12,.79)

 drum(0,1.04,0,.59,.56,.18,coal,12,.81)
 cube(0,1.13,.49,.27,.216,.062,yellow);cube(0,1.13,.524,.15,.11,.018,boots)
 for(let i=0;i<2;i++)ball(0,1.33+i*.16,.408,.049,yellow)
 for(let d of [-1,1]){
 cube(d*.58,1.32,-stride*d*.18,.324,.65,.4,coat,d*.29)
 drum(d*.66,1.009,-stride*d*.29,.201,.206,.14,cream,9)
 ball(d*.679,.921,-stride*d*.32,.195,glove,.222,.211)
 ball(d*.58,.97,.137-stride*d*.32,.099,glove)
 }
 ball(0,2.36,-.139,.926,hair,.916,.851,14)
 if(['Braids','Bob','Long','Waves','Twin tails','Curls'].includes(style))ball(0,2.074,-.281,.965,hair,style==='Bob'?.59:.73,.68,14)
 if(style==='Long'||style==='Waves'){
  const wave=style==='Waves'
  for(let j=-3;j<=3;j++){
   const x=j*.238
   for(let i=0;i<3;i++)ball(x+(wave?.053*Math.sin(i*3+j):0),1.971-i*.427,-.633+x*x*.475+sway*i,.256,hair,.498,.257)
  }
 }
 if(style==='Ponytail'){
  ball(.631,2.49,-.767,.313,hat)
  for(let i=0;i<5;i++)ball(.843+.128*i-.024*i*i+sway*i,2.459-.27*i,-.861-.124*i,.369-i*.044,hair,.337,.347-i*.031)
 }
 if(style==='Curls')for(let j=0;j<13;j++){
   const a=j*PI/12
   for(let i=0;i<3;i++)ball(.93*Math.cos(a),2.698-i*.3+.042*Math.sin(j*3),-.846*Math.sin(a),.237,hair,.22,.231,7)
 }
 ball(0,2.33,.034,.858,skin,.771,.824,16)
 for(let d of [-1,1]){
 cube(.911*d,2.32,-.012,.54,.3,.205,skin,d*.53)

 if(style!=='Crew cut')ball(.783*d,2.52,.19,.145,hair,style==='Bob'?.62:style==='Pixie'?.262:.435,.292)
 if(girl&&!blink)cube(.456*d,2.408,.797,.112,.042,.045,coal,d*.48)
 if(!girl)cube(.355*d,2.556,.78,.218,.051,.056,hair,d*.07)
 if(style==='Bob')ball(.778*d,2.224,.15,.212,hair,.459,.443)
 if(style==='Long')ball(.773*d,1.971,.321,.154,hair,.745,.196)
 if(style==='Waves')for(let i=0;i<5;i++)ball(d*(.806+.071*Math.sin(i*2.2))+.32*sway,2.323-i*.252,.288,.211-i*.014,hair,.265,.195)
 if(style==='Twin tails'){
   ball(.904*d,2.431,-.329,.232,hat)
   for(let j=0;j<4;j++)ball(d*(1.082+.083*Math.sin(j))+.56*sway*j,2.319-j*.235,-.34,.235-.027*j,hair,.277,.238)
   cube(.999*d,2.545,-.151,.43,.154,.17,hat,d*.349)
 }
 if(style==='Curls')for(let j=0;j<3;j++)ball(d*(.832+.034*(j%2)),2.535-j*.232,.355,.218,hair,.205,.236)
 if(style==='Ponytail')ball(.712*d,2.477,.419,.089,hair,.327,.129)
 ball(.352*d,2.316,.796,.104,coal,blink?.026:.164,.071,10)
 if(!blink)ball(.352*d-.024,2.38,.862,.034,snow)
 ball(.51*d,2.12,.66,.113,'#ee7965',.059,.044)
 if(style==='Braids'){
 for(let i=0;i<4;i++)ball((.77+i*.032)*d,2.069-i*.188,.247,.167-i*.012,hair,.193,.183)
 cube(.853*d,1.476,.29,.282,.123,.322,hat,d*.11)
 ball(.883*d,1.34,.289,.116,hair,.159,.139)
 }
 }
 for(let i=-2;i<=2;i++)cube(i*.053,2.027+.013*i*i,.779,.068,.036,.04,boots,i*.27)
 if(style==='Side sweep'||style==='Ponytail'||style==='Pixie'){
  const dir=style==='Ponytail'?-1:1
  for(let j=0;j<7;j++){
   const q=j/6
   ball(dir*(q*1.16-.466),2.969-(style==='Pixie'?.302:.45)*q,.68+.097*Math.sin(PI*q)-.207*q*q,.231,hair,.144,.15)
  }
  ball(-.621*dir,2.79,.515,.193,hair,.271,.202)
 }else if(style==='Spikes'){
  for(let j=-3;j<=3;j++){
   const x=j*.225
   drum(x,2.549+.139*(Math.abs(j)%2),.752-.54*x*x,.018,.21,.39,hair,6)
  }
 }else if(style==='Curls'){
  for(let j=-3;j<=3;j++)ball(.238*j,2.806+.049*Math.sin(3.4*j),.712-.027*j*j,.211,hair,.199,.185,8)
 }else if(style==='Crew cut'){
  drum(0,2.793,-.054,.91,.94,.134,hair,16,.922)
 }else if(style==='Long'||style==='Waves'){
  for(let j=-3;j<=3;j++)ball(.194*j,2.752+.039*Math.abs(j),.769-.026*j*j,.163,hair,.219,.128)
 }else for(let i=-2;i<=2;i++)ball(i*.296,2.843+.026*i,.68-.053*i*i,.208,hair,.245-.03*Math.abs(i),.164)
 drum(0,2.886,-.064,1.024,.946,.245,cream,16,.966)
 let band=ring(0,3.13,-.064,.928,.87,14)
 for(const [x,y,r] of [[.048,3.398,.744],[.22,3.71,.472],[.5,3.89,.31],[.819,3.944,.171],[1.073,3.76,.06]]){
 let line=ring(x,y,-.064,r,r*.939,14);join(band,line,hat);band=line
 }
 ball(1.073,3.692,-.064,.21,cream)
 elfAccessories(ear,eyes,pin,neck,back,hat,sway)
 })
}
function krampus(x,z,now){
 group(x,0,z,-.32,1,()=>{
 patch(0,0,1.24,.67,shadow)
 const fur='#443855'
 ball(0,.844,0,.784,fur,.81,.57);ball(0,.837,.3,.531,'#907587',.614,.386)
 for(let d of [-1,1]){
 ball(.578*d,.341,.451,.37,fur,.339,.401)
 ball(.578*d,.341,.813,.159,'#ee8091',.13,.064)
 ball(.787*d,1.078+(d>0?.238*Math.sin(now*4)+.28:0),.25,.266,fur,.411,.254)
 }
 drum(0,1.32,0,.842,.817,.24,petScarf(),12,.87);ball(0,1.336,.75,.137,yellow)
 group(0,2.095+.04*Math.sin(now*3),0,0,1,()=>{
 ball(0,0,0,1,fur,.805,.8,14)
 for(let d of [-1,1]){
 cube(d*.94,.097,0,.7,.326,.328,fur,d*.4)
 for(let j=0;j<11;j++){
 const a=3.14+j*.455
 ball(d*(.85+.342*Math.cos(a)),.68-.344*Math.sin(a),.05+j*.026,.21-j*.011,j%3?'#e2a359':'#af653e')
 }
 ball(.39*d,0,.738,.155,coal,.196,.072);ball(.39*d-.034,.065,.816,.052,snow)
 ball(.62*d,-.176,.602,.135,'#f37a99',.071,.07)
 drum(d*.138,-.386,.794,.008,.067,.116,cream,6)
 }
 ball(0,-.255,.766,.226,coal,.11,.068)
 })
 })
}
let studio=true,locations={},pose=[0,5.24],angle=.18,step=0,moving=false
function backdrop(){
 let grad=g.createLinearGradient(0,0,0,h*.75)
 grad.addColorStop(0,'#0c123a');grad.addColorStop(.4,'#243a87');grad.addColorStop(.84,'#976faf');grad.addColorStop(1,'#f9a891')
 g.fillStyle=grad;g.fillRect(0,0,w,h)
 for(let j=0;j<195;j++){
  const x=rnd()*w,y=rnd()*h*.61,r=j%12?1:2
  g.fillStyle=j%3?'#ffffff9f':'#ffe799';g.fillRect(x-r,y,2*r+1,1);g.fillRect(x,y-r,1,2*r+1)
 }
 const mx=w*.15,my=h*.203,mr=Math.min(w,h)*.045
 const halo=g.createRadialGradient(mx,my,mr,mx,my,mr*2.8);halo.addColorStop(0,'#ffe29547');halo.addColorStop(1,'#ffda7100');g.fillStyle=halo;g.fillRect(0,0,w,h)
 g.fillStyle='#fff1bb';g.beginPath();g.arc(mx,my,mr,0,tau);g.fill()
 for(let i=0;i<2;i++){
 const top=h*(studio?.405:.36)
 g.fillStyle=i?'#524c92':'#565fa8';g.beginPath();g.moveTo(0,h)
 for(let j=-1;j<17;j++)g.lineTo(w*j/15,top+h*(.15*i-.12*rnd()))
 g.lineTo(w,h);g.fill()
 }
 frame=g.getImageData(0,0,w,h);pixels=new Uint32Array(frame.data.buffer)
}
function road(x,z,toX,toZ,width){
 const dx=toX-x,dz=toZ-z,d=Math.hypot(dx,dz)
 group(x,0,z,Math.atan2(dx,dz),1,()=>{
 cube(0,.008,d/2,width,.01,d,'#bbd3ef')
 for(let i=0;i<d*2;i++)patch((rnd()-.5)*width*.7,rnd()*d,.22,.075,'#dae9fc',.019)
 })
}
function snowman(x,z,k){
 group(x,0,z,-.38,k,()=>{
 patch(0,0,.98,.6,shadow)
 ball(0,.77,0,.872,snow,.84,.87,14)
 ball(0,1.93,0,.666,snow,.637,.65,14)
 for(const d of [-1,1]){
  ball(.242*d,2,.587,.078,coal)
  cube(d*.94,1.13,0,.92,.079,.085,mahogany,d*.47)
  cube(d*1.17,1.34,0,.076,.298,.09,mahogany,d*.19)
 }
 for(let i=-2;i<=2;i++)ball(i*.112,1.65+.027*i*i,.602,.032,coal)
 for(let i=0;i<3;i++)ball(0,.55+i*.292,.86-i*.018,.081,coal)
 ball(0,1.845,.754,.109,'#ff7e25',.1,.322)
 drum(0,1.376,0,.72,.699,.218,scarlet)
 cube(-.348,1.12,.75,.202,.662,.11,scarlet,-.18)
 drum(0,2.349,0,.792,.793,.123,coal)
 drum(0,2.47,0,.499,.554,.59,coal)
 drum(0,2.47,0,.514,.54,.163,scarlet)
 })
}
function bake(){
 furKey=[state.Coat,state.Nose,state.Scarf].join()
 randomSeed=345;light=[];depth=new Float32Array(w*h)
 yaw=studio?0:turn
 if(inside){roomView()}else{
 if(studio){
 const sc=mobile?Math.min(.287*h,.78*w):Math.min(h*.596,w*.377)
 view(9,.126,sc*9/4.35,mobile?.5:.306,mobile?.457:.827)
 }else{
 view(mobile?18:22,highView?1.027:mobile?.625:.414,mobile?w*.984:Math.min(w*.83,h*1.26),.5,highView?.52:mobile?.547:.642)
 }
 backdrop()
 const front=(cam.d-.8)/cos
 face('#d8eaff',[[-120,0,-59],[120,0,-59],[120,0,front],[-120,0,front]].map(([x,y,z])=>[x*cy+z*sy,y,z*cy-x*sy]),.992)
 for(let i=0;i<29;i++){
 const x=i*4-56,z=-29-rnd()*12,size=studio?5+rnd()*10:2+rnd()*4
 drum(x,0,z,10,0,size,'#7381bb',6)
 drum(x,size*.584,z,4.28,0,size*.423,'#a7ccef',6)
 }
 for(let i=0;i<45;i++)tree(-45+2*i,-16-rnd()*9,studio?4+rnd()*6:1.5+rnd()*2.8)
 for(let i=0;i<145;i++)patch(rnd()*36-18,rnd()*22-12,rnd()*.39+.1,.059,'#f2fbff',.011)
 if(studio){
  for(let d of [-1,1]){
   tree(4.2*d,-4,5.49,true);tree(6.1*d,-4,4.1)
   house(10*d,-8,d<0?'deer':'flight',-.41*d)
   post(2.73*d,-2.7)
   gift(d*2.28,-.21,.695,d===1?leaf:scarlet);gift(d*1.81,.27,.42,d===1?scarlet:leaf)
  }
  drum(0,0,0,1.56,1.56,.145,'#5c4164',24)
  drum(0,.145,0,1.56,1.54,.065,yellow,24)
  drum(0,.21,0,1.57,1.53,.125,snow,24)
 }else{
  const z=mobile?-9.6:-6.3,x=mobile?7.25:7.65
  locations={flight:[0,z+2.84],deer:[-x+.75,z+4.54],boss:[x-.75,z+4.54],pet:[mobile?4.25:5.24,mobile?5.55:5.25],games:[mobile?-4.38:-5.32,mobile?5.55:5.25]}
  for(let d of [-1,1]){
   road(0,.5,d*(x-.45),z+3,1.65);road(0,2,d*6.5,4,1.9)
   house(x*d,z+1.7,d<0?'deer':'boss',-.27*d)
   for(let j=0;j<12;j++)tree(d*(11.6+rnd()*3.2),-13+j*2.65,4+3*rnd(),j%3===0)
   tree(d*4.25,z-1.6,4.65,true)
   tree(d*9.7,.6,4.1,true)
   post(d*3.56,-1.49);post(d*8.45,5.3)
   for(let i=0;i<8;i++){
    cube(d*10,.64,i*1.5-3,.196,1.28,.196,mahogany)
    cube(d*10,1.31,i*1.5-3,.27,.124,.27,snow)
   }
   for(let y of [.46,1])cube(d*10,y,2.25,.14,.139,10.6,timber)
   tree(d*7.5,9.4,3.5,true)
  }
  road(0,z,0,12,2.7)
  patch(0,1.9,3.24,2.42,'#acccef',.02);patch(0,1.9,2.89,2.18,'#cbe1f9',.023)
  house(0,z,'flight',0)
  deer(-x+2.75,z+4.23)
  const tx=locations.games[0]
  tree(tx,3.51,4.69,true)
  for(let j=-2;j<3;j++)gift(tx+j*.61,4.53+rnd()*.27,.45+rnd()*.3,bulbs[(j+2)%5])
  gift(locations.pet[0]+1.33,4.02,.69,scarlet)
  gift(locations.pet[0]-1.31,4.18,.58,leaf)
  snowman(mobile?3.24:4.56,mobile?10.17:8.75,mobile?1.24:.86)
  tree(mobile?-3.98:-5.34,mobile?11.15:9.9,mobile?4.13:3.4,true)
  for(let j=0;j<4;j++)gift((mobile?-3.69:-5.16)+.46*j,(mobile?11:10)+rnd(),.42+rnd()*.26,bulbs[j])
  if(mobile){post(-2.37,10.42);tree(5,10.1,3.6);tree(4.85,11.7,3.9,true)}
 }
 }
 g.putImageData(frame,0,0)
 for(const [pos,r,k] of light)glow(...pos,r,k)
 frame=g.getImageData(0,0,w,h);pixels=new Uint32Array(frame.data.buffer)
 base=pixels.slice();baseZ=depth.slice()
}
let turn=0,rotation=0,look,highView=false,furKey
// Local up stays under the elf. Parallel-transport the tangent axes on each step.
let planet=false,traveling=null,collectMesh=null,closeUp=false,globeRadius
const radius=8,identity=()=>[[1,0,0],[0,1,0],[0,0,1]]
let basis=identity(),things=[],footprints=[],sincePrint=0,skyBase,skyDepth,orbitDirty=true
const dot3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const cross3=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit3=a=>{let d=Math.hypot(...a)||1;return a.map(v=>v/d)}
const inFrame=p=>[dot3(basis[0],p),dot3(basis[1],p),dot3(basis[2],p)]
function roll(dx,dz,length){
 const a=length/radius,c=Math.cos(a),s=Math.sin(a)
 const [east,up,south]=basis
 const dir=east.map((x,i)=>x*dx+south[i]*dz)
 const nextUp=unit3(up.map((x,i)=>x*c+dir[i]*s))
 const nextEast=east.map((x,i)=>x+dx*(dir[i]*(c-1)-up[i]*s))
 const nextSouth=unit3(cross3(nextEast,nextUp))
 basis=[cross3(nextUp,nextSouth),nextUp,nextSouth]
 sincePrint+=length
 if(sincePrint>.55){
  footprints.push({pos:basis[1].slice(),side:!footprints.at(-1)?.side,at:performance.now()})
  if(footprints.length>14)footprints.shift()
  sincePrint=0
 }
 orbitDirty=true
}
function landmark(normal,fn){
 const right=unit3(cross3(normal,Math.abs(normal[2])>.92?[1,0,0]:[0,0,1]))
 const front=cross3(right,normal),mesh=[],ids=new Map(),points=[]
 collectMesh=(color,verts,br)=>{
  mesh.push([color,verts.map(p=>{
   if(!ids.has(p)){
    ids.set(p,points.length)
    points.push(normal.map((n,j)=>(radius+p[1])*n+p[0]*right[j]+p[2]*front[j]))
   }
   return ids.get(p)
  }),br])
 }
 fn();collectMesh=null;things.push({normal,mesh,points})
}
function peppermint(){
 patch(0,0,.45,.28,shadow)
 for(let j=0;j<10;j++)drum(0,j*.151,0,.131,.131,.154,j%2?scarlet:snow,7)
 for(let i=0;i<=7;i++){
  const a=PI*i/7
  ball(.34-.34*Math.cos(a),1.53+.34*Math.sin(a),0,.151,i%2?scarlet:snow,.154,.14,6)
 }
 cube(0,.78,0,.7,.19,.27,leaf,.22)
 ball(0,.78,.17,.149,yellow)
}
function cottage(){
 const wall=rnd()<.5?'#cb284b':'#14776c'
 patch(0,0,1.3,1,shadow)
 cube(0,.58,0,1.88,1.25,1.55,wall)
 for(let d of [-1,1]){
  face(wall,[vertex(-.94,1.2,d*.77),vertex(.94,1.2,d*.77),vertex(0,1.98,d*.77)],.92)
  cube(.55*d,1.59,0,1.48,.21,1.99,mahogany,-d*.622)
  cube(.55*d,1.71,0,1.49,.206,2.04,snow,-d*.622)
  cube(0,.43,.792*d,.42,.86,.09,timber)
  for(let f of [-1,1]){
   cube(d*.58,.72,.795*f,.396,.456,.051,'#ffd566',0,1.2)
   cube(.951*d,.732,.362*f,.051,.473,.403,'#ffbd43',0,1.18)
  }
 }
 cube(.564,1.973,-.32,.307,.942,.34,mahogany);cube(.564,2.46,-.32,.399,.122,.438,snow)
}
function buildGlobe(){
 if(things.length)return
 randomSeed=341;light=[]
 for(let i=0;i<82;i++){
  let y=1-(i+.5)*2/82,a=i*2.3999632,s=Math.sqrt(1-y*y)
  if(y>.946)continue
  landmark([s*Math.cos(a),y,s*Math.sin(a)],()=>{
   const k=1.4+rnd()*.98
   switch(i%13){
    case 0:case 6:cottage();break
    case 1:case 8:peppermint();break
    case 3:case 10:gift(0,0,1.02,bulbs[i%5]);gift(-.61,.417,.63,leaf);break
    case 4:snowman(0,0,.63);break
    default:tree(0,0,k);if(i%3===0)topper(0,k*1.06,0,.25)
   }
  })
 }
 for(let i=0;i<130;i++){
  const y=rnd()*2-1,a=rnd()*tau,s=Math.sqrt(1-y*y),size=.13+rnd()*.31
  landmark([s*Math.cos(a),y,s*Math.sin(a)],()=>patch(0,0,size,size*.6,i%4?'#e8faff':'#a8d7ee',.009))
 }
 light=[]
}
function sky(){
 buildGlobe();randomSeed=633
 globeRadius=Math.min(w*.36,h*.285)*(closeUp?1.47:1)
 yaw=0;view(32,closeUp?1.22:1.055,globeRadius*Math.sqrt(15),.5,.532)
 const gradient=g.createLinearGradient(0,0,0,h)
 gradient.addColorStop(0,'#070c30');gradient.addColorStop(.43,'#203975');gradient.addColorStop(.76,'#311e63');gradient.addColorStop(1,'#0a0b2b')
 g.fillStyle=gradient;g.fillRect(0,0,w,h)
 for(let j=0;j<3;j++){
  g.beginPath()
  for(let i=0;i<=80;i++){
   const x=i/80
   g.lineTo(x*w,h*(.32+j*.065+Math.sin(6*x+j*.36)*.09+.025*Math.sin(x*15)))
  }
  g.lineTo(w,0);g.lineTo(0,0);g.closePath()
  let a=g.createLinearGradient(0,0,0,h*.54)
  a.addColorStop(0,'#226ac000');a.addColorStop(1,['#58ffdf66','#248edd41','#a747e648'][j]);g.fillStyle=a;g.fill()
 }
 for(let i=0;i<420;i++){
  let x=rnd()*w,y=rnd()*h,s=i%14?1:3
  g.fillStyle=i%4?'#def4ffbd':'#ffda85'
  g.fillRect(x-s,y,s*2,1);g.fillRect(x,y-s,1,s*2)
 }
 const halo=g.createRadialGradient(cam.x,cam.y,globeRadius,cam.x,cam.y,globeRadius*1.43)
 halo.addColorStop(0,'#61efff99');halo.addColorStop(1,'#5891e300');g.fillStyle=halo;g.fillRect(0,0,w,h)
 frame=g.getImageData(0,0,w,h);pixels=new Uint32Array(frame.data.buffer);depth=new Float32Array(w*h)
 const r=globeRadius
 for(let j=Math.max(0,Math.floor(cam.y-r));j<Math.min(h,cam.y+r);j++){
  for(let i=Math.max(0,Math.floor(cam.x-r));i<Math.min(w,cam.x+r);i++){
   const x=(i-cam.x)/r,y=(j-cam.y)/r,k=1-x*x-y*y
   if(k<0)continue
   const dz=Math.sqrt(k),idx=j*w+i
   depth[idx]=(cam.d+radius*dz)/(cam.d*cam.d-radius*radius)
   let l=Math.min(1,Math.max(0,.36+.63*dz-.33*y-.18*x))
   l=Math.floor(l*18)/18
   const rim=Math.pow(1-dz,3)
   pixels[idx]=0xff000000|(Math.min(255,206+49*l+45*rim)<<16)|(Math.min(255,126+113*l+109*rim)<<8)|Math.min(255,83+141*l+88*rim)
  }
 }
 skyBase=pixels.slice();skyDepth=depth.slice();orbitDirty=true
}
function renderPlanet(now){
 if(orbitDirty){
  pixels.set(skyBase);depth.set(skyDepth)
  for(let {normal,mesh,points} of things){
   const p=inFrame(normal)
   if(p[1]*sin+p[2]*cos<-.55||p[1]>.991)continue
   const scale=Math.min(1,(.991-p[1])*42)
   const v=points.map(q=>{
    let pt=inFrame(q)
    return scale===1?pt:pt.map((u,i)=>scale*u+(1-scale)*radius*p[i])
   })
   for(const [color,ids,br] of mesh)face(color,ids.map(i=>v[i]),br)
  }
  base=pixels.slice();baseZ=depth.slice();orbitDirty=false
 }
 pixels.set(base);depth.set(baseZ)
 for(let mark of footprints){
  if(performance.now()-mark.at>5500)continue
  const [x,y,z]=inFrame(mark.pos)
  group(x*radius+(mark.side?.11:-.11),y*radius+.014,z*radius,0,1,()=>patch(0,0,.076,.112,'#669ac6'))
 }
 group(0,radius,0,angle,1,()=>{
  patch(0,0,.602,.398,'#7e9bc2')
  group(0,.044,0,0,.755,()=>elfModel(look,moving?Math.sin(step):0,now%3.83<.127))
 })
 g.putImageData(frame,0,0)
}

function redraw(){
 let w0=canvas.clientWidth,h0=canvas.clientHeight
 mobile=w0/h0<.9
 const ratio=planet?Math.min(1.45,850/w0,820/h0):Math.min(1.65,1100/w0,940/h0)
 w=canvas.width=Math.round(w0*ratio);h=canvas.height=Math.round(h0*ratio)
 W=Math.round(w/2.5);H=Math.round(h/2.5)
 if(planet){sky();return}
 bake();if(!studio&&!inside)labels()
}
function labels(){
 for(let [id,[x,z]] of Object.entries(locations)){
 const b=$('[data-page='+id+']'),pt=project(x,0,z+(id==='games'||id==='pet'?.46:.81))
 let l=pt[0]/w*canvas.clientWidth,m=b.offsetWidth/2+9
 b.style.left=Math.max(m,Math.min(l,canvas.clientWidth-m))+'px'
 b.style.top=(pt[1]/h*100)+'%'
 }
 const p=project(mobile?-2.17:-2.45,.65,2.43)
 $('#dance').style.left=p[0]/w*100+'%';$('#dance').style.top=p[1]/h*100+'%'
}
function drawWorld(now){
 if(planet){renderPlanet(now);return}
 if(!base||!look)return
 pixels.set(base);depth.set(baseZ)
 if(inside){
  if(inside==='deer')group(-1.3,.06,-.62,.37,1.43,()=>deer(0,0))
  else host(inside==='flight',now)
 }else if(!studio){
  for(let id in portals)door(id,crossing?.id===id?doorProgress:0)
  krampus(locations.pet[0],3.93,now)
 }
 let [x,z]=studio?[0,0]:pose
 const s=studio?1:inside?.8:mobile?.765:.663
 const y=studio?.34:inside?.072:.03
 patch(x,z,.78*s,.54*s,inside?"#612f3e":shadow,y+.003)
 group(x,y+.02,z,studio?rotation+.16*Math.sin(now*1.36):angle,s,()=>elfModel(look,moving?Math.sin(step):0,now%3.83<.127))
 g.putImageData(frame,0,0)
}
function start(getLook,swatches,commit){
 let last=0,dest,nearest=null,keys=new Set(),pointer,drag
 const el=$('#scene'),tip=$('#tip'),buttons=[...document.querySelectorAll('nav button')]
 function cancel(){keys.clear();dest=null;moving=false;$('#spot').hidden=true}
 const main=$('main'),iris=$('#iris')
 const clamp01=v=>Math.max(0,Math.min(1,v)),smooth=v=>{v=clamp01(v);return v*v*(3-2*v)}
 let heading=null,pressTime=0
 function journey(out){
  if(traveling||dialog.open||studio||inside||crossing)return
  cancel();heading=null;pointer=null;nearest=null
  traveling={out,start:performance.now(),swapped:false,reduce:matchMedia('(prefers-reduced-motion: reduce)').matches}
  document.body.classList.add('crossing');main.inert=true
 }
 function zoom(ms){
  const trip=traveling,p=clamp01((ms-trip.start)/(trip.reduce?390:1150))
  if(p>=.49&&!trip.swapped){
   trip.swapped=true;planet=trip.out;closeUp=false;angle=.12
   document.body.classList.toggle('planet',planet)
   $('h1').textContent=planet?'Christmas Planet':'Santa’s Village'
   canvas.setAttribute('aria-label',planet?'Walk around the Christmas planet':'3D Christmas village')
   $('#cam').setAttribute('aria-pressed',String(planet?closeUp:highView))
   $('#cam').title=planet?'Zoom in':highView?'Lower camera':'Raise camera'
   if(!planet)pose=[0,5.24]
   else{basis=identity();footprints=[];sincePrint=0}
   redraw()
  }
  const fade=p<.5?smooth(p/.46):1-smooth((p-.55)/.45)
  iris.style.background='#09102f';iris.style.opacity=fade
  canvas.style.transformOrigin='50% 52%'
  canvas.style.transform='scale('+(trip.reduce?1:planet?1+fade*1.56:1-.78*fade)+')'
  drawWorld(ms/1000)
  if(p===1){
   traveling=null;main.inert=false;canvas.style.transform='';document.body.classList.remove('crossing')
  }
 }
 $('#explore').onclick=()=>travel(0,20)
 $('#returnHome').onclick=()=>journey(false)
 function planetAim(x,y){
  const dx=x*w-cam.x,dy=y*h-cam.y
  const insideDisk=dx*dx+dy*dy<=globeRadius**2
  let east=dx,south=dy+globeRadius*.56,remaining=1.12
  if(insideDisk){
   const distance=(cam.d*cam.d-radius*radius)/(cam.d+radius*Math.sqrt(Math.max(0,1-(dx*dx+dy*dy)/globeRadius**2)))
   east=distance*dx/cam.f
   south=(cam.d-distance)*cos+distance*dy*sin/cam.f
   const north=(cam.d-distance)*sin-distance*dy*cos/cam.f
   remaining=Math.acos(Math.min(1,Math.max(-1,north/radius)))
  }
  const len=Math.hypot(east,south)
  heading=len<.05?null:{dx:east/len,dz:south/len,left:remaining*radius}
 }
 function walkPlanet(dt,ms){
  let dx=Number(keys.has('d'))-Number(keys.has('a')),dz=Number(keys.has('s'))-Number(keys.has('w'))
  let distance=dt*4.9
  if(heading){
   dx=heading.dx;dz=heading.dz
   const held=pointer!=null&&ms-pressTime>220
   if(!held){distance=Math.min(distance,heading.left);heading.left-=distance;if(heading.left<.001)heading=null}
  }
  const len=Math.hypot(dx,dz)
  moving=len>.001&&distance>0
  if(moving){
   roll(dx/len,dz/len,distance);step+=distance*2.82;angle=Math.atan2(dx,dz)
  }
  drawWorld(ms/1000)
 }

 function entrance(id,exit=false){
  if(crossing||!rooms[id])return
  cancel()
  if(!exit)porch=pose.slice()
  const [x,z,a,k]=portals[id]
  const threshold=[x+Math.sin(a)*k*2.41,z+Math.cos(a)*k*2.41]
  const origin=project(threshold[0],1.23,threshold[1])
  crossing={id,exit,threshold,point:[origin[0]/w,origin[1]/h],start:performance.now(),swapped:false,reduce:matchMedia('(prefers-reduced-motion: reduce)').matches}
  document.body.classList.add('crossing');main.inert=true
 }
 function animatePass(ms){
  const tr=crossing,{exit,id,threshold,point}=tr
  const p=clamp01((ms-tr.start)/(tr.reduce?430:1930))
  if(p>=.55&&!tr.swapped){
   tr.swapped=true
   inside=exit?'':id
   document.body.classList.toggle('inside',!!inside)
   $('#indoors').hidden=!inside
   $('#roomName').textContent=rooms[id][0]
   $('#activity').textContent=rooms[id][1]
   $('#close').setAttribute('aria-label',inside?'Back to room':'Back to village')
   redraw()
  }
  let focus=[.5,.55],zoom=1
  if(inside){
   const f=exit?smooth(p/.44):1-smooth((p-.56)/.44)
   pose=[1.12-f,1.52+f*3.04]
   angle=exit?.18:PI-.34+smooth((p-.864)/.136)*1.67
   moving=f>.025&&f<.99;doorProgress=0
  }else{
   const part=exit?1-smooth((p-.56)/.44):smooth(p/.53)
   const f=exit?1-smooth((p-.56)/.266):smooth((p-.19)/.32)
   pose=porch.map((v,i)=>v+(threshold[i]-v)*f)
   angle=Math.atan2(threshold[0]-porch[0],threshold[1]-porch[1])+(exit?PI:0)
   moving=f>.01&&f<.99
   doorProgress=exit?1-smooth((p-.77)/.217):smooth((p-.035)/.233)
   focus=point;zoom=1+part*(mobile?1.32:.76)
  }
  step=ms*.015
  if(tr.reduce)zoom=1
  canvas.style.transformOrigin=focus[0]*100+'% '+focus[1]*100+'%'
  canvas.style.transform='scale('+zoom+')'
  const cover=p<.55?smooth((p-.294)/.23):1-smooth((p-.578)/.328)
  iris.style.background=tr.reduce||cover>.98?'#100e25':'radial-gradient(circle at '+focus[0]*100+'% '+focus[1]*100+'%, transparent '+(120-122*cover)+'vmax,#110f27 '+(121-122*cover)+'vmax)'
  iris.style.opacity=tr.reduce?cover:1
  if(p>=1){
   crossing=null;doorProgress=0;moving=false;angle=exit?.08:-.67
   main.inert=false;canvas.style.transform='';document.body.classList.remove('crossing')
   if(inside)$('#activity').focus({preventScroll:true})
  }
 }
 $('#activity').onclick=()=>{if(inside&&!crossing)openPage(inside)}
 $('#leave').onclick=()=>entrance(inside,true)

 function enter(){
  cancel();studio=false;commit();document.body.classList.remove('dressing');window.scrollTo(0,0);redraw();angle=.1;drawWorld(performance.now()/1000)
 }
 $('#enter').onclick=enter
 $('#editElf').onclick=()=>{cancel();studio=true;document.body.classList.add('dressing');$('#enter').textContent='Back to village';swatches();redraw()}
 function travel(x,z,page){
 if(studio||dialog.open||crossing||traveling)return
 if(inside){
  dest=[Math.max(-2.77,Math.min(x,2.77)),Math.max(.43,Math.min(3.84,z)),null]
  return
 }
 let maxZ=mobile?8.65:highView?6.87:7.8
 dest=[Math.max(-8.5,Math.min(8.5,x)),Math.max(mobile?-5.56:-2.6,Math.min(z,maxZ)),page]
 const limit=(cam.d-dest[1]*cos)*w*.45/cam.f;dest[0]=Math.max(-limit,Math.min(dest[0],limit))
 if(!page&&(z>maxZ+.05||z<(mobile?-5.56:-2.6)-.05||Math.abs(x)>limit+.05))dest[2]='orbit'
 const ring=$('#spot'),v=project(dest[0],.1,dest[1]);ring.hidden=!!page;ring.style.left=v[0]/w*100+'%';ring.style.top=v[1]/h*100+'%'
 }
 function visit(id){let [a,b]=locations[id];travel(a,b+1.48,id)}
 for(let b of buttons)b.onclick=()=>visit(b.dataset.page)
 function aim(e){
  let r=el.getBoundingClientRect(),a=(e.clientX-r.left)/r.width,b=(e.clientY-r.top)/r.height
  if(planet){planetAim(a,b);return}
  if(inside){
   const center=project(-1.25,1.8,-.6)
   if(Math.abs(a*w-center[0])<1.58*cam.f*center[2]&&Math.abs(b*h-center[1])<2.28*cam.f*center[2]){openPage(inside);return}
   travel(...ground(a,b));return
  }
  for(let [id,[x,z]] of Object.entries(locations)){
   const p=project(x,0,z),high=project(x,id==='pet'?3.6:id==='boss'?7.8:5.4,z)
   if(Math.abs(p[0]-a*w)<cam.f*p[2]*(id==='pet'?1.48:id==='games'?1.68:2.88)&&b*h>high[1]&&b*h<p[1]){visit(id);return}
  }
  if(b<.24)return
  travel(...ground(a,b))
 }
 el.onpointerdown=e=>{pressTime=performance.now();pointer=e.pointerId;drag=e.clientX;el.setPointerCapture(pointer);if(!studio)aim(e)}
 el.onpointermove=e=>{if(e.pointerId!==pointer||dialog.open)return;if(studio){rotation+=(e.clientX-drag)*.02;drag=e.clientX}else aim(e)}
 el.onlostpointercapture=()=>{
  if(planet&&performance.now()-pressTime>220)heading=null
  pointer=null
 }
 const controls={ArrowRight:'d',ArrowLeft:'a',ArrowUp:'w',ArrowDown:'s'}
 window.addEventListener('keydown',e=>{
  if(traveling||crossing||dialog.open||studio||e.metaKey||e.ctrlKey||e.altKey)return
  if(planet&&e.key==='Escape'){journey(false);return}
  if(inside&&e.key==='Escape'){entrance(inside,true);return}
  if(inside&&(e.key===' '||e.key==='Enter')&&document.activeElement===document.body){e.preventDefault();openPage(inside);return}
  let k=controls[e.key]||e.key.toLowerCase()
  if(['a','d','w','s'].includes(k)){
   e.preventDefault();document.activeElement.blur()
   if(planet){
    heading=null
    if(!keys.has(k))roll((k==='d')-(k==='a'),(k==='s')-(k==='w'),.15)
    keys.add(k);return
   }
   if(!keys.has(k)){pose[0]+=.18*((k==='d')-(k==='a'));pose[1]+=.18*((k==='s')-(k==='w'))}
   keys.add(k);dest=null;$('#spot').hidden=true
  }
  if((e.key===' '||e.key==='Enter')&&nearest&&document.activeElement===document.body){e.preventDefault();visit(nearest)}
 })
 window.addEventListener('keyup',e=>keys.delete(controls[e.key]||e.key.toLowerCase()))
 window.addEventListener('blur',()=>{cancel();pointer=null;heading=null})
 dialog.addEventListener('close',()=>{cancel();heading=null;if(!planet&&!studio&&furKey!==[state.Coat,state.Nose,state.Scarf].join()){bake();if(!inside)labels()}})
 $('#cam').onclick=()=>{
  if(planet){
   closeUp=!closeUp;heading=null;redraw()
   $('#cam').title=closeUp?'Zoom out':'Zoom in'
   $('#cam').setAttribute('aria-pressed',String(closeUp));return
  }
  highView=!highView;cancel();redraw()
  $('#cam').setAttribute('aria-pressed',highView)
  $('#cam').title=highView?'Lower camera':'Raise camera'
 }
 function tick(ms){
  requestAnimationFrame(tick)
  if(document.hidden||dialog.open||ms-last<30)return
  let dt=Math.min(.2,(ms-last)/1000);last=ms
  if(traveling){zoom(ms);return}
  if(planet){walkPlanet(dt,ms);return}
  if(crossing){animatePass(ms);drawWorld(ms/1000);return}
  if(!studio){
   let dx=Number(keys.has('d'))-Number(keys.has('a')),dz=Number(keys.has('s'))-Number(keys.has('w'))
   if(dest){dx=dest[0]-pose[0];dz=dest[1]-pose[1]}
   const distance=Math.hypot(dx,dz),speed=dt*(dest?11.8:6.2)
   moving=distance>.01
   if(moving){
    const amount=(dest?Math.min(distance,speed):speed)/distance
    pose[0]+=dx*amount;pose[1]+=dz*amount
    if(inside){
     pose[0]=Math.min(2.77,Math.max(-2.77,pose[0]));pose[1]=Math.min(3.84,Math.max(.43,pose[1]))
    }else{
    const minZ=mobile?-5.56:-2.6
    const maxZ=mobile?8.65:highView?6.87:7.8
    if(!dest&&(pose[1]>maxZ||pose[1]<minZ)){journey(true);return}
    pose[1]=Math.min(maxZ,Math.max(minZ,pose[1]))
    const limit=Math.min(8.5,(cam.d-pose[1]*cos)*w*.45/cam.f)
    if(!dest&&Math.abs(pose[0])>limit){journey(true);return}
    pose[0]=Math.min(limit,Math.max(-limit,pose[0]))
    }
    angle=Math.atan2(dx,dz);step+=dt*14
   }
   if(dest&&distance<=speed+.01){
    let id=dest[2];cancel();angle=.1;if(id==="orbit"){journey(true);return}if(rooms[id])entrance(id);else if(id)openPage(id)
   }
   nearest=null
   if(!inside)for(let b of buttons){
    let id=b.dataset.page,[x,z]=locations[id]
    const near=Math.hypot(x-pose[0],z+1.25-pose[1])<1.55
    b.classList.toggle('near',near);if(near)nearest=id
   }
   let msg=dest?.[2]==='orbit'?'Leaving the North Pole…':dest?.[2]?'On my way!':nearest&&!mobile?'Space · '+$('[data-page='+nearest+']').textContent:mobile?'Tap snow to walk · Tap a sign to visit':'Click the snow or use WASD to walk'
   if(tip.textContent!==msg)tip.textContent=msg
  }
  look=getLook();drawWorld(ms/1000)
 }
 window.addEventListener('resize',()=>{cancel();redraw()})
 redraw();look=getLook();drawWorld(1);requestAnimationFrame(tick)
}
return {start}
})()
