const dialog=$('dialog'),body=$('article')
let state={stars:0,scarfIndex:0,best:0,pairs:0,name:'Cinnamon',Coat:0,Nose:0,Scarf:0,Hat:0,love:0,mission:0,done:0}
try{Object.assign(state,JSON.parse(localStorage.village))}catch{}
function save(){try{localStorage.village=JSON.stringify(state);return true}catch{return false}}
let colors={Coat:['#c47a48','#884734','#efc48e','#ff99be','#a69afa','#fff6eb'],Nose:[red,ink,'#ff86ba',mint,gold,'#8a68ef'],Scarf:['#19825c',red,'#56beeb','#f887ba',gold,'#7c53c9'],Hat:['None','Santa','Bow']}
function myDeer(){buddy('deer',...['Coat','Nose','Scarf'].map(k=>colors[k][state[k]]),state.Hat)}
function countdown(){
let now=new Date(),year=now.getFullYear(),days=Math.round((Date.UTC(year,11,25)-Date.UTC(year,now.getMonth(),now.getDate()))/86400000)
if(days<0)days+=new Date(year+1,1,29).getMonth()===1?366:365
$('#count').textContent=days?days+' day'+(days===1?'':'s')+' until Christmas':'Merry Christmas!'
}
let page='',action='',until=0,start=0
const portrait='<canvas id="drawing" width="68" height="52"></canvas>'
function openPage(k){
stopGame();page=k;start=0;action=''
$('#heading').textContent={games:'Winter Arcade',deer:'Reindeer Studio',pet:'Pet Krampus',flight:'Santa Tracker',boss:'Meet Jesus',help:'How to play'}[k]
if(k==='games')arcade()
if(k==='help')body.innerHTML=document.body.classList.contains('planet')?'<p>Tap a spot on the globe to walk there. Hold in any direction to keep exploring, or use WASD or the arrow keys.</p><p>Tap the camera to zoom. Choose Back to North Pole to go home.</p>':'<p>Walk past the edge of the snow to explore Christmas Planet.</p><p>Tap snow to walk or use WASD and the arrow keys. Tap a building or sign to enter. Inside, tap your host or the red button. Select Go outside to return to the village.</p><p>Dress a reindeer at the stable, then take it for a practice flight with Santa. Tap Krampus for cuddles, or talk to Jesus to wish him a happy birthday or get a kindness mission.</p><p>Decorate cookies and win stars in the arcade to unlock scarves for Krampus. Tap dialogue to finish it instantly.</p><p>Tap the camera for a higher view. Drag your elf in the designer to spin it. Tap Elf to change your look. Open ♫ to choose a carol. Your progress stays in this browser.</p>'
if(k==='deer'){
body.innerHTML=portrait+'<label>Pet name <input maxlength="16" autocomplete="off"></label><div id="options"></div><button id="random">Surprise me</button><button class="alt" id="save">Save reindeer</button><div id="saved" role="status"></div>'
$('input').value=state.name
function options(){
$('#options').innerHTML=''
for(let key in colors){
let row=document.createElement('div');row.className='row';row.innerHTML='<label>'+key+'</label>'
colors[key].forEach((value,i)=>{
let b=document.createElement('button');b.setAttribute('aria-pressed',i===state[key]);b.setAttribute('aria-label',key+' '+(key==='Hat'?value:({Coat:['chestnut','brown','tan','pink','lavender','white'],Nose:['red','black','pink','mint','gold','purple'],Scarf:['green','red','blue','pink','gold','purple']})[key][i]))
if(key==='Hat'){b.textContent=value;b.style.cssText='width:auto;border-radius:0;padding:0 10px;font-size:20px'}else b.style.background=value
b.onclick=()=>{state[key]=i;options();rowFocus(key,i);$('#saved').textContent=''};row.append(b)
});$('#options').append(row)
}}
function rowFocus(k,i){$('.row:nth-child('+(Object.keys(colors).indexOf(k)+1)+')').querySelectorAll('button')[i].focus()}
options()
$('#random').onclick=()=>{for(let k in colors)state[k]=Math.floor(Math.random()*colors[k].length);options();$('#saved').textContent=''}
$('input').oninput=()=>$('#saved').textContent=''
$('#save').onclick=()=>{state.name=$('input').value.trim()||'Cinnamon';$('input').value=state.name;$('#saved').textContent=state.name+' joined the sleigh team!'+(save()?'':' Saved for this visit.')}
}
if(k==='pet'){
body.innerHTML='<button id="friend" aria-label="Pet Krampus">'+portrait+'</button><div id="bond"></div><p role="status">“Shhh… I’m tracking a cookie thief. Wait. Are those crumbs on my scarf?”</p><button>Pet</button><button>Cookie</button><button>Play</button><button>Hug</button>'
function bond(){$('#bond').textContent='Friendship  '+('♥'.repeat(Math.min(5,state.love))+'♡'.repeat(Math.max(0,5-state.love)))+'  ·  '+(state.love>=5?'Best pals':state.love>=2?'Pals':'New friends')}
bond()
body.querySelectorAll('button').forEach(b=>b.onclick=()=>{
action=b.textContent||'Pet';until=Date.now()+1600;state.love++;save();bond()
let lines={Hug:['“You’re my favorite human blanket.”','“Group hug! Santa, get in here!”','“My horns are cold. My heart’s all toasty.”'],Pet:['“Right between the horns. Prrrrrr.”','“You found the itchy spot!”','“My tail is wagging so fast I swept the floor!”'],Cookie:['“CRONCH. I saved half for you!”','“One more for the road? It’s a long walk to the couch!”'],Play:['“Bet I can jump higher than a reindeer!”','“Snowball fight! You’re on my team!”','“Last one to the tree is a fruitcake!”']}
$('article p').textContent=state.love===5?'“Best pals forever! You can borrow my scarf.”':lines[action][Math.floor(Math.random()*lines[action].length)]
speak($('article p'))
})
}
if(k==='boss'){
body.innerHTML=portrait+`<strong>Jesus • Santa’s boss</strong>
<p id="reply">“Merry Christmas! I’m so glad you came to visit. What’s on your mind?”</p>
<div id="chatOptions"></div>
<div id="deeds" hidden><p id="mission"></p><button id="another">Another idea</button><button class="alt" id="done">I did it!</button><p id="score"></p><button id="chat">Back to chat</button></div>`
const reply=$('#reply'),choices=$('#chatOptions'),deeds=$('#deeds'),welcome=reply.textContent
function say(words){
 finishSpeech?.()
 reply.textContent=words
 speak(reply)
}
function options(...items){
 choices.replaceChildren()
 for(const [label,choose] of items){
  const button=document.createElement('button')
  button.textContent=label
  if(!choices.childElementCount)button.className='alt'
  button.onclick=choose
  choices.append(button)
 }
}
function chat(){
 deeds.hidden=true
 options(['Happy birthday, Jesus!',birthday],['How can I help?',help])
}
function birthday(){
 action='Birthday';until=Date.now()+4200
 say('“Thank you! You remembered my birthday! My favorite part is getting to spend it with you.”')
 options(['I made you a card!',()=>{
  action='Card';until=Date.now()+5000
  say('“You drew the two of us in the snow! I love it. Let’s put it right here by the window.”')
  options(['How can I help?',help],['Back to chat',resetChat])
 }],['How can I help?',help],['Back to chat',resetChat])
}
function resetChat(){action='';chat();say(welcome)}
function help(){
 action='';options();deeds.hidden=false
 say('“I asked Santa to help me spread love. Here’s a gift you can give without wrapping paper.”')
}
$('#chat').onclick=resetChat
chat()
let list=['Tell someone one thing you love about them.','Invite someone who feels left out to play.','Help tidy up without being asked.','Draw a Christmas card for someone who feels lonely.','Thank someone for a little thing they do each day.','Let someone else take the first turn.']
function mission(msg=''){$('#mission').textContent=list[state.mission%list.length];$('#score').textContent=msg+'Kind deeds · '+state.done}
mission();$('#another').onclick=()=>{state.mission++;mission();speak($('#mission'));save()};$('#done').onclick=()=>{state.done++;state.mission++;mission('Thank you!  ');speak($('#mission'));save()}
}
if(k==='flight'){
body.innerHTML='<div id="map"><svg viewBox="0 0 720 360"><polyline fill="none" stroke="#fff4a0" stroke-width="3" stroke-dasharray="6 5" points="'+route.map(([n,x,y])=>x+','+y).join(' ')+'"/></svg><canvas id="sleigh" width="74" height="44" style="width:19%"></canvas></div><strong id="location"></strong><p id="next"></p><button>Practice flight</button><p>Santa’s pretend flight takes off December 24 at 10:00 UTC and lasts 24 hours.</p>'
$('article button').onclick=()=>{start=start?0:Date.now();track()};track()
}
if(!dialog.open)dialog.showModal();draw()
if(k==='pet'||k==='boss')speak($('article p'))
}
const route=[['North Pole',360,5],['Auckland',709,254],['Sydney',662,248],['Tokyo',639,109],['Manila',602,151],['New Delhi',514,123],['Nairobi',434,183],['Rome',385,96],['London',360,77],['Rio de Janeiro',274,226],['New York',212,99],['Mexico City',162,141],['Portland',115,89],['Honolulu',44,137],['North Pole',360,5]]
function track(){
let now=Date.now(),day=Date.UTC(new Date().getUTCFullYear(),11,24,10),f=start?(now-start)/42000:(now-day)/86400000
let flying=f>=0&&f<1,i=flying?Math.floor(f*(route.length-1)):0,u=flying?f*(route.length-1)-i:0
let [n,x,y]=route[i],[dest,X,Y]=route[i+1]
$('#sleigh').style.left=(x+(X-x)*u)/7.2+'%';$('#sleigh').style.top=(y+(Y-y)*u)/3.6+'%'
$('#location').textContent=flying?(start?'Practice':'Christmas Eve')+' · '+n+' → '+dest:'North Pole'
$('#next').textContent=flying?state.name+' is leading the sleigh!':start?'Home again! Well flown, '+state.name+'!':'Santa is checking the sleigh with '+state.name+'.'
if(start&&!flying)start=0
$('article button').textContent=start?'End practice':'Practice flight'
use($('#sleigh'));c.clearRect(0,0,74,44);local(53,39,.95,()=>buddy('santa'));local(18,41,.92,myDeer)
}
function draw(){
if(page==='games'){if($('#wardrobe'))drawPet();return}
if(page==='flight'){track();return}
if(!$('#drawing'))return
use($('#drawing'));c.clearRect(0,0,68,52)
if(Date.now()>until)action=''
let pet=page==='pet'
if(pet){box(0,0,68,52,'#392c59');box(0,43,68,9,wood);for(let i=0;i<68;i+=6)dot(i,Math.sin(i/7)*2+4,lights[i%5],2);oval(34,45,28,5,'#bf4253')}
if(page==='boss')local(52,46,.7,()=>buddy('santa'))
local(page==='boss'?22:34,46-(action==='Play'?Math.abs(Math.round(Math.sin(t)*7)):0),1,()=>page==='deer'?myDeer():buddy(page,null,null,null,0,action))
if(action==='Card'){
 box(27,30,16,12,wood);box(28,31,14,10,'#fff8dc');box(29,37,12,3,'#bae7ff')
 for(let x of [31,37]){box(x,34,3,3,x===31?mint:red);box(x,32,3,2,'#efb387');dot(x+1,37,wood)}
 dot(35,32,gold)
}
if(action==='Cookie'){oval(38,32,5,5,'#ed9c50');dot(37,30,wood,2);dot(40,33,wood,2);dot(35,34,wood)}
if(action){for(let x of [8,52])local(x,12+t%4,1,()=>{box(0,0,3,5,red);box(4,0,3,5,red);box(1,2,5,4,red);dot(3,6,red)})}
}

$('#help').onclick=()=>openPage('help');$('#close').onclick=()=>dialog.close()
dialog.onclose=()=>{stopGame();page=''}
dialog.onclick=e=>{if(e.target===dialog&& !dialog.matches(':hover') )dialog.close()}
countdown();setInterval(countdown,30000)
setInterval(()=>{if(document.hidden)return;if(!matchMedia('(prefers-reduced-motion: reduce)').matches)t++;if(dialog.open)draw()},120)

