(()=>{
 const canvas=document.getElementById('dance')
 const ctx=canvas.getContext('2d')
 const strip=new Image()
 strip.onload=()=>{
  const size=strip.naturalHeight, count=strip.naturalWidth/size
  const start=performance.now()
  let last=-1
  function animate(now){
   requestAnimationFrame(animate)
   const beat=Math.floor(Math.max(0,now-start)/50)
   if(beat===last||document.hidden)return
   last=beat
   const phase=beat*Math.PI/count
   const x=12+Math.round(9*Math.sin(phase))
   const y=20-Math.round(16*Math.abs(Math.sin(phase)))
   ctx.clearRect(0,0,164,164)
   ctx.drawImage(strip,beat%count*size,0,size,size,x,y,140,140)
  }
  requestAnimationFrame(animate)
 }
 strip.onerror=()=>{canvas.style.background='center/85% no-repeat url(pepe.gif)'}
 strip.src='dance-strip.png'
})()
