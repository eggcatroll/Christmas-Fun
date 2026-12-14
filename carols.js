// Browser-synthesized adaptations of 19th-century carol scores.
const startCarols=(()=>{
 const songs=[
 {title:'Silent Night',credit:'F. X. Gruber · Carols for Christmas Tide, 1859',pace:0.35,
 bars:[
 ['C','67:3 69 67:2'],['C','64:6'],['C','67:3 69 67:2'],['C','64:6'],
 ['G','74:4 74:2'],['G','71:6'],['C','72:4 72:2'],['C','67:6'],
 ...Array.from({length:2},()=>[['F','69:4 69:2'],['F','72:3 71 69:2'],['C','67:3 69 67:2'],['C','64:6']]).flat(),
 ['G','74:4 74:2'],['G','77:3 74 71:2'],['C','72:6'],['C','76:6'],
 ['C','72:2 67:2 64:2'],['G','67:3 65 62:2'],['C','60:6'],['C','0:6']]},
 {title:'Deck the Hall',credit:'Nos Galan · Welsh Melodies, 1862',pace:0.25,
 bars:[
 ...Array.from({length:2},()=>[['C','67:3 65 64:2 62:2'],['C','60:2 62:2 64:2 60:2'],['G','62 64 65 62 64:3 62'],['C','60:2 59:2 60:4']]).flat(),
 ['G','62:3 64 65:2 62:2'],['C','64:3 65 67:2 62:2'],['D','64 66 67:2 69 71 72:2'],['G','71:2 69:2 67:4'],
 ['C','67:3 65 64:2 62:2'],['C','60:2 62:2 64:2 60:2'],['F','69 69 69 69 67:3 65'],['C','64:2 62:2 60:4']]},
 {title:'Joy to the World',credit:'Antioch · The Modern Psalmist, 1839',pace:.24,bars:[
 ['C','72:4 71:3 69'],['C','67:6 65:2'],['C','64:4 62:4'],['C','60:6 67:2'],
 ['C','69:6 69:2'],['G','71:6 71:2'],['C','72:8'],
 ['C','72:2 72:2 71:2 69:2'],['C','67:3 65 64:2 72:2'],['F','72:2 71:2 69:2 67:2'],['C','65:3 64 62:4'],
 ['C','64:2 64 64 64:2 64:2'],['C','64 65 67:6'],['F','65:2 65 65 65:2 65:2'],['G','65 67 69:6'],
 ['C','67:2 65:2 64:2 65:2'],['C','64:4 62:4'],['C','60:8']]},
 {title:'Hark! The Herald Angels Sing',credit:'Mendelssohn · Hymns Ancient & Modern, 1861',pace:.25,bars:[
 ...Array.from({length:2},(_,i)=>[['C','55:2 60:2 60:3 59'],['C','60:2 64:2 64:2 62:2'],['C','67:2 67:2 67:3 65'],...(i?[['D','64:2 62:2 64:2 66:2'],['G','67:4']]:[['C','64:2 62:2 64:4']])]).flat(),
 ...Array.from({length:2},()=>[['C','67:2 67:2 67:2 60:2'],['F','65:2 64:2 64:2 62:2']]).flat(),
 ...Array.from({length:2},()=>[['F','69:2 69:2 69:2 67:2'],['C','65:2 64:2 65:4'],['G','62:2 64 65 67:3 60'],['G','60:2 62:2'],['C','60:4']]).flat()]},
 {title:'We Three Kings',credit:'J. H. Hopkins Jr. · Carols, Hymns and Songs, 1863',pace:.31,bars:[
 ...Array.from({length:2},()=>[['Am','64:2 62 60:2 57'],['E','59 60 59 57:3']]).flat(),
 ['C','60:2 60 62:2 62'],['C','64:2 64 67 65 64'],['Dm','62 64 62 60:2 59'],['Am','57:4'],['G','59 62'],
 ['C','60:2 60 60:2 55'],['F','60:2 57'],['C','60:3'],['C','60:2 60 60:2 55'],['F','60:2 57'],['C','60:3'],
 ['C','60:2 60 62:2 64'],['F','65:2 64 62:2 64'],['C','60:2 60 60:2 55'],['F','60:2 57'],['C','60:6']]}
 ]
 const chords={C:[48,55,60,64],F:[41,53,57,60],G:[43,50,59,62],Am:[45,52,57,60],E:[40,52,56,59],Dm:[41,50,57,65],D:[38,50,57,66]}
 let pref={song:0,mute:false,volume:45}
 try{Object.assign(pref,JSON.parse(localStorage.elfTunes))}catch{}
 let ctx,gain,loop,next,bar,active=false
 // Short metal tines. The brighter overtones disappear before the fundamental.
 function pluck(pitch,at,volume,tail){
  const hz=440*2**((pitch-69)/12)
  for(const [ratio,weight,decay] of [[1,1,1],[2.007,.27,.49],[3.013,.095,.27],[5.42,.055,.075]]){
   if(hz*ratio>12400)continue
   const oscillator=ctx.createOscillator(),env=ctx.createGain(),end=at+tail*decay
   oscillator.type='sine';oscillator.frequency.value=hz*ratio
   const peak=volume*weight
   env.gain.setValueAtTime(.00001,at)
   env.gain.exponentialRampToValueAtTime(peak,at+.004)
   env.gain.exponentialRampToValueAtTime(peak*.48,at+tail*decay*.13)
   env.gain.exponentialRampToValueAtTime(.00001,end)
   oscillator.connect(env);env.connect(gain)
   oscillator.start(at);oscillator.stop(end+.005)
  }
 }
 function schedule(){
  if(!active)return
  if(next<ctx.currentTime)next=ctx.currentTime+.04
  const song=songs[pref.song],beat=song.pace
  while(next<ctx.currentTime+.45){
   const [key,melody]=song.bars[bar],ch=chords[key]
   let offset=0
   for(const token of melody.split(' ')){
    let [n,d=1]=token.split(':').map(Number)
    if(n){
     const at=next+offset*beat
     pluck(n+12,at,.215,1.52+Math.min(d,4)*.21)
    }
    offset+=d
   }
   if(!melody.startsWith('0')){
    pluck(ch[0]+12,next,.101,2.36)
    for(let i=1;i<offset;i+=2)pluck(ch[[1,2,3,2][(i-1)/2]]+12,next+i*beat,.055,1.29)
   }
   next+=beat*offset;bar=(bar+1)%song.bars.length
  }
 }
 function refresh(){
  $('#songs').classList.toggle('playing',active)
  $('#songs').title=active?'Playing '+songs[pref.song].title:'Music Box'
  if(page==='carols'){
   $('#toggleMusic').textContent=active?'Mute':'Play'
   $('#now').textContent=(active?'Playing · ':'Paused · ')+songs[pref.song].title
   document.querySelectorAll('#tracks button').forEach((b,i)=>b.setAttribute('aria-pressed',pref.song===i))
  }
  try{localStorage.elfTunes=JSON.stringify(pref)}catch{}
 }
 function play(on){
  clearInterval(loop);active=on
  if(ctx){ctx.close();ctx=null}
  if(active){
   try{
    ctx=new (window.AudioContext||window.webkitAudioContext)();ctx.resume()
    gain=ctx.createGain();gain.gain.value=pref.volume/100;gain.connect(ctx.destination)
    const delay=ctx.createDelay(),echo=ctx.createGain(),soft=ctx.createBiquadFilter()
    delay.delayTime.value=.186;echo.gain.value=.128;soft.frequency.value=3800
    gain.connect(delay);delay.connect(soft);soft.connect(echo);echo.connect(ctx.destination);echo.connect(delay)
    next=ctx.currentTime+.04;bar=0;schedule();loop=setInterval(schedule,120)
   }catch{active=false}
  }
  refresh()
 }
 $('#songs').onclick=()=>{
  page='carols';$('#heading').textContent='Music Box'
  body.innerHTML='<div id="tracks"></div><p id="now" role="status"></p><label>Volume <input type="range" min="1" max="100" value="'+pref.volume+'"></label><p><button id="toggleMusic"></button></p>'
  songs.forEach((song,i)=>{
   let b=document.createElement('button');b.innerHTML=song.title+'<small>'+song.credit+'</small>'
   b.onclick=()=>{pref.song=i;pref.mute=false;play(true)};$('#tracks').append(b)
  })
  $('#toggleMusic').onclick=()=>{pref.mute=active;play(!active)}
  $('article input').oninput=e=>{pref.volume=Number(e.target.value);if(gain&&ctx)gain.gain.setTargetAtTime(pref.volume/100,ctx.currentTime,.02);refresh()}
  refresh();dialog.showModal()
 }
 return ()=>{if(!active&&!pref.mute)play(true)}
})()
