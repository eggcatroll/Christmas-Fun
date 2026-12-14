function cookieStudio(){
 board('Cookie Studio',`<div id="bakery">
 <div id="cutters"></div>
 <canvas width="104" height="82" id="tray" tabindex="0" aria-label="Decorate the cookie. Drag to draw or use arrow keys and Space."></canvas>
 <div id="icing"></div><div id="toppings"></div></div>`,'')
 const tray=$('#tray'),ctx=tray.getContext('2d'),note=$('#gameNote'),serve=$('#again')
 const shapes=['Round','Star','Tree','Heart'],tools=['Icing','Candy','Sprinkles']
 const colors=['#fffcdf','#e22d48','#14855d','#ffbf24','#469bea','#bb63de'],names=['Vanilla','Cherry','Mint','Lemon','Blueberry','Grape']
 let shape=0,tool=0,color=0,history=[],stroke,served=false,cursor=null
 const panel=$('#bakery'),bakeCount=state.cookies||0
 function buttons(id,labels,select){
  const group=$(id)
  const list=labels.map((name,i)=>{
   const b=document.createElement('button')
   b.textContent=name
   if(id==='#icing'){b.style.background=colors[i];b.title=name;b.setAttribute('aria-label',name)}
   b.onclick=()=>{if(served)return;select(i);mark(i);paint()}
   group.append(b);return b
  })
  function mark(j){list.forEach((b,i)=>b.setAttribute('aria-pressed',i===j))}
  mark(0)
 }
 buttons('#cutters',shapes,i=>shape=i)
 buttons('#icing',names,i=>color=i)
 buttons('#toppings',tools,i=>tool=i)
 const undo=document.createElement('button')
 undo.textContent='Undo';undo.onclick=()=>{history.pop();paint()};$('#toppings').append(undo)
 const starPoints=Array.from({length:10},(_,i)=>{
  const r=i%2?18:36,a=i*Math.PI/5
  return [Math.sin(a)*r,2-Math.cos(a)*r]
 })
 function inside(x,y){
  if(shape===0)return x*x+y*y<30*30
  if(shape===2)return (Math.abs(x)<=6&&y>=20&&y<=33)||[-33,-20,-7].some((top,i)=>y>=top&&y<=top+23+i*4&&Math.abs(x)<=(y-top)*(.66+i*.13)+1)
  if(shape===3)return ((x/28)**2+((y-5)/26)**2-1)**3+(x/28)**2*((y-5)/26)**3<=0
  let yes=false
  for(let i=0;i<10;i++){
   const [a,b]=starPoints[i],[d,e]=starPoints[(i+1)%10]
   if((b>y)!=(e>y)&&x<a+(y-b)*(d-a)/(e-b))yes=!yes
  }
  return yes
 }
 // Precompute stepped edges and crumb shading for each cutter.
 const bases=shapes.map((_,i)=>{
  shape=i
  const mask=new Set(),base=document.createElement('canvas')
  base.width=104;base.height=82
  const g=base.getContext('2d')
  for(let y=-40;y<42;y++)for(let x=-52;x<52;x++){
   const d=x*x+y*y,inCookie=inside(x,y)
   if(inCookie)mask.add(x+y*104)
   const shade=inCookie?(!inside(x,y+1)||!inside(x+1,y)?'#b75d2b':!inside(x-2,y-2)?'#ffda88':(x*x*21+y*y*11+x*y)%71<3?'#df883f':'#f5a74e'):
    inside(x,y-2)?'#8a4028':inside(x-1,y-4)?'#9ebacb':d<1280?'#fff7df':d<1360?'#66b4c3':d<1480?'#fff7df':d<1540?'#254764':(((x+52)>>3)+((y+40)>>3))%2?'#c03645':'#972942'
   g.fillStyle=shade;g.fillRect(x+52,y+40,1,1)
  }
  return {base,mask}
 })
 shape=0
 function paint(){
  const {base,mask}=bases[shape],used=new Set(),pixels=new Set()
  ctx.drawImage(base,0,0)
  function dot(x,y,k){
   const id=x+y*104
   if(mask.has(id)){ctx.fillStyle=k;ctx.fillRect(x+52,y+40,1,1);pixels.add(id)}
  }
  for(const s of history)for(const [x,y] of s.points){
   if(!mask.has(x+y*104))continue
   used.add(s.color)
   const k=colors[s.color]
   if(s.tool===2){
    for(let j=0;j<6;j++){
     const a=x+(j*7+Math.abs(y))%11-5,b=y+(j*5+Math.abs(x))%9-4
     dot(a,b,k);dot(a+j%2,b+1,k)
    }
   }else{
    const r=s.tool?3:2
    for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++)if(a*a+b*b<=r*r+1)dot(x+a,y+b,s.tool&&b===3?'#853829':k)
    if(s.tool){dot(x-1,y-1,'white');dot(x,y-1,'white')}
   }
  }
  if(cursor&&!served){ctx.strokeStyle='#221a40';ctx.strokeRect(cursor[0]+49.5,cursor[1]+37.5,6,6)}
  undo.disabled=!history.length
  if(served)return
  $('#stats').textContent='★ '+state.stars+'   ·   '+bakeCount+' baked'
  serve.disabled=!pixels.size
  note.textContent=!pixels.size?'Tap or drag to decorate. Use 3 colors for a bonus!':used.size>=3?'Three colors! Serve for 3 ★':'Serve for 1 ★ or use '+(3-used.size)+' more '+(used.size===2?'color':'colors')+' for 3 ★'
  serve.onclick=()=>{
   if(served||!pixels.size)return
   served=true;cursor=null;stroke=null;paint()
   panel.querySelectorAll('button').forEach(b=>b.disabled=true)
   state.cookies=bakeCount+1
   award(used.size>=3?3:1,cookieStudio)
   $('#stats').textContent='★ '+state.stars+'   ·   '+state.cookies+' baked'
   note.textContent=['Santa','Krampus','Your reindeer'][bakeCount%3]+' loved it! '+note.textContent
   tray.animate?.([{transform:'scale(.93)'},{transform:'scale(1.04)'},{transform:'scale(1)'}],{duration:380})
  }
 }
 function add(x,y){
  const p=stroke.points.at(-1)
  if(p){
   const dx=x-p[0],dy=y-p[1],n=Math.hypot(dx,dy)
   if(n<[1,8,5][tool])return
   if(tool===0)for(let i=1;i<n;i++)stroke.points.push([Math.round(p[0]+dx*i/n),Math.round(p[1]+dy*i/n)])
  }
  stroke.points.push([x,y])
  paint()
 }
 function point(e){
  const r=tray.getBoundingClientRect()
  return [Math.max(-51,Math.min(51,Math.floor(104*(e.clientX-r.left)/r.width)-52)),Math.max(-40,Math.min(40,Math.floor(82*(e.clientY-r.top)/r.height)-40))]
 }
 function begin(x,y){
  if(!inside(x,y))return
  stroke={tool,color,points:[]};history.push(stroke);add(x,y)
 }
 tray.onpointerdown=e=>{
  if(served||!e.isPrimary)return
  cursor=null;tray.setPointerCapture(e.pointerId);begin(...point(e))
 }
 tray.onpointermove=e=>{if(stroke&&e.isPrimary&&tray.hasPointerCapture(e.pointerId))add(...point(e))}
 tray.onlostpointercapture=tray.onpointercancel=tray.onpointerup=e=>{if(e.isPrimary)stroke=null}
 tray.onkeydown=e=>{
  if(served||!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))return
  e.preventDefault();cursor??=[0,0]
  if(e.key===' '){begin(...cursor);stroke=null}
  else{
   const i=+(e.key==='ArrowUp'||e.key==='ArrowDown')
   cursor[i]=Math.max(-35,Math.min(35,cursor[i]+(/Left|Up/.test(e.key)?-2:2)))
  }
  paint()
 }
 serve.textContent='Serve cookie';paint()
}
