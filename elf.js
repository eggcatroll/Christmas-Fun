(()=>{
const palettes={
 Skin:['#ffdfbe','#f9ba89','#d99060','#b66845','#84432c','#562d26'],
 Hair:['#302336','#77382a','#d95530','#ffcf71','#eee5dc','#c85384'],
 Style:['Short','Bob','Braids','Long','Waves','Ponytail','Twin tails','Curls','Pixie','Side sweep','Spikes','Crew cut'],
 Hat:['#c92441','#087859','#347ad2','#9b50b6','#ea6e9b','#e58c27'],
 Coat:['#118366','#d23145','#376acf','#874bbd','#ee7aa2','#d28026'],
 Gender:['Female','Male'],
 Earrings:['Gold studs','Pearls','Stars','Ruby drops','None'],
 Glasses:['None','Round','Gold rims','Red frames','Shades'],
 Pin:['Holly','Snowflake','Red bow','Gold star','Antlers','None'],
 Neck:['Scarf','Candy stripe','Bow tie','Jingle bell','None'],
 Back:['None','Gift pack','Angel wings','Cape'],
 Mittens:['Matching','Cream','Berry','Mint','Plum']
}
const labels={Skin:['Porcelain','Peach','Honey','Caramel','Chestnut','Umber'],Hair:['Black','Brown','Ginger','Blond','Silver','Pink'],Hat:['Red','Green','Blue','Purple','Pink','Gold'],Coat:['Green','Red','Blue','Purple','Pink','Gold']}
let gear=false
const accessories=['Earrings','Glasses','Pin','Neck','Back','Mittens']
let elf={Earrings:0,Glasses:0,Pin:0,Neck:0,Back:0,Mittens:0,Gender:0,Skin:1,Hair:1,Style:2,Hat:0,Coat:0,...state.elf}
const panel=$('#palette')
function swatches(){
 panel.replaceChildren()
 for(const k of gear?accessories:['Gender','Skin','Hair','Style','Hat','Coat']){
  const opts=palettes[k]
  const line=document.createElement('div');line.className='pick'
  line.innerHTML='<strong>'+(k==='Pin'?'Hat pin':k)+'</strong>'
  line.dataset.option=k
  if(k==='Style'||gear){
   const label=k==='Style'?'Hairstyle':k==='Pin'?'Hat pin':k
   const picker=document.createElement('div')
   picker.className='stylePicker'
   picker.innerHTML='<button aria-label="Previous hairstyle">‹</button><select aria-label="Hairstyle"></select><button aria-label="Next hairstyle">›</button>'
   const list=picker.querySelector('select')
   list.setAttribute('aria-label',label)
   picker.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-label',(i?'Next ':'Previous ')+label.toLowerCase()))
   opts.forEach((name,i)=>list.add(new Option(name,i)))
   list.value=elf[k]
   list.onchange=()=>elf[k]=Number(list.value)
   picker.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
    elf[k]=(elf[k]+(i?1:-1)+opts.length)%opts.length
    list.value=elf[k]
   })
   line.append(picker);panel.append(line);continue
  }
  opts.forEach((v,i)=>{
   const b=document.createElement('button'),chosen=elf[k]===i
   b.title=k+' · '+(labels[k]?.[i]||v);b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',chosen)
   if(k==='Gender'){b.className='gender';b.textContent=v;b.setAttribute('aria-label',v)}
   else{b.style.background=v;if(chosen)b.textContent='✓'}
   b.onclick=()=>{
    elf[k]=i
    line.querySelectorAll('button').forEach((node,j)=>{
     node.setAttribute('aria-pressed',j===i)
     if(k!=='Gender')node.textContent=j===i?'✓':''
    })
   }
   line.append(b)
  })
  panel.append(line)
 }

}
function tab(next){
 gear=next
 $('#lookTab').setAttribute('aria-pressed',!gear)
 $('#gearTab').setAttribute('aria-pressed',gear)
 swatches()
}
$('#lookTab').onclick=()=>tab(false)
$('#gearTab').onclick=()=>tab(true)
$('#mix').onclick=()=>{
 for(const [k,opts] of Object.entries(palettes))if(k!=='Gender'&&accessories.includes(k)===gear)elf[k]=Math.floor(Math.random()*opts.length)
 swatches()
}

let started=false
swatches()
winterWorld.start(()=>Object.keys(palettes).map(k=>palettes[k][elf[k]]),swatches,()=>{
 state.elf={...elf};save()
 if(!started){started=true;startCarols()}
})
})()
