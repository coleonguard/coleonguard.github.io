// The point cloud and cutaway share world coordinates. Heights are relative
// to the original grade, with the exposed soil face toward the viewer.
import {gold} from './accent.js';
import {random,clamp,smooth,TAU} from './forms.js';
const {sin,cos,sqrt,abs}=Math;
const W=1.23,D=.72,origin=.135,depth=.205,base=.69,rise=.324,port=.56;
const strata=(x,z)=>.016*sin(6*(x-z))+.009*sin(16*(x-z));

// The road and the two crawler pads stay at their original elevation.
// Taper the soil at the shoulders, keeping a flat pad under each foundation.
const road=.148;
export function pad(x,z){
  const u=abs(x),apron=smooth((z-.03)/.36);
  return smooth((u-road)/.188)*(1-smooth((u-.908+apron*.248)/(.272-.128*apron)));
}

export function cycle(t){
  const time=t%9.6;
  const ramp=(a,b)=>smooth((time-a)/(b-a));
  const reset=ramp(7.45,9.54);
  const west=rise*ramp(2.06,5.74)*(1-reset);
  const east=.186*ramp(2.99,6.54)*(1-reset);
  return {
    time,west,east,
    extension:ramp(.74,1.66)-ramp(6.61,7.42),
    flow:ramp(1.42,1.65)-ramp(5.98,6.35),
    spread:ramp(1.84,3.66),
    layer:1-ramp(7.24,8.92)
  };
}

export function terrain(n){
  const rand=random(9848),points=new Float32Array(4*n);
  let count=0;
  function add(x,y,z,b){
    const i=4*count++;
    points[i]=x;points[i+1]=origin-y;points[i+2]=z;points[i+3]=b;
  }
  function line(a,b,light=1){
    const steps=Math.ceil(Math.hypot(...b.map((v,i)=>v-a[i]))*n*.00156);
    for(let j=0;j<steps;j++)add(...a.map((v,i)=>v+(b[i]-v)*j/steps),light*(.26+.88*rand()));
  }
  function outline(list,light){
    list.forEach((v,i)=>line(v,list[(i+1)%list.length],light));
  }
  function cottage(x,z,w,d,h,roof){
    const front=z+d,back=z-d,peak=h+roof;
    const wall=(a,b)=>[x+a,b,front];
    const slope=a=>peak-abs(a)*roof/w;
    // Gable, front and side eaves, roof seam and flue.
    outline([wall(-w,0),wall(w,0),wall(w,h),wall(0,peak),wall(-w,h)],1.38);
    outline([wall(-w,0),[x-w,0,back],[x-w,h,back],wall(-w,h)],.87);
    const lip=w+.026;
    for(const a of [-lip,0,lip])
      line([x+a,slope(a),back-.024],[x+a,slope(a),front+.03],1.44);
    for(const side of [-1,1]){
      line([x+side*lip,slope(lip),front+.03],[x,peak,front+.03],1.3);
      line([x+side*lip,slope(lip),back-.024],[x,peak,back-.024],.76);
    }
    for(const a of [-.17,-.09]){
      line([x+a,slope(a),back+.12],[x+a,peak+.05,back+.12],1.08);
    }
    outline([-.17,-.09,-.09,-.17].map((a,i)=>[x+a,peak+.05,back+(i<2?.12:.04)]),1.25);
    function pane(a,b,width,height,side=false,door=false){
      const pt=(u,v)=>side?[x-w,b+height*v,z+a+u*width]:wall(a+u*width,b+v*height);
      outline([pt(0,0),pt(1,0),pt(1,1),pt(0,1)],1.28);
      if(!door){line(pt(.5,0),pt(.5,1),.74);line(pt(0,.52),pt(1,.52),.74)}
      else line(pt(0,.78),pt(1,.78),.85);
      for(let i=0;i<width*height*n*.086;i++)add(...pt(rand(),rand()),rand()*.49);
    }
    pane(-.052,0,.104,.204,false,true);
    for(const sign of [-1,1])pane(sign*w*.62-.055,.083,.11,.115);
    for(const a of [-.18,.06])pane(a,.082,.11,.12,true);
    if(h>.375){
      for(const sign of [-1,1])pane(sign*w*.55-.05,.265,.10,.107);
      for(const a of [-.18,.06])pane(a,.265,.11,.107,true);
    }
    pane(-.034,h+.023,.068,.065);
    for(let j=0;j<n*.119;j++){
      const a=(rand()*2-1)*lip,b=back+rand()*2*d;
      if(j%2===0){
        const u=j%8?a:Math.round(a*36)/36;
        add(x+u,slope(u),b,(u<0?.89:.32)*(.26+rand()));
      }else if(j%4===1)add(x-w,h*rand(),b,.11+rand()*.22);
      else add(x+a*w/lip,rand()*slope(a*w/lip),front,.16+rand()*.31);
    }
  }
  cottage(-.618,-.362,.25,.262,.414,.202);
  cottage(.618,-.329,.252,.278,.32,.222);
  const buildings=count;
  // Two edges, painted shoulders and a broken centerline in the point cloud.
  for(const side of [-1,1]){
    for(const x of [road,road-.029])line([side*x,0,-D],[side*x,0,D],x===road?.82:1.36);
  }
  for(let z=-D+.03;z<D-.05;z+=.175){
    for(const x of [-.004,.004])line([x,.003,z],[x,.003,z+.087],1.56);
  }
  // A sparse survey grid leaves clear silhouettes around the two machines.
  const surfaceEnd=count+Math.floor(n*.155);
  while(count<surfaceEnd){
    let x=W*(rand()*2-1),z=D*(rand()*2-1);
    if(count%2)x=Math.round(x*18)/18;else z=Math.round(z*18)/18;
    add(x,0,z,abs(x)<road?.025:.08+rand()*.235);
  }
  const capEnd=Math.floor(n*.71);
  function soil(cap){
    const left=rand()<.25;
    const x=left?-W:W*(2*rand()-1),z=left?D*(2*rand()-1):D;
    const a=strata(x,z),v=rand(),band=rand()<.34;
    const u=band?Math.round(v*12)/12:v;
    const y=cap?u*(depth+a):depth+a+(base-depth-a)*u;
    add(x,-y,z,(band?.28:.145)*(.39+rand())*(cap?1.08:.81));
  }
  while(count<capEnd)soil(true);
  const moving=count,lowerEnd=Math.floor(n*.901);
  while(count<lowerEnd)soil(false);
  const filling=count;
  while(count<n){
    const x=(rand()<.5?-1:1)*(.15+rand()*.65),z=D;
    add(x,-depth-strata(x,z),z,(rand()*.52+.04)*pad(x,z));
  }
  const original=points.slice(),weight=new Float32Array(n);
  for(let k=0;k<n;k++){
    const x=points[4*k],z=points[4*k+2];
    // Buildings remain rigid even where a roof overhangs the edge of a lot.
    weight[k]=k<buildings?1:pad(x,z)*(k>=filling?rand():1);
  }
  function model(t){
    const {west,east,layer}=cycle(t);
    for(let k=0;k<moving;k++){
      const i=k*4;
      points[i+1]=original[i+1]-weight[k]*(points[i]<0?west:east);
    }
    for(let k=filling;k<n;k++){
      const i=k*4,lift=points[i]<0?west:east;
      points[i+1]=original[i+1]-weight[k]*lift;
      points[i+3]=original[i+3]*lift/rise*(.57+.43*layer);
    }
    return points;
  }
  model.draw=(ctx,r,t,_small,m)=>drawSection(ctx,r,cycle(t),m);
  return model;
}

// Project technical linework through exactly the same camera as the grains.
function drawSection(c,r,s,m){
  const {time,west,east,extension,flow,spread,layer}=s;
  const height=(x,z=D)=>pad(x,z)*(x<0?west:east);
  const p=(x,h,z=D)=>[(x*m[0]+z*m[2])*r,(x*m[3]+(origin-h)*m[4]+z*m[5])*r];
  const white='222,233,251',ink='#090b0e';
  const tint=(a,tone=white)=>'rgba('+tone+','+a+')';
  const width=clamp(r/213,.68,1.24);
  function path(pts,a=1,w=1,fill=null,tone=white){
    c.beginPath();c.moveTo(...pts[0]);
    for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);
    if(fill){c.closePath();c.fillStyle=fill;c.fill()}
    c.strokeStyle=tint(a*.53,tone);c.lineWidth=width*w*.84;c.stroke();
  }
  function disc([x,y],radius,a=1,fill=ink,tone=white){
    c.beginPath();c.arc(x,y,radius,0,TAU);c.fillStyle=fill;c.fill();
    if(a){c.strokeStyle=tint(a*.65,tone);c.lineWidth=width*.86;c.stroke()}
  }
  function beacon([x,y],radius,a=1){
    const halo=c.createRadialGradient(x,y,0,x,y,radius);
    halo.addColorStop(0,tint(a,gold));halo.addColorStop(.24,tint(a*.38,gold));halo.addColorStop(1,tint(0,gold));
    c.fillStyle=halo;c.fillRect(x-radius,y-radius,2*radius,2*radius);
    disc([x,y],1.5*width,0,tint(a,'255,239,207'));
  }
  c.lineJoin=c.lineCap='round';
  // A faint datum crosses the unmoving road, between two independent lifts.
  const seam=x=>height(x)-depth-strata(x,D);
  const opening=x=>smooth((spread-.83*abs(abs(x)-port)/.46)/.17)*pad(x,D);
  const gap=x=>height(x)+.012*opening(x)*layer;
  const profile=Array.from({length:161},(_,i)=>p(W*(i/80-1),height(W*(i/80-1))));
  path(profile,.87,.94);
  path([p(-W,0,-D),p(-W,0),p(-W,-base),p(W,-base),p(W,0)],.46,.85);
  path([p(-W,0,-D),p(-W,-base,-D),p(-W,-base)],.35);
  c.setLineDash([3*width,5*width]);
  path([p(-W,0),p(W,0)],.7,.98);
  c.setLineDash([]);
  for(const side of [-1,1]){
    const top=[],bottom=[];
    for(let i=0;i<=86;i++){
      const x=side*(road+.666*i/86);
      top.push(p(x,seam(x)));bottom.push(p(x,seam(x)-gap(x)));
    }
    path([...top,...bottom.reverse()],.19*layer,.76,tint(.065*layer,gold),gold);
    // Short ticks compare each raised foundation to the original surface.
    const x=side*.354,h=height(x);
    if(h>.005){
      const a=clamp(h/.08);
      c.setLineDash([1,3]);
      path([p(x,0),p(x,h)],a,.9);
      c.setLineDash([]);
      for(const v of [0,h])path([p(x-.028,v),p(x+.028,v)],a,1.12);
      disc(p(x,h),1.55*width,0,tint(.84*a));
    }
  }
  const rnd=random(713),pump=Math.min(time,6.35);

  for(let i=0;i<1050;i++){
    const sign=i%2?1:-1,dir=i%4<2?-1:1;
    const u=(rnd()+pump*(.22+.23*rnd()))%1;
    const x=sign*(port+dir*(dir===1?.247:port-road)*u);
    const v=.5+(rnd()-.5)*(.17+.82*Math.sqrt(u))+.044*sin(pump*3+u*19);
    const a=(.17+.7*rnd())*layer*opening(x)*(.4+.6*flow);
    if(a<.06)continue;
    const [X,Y]=p(x,seam(x)-v*gap(x));
    c.fillStyle=tint(a,i%7?gold:white);c.fillRect(X,Y,width*1.55,width*1.09);
  }
  for(const side of [-1,1]){
    const inlet=side*port,grade=height(inlet);
    const tip=grade+.032-extension*(depth+.032+strata(inlet,D)+.49*gap(inlet));
    const wrist=.352-extension*.15+grade*.64;
    // A telescoping lance is visible through the cut face of the soil.
    const pipe=(dx,h)=>p(inlet+dx,h);
    const end=pipe(0,tip);
    path([pipe(-.021,wrist),pipe(-.021,tip),pipe(.021,tip),pipe(.021,wrist)],.86,1,ink);
    if(extension>.14){
      path([pipe(-.039,grade),pipe(.039,grade)],1,2);
      path([pipe(-.026,tip),pipe(.026,tip)],.82,1.6);
    }
    // Crawler tracks, pump housing and two rigid links. Solve the elbow
    // position from the shoulder and wrist as the lance is lowered.
    const robot=(x,h,z=D)=>p(side*x,h,z);
    const track=(x,h)=>robot(x,h,D-.06);
    function panel(x0,x1,y0,y1,z,d,brightness){
      const a=robot(x0,y0,z),b=robot(x1,y0,z),f=robot(x0,y1,z),g=robot(x1,y1,z);
      const u=robot(x0,y1,z-d),v=robot(x1,y1,z-d);
      path([f,g,v,u],.95,1,'#2b3037');
      path([a,b,g,f],.9,1,ink);
      const near=side>0?x0:x1;
      path([robot(near,y0,z),robot(near,y0,z-d),robot(near,y1,z-d),robot(near,y1,z)],.65,.88,'#1c2026');
      for(let i=0;i<160;i++){
        const [x,y]=robot(x0+rnd()*(x1-x0),y0+rnd()*(y1-y0),z);
        c.fillStyle=tint(rnd()*brightness);c.fillRect(x,y,width,width);
      }
    }
    const tracks=[];
    for(let j=0;j<=32;j++){
      const a=TAU*j/32;
      tracks.push(track(.967+(j>8&&j<=24?-.129:.129)+.052*cos(a),.062+.052*sin(a)));
    }
    const backTrack=tracks.map(([x,y])=>[x-.175*m[2]*r,y-.175*m[5]*r]);
    path(backTrack,.57,1.1,ink);
    for(let j=0;j<tracks.length;j+=2)path([tracks[j],backTrack[j]],.43,.88);
    path(tracks,.88,1.25,ink);
    for(let j=0;j<5;j++){
      const hub=track(.835+j*.066,.062);
      disc(hub,.031*r,.68,'#14191f');disc(hub,.009*r,0,tint(.62));
    }
    panel(.823,1.115,.112,.191,D-.085,.175,.53);
    panel(.88,1.012,.194,.236,D-.109,.11,.65);
    for(let j=0;j<4;j++)path([robot(1.02+.02*j,.131,D-.085),robot(1.024+.02*j,.17,D-.085)],.84,.86);
    const sx=.945,sy=.244,sz=D-.125;
    const dx=port-sx,dy=wrist-sy,dz=D-sz;
    const horizontal=Math.hypot(dx,dz),length=Math.hypot(horizontal,dy);
    const a=(.303**2-.345**2+length**2)/(2*length);
    const b=sqrt(.303**2-a*a);
    const u=(a-b*dy/horizontal)/length;
    const shoulder=robot(sx,sy,sz),elbow=robot(sx+dx*u,sy+(dy*a+horizontal*b)/length,sz+u*dz);
    const head=robot(port,wrist);
    const hose=[robot(1.065,.203,D-.168),robot(1.024,.308,D-.14),
      [elbow[0]+side*.035*r,elbow[1]-.058*r],[elbow[0]-side*.047*r,elbow[1]-.054*r],
      [head[0],head[1]-.071*r],head];
    path(hose,.66,2.45);path(hose,1,1.18,null,'15,18,22');
    function link(a,b){
      const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy);
      function pt(t,v){return [a[0]+dx*t-dy*r*v/d,a[1]+dy*t+dx*r*v/d]}
      path([pt(0,-.036),pt(.86,-.027),pt(1,.025),pt(0,.036)],.9,1.07,'#171c22');
      path([pt(.09,-.022),pt(.84,-.016)],.74,1.15);
      path([pt(.2,.01),pt(.82,.01)],.57,.86);
      for(let i=0;i<52;i++){
        const [x,y]=pt(rnd(),(rnd()-.5)*.047);
        c.fillStyle=tint(.44*rnd());c.fillRect(x,y,width,width);
      }
    }
    link(shoulder,elbow);link(elbow,head);
    for(const q of [shoulder,elbow,head]){
      disc(q,.043*r,1,'#0d1015');disc(q,.026*r,.74,'#2a323a');disc(q,.01*r,0,tint(.61));
    }
    // Material moves along the supply hose, down the pipe and into the lens.
    if(flow>0){
      let next=(time*1.8%1)*r*.19;
      for(let i=1;i<hose.length;i++){
        const from=hose[i-1],to=hose[i];
        const length=Math.hypot(to[0]-from[0],to[1]-from[1]);
        while(next<length){
          disc(from.map((x,j)=>x+next/length*(to[j]-x)),width*1.39,0,tint(flow,gold));
          next+=r*.19;
        }
        next-=length;
      }
      for(let j=0;j<18;j++){
        const u=(time*.93+j/18)%1;
        if(u>(time-1.44)*2.35)continue;
        const q=pipe(.006*sin(j*13),wrist-(wrist-tip)*u);
        disc(q,width*(j%4?.95:1.45),0,tint(flow,j%4?gold:white));
      }
      beacon(end,.111*r,flow*clamp((time-1.84)*7));
    }
  }
}
