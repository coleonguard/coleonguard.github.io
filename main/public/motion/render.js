import {Repulsion} from './repulsion.js';
import {signal} from './accent.js';
import {buildForm,clamp,smooth,random,TAU} from './forms.js';
const {sin,cos,abs,PI,round,floor,sqrt,pow,max,min}=Math;
const models=[
  'Illustration of Earth and satellite orbits',
  'People take turns speaking, with animated speech bubbles and light traveling along their connections.',
  'Two tracked robots pump wood slurry through vertical pipes. The two house lots rise by different amounts while the road between them stays level.',
  'A walking humanoid with a prosthetic hand and leg illustrating grasp control, gait estimation and whole-body balance.'
];
const cache=new Map();
function shape(id,n){
  const key=id+':'+n;
  if(!cache.has(key))cache.set(key,buildForm[id](n));
  return cache.get(key);
}
function view(id,t){
  if(id===0)return [1.54+t*TAU/100,.31+.036*cos(.13*t),-.23];
  if(id===2)return [.23,.41,0];
  return [0,0,0];
}
// Orthographic camera, right handed with positive Z toward the viewer and Y down.
function orient([a,b,c]){
  let sa=sin(a),ca=cos(a),sb=sin(b),cb=cos(b),sc=sin(c),cc=cos(c);
  return [ca*cc+sa*sb*sc,-cb*sc,sa*cc-ca*sb*sc,
          ca*sc-sa*sb*cc,cb*cc,sa*sc+ca*sb*cc,
          -sa*cb,-sb,ca*cb];
}
function project(P,id,M,out){
  const [a,b,c,d,e,f,g,h,j]=M;
  if(id===1||id===3){out.set(P);return}
  for(let k=0;k<P.length;k+=4){
    let x=P[k],y=P[k+1],z=P[k+2],bri=P[k+3];
    const X=x*a+y*b+z*c,Y=x*d+y*e+z*f,Z=x*g+y*h+z*j;
    if(id===0){
      const sun=-.59*X-.68*Y+.34*Z;
      bri=Z<-.01?0:bri*(.33+1.35*clamp(sun+.14)+.28*(1-Z));
    }else if(id===2){
      bri*=clamp(.90+.56*Z-.45*Y,.24,1.7);
    }
    out[k]=X;out[k+1]=Y;out[k+2]=Z;out[k+3]=bri;
  }
}
// Sample the same projection as the first live frame for the inline preview.
export function openingPoints(count){
  const out=new Float32Array(count*4);
  project(buildForm[0](count)(0),0,orient(view(0,0)),out);
  return out;
}

// Ease in from a shallow drift around the actual tracks. The seed changes
// the arrival time slightly, so the continents resolve grain by grain.
export function formGlobe(out,spray,progress){
  if(progress>=1)return;
  for(let k=0;k<out.length;k+=4){
    const u=smooth((progress-.18*spray[k+2])/.82);
    const drift=(1-u)**2;
    const x=out[k],y=out[k+1];
    out[k]+=drift*(.112*spray[k]+.075*y);
    out[k+1]+=drift*(.112*spray[k+1]-.075*x);
    out[k+3]*=u;
  }
}
// Bypass per-point Canvas API calls. Splat sub-pixel samples into an
// additive intensity buffer and tone-map with a filmic shoulder.
class Grain {
  constructor(canvas){
    this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:true});
    this.lookup=new Uint32Array(4096);
    for(let k=0;k<4096;k++){
      const v=1-Math.exp(-k/235),a=round(255*v);
      this.lookup[k]=((a<<24)|(255<<16)|((237+floor(v*17))<<8)|(225+floor(29*v)))>>>0;
    }
  }
  resize(size){
    if(size===this.size)return;
    this.size=size;this.canvas.width=this.canvas.height=size;
    this.img=this.ctx.createImageData(size,size);
    this.pixels=new Uint32Array(this.img.data.buffer);
    this.intensity=new Uint16Array(size*size);
  }
  draw(points,R,light,kind,pin=false){
    const W=this.size,off=W*.5,buffer=this.intensity,lut=this.lookup,col=this.pixels;
    buffer.fill(0);
    const weight=light*min(2.7,R*R/86500+.21);
    const dot=pin?.125:min(.23,max(.04,(R-245)/1260));
    for(let k=0;k<points.length;k+=4){
      let A=points[k+3]*weight;
      if(A<2)continue;
      const x=off+R*points[k],y=off+R*points[k+1],u=x|0,v=y|0;
      if(u<2||u>=W-2||v<2||v>=W-2)continue;
      const s=v*W+u,fx=x-u,fy=y-v;
      const ax=A*fx,ay=A*fy,axy=ax*fy;
      buffer[s]+=A-ax-ay+axy;
      buffer[s+1]+=ax-axy;
      buffer[s+W]+=ay-axy;
      buffer[s+W+1]+=axy;
      if(A>125){
        const p=s+round(fx)+round(fy)*W,spill=A*dot;
        buffer[p-W]+=spill;buffer[p+W]+=spill;
        buffer[p-1]+=spill;buffer[p+1]+=spill;
      }
    }
    for(let s=0;s<col.length;s++)col[s]=lut[min(4095,buffer[s])];
    this.ctx.putImageData(this.img,0,0);
  }
}
const cWhite='246,249,255';
function glow(ctx,x,y,r,level,tone=cWhite){
  if(r<=0)return;
  const grad=ctx.createRadialGradient(x,y,0,x,y,r);
  grad.addColorStop(0,'rgba('+tone+','+level+')');
  grad.addColorStop(.14,'rgba('+tone+','+level*.53+')');
  grad.addColorStop(.45,'rgba('+tone+','+level*.125+')');
  grad.addColorStop(1,'rgba('+tone+',0)');
  ctx.fillStyle=grad;ctx.fillRect(x-r,y-r,r*2,r*2);
}
function path(ctx,x,y,r){
  ctx.beginPath();ctx.arc(x,y,r,0,TAU)
}
function cross(ctx,x,y,size,opacity){
  ctx.lineWidth=.75;ctx.strokeStyle='rgba(232,238,255,'+opacity+')';
  ctx.beginPath();ctx.moveTo(x-size,y);ctx.lineTo(x+size,y);ctx.moveTo(x,y-size);ctx.lineTo(x,y+size);ctx.stroke();
}
function flare(ctx,x,y,r,bright=1,rays=false){
  glow(ctx,x,y,r*9,.48*bright);
  glow(ctx,x,y,r*3,.88*bright);
  ctx.fillStyle='rgba(255,255,255,'+bright+')';path(ctx,x,y,r);ctx.fill();
  if(rays){
    ctx.save();ctx.translate(x,y);ctx.rotate(-.19);
    for(let i=0;i<4;i++){
      const end=r*(i%2?4.1:7.8);
      let g=ctx.createLinearGradient(0,0,end,0);
      g.addColorStop(0,'rgba(255,255,255,'+bright+')');
      g.addColorStop(1,'rgba(255,255,255,0)');
      ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,-.9);ctx.lineTo(end,0);ctx.lineTo(0,.9);ctx.fill();
      ctx.rotate(PI/2);
    }ctx.restore();
  }
}
function setCanvas(el,w,h,d){
  el.width=round(w*d);el.height=round(h*d);
  const ctx=el.getContext('2d');
  ctx.setTransform(d,0,0,d,0,0);return ctx;
}
function sky(el,d){
  const w=el.clientWidth,h=el.clientHeight,ctx=setCanvas(el,w,h,min(1.15,d)),rnd=random(155);
  glow(ctx,w*.661,h*.48,h*.72,.19,'87,100,118');
  for(let i=0;i<w*h*.00133;i++){
    let x=rnd()*w,y=rnd()*h,amp=rnd()**3;
    let light=clamp((x/w-.095)*1.95,.035,1)*clamp(5*y/h-.15)*clamp((1-y/h)*5-.46);
    if(i%65===12){
      cross(ctx,x,y,2+rnd()*2,light*.48);
    }else if(i%39===1)flare(ctx,x,y,rnd()*.6+.38,light*.9);
    else{
      ctx.fillStyle='rgba(228,235,247,'+light*(.1+amp*.6)+')';
      let l=.47+rnd()*.92;
      ctx.fillRect(x,y,l,l);
    }
  }
}
const paths=[
  // radius, orbital inclination projected onto the image, roll, phase, speed, intensity
  [1.605,.275,-.421,2.53,.134,.89],
  [1.461,.366,.425,-.41,.111,.66],
  [1.284,.438,1.973,2.72,.168,.68],
  [1.217,.688,-2.01,1.54,.146,.52],
  [1.135,.626,-.27,4.5,.205,.32],
  [1.65,.212,-.47,1.6,.115,.21],
  [1.338,.32,2.02,.20,.165,.26],
  [1.51,.324,.41,3.12,.104,.18]
];
function orbitPoint(q,r,co,si,flat){
  let x=r*cos(q),y=r*flat*sin(q);
  return [co*x-si*y,si*x+co*y,sin(q)];
}
function trails(ctx,R,time,turn,tip,mini=false,accent=0){
  const trailColor=signal(.8*accent);
  const rnd=random(285),s=clamp(R/250,.67,1.46);
  const count=mini?3:paths.length;
  for(let i=0;i<count;i++){
    const [r,ratio,angle,offset,speed,light]=paths[i];
    const roll=angle+turn*.21+sin(time*.053+i)*.031;
    const co=cos(roll),si=sin(roll),flat=ratio+.12*sin(tip*1.6+i*.81);
    const length=R*r,phase=offset+time*speed;
    const pos=q=>orbitPoint(q,length,co,si,flat);
    const visible=(x,y,z)=>z>=0||x*x+y*y>=R*R;
    ctx.lineWidth=mini?1.5:i===0?.94:i<4?.76:.57;
    const gradient=ctx.createLinearGradient(-co*length,-si*length,co*length,si*length);
    for(let j=0;j<=4;j++){
      const alpha=light*([.86,.28,.67,.32,.95][j]);
      gradient.addColorStop(j/4,'rgba('+(i<2?'221,234,255':'220,229,244')+','+alpha+')');
    }
    ctx.strokeStyle=gradient;ctx.beginPath();let drawing=false;
    const segments=mini?110:340;
    for(let j=0;j<=segments;j++){
      const [x,y,z]=pos(TAU*j/segments);
      if(visible(x,y,z)){
        if(!drawing)ctx.moveTo(x,y);else ctx.lineTo(x,y);
        drawing=true;
      }else drawing=false;
    }ctx.stroke();
    if(i<5&&!mini){
      // Faint orbital dust and selected ticks are intentionally irregular.
      for(let j=0;j<530;j++){
        const phaseOffset=rnd()*TAU,dev=(rnd()-.5)*(rnd()**2)*R*.072;
        const [x,y,z]=orbitPoint(phaseOffset+time*speed*.05,length+dev,co,si,flat);
        const l=.22+rnd(),bright=rnd()*.65*light;
        if(!visible(x,y,z))continue;
        ctx.fillStyle='rgba(221,234,255,'+bright+')';
        ctx.fillRect(x+si*dev,y+co*dev,l,l);
      }
    }
    if(i>=5)continue;
    for(let j=0;j<(mini?1:3);j++){
      const q=phase+[0,2.83,4.67][j], [x,y,z]=pos(q);
      if(!visible(x,y,z))continue;
      const main=(j===0&&i<4)||(j===1&&i===0);
      if(!mini&&main){
        const tail=.22;
        for(let k=0;k<14;k++){
          const [ax,ay,az]=pos(q-tail*k/14),[bx,by]=pos(q-tail*(k+1)/14);
          if(!visible(ax,ay,az))break;
          ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(bx,by);ctx.strokeStyle='rgba('+trailColor+','+(1-k/14)*(.75-.16*accent)+')';
          ctx.lineWidth=1.15-.12*accent;ctx.stroke();
        }
      }
      flare(ctx,x,y,mini?3.4:main?s*(i===0?3.0:2.41):s*1.27,main?1:.84,!mini&&main&&i<3);
    }
  }
}

function atmosphere(ctx,r){
  let rim=ctx.createRadialGradient(0,0,r*.69,0,0,r*1.24);
  for(let [u,a] of [[0,0],[.42,.03],[.52,.09],[.56,.28],[.57,.15],[.62,.05],[.8,.012],[1,0]]){
    rim.addColorStop(u,'rgba(190,209,238,'+a+')');
  }
  ctx.fillStyle=rim;ctx.fillRect(-1.25*r,-1.25*r,2.5*r,2.5*r);
  const glowSide=ctx.createLinearGradient(-.76*r,-.78*r,.76*r,.78*r);
  glowSide.addColorStop(0,'rgba(255,255,255,.99)');glowSide.addColorStop(.57,'rgba(215,226,242,.35)');glowSide.addColorStop(1,'rgba(184,192,216,.045)');
  path(ctx,0,0,r);ctx.lineWidth=.94;ctx.strokeStyle=glowSide;
  ctx.shadowColor='#dcecff';ctx.shadowBlur=10;ctx.stroke();ctx.shadowBlur=0;
  glow(ctx,-.51*r,-.85*r,.95*r,.1);
  const rnd=random(4859);
  for(let j=0;j<3800;j++){
    const h=rnd()*TAU,dist=(rnd()**3)*.123;
    const x=cos(h)*(1+dist)*r,y=sin(h)*(1+dist)*r;
    const v=1-.72*(cos(h)+sin(h)),op=rnd()*.48*v;
    ctx.fillStyle='rgba(231,239,255,'+clamp(op)+')';
    const d=rnd()*.8+.4;ctx.fillRect(x,y,d,d);
  }
}
function lightLevel(id){
  return [430,269,323,246][id];
}
// The original mark is a fan of 18 elliptical tracks. Each grain keeps
// its own track and phase, including the few outliers in the halo.
function signature(canvas){
  const output=canvas.getContext('2d'),rand=random(39485);
  const grain=new Grain(document.createElement('canvas'));
  grain.resize(600);
  const bands=18,count=2100,points=new Float32Array(bands*count*4);
  const seeds=new Float32Array(points.length);
  const field=new Repulsion(bands*count),scale=234;
  for(let i=0;i<points.length;i+=4){
    const a=rand()*TAU,noise=pow(rand(),12)*.17;
    const radius=1+noise*(rand()-.5);
    seeds[i]=cos(a)*radius;
    seeds[i+1]=sin(a)*radius;
    seeds[i+2]=.29+.04*(rand()-.5)+noise*(rand()-.5);
    seeds[i+3]=.038+.49*rand();
  }
  function draw(t,dt=0){
    let k=0;
    for(let band=0;band<bands;band++){
      const u=band/bands,phase=t*.69-u*4.2;
      const angle=u*PI*.69-1.42+.21*sin(phase)+.1*sin(.36*t);
      const ca=cos(angle),sa=sin(angle),length=.99+.025*sin(phase+.8);
      const offset=t*(.43+.16*u),co=cos(offset),so=sin(offset);
      const depth=1+.25*cos(phase*1.35);
      const ray=t*1.05-u*5,rx=cos(ray),ry=sin(ray);
      for(let j=0;j<count;j++,k+=4){
        const x=seeds[k]*co-seeds[k+1]*so,y=seeds[k]*so+seeds[k+1]*co;
        const a=x*length,b=y*seeds[k+2]*depth;
        points[k]=a*ca-b*sa;points[k+1]=a*sa+b*ca;
        const light=max(0,x*rx+y*ry);
        points[k+3]=seeds[k+3]*(.83+.28*y+1.8*light**12);
      }
    }
    field.apply(points,dt);
    grain.draw(points,scale,575,3);
    output.clearRect(0,0,800,600);
    output.drawImage(grain.canvas,100,0);
  }
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let visible=false,frame=0,elapsed=0,last=0;
  canvas.addEventListener('pointermove',e=>{
    if(reduced.matches||e.pointerType==='touch')return;
    const rect=canvas.getBoundingClientRect();
    const x=((e.clientX-rect.left)/rect.width-.5)*canvas.width/scale;
    const y=((e.clientY-rect.top)/rect.height-.5)*canvas.height/scale;
    field.move(x,y);
  });
  const release=()=>field.leave();
  canvas.addEventListener('pointerleave',release);
  canvas.addEventListener('pointercancel',release);
  window.addEventListener('blur',release);
  window.addEventListener('scroll',release,{passive:true});
  window.addEventListener('resize',release);
  function advance(now){
    if(!last||now-last>=1000/30-1){
      const dt=last?(now-last)*.001:0;
      elapsed+=dt;
      last=now;draw(elapsed,dt);
    }
    frame=requestAnimationFrame(advance);
  }
  function sync(){
    cancelAnimationFrame(frame);last=0;field.reset();
    if(visible&&!document.hidden){
      if(reduced.matches)draw(elapsed);
      else frame=requestAnimationFrame(advance);
    }
  }
  reduced.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;sync();
  },{rootMargin:'80px'}).observe(canvas);
}
export class Studio{
  constructor(reduced){
    this.el=document.getElementById('model');
    this.n=matchMedia('(max-width:700px)').matches?41000:79000;
    this.grain=new Grain(document.getElementById('matter'));
    this.optics=document.getElementById('optics');
    this.frame=new Float32Array(this.n*4);
    this.src=this.frame.slice();this.spray=this.frame.slice();
    const rand=random(4220);
    for(let i=0;i<this.n;i++){
      let theta=rand()*TAU,r=.28+rand()**1.5*1.15;
      this.spray[4*i]=r*cos(theta);this.spray[4*i+1]=r*sin(theta);
      this.spray[4*i+2]=rand();this.spray[4*i+3]=rand();
    }
    this.id=0;this.t=0;this.from=0;this.mix=1;
    this.orbitAccent=0;this.orbitTarget=0;
    
    this.paused=reduced;this.reduce=reduced;
    this.opening=reduced||!['','#home'].includes(location.hash)?1:0;
    this.last=0;this.visible=true;this.dirty=true;
    this.sculpt=shape(this.id,this.n);
    this.resize();
    this.ro=new ResizeObserver(()=>this.resize());
    this.ro.observe(this.el);
    this.io=new IntersectionObserver(entries=>this.setVisible(entries.at(-1).isIntersecting));
    this.io.observe(this.el);
    const resume=()=>this.setVisible(this.visible);
    document.addEventListener('visibilitychange',resume);
    window.addEventListener('pageshow',resume);
    this.update(0);
    this.el.parentElement.classList.add('rendered');
    this.request();
    signature(document.getElementById('signature'));

  }
  resize(){
    const w=this.el.clientWidth,h=this.el.clientHeight;
    const mobile=w<=820&&window.innerWidth<=820;
    let d=min(devicePixelRatio||1,2);
    if(this.w===w&&this.h===h&&this.dpr===d)return;
    this.w=w;this.h=h;this.dpr=d;
    this.ctx=setCanvas(this.optics,w,h,max(1.3,d));
    this.x=w*.5;this.y=h*.49;
    this.r=min(w*.301,h*.365);
    const size=round(this.r*3.385);
    this.res=min(mobile?2.1:1.85,max(mobile?1.85:1.45,d),1250/size);
    this.grain.resize(round(size*this.res));
    sky(document.getElementById('sky'),d);
    this.atmo=document.createElement('canvas');
    const r=this.r*1.27;
    let temp=setCanvas(this.atmo,r*2,r*2,min(800/r,max(d,1.25)));
    temp.translate(r,r);atmosphere(temp,this.r);
    this.dirty=true;this.request();
  }
  setReduced(value){
    if(value)this.opening=1;
    this.reduce=this.paused=value;
    this.dirty=true;this.request();
  }
  set(id,instant=false,starshield=false){
    if(id!==0&&this.opening<1){
      this.opening=1;
      this.el.parentElement.classList.add('interacted');
    }
    // Home and SpaceX share one rotating model. Only transition the trails.
    if(id===0){
      this.orbitTarget=starshield?1:0;
      if(this.paused||instant||this.id!==0)this.orbitAccent=this.orbitTarget;
      if(this.id===0){this.dirty=true;this.request();return}
    }
    if(this.id===id)return;
    this.src.set(this.frame);
    this.from=this.id;this.id=id;this.mix=(this.paused||instant)?1:0;this.started=performance.now();
    this.t=0;
    this.sculpt=shape(id,this.n);
    this.el.setAttribute('aria-label',models[id]);
    this.dirty=true;this.request();
  }
  setVisible(visible){
    this.visible=visible;
    cancelAnimationFrame(this.handle);
    this.handle=0;
    this.last=0;
    this.dirty=true;
    this.request();
  }
  request(){
    if(this.handle||!this.visible||document.hidden)return;
    this.handle=requestAnimationFrame(now=>{
      this.handle=0;
      const dt=this.last?now-this.last:16.67;
      // A fresh loop must draw once before the frame-rate limit applies.
      if(!this.last||dt>=1000/36||this.dirty||this.mix<1){
        this.last=now;this.update(min(.067,dt*.001));
      }
      if(!this.paused||this.mix<1||this.dirty)this.request();
    });
  }
  update(dt){
    const t=this.t+=this.paused?0:dt;
    this.dirty=false;
    const fast=this.paused||this.reduce;
    const camera=view(this.id,t);
    const sceneTime=this.id===2&&fast?5.2:t;
    const P=this.sculpt(sceneTime),M=orient(camera);
    const out=this.frame,src=this.src,F=this.spray;
    project(P,this.id,M,out);
    this.mix=fast||this.mix===1?1:min(1,(performance.now()-this.started)/920);
    if(this.opening<1){
      this.opening=min(1,this.opening+dt/.84);
      formGlobe(out,F,this.opening);
      if(this.opening===1)this.el.dispatchEvent(new Event('globeformed'));
    }
    if(this.mix<1){
      const u=this.mix;
      for(let k=0;k<out.length;k+=4){
        const a=clamp((u-.22*F[k+2])/.78),m=a*a*(3-2*a),q=1-m;
        const size=m*q*2.82;
        out[k]=src[k]*q+out[k]*m+size*(F[k]-.65*src[k+1]);
        out[k+1]=src[k+1]*q+out[k+1]*m+size*(F[k+1]+.65*src[k]);
        out[k+3]=(src[k+3]*q+out[k+3]*m)*(1-size*.73)+.021*size;
      }
    }
    const r=this.r,ctx=this.ctx;
    this.grain.draw(out,r*this.res,(lightLevel(this.from)*(1-this.mix)+lightLevel(this.id)*this.mix)*79000/this.n,this.id);
    ctx.clearRect(0,0,this.w,this.h);
    ctx.save();ctx.translate(this.x,this.y);
    const globeOpacity=this.id===0?smooth((this.mix-.52)*2.1):this.from===0?1-smooth(this.mix*2.7):0;
    if(globeOpacity>0){
      ctx.globalAlpha=globeOpacity*smooth(this.opening*1.65);
      ctx.drawImage(this.atmo,-r*1.27,-r*1.27,r*2.54,r*2.54);

      const step=fast?1:dt*2.2;
      this.orbitAccent+=clamp(this.orbitTarget-this.orbitAccent,-step,step);
      ctx.globalAlpha=globeOpacity*smooth((this.opening-.22)/.78);
      if(ctx.globalAlpha>.005)trails(ctx,r,t,0,0,false,smooth(this.orbitAccent));
    }
    ctx.globalAlpha=1;
    if(this.sculpt.draw && this.mix>.66){
      ctx.globalAlpha=smooth((this.mix-.66)/.34);
      this.sculpt.draw(ctx,r,sceneTime,false,M);
    }
    ctx.restore();
  }
}
