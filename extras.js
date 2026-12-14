let finishSpeech,typeTimer,gameLoop,round=0
function stopGame(){dialog.onkeydown=null;dialog.onkeyup=null;finishSpeech?.();round++;clearInterval(typeTimer);cancelAnimationFrame(gameLoop)}
function speak(el){
 clearInterval(typeTimer)
 const words=el.textContent
 finishSpeech?.();finishSpeech=finish
 el.className='speech';el.setAttribute('aria-label',words)
 function finish(){finishSpeech=null;clearInterval(typeTimer);el.textContent=words;el.classList.remove('typing');el.removeAttribute('tabindex');el.removeAttribute('role');el.onclick=null;el.onkeydown=null}
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return}
 el.classList.add('typing');el.tabIndex=0;el.setAttribute('role','button');el.onclick=finish;el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();finish()}}
 let front=document.createTextNode(''),back=document.createElement('span'),i=0
 back.textContent=words;el.replaceChildren(front,back)
 typeTimer=setInterval(()=>{i++;front.data=words.slice(0,i);back.textContent=words.slice(i);if(i>=words.length)finish()},30)
}
const scarves=[red,mint,'#f181bf',gold,'#a784ff'],cost=[0,3,7,12,20],names=['Berry','Mint','Bubblegum','Honey','Grape']
function petScarf(){return scarves[state.scarfIndex]||red}
function drawPet(){use($('#model'));c.clearRect(0,0,60,44);local(30,40,1,()=>buddy('pet'))}
function arcade(msg=''){
 stopGame();dialog.scrollTop=0;$('#heading').textContent='Winter Arcade'
 body.innerHTML='<div id="gamesPage"><div id="cabinet"></div><div id="stats">★ '+state.stars+' stars</div><canvas id="model" width="60" height="44" style="width:min(38vw,17vh)"></canvas><div id="wardrobe"></div><p id="hint" role="status"></p><button id="visit">Visit Krampus</button></div>'
 winterArcade.menu()
 $('#visit').onclick=()=>openPage('pet')
 scarves.forEach((color,i)=>{
 let b=document.createElement('button'),lock=state.stars<cost[i];b.disabled=lock
 b.setAttribute('aria-label',names[i]+' scarf · '+cost[i]+' stars');b.setAttribute('aria-pressed',i===state.scarfIndex)
 if(lock)b.textContent=cost[i];else b.style.background=color
 b.onclick=()=>{state.scarfIndex=i;save();arcade('Wearing '+names[i]+'! ')}
 $('#wardrobe').append(b)
 })
 const next=cost.find(n=>n>state.stars)
 $('#hint').textContent=msg+(next?'Earn '+(next-state.stars)+' more ★ for the next scarf.':'All scarves unlocked! Pick a color.')
 drawPet()
}
function board(title,area,note){
 stopGame();dialog.scrollTop=0;$('#heading').textContent=title
 body.innerHTML='<div id="stats" aria-live="polite"></div>'+area+'<p id="gameNote" role="status"></p><button id="again" class="alt">Start</button><button id="back">Arcade</button>'
 $('#gameNote').textContent=note;$('#back').onclick=()=>arcade()
}
function award(n,replay){
 let before=state.stars;state.stars+=n;save()
 let unlocked=cost.findIndex(x=>x>before&&x<=state.stars)
 $('#gameNote').textContent='You earned '+n+' ★! '+(unlocked>=0?names[unlocked]+' scarf unlocked!':'You have '+state.stars+' stars.')
 $('#again').hidden=false;$('#again').textContent='Play again';$('#again').onclick=replay
}
function catchGame(){
 board('Gift Catch','<canvas id="arcade" width="180" height="142" tabindex="0" aria-label="Move left or right by touch or arrow keys"></canvas>','Slide or use arrow keys. Catch gifts for Krampus! Gold gifts count double.')
 let field=$('#arcade'),x=90,items=[],score=0,elapsed=0,due=0,prev=0,go=false,held=0
 function paint(){
 use(field);seed=423;box(0,0,180,142,'#19275a')
 for(let i=0;i<48;i++)dot(R()*180,(R()*142+elapsed*8)%142,ice)
 box(0,130,180,12,ice);pine(5,130,57,true);pine(171,130,39)
 local(x,130,.72,()=>buddy('pet',null,null,null,0,'Play'))
 frame(x-16,118,32,13,wood);box(x-18,117,36,3,gold);box(x-16,125,32,2,'#bb6047')
 for(let p of items){present(p.x-5,p.y,p.color);if(p.color===gold)star(p.x,p.y-12,3)}
 $('#stats').textContent='Gifts '+score+'   ·   '+Math.ceil(Math.max(0,25-elapsed))+'s   ·   Best '+state.best
 }
 const move=v=>{x=Math.max(17,Math.min(163,v));if(!go)paint()}
 field.onpointerdown=e=>{field.setPointerCapture(e.pointerId);move(e.offsetX*180/field.clientWidth)}
 field.onpointermove=e=>{if(e.buttons)move(e.offsetX*180/field.clientWidth)}
 field.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();held=e.key==='ArrowLeft'?-1:1;if(!e.repeat)move(x+held*8)}}
 field.onkeyup=field.onblur=()=>held=0
 function step(now){
 if(!go)return
 let dt=prev?Math.min(.06,(now-prev)/1000):0;prev=now;elapsed+=dt
 move(x+held*dt*150)
 if(elapsed>=due){items.push({x:10+Math.random()*160,y:0,color:lights[Math.floor(Math.random()*5)]});due+=.93-elapsed*.018}
 items=items.filter(p=>{p.y+=dt*(46+elapsed*1.5);if(p.y>=117&&p.y<=129&&Math.abs(x-p.x)<22){score+=p.color===gold?2:1;return false}return p.y<149})
 paint()
 if(elapsed>=25){go=false;state.best=Math.max(state.best,score);paint();award(1+Math.floor(score/6),catchGame);return}
 gameLoop=requestAnimationFrame(step)
 }
 $('#again').onclick=()=>{go=true;$('#again').hidden=true;field.focus();gameLoop=requestAnimationFrame(step)}
 paint()
}
function matchGame(){
 board('Snow Match','<div id="cards"></div>','Find six pairs. Finish in 12 turns or fewer for a bonus star!')
 let deck=[0,1,2,3,4,5,0,1,2,3,4,5],first=null,waiting=false,found=0,turns=0,id=round
 for(let i=11;i>0;i--){let j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
 $('#again').hidden=true
 function stats(){$('#stats').textContent=found+' / 6 pairs   ·   '+turns+(turns===1?' turn':' turns')}
 stats()
 function hide(b){b.textContent='?';b.className='';b.setAttribute('aria-label','Card '+b.num)}
 deck.forEach((v,i)=>{
 let b=document.createElement('button');b.num=i+1;b.val=v;hide(b);$('#cards').append(b)
 b.onclick=()=>{
 if(waiting||first===b||b.disabled)return
 b.className='open';b.innerHTML='<canvas width="48" height="48"></canvas>';use(b.firstChild)
 b.setAttribute('aria-label',['Santa','Krampus','Reindeer','Tree','Present','Star'][v])
 local(24,43,1,()=>{if(v<3)buddy(['santa','pet','deer'][v]);else if(v===3)pine(0,0,36,true);else if(v===4)local(-14,-6,3,()=>present(0,0,red));else{star(0,-19,16);star(0,-19,10,white);dot(-3,-22,gold,7)}})
 if(!first){first=b;return}
 turns++
 if(first.val===v){first.disabled=b.disabled=true;first=null;found++;if(found===6){state.pairs++;award(turns<=12?4:3,matchGame)}}
 else{waiting=true;setTimeout(()=>{if(id!==round)return;hide(first);hide(b);first=null;waiting=false},840)}
 stats()
 }
 })
}
