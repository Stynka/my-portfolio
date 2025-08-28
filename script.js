console.log("script.js loaded"); // sanity check

const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');
let ww = canvas.width = window.innerWidth;
let wh = canvas.height = window.innerHeight;

let particles=[]; 
let amount=0;

// High-contrast particle palette
const colors = ["#161616", "#f7f7f1"];

const mouse = {x:-9999,y:-9999};
let radius = 80;

function Particle(x,y){
  this.x=Math.random()*ww;
  this.y=Math.random()*wh;
  this.dest={x,y};
  this.r=Math.random()*3+1;
  this.vx=(Math.random()-0.5)*3; // slower initial velocity
  this.vy=(Math.random()-0.5)*3; // slower initial velocity
  this.friction=0.94;// more friction slows movement
  this.color=colors[Math.floor(Math.random()*colors.length)];
  // idle “breathing”
  this.phaseX = Math.random()*Math.PI*2;
  this.phaseY = Math.random()*Math.PI*2;
  this.freqX = 0.4+Math.random()*0.6;
  this.freqY = 0.4+Math.random()*0.6;
  this.ampX = 1+Math.random()*2.5;
  this.ampY = 1+Math.random()*2.5;
  this.pulsePhase = Math.random()*Math.PI*2;
  this.pulseFreq = 0.25+Math.random()*0.35;
  this.pulseAmp = 0.5;
}

Particle.prototype.render=function(t){
  const dxm=this.x-mouse.x;
  const dym=this.y-mouse.y;
  const dist=Math.sqrt(dxm*dxm+dym*dym);
  const near=dist<radius;

  const offX=near?0:Math.cos(t*this.freqX+this.phaseX)*this.ampX;
  const offY=near?0:Math.sin(t*this.freqY+this.phaseY)*this.ampY;

  let dx=(this.dest.x+offX)-this.x;
  let dy=(this.dest.y+offY)-this.y;

  this.vx+=(dx/100);
  this.vy+=(dy/100);

  if(near){
    this.vx+=(dxm/100);
    this.vy+=(dym/100);
  }

  this.vx*=this.friction;
  this.vy*=this.friction;
  this.x+=this.vx;
  this.y+=this.vy;

  const rb=Math.sin(t*this.pulseFreq+this.pulsePhase)*this.pulseAmp;

  ctx.fillStyle=this.color;
  ctx.beginPath();
  ctx.arc(this.x,this.y,Math.max(0.4,this.r+rb),Math.PI*2,false);
  ctx.fill();
}

function buildText(text){
  ctx.clearRect(0,0,ww,wh);
  ctx.font=`bold ${Math.floor(ww/6)}px 'IBM Plex Sans', sans-serif`;
  ctx.textAlign='center';
  ctx.fillStyle= '#161616';
  ctx.fillText(text,ww/2,wh/2 + 75);
  const data=ctx.getImageData(0,0,ww,wh).data;

  particles=[];
  for(let i=0;i<ww;i+=6){
    for(let j=0;j<wh;j+=6){
      if(data[((i+j*ww)*4)+3]>150){
        particles.push(new Particle(i,j));
      }
    }
  }
  amount=particles.length;
}

function render(){
  const now=performance.now()/1000;
  requestAnimationFrame(render);
  ctx.clearRect(0,0,ww,wh);
  for(let i=0;i<amount;i++) particles[i].render(now);
}

function start(){
  buildText('welcome');
  setTimeout(()=>{
    document.getElementById('enterRow').style.display='flex';
  },1500);
}

// Events
window.addEventListener('resize',()=>{
  ww=canvas.width=window.innerWidth;
  wh=canvas.height=window.innerHeight;
  buildText('ENTER');
});
window.addEventListener('mousemove',e=>{mouse.x=e.clientX;mouse.y=e.clientY});
window.addEventListener('touchmove',e=>{
  if(e.touches.length){mouse.x=e.touches[0].clientX;mouse.y=e.touches[0].clientY}
},{passive:true});
window.addEventListener('touchend',()=>{mouse.x=-9999;mouse.y=-9999});

start();
render();

console.log('cursor img:', document.getElementById('cursorFollow'));

/* ===== Cursor follower logic ===== */
(function(){
  const img = document.getElementById('cursorFollow');
  if (!img) { console.warn('cursorFollow element not found'); return; }

  let targetX = -9999, targetY = -9999;   // pointer location
  let curX = window.innerWidth/2, curY = window.innerHeight/2; // follower state
  const ease = 0.15; // lower = slower / smoother

  // Show follower on mouse move
  window.addEventListener('mousemove', (e)=>{
    targetX = e.clientX;
    targetY = e.clientY;
    img.style.opacity = 1;
  }, {passive:true});

  // Hide when leaving window
  window.addEventListener('mouseleave', ()=>{
    targetX = -9999; targetY = -9999;
    img.style.opacity = 0.0;
  });

  // Hide on touch
  window.addEventListener('touchstart', ()=>{ img.style.opacity = 0.0; }, {passive:true});
  window.addEventListener('touchmove',  ()=>{ img.style.opacity = 0.0; }, {passive:true});
  window.addEventListener('touchend',   ()=>{ img.style.opacity = 0.0; }, {passive:true});

  function tick(){
    // Lerp towards target
    curX += (targetX - curX) * ease;
    curY += (targetY - curY) * ease;
    img.style.transform = `translate(${curX}px, ${curY}px) translate(-50%, -50%)`;
    requestAnimationFrame(tick);
  }
  tick();
})();


