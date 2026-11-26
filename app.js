const worlds={
  ember:{eyebrow:'01 / Warm side',title:'The Ember Sea',copy:'An ocean of warm red glass rolls beneath two patient suns. At dusk, the waves hold the light for a little longer than they should. The locals say it is because the sea likes the day.'},
  morrow:{eyebrow:'02 / Blue hour',title:'Morrow’s Garden',copy:'Every flower here remembers a different rain. Walk slowly and they will open in colors you have no name for yet. One has been saving its first bloom for you.'},
  hush:{eyebrow:'03 / Far out',title:'The Hush Between',copy:'A small moon drifts through a pocket of perfect quiet. If you stay awhile, the silence begins to sound almost like a voice. It never asks you to answer.'}
};
const notes=[
  'A comet left a silver thread across the morning. Someone used it to find their way home.',
  'On the far side of the blue moon, a garden grows only when nobody is looking.',
  'The old satellite still sends a lullaby to a planet that no longer exists.',
  'Somewhere, a star is being born from the dust of another star’s last day.',
  'A quiet place is still a place. You are allowed to arrive there.'
];
const dialog=document.querySelector('#worldDialog');
document.querySelectorAll('[data-world]').forEach(card=>card.addEventListener('click',()=>{
  const world=worlds[card.dataset.world];
  document.querySelector('#dialogEyebrow').textContent=world.eyebrow;
  document.querySelector('#dialogTitle').textContent=world.title;
  document.querySelector('#dialogCopy').textContent=world.copy;
  dialog.showModal();
}));
document.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());
document.querySelector('.dialog-drift').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});
document.querySelector('#surpriseNote').addEventListener('click',event=>{
  const current=document.querySelector('.story-text>p:not(.eyebrow)');
  let next=notes[Math.floor(Math.random()*notes.length)];
  while(next===current.textContent)next=notes[Math.floor(Math.random()*notes.length)];
  current.textContent=next;
  event.currentTarget.innerHTML='Another note found <span>✦</span>';
});

// Gentle, device-local star drift.
const starCanvas=document.querySelector('#starfield'), starContext=starCanvas.getContext('2d');
let stars=[];
function sizeStars(){
  const ratio=Math.min(window.devicePixelRatio||1,2), box=starCanvas.getBoundingClientRect();
  starCanvas.width=box.width*ratio;starCanvas.height=box.height*ratio;starContext.setTransform(ratio,0,0,ratio,0,0);
  stars=Array.from({length:Math.min(160,Math.floor(box.width*box.height/6500))},()=>({x:Math.random()*box.width,y:Math.random()*box.height,r:Math.random()*1.25+.25,a:Math.random()*.7+.15,s:Math.random()*.006+.002}));
}
function paintStars(){
  const box=starCanvas.getBoundingClientRect();starContext.clearRect(0,0,box.width,box.height);
  for(const star of stars){star.a+=Math.sin(Date.now()*star.s)*.003;starContext.beginPath();starContext.arc(star.x,star.y,star.r,0,Math.PI*2);starContext.fillStyle=`rgba(228,225,255,${Math.max(.1,Math.min(.9,star.a))})`;starContext.fill()}
  requestAnimationFrame(paintStars);
}
window.addEventListener('resize',sizeStars);sizeStars();paintStars();

// A tiny, optional sine-tone soundscape. It never starts without a tap.
let audioContext=null, oscillator=null, gain=null, sounding=false;
const soundButton=document.querySelector('#soundToggle');
soundButton.addEventListener('click',async()=>{
  if(!sounding){
    audioContext ||= new (window.AudioContext||window.webkitAudioContext)();
    await audioContext.resume();oscillator=audioContext.createOscillator();gain=audioContext.createGain();
    oscillator.type='sine';oscillator.frequency.value=110;gain.gain.value=.018;oscillator.connect(gain).connect(audioContext.destination);oscillator.start();
    sounding=true;soundButton.innerHTML='♫ <span>Sound on</span>';
  }else{gain.gain.setTargetAtTime(0,audioContext.currentTime,.08);oscillator.stop(audioContext.currentTime+.35);oscillator=null;sounding=false;soundButton.innerHTML='♫ <span>Sound off</span>'}
});

// Draw a personal constellation; points and name stay in this browser only.
const board=document.querySelector('#skyBoard'), canvas=document.querySelector('#constellation'), ctx=canvas.getContext('2d');
let points=[], selected=[], pointer={x:-100,y:-100};
function fitCanvas(){const r=Math.min(devicePixelRatio||1,2),rect=board.getBoundingClientRect();canvas.width=rect.width*r;canvas.height=rect.height*r;ctx.setTransform(r,0,0,r,0,0);drawSky()}
function drawSky(){
  const {width,height}=board.getBoundingClientRect();ctx.clearRect(0,0,width,height);
  if(points.length===0)points=Array.from({length:28},()=>({x:12+Math.random()*(width-24),y:12+Math.random()*(height-38),r:Math.random()*1.6+.6}));
  ctx.strokeStyle='rgba(178,207,225,.57)';ctx.lineWidth=1;
  for(let i=1;i<selected.length;i++){ctx.beginPath();ctx.moveTo(points[selected[i-1]].x,points[selected[i-1]].y);ctx.lineTo(points[selected[i]].x,points[selected[i]].y);ctx.stroke()}
  points.forEach((point,index)=>{const active=selected.includes(index),near=Math.hypot(pointer.x-point.x,pointer.y-point.y)<18;ctx.beginPath();ctx.arc(point.x,point.y,active?4.3:near?3.4:point.r,0,Math.PI*2);ctx.fillStyle=active?'#a7ead7':near?'#e3dbff':'rgba(232,230,255,.8)';ctx.shadowBlur=active||near?14:0;ctx.shadowColor=active?'#9be8d5':'#cdb4ff';ctx.fill();ctx.shadowBlur=0});
}
board.addEventListener('pointermove',event=>{const r=board.getBoundingClientRect();pointer={x:event.clientX-r.left,y:event.clientY-r.top};drawSky()});
board.addEventListener('pointerleave',()=>{pointer={x:-100,y:-100};drawSky()});
board.addEventListener('click',event=>{const r=board.getBoundingClientRect(),x=event.clientX-r.left,y=event.clientY-r.top;let nearest=-1,distance=22;points.forEach((point,index)=>{const d=Math.hypot(x-point.x,y-point.y);if(d<distance){distance=d;nearest=index}});if(nearest<0)return;selected=selected.includes(nearest)?selected.filter(i=>i!==nearest):[...selected,nearest];document.querySelector('#skyHint').textContent=selected.length>=3?'Your constellation is ready to be named':`Choose ${3-selected.length} more star${selected.length===2?'':'s'}`;drawSky()});
window.addEventListener('resize',()=>{points=[];fitCanvas()});fitCanvas();
const form=document.querySelector('#constellationForm'), saved=document.querySelector('#savedNote');
const stored=JSON.parse(localStorage.getItem('elsewhere-constellation')||'null');
if(stored){document.querySelector('#constellationName').value=stored.name;saved.textContent=`“${stored.name}” is still shining here.`}
form.addEventListener('submit',event=>{event.preventDefault();const name=document.querySelector('#constellationName').value.trim();if(!name){saved.textContent='Give your little patch of sky a name first.';document.querySelector('#constellationName').focus();return}if(selected.length<3){saved.textContent='Choose at least three stars to make a constellation.';return}localStorage.setItem('elsewhere-constellation',JSON.stringify({name,stars:selected.map(i=>points[i])}));saved.textContent=`“${name}” is now part of this sky.`});
