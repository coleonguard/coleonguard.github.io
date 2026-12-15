import {gold,signal as tint} from './accent.js';
// The illustrations are authored in the same projected space as the globe.
import {random,clamp,TAU,smooth} from './forms.js';
const {sin,cos,PI,sqrt,abs,exp,max,min,hypot}=Math;
function line(c,coords,alpha=.45,width=.8,tone='223,236,255'){
  c.lineWidth=width;c.strokeStyle='rgba('+tone+','+alpha+')';
  c.beginPath();c.moveTo(coords[0],coords[1]);
  for(let k=2;k<coords.length;k+=2)c.lineTo(coords[k],coords[k+1]);
  c.stroke();
}
function ring(c,x,y,r,a,start=0,end=TAU,tone='222,235,255'){
  c.strokeStyle='rgba('+tone+','+a+')';c.lineWidth=.8;
  c.beginPath();c.arc(x,y,r,start,end);c.stroke();
}
function glint(c,x,y,r){
  const glow=c.createRadialGradient(x,y,0,x,y,r*6);
  glow.addColorStop(0,'white');glow.addColorStop(.15,'#e8f3ffb5');
  glow.addColorStop(.42,'#b4cefa29');glow.addColorStop(1,'#bedcff00');
  c.fillStyle=glow;c.fillRect(x-6*r,y-6*r,12*r,12*r);
  c.beginPath();c.arc(x,y,r*.81,0,TAU);c.fillStyle='white';c.fill();
}
// Head contours, from crown through brow, nose, lips and chin.
// Each section specifies height, posterior extent, front extent and width.
const skull=[
  [-.91,-.07,-.06,.01],[-.88,-.24,.12,.15],[-.79,-.39,.285,.281],
  [-.66,-.47,.38,.37],[-.49,-.493,.413,.398],[-.37,-.48,.424,.402],
  [-.31,-.46,.396,.396],[-.25,-.45,.393,.38],[-.16,-.41,.416,.378],
  [-.096,-.37,.412,.36],[-.04,-.32,.401,.347],[.006,-.27,.429,.32],
  [.024,-.258,.402,.312],[.052,-.236,.423,.301],[.092,-.212,.382,.281],
  [.157,-.153,.398,.245],[.205,-.024,.36,.192],[.24,.17,.265,.077]
];
function samplePerson(rand,style,facing){
  const a=rand()*TAU,co=cos(a),sn=sin(a),pick=rand();
  let x,y,z,L=.3;
  if(pick<.62){
    y=rand()*1.15-.91;
    let j=1;while(y>skull[j][0])j++;
    const A=skull[j-1],B=skull[j],u=(y-A[0])/(B[0]-A[0]);
    const interp=k=>A[k]+(B[k]-A[k])*u;
    const left=interp(1),right=interp(2);
    x=(left+right+(right-left)*co)/2;
    z=interp(3)*sn;
    const hairline=-.69+.71*(1-co)*.59+.095*cos(a*4+.3);
    const hair=y<hairline;
    const eye=exp(-(((abs(z)-.165)/.088)**2+((y+.294)/.049)**2));
    if(co>.24){
      const nose=clamp(1-abs(y+.129)/(y<-.129?.24:.054))*exp(-((z/.082)**2));
      x+=nose*.147-.054*eye;
      if(style===1&&y>-.07)x-=.028;
    }
    if(hair){
      const fluff=(style===2?.11:style===1?.058:.041)*(.62+rand()*.52+.19*sin(a*16+y*17));
      x+=fluff*co;z+=fluff*sn;y-=fluff*clamp(-y*1.45);
    }
    L=.075+.37*max(0,co)+.125*max(0,-y)+.15*abs(sn);
    if(hair)L*=.47+.28*sin(23*a+9*y);
    if(co>.53)L*=1-.93*eye;
    if(abs(y+.36)<.018&&abs(z)<.285&&co>.6)L*=.36;
    if(co>.93&&abs(y-.023)<.011)L*=.18;
    if(co>.92&&y<-.087&&y>-.28)L*=1.5;
    if(style===0&&y>-.035+.15*co)L*=.68;
    if(abs(sn)<.14)L+=.37;
    if(sn<-.22)L*=.25;
  }else if(pick<.67){
    x=-.106+.078*co+.016*sn;y=-.195+.14*sn;z=.363+rand()*.034;L=.29;
  }else if(pick<.75&&style===1){
    x=-.454+.207*co;y=-.604+.21*sn;z=rand()*.3-.15;L=.27*rand();
  }else if(pick<.82){
    y=.03+rand()*.48;x=-.074+.218*co-.087*y;z=.254*sn;
    L=(.11+.3*max(0,co))*(y>.19?1:.19);
  }else{
    const v=rand();y=.365+.568*v;
    const flare=.24+.6*(1-exp(-4.7*v));
    x=-.12+flare*co*.87;z=flare*sn*1.14;
    L=(.18+.24*max(0,co)+.21*(v<.18?1:0))*((1-v)**1.06);
  }
  // Articulate the mandible about the ear. The upper lip stays with the skull.
  const jaw=pick<.62?smooth((y-.012)/.026)*smooth((x+.18)/.38):0;
  const lip=pick<.62?clamp(1-abs(y-.009)*35)*smooth((x-.25)/.12):0;
  const turn=style===2?.52:.29;
  return [facing*(x*cos(turn)-z*sin(turn)),y,L*(.14+1.13*rand()**2),jaw,lip];
}
const nodes=[
  [-.87,-.632,.355,1,1],[.87,-.632,.365,0,-1],[0,.727,.35,2,1],
  [-1.195,.25,.195,0,1],[1.195,.25,.185,1,-1],
  [-.754,.844,.13,2,1],[.754,.844,.134,0,-1],[0,-1.025,.162,0,-1]
];
const hub=[0,-.112];
// Speech, small head movements and the ellipsis share one turn clock.
export function speech(t,i){
  const beat=(t+.56+6.9-i*2.3)%6.9;
  const talk=smooth(beat/.26)*smooth((2.31-beat)/.35);
  const syllable=.5+.5*sin(beat*21+i+1.14*sin(beat*7+i));
  const jaw=talk*(.02+.19*syllable*(.76+.24*sin(beat*11)));
  return {beat,talk,jaw,nod:.017*sin(2.6*t+i)+talk*.052*sin(beat*5.24)};
}
export function people(n){
  const rand=random(1219),P=new Float32Array(n*4);
  const joints=new Float32Array(n*3),faces=[];
  let k=0;
  for(const [i,[x,y,size,style,facing]] of nodes.entries()){
    const start=k;
    const count=Math.floor(n*[.229,.229,.229,.06,.06,.034,.034,.045][i]);
    for(let j=0;j<count;j++,k+=4){
      const [a,b,l,jaw,lip]=samplePerson(rand,style,facing);
      const q=k/4*3;
      joints[q]=jaw;joints[q+1]=lip;joints[q+2]=smooth((.49-b)/.38);
      P[k]=x+size*a;P[k+1]=y+size*b;P[k+3]=l*(i<3?1.04:.4);
    }
    if(i<3)faces.push({start,end:k,x,y,size,facing});
  }
  // A small cluster at the shared theme, with light moving in from each speaker.
  for(;k<P.length;k+=4){
    const a=TAU*rand(),v=rand()*2-1,r=.124*(.4+.6*rand()**.42);
    P[k]=r*sqrt(1-v*v)*cos(a);P[k+1]=hub[1]+r*v;
    P[k+3]=.055+rand()*.17;
  }
  const rest=P.slice();
  function model(t=0){
    for(let i=0;i<faces.length;i++){
      const {start,end,x,y,size,facing}=faces[i];
      const {jaw,nod,talk}=speech(t,i);
      const dx=x-.085*facing*size,dy=y-.12*size;
      const a=sin(jaw),b=cos(jaw)-1,co=cos(nod)-1,sn=sin(nod);
      for(let j=start;j<end;j+=4){
        const q=j/4*3,weight=joints[q],lip=joints[q+1],head=joints[q+2];
        const u=(rest[j]-dx)*facing,v=rest[j+1]-dy;
        const X=u+weight*(u*b-v*a),Y=v+weight*(u*a+v*b)-lip*jaw*size*.055;
        P[j]=dx+facing*(X+head*(co*X-sn*Y));
        P[j+1]=dy+Y+head*(sn*X+co*Y);
        P[j+3]=rest[j+3]*(1+talk*(.16+.45*lip));
      }
    }
    return P;
  }
  model.draw=(c,r,t,mini=false)=>{
    const [cx,cy]=[0,r*hub[1]];
    const voices=[0,1,2].map(i=>speech(t,i));
    function edge(i,j,offset,weight,signal){
      const a=nodes[i],b=j===-1?[...hub,.145]:nodes[j];
      let x=a[0]*r,y=(a[1]-.12*a[2])*r,X=b[0]*r,Y=(b[1]-.12*b[2])*r;
      const d=hypot(X-x,Y-y),dx=(X-x)/d,dy=(Y-y)/d;
      x+=dx*a[2]*r*.72;y+=dy*a[2]*r*.72;
      X-=dx*b[2]*r*.77;Y-=dy*b[2]*r*.77;
      const u=(x+X)*.5+dy*offset*r,v=(y+Y)*.5-dx*offset*r;
      const speaking=signal&&i<3?voices[i].talk:0;
      c.strokeStyle='rgba(210,228,255,'+weight+')';
      c.lineWidth=mini?1.55:.83;
      c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(u,v,X,Y);c.stroke();
      if(signal){
        const s=i<3?(voices[i].beat/2.3)%1:(t*.34+i*.352)%1,q=1-s;
        const px=q*q*x+2*q*s*u+s*s*X,py=q*q*y+2*q*s*v+s*s*Y;
        if(speaking>0){
          // Only the small moving message picks up the speaker’s color.
          for(let k=0;k<9;k++){
            const f=s-k*.011;
            if(f<0)break;
            const a=1-f;
            c.fillStyle='rgba('+gold+','+.45*speaking*(1-k/9)+')';
            c.fillRect(a*a*x+2*a*f*u+f*f*X-.65,a*a*y+2*a*f*v+f*f*Y-.65,1.3,1.3);
          }
        }
        c.beginPath();c.arc(px,py,mini?1.5:1.22,0,TAU);
        c.fillStyle='rgba('+tint(speaking)+',.83)';c.fill();
        glint(c,x,y,1.12);
      }
    }
    for(const [i,j,off] of [[0,7,.16],[7,1,.16],[0,1,.65],[0,3,-.27],[1,4,.27],[3,5,-.16],[4,6,.16],[5,2,-.19],[2,6,-.19],[3,7,.2],[7,4,.2],[3,6,.18],[4,5,-.18]]){
      edge(i,j,off,.205,false);
    }
    for(let i=0;i<nodes.length;i++){
      edge(i,-1,(i%2?-1:1)*.165,i<3?.63:.29,true);
    }
    ring(c,cx,cy,r*.165,.5);ring(c,cx,cy,r*.204,.18);
    const orbit=t*.54;
    ring(c,cx,cy,r*.204,.73,orbit,orbit+.91);
    if(!mini){
      for(let i=0;i<3;i++){
        const [x,y,size,,facing]=nodes[i],{talk,beat}=voices[i];
        const u=max(1.14,r*.0093),lift=talk*.053+sin(t*2.7+i)*.014;
        const bx=x*r+facing*(size*.64*r+10*u);
        c.save();
        c.translate(bx,(y-.014-lift)*r);
        c.scale(facing*(.83+.17*talk),.83+.17*talk);
        c.globalAlpha*=.37+.63*talk;
        c.lineWidth=.93;c.strokeStyle='#deebffc4';c.fillStyle='#090b0ef5';
        c.beginPath();
        c.moveTo(-5*u,4.6*u);c.lineTo(-9*u,7*u);c.lineTo(-8*u,3.5*u);
        c.quadraticCurveTo(-10*u,2*u,-10*u,0);
        c.arc(-5.4*u,0,4.6*u,PI,1.5*PI);
        c.lineTo(5.4*u,-4.6*u);c.arc(5.4*u,0,4.6*u,-PI/2,PI/2);
        c.closePath();c.fill();c.stroke();
        for(let j=-1;j<=1;j++){
          const pulse=talk*max(0,sin(beat*10-j*1.35))**2;
          c.fillStyle='rgba('+tint(talk)+','+(.78+.22*pulse)+')';
          c.beginPath();c.arc(j*4.1*u,(.28-1.8*pulse)*u,(.98+.26*pulse)*u,0,TAU);c.fill();
        }
        c.restore();
      }
    }
  };
  return model;
}


// Articulated bodies are sampled once in bone-local coordinates.
// The gait solver moves ankles along a stance / swing path and solves both knees.
const GRIP=[-1.045,-.54],STEP=[1.02,.265];
const specs={
  skull:[[0,.014],[.05,.094],[.19,.137],[.34,.15],[.62,.135],[.86,.101],[.97,.08],[1,.022]],
  breast:[[0,.09],[.12,.15],[.35,.162],[.58,.142],[.89,.086],[1,.081]],
  spine:[[0,.086],[1,.08]],
  hips:[[0,.105],[.32,.124],[.68,.126],[1,.052]],
  upperArm:[[0,.061],[.12,.076],[.34,.072],[.8,.054],[1,.041]],
  forearm:[[0,.054],[.27,.075],[.77,.052],[1,.039]],
  fist:[[0,.04],[.24,.055],[.7,.053],[1,.023]],
  thigh:[[0,.094],[.18,.118],[.38,.108],[.78,.077],[1,.059]],
  shank:[[0,.064],[.21,.082],[.38,.075],[.79,.045],[1,.043]],
  boot:[[0,.032],[.11,.063],[.36,.069],[.53,.045],[.89,.034],[1,.012]],
  hinge:[[0,.064],[.18,.075],[.8,.075],[1,.064]],
  socket:[[0,.127],[.06,.122],[.25,.111],[.67,.089],[.92,.063],[1,.047]],
  pylon:[[0,.052],[.08,.053],[.13,.028],[.74,.023],[.76,.037],[.84,.037],[.87,.026],[1,.028]],
  plate:[[0,.016],[.24,.027],[.6,.018],[.95,.014],[1,.004]]
};
function bodyPart(rand,type,count,depth=1,exposure=1){
  const spec=specs[type],data=new Float32Array(count*4);
  for(let i=0,k=0;i<count;i++,k+=4){
    const u=rand(),a=TAU*rand(),v=cos(a),z=sin(a);
    let j=1;while(u>spec[j][0])j++;
    const [u0,r0]=spec[j-1],[u1,r1]=spec[j];
    let rad=r0+(r1-r0)*(u-u0)/(u1-u0);
    let shine=.22+.78*max(.05,.84*v+.48*z);
    if(type==='skull'){
      if(u>.33&&u<.63&&v>-.13)shine*=.025;
      if(abs(u-.33)<.013||abs(u-.63)<.014)shine+=.84;
      if(u>.42&&u<.47&&v>.55)shine+=.96;
    }else if(type==='spine'){
      rad*=1+.12*cos(u*10*PI);
      shine*=.25+.61*(cos(u*10*PI)>.44);
    }else if(type==='hinge'){
      if(u<.1||u>.9||abs(u-.5)<.05)shine*=2.25;
      else shine*=.29;
    }else if(type==='pylon'||type==='plate'){
      shine*=.9;
      if(type==='plate')shine+=.23;
    }else{
      if(abs(z)<.085||(.57<z&&z<.61))shine*=.09;
      if(u>.8&&u<.9&&type!=='socket')shine*=.18;
      if(u<.039||u>.966||abs(u-.8)<.014)shine+=.72;
      if(type==='breast'&&abs(u-.28-v*.12)<.012)shine+=.75;
      if(type==='fist'&&cos(a*7)>.24)shine*=.22;
    }
    if(z<-.17)shine*=.35;
    data[k]=u;data[k+1]=v*rad;data[k+2]=z*rad*depth;
    data[k+3]=exposure*shine*(.075+rand()**2*.98);
  }
  return data;
}
const proj=([x,y,z])=>[.831*x-.556*z,y-.032*z];
// Use one stance path for the boot, print and moving floor scale.
const stance=.58, travel=.72/stance;
const heelTrack=u=>.36-travel*u;
function groundX(u,side){
  return proj([heelTrack(u),0,side*(.126+.048*sin(TAU*u))])[0];
}
function skeleton(phase){
  const cycle=phase*TAU,dy=.036*cos(cycle*2),sway=.048*sin(cycle);
  const hip=[-.04,dy-.027,sway],chest=[.016,dy-.694,sway*.36];
  const neck=[.069,dy-.811,.31*sway],cap=[.113,dy-1.112,.31*sway];
  const pieces=[
    [cap,neck],[neck,chest],[chest,[0,dy-.32,.47*sway]],
    [[0,dy-.328,.47*sway],[-.031,dy-.155,sway]],
    [[-.03,dy-.16,sway],[-.049,dy+.062,sway]]
  ];
  const points={};
  for(let side of [1,-1]){
    const u=(phase+(side===1?0:.5))%1;
    const swing=clamp((u-stance)/(1-stance)),a=TAU*u;
    const hx=hip[0]+.045*cos(a),hz=hip[2]+.126*side;
    const heelX=u<stance?heelTrack(u):-.36+.72*smooth(swing)-.037*sin(swing*TAU);
    const heelY=.966-.178*sin(PI*swing)**2;
    const tx=heelX-hx,ty=heelY-hip[1],D=hypot(tx,ty);
    const reach=sqrt(max(0,.545**2-.25*D*D));
    const knee=[hx+tx*.5+ty*reach/D,hip[1]+ty*.5-tx*reach/D,hz];
    const ankle=[heelX,heelY,hz],tilt=.058*sin(TAU*swing);
    const footA=[heelX-.092,heelY+.044-tilt*.46,hz],footB=[heelX+.225,heelY+.064+tilt,hz];
    const shoulder=[.006-.07*cos(a),dy-.625,.249*side+.38*sway];
    const angle=-.48*cos(a-.18)-.17;
    const elbow=[shoulder[0]+.353*sin(angle),shoulder[1]+.353*cos(angle),shoulder[2]+.046*side];
    const bend=angle+.42+.23*(1-cos(a))*.5;
    const wrist=[elbow[0]+.305*sin(bend),elbow[1]+.305*cos(bend),elbow[2]+side*.012];
    const fingers=[wrist[0]+.147*sin(bend-.18),wrist[1]+.147*cos(bend-.18),wrist[2]];
    pieces.push([[hx,hip[1],hz],knee],[knee,ankle],[footA,footB],[shoulder,elbow],[elbow,wrist],[wrist,fingers]);
    for(const joint of [knee,shoulder,elbow,ankle]){
      let [x,y,z]=joint;
      pieces.push([[x,y,z-.075],[x,y,z+.075]]);
    }
    if(side===1)points.wrist=proj(wrist);
    else points.knee=proj(knee);
  }
  return {pieces,points};
}
function connector(c,p,[X,Y],side,r,mini){
  const [x,y]=p;
  line(c,[x*r,y*r,(X-side*.47)*r,Y*r,(X-side*.39)*r,Y*r],.39,mini?1.5:.8);
  ring(c,x*r,y*r,max(3,r*.027),.51);
}

// A foreshortened heel and forefoot. Pressure rolls forward, then the
// impression travels with the ground as the foot swings away.
function imprint(c,r,u,side){
  const x=groundX(u,side),y=1.074-.013*side;
  const release=1-smooth((u-stance)/.38);
  const dot=.011+.004*clamp((160-r)/70);
  c.save();
  c.translate(x*r,y*r);
  c.transform(.831*r,0,-.37*r,.22*r,0,0);
  for(const [start,length,width,delay] of [[-.095,.106,.068,0],[.037,.185,.085,.105]]){
    const load=smooth((u-delay)/.092)*release;
    if(load<=0)continue;
    const peak=1-smooth(abs(u-delay*3-.12)/.24);
    c.fillStyle='rgba('+gold+','+load*(.40+.19*peak)+')';
    const rows=length>.12?11:6;
    for(let i=0;i<rows;i++){
      const f=(i+.5)/rows;
      const span=width*(1-(2*f-1)**2)**.42;
      for(let j=-3;j<=3;j++){
        if(abs(j)*.023>span)continue;
        c.fillRect(start+length*f-dot/2,j*.023-dot*.72,dot,dot*1.44);
      }
    }
  }
  c.restore();
}
export function robotics(n,hand){
  const rnd=random(489),P=new Float32Array(n*4),mini=n<20000;
  const handN=Math.floor(n*.17),gripper=hand(handN);
  const parts=[['skull',7,.86],['hinge',1,.97],['breast',12,1.49],['spine',4,1.25],['hips',5.8,1.39]];
  for(let side=0;side<2;side++){
    const shade=side===0?1:.52;
    for(let [type,weight,depth] of [['thigh',7,.95],['shank',5.6,1],['boot',3,1.8],['upperArm',3.7,1.05],['forearm',3.7,1.02],['fist',1.85,.82],['hinge',1.7,1],['hinge',2,1.14],['hinge',1.3,.75],['hinge',1.1,.62]])parts.push([type,weight,depth,shade]);
  }
  const bodyCount=parts.length;
  parts.push(['socket',9,.9,.92],['pylon',3,.91,.94],['plate',1.85,2.6,1.18],['plate',1.8,2.6,1.18],['plate',1.2,2.6,1.2]);
  const total=parts.reduce((sum,p)=>sum+p[1],0);
  let at=0,end=0,anchors,phase;
  const segments=parts.map(([type,w,depth,bright])=>{
    end+=w;
    const count=Math.round((n-handN)*end/total)-at;
    at+=count;return bodyPart(rnd,type,count,depth,bright);
  });
  function model(t){
    phase=(.024+t*.382+.016*sin(1.6*t))%1;
    const {pieces,points}=skeleton(phase);anchors=points;
    const swing=.16*sin(phase*TAU),kick=.04*cos(phase*TAU);
    const top=[-.084,-.304,0],sock=[.018+swing*.15,-.018,0],heel=[.013+swing*.33,.21,0];
    const base=[heel[0]-.1,.272,0],mid=[heel[0]+.066,.249+kick*.53,0],toe=[heel[0]+.225,.278+kick,0];
    pieces.push([top,sock],[sock,heel],[heel,base],[base,mid],[mid,toe]);
    let k=0;
    for(let j=0;j<pieces.length;j++){
      const [A,B]=pieces[j],part=segments[j],inset=j>=bodyCount;
      const dx=B[0]-A[0],dy=B[1]-A[1],dz=B[2]-A[2],length=hypot(dx,dy);
      const side=length<.00001;
      const nx=side?1:dy/length,ny=side?0:-dx/length;
      for(let i=0;i<part.length;i+=4,k+=4){
        let u=part[i],v=part[i+1],w=part[i+2];
        let x=A[0]+u*dx+nx*v,y=A[1]+u*dy+ny*v+(side?w:0),z=A[2]+u*dz+(side?0:w);
        P[k]=inset?STEP[0]+x-.22*z:.831*x-.556*z;
        P[k+1]=inset?STEP[1]+y:y-.032*z;
        P[k+3]=part[i+3]*(inset?.65:1);
      }
    }
    const grasp=smooth(.41+.55*sin(t*1.46-1.44));
    const palm=gripper(t,grasp),rot=-.48+.16*sin(t*.97),co=cos(rot),si=sin(rot);
    for(let i=0;i<palm.length;i+=4,k+=4){
      const x=co*palm[i]+si*palm[i+2],y=palm[i+1];
      P[k]=GRIP[0]+.26*(x+.16*y+.14*grasp);
      P[k+1]=GRIP[1]+.26*(y-.16*x);
      P[k+3]=palm[i+3]*.55;
    }
    return P;
  }
  model.draw=(c,r,t,small=false)=>{
    if(!anchors)return;
    for(const [x,y] of [GRIP,STEP]){
      ring(c,x*r,y*r,.386*r,.29);
      ring(c,x*r,y*r,.388*r,.61,-2.86,-1.89);
      ring(c,x*r,y*r,.388*r,.55,.28,.67);
    }
    connector(c,anchors.wrist,GRIP,-1,r,small);
    connector(c,anchors.knee,STEP,1,r,small);
    if(small)return;
    const spacing=.831*travel/16,shift=(groundX(0,1)-groundX(phase,1))/spacing;
    for(let i=-12;i<=12;i++){
      const x=(i-shift%1)*spacing;
      line(c,[x*r,1.09*r,x*r,((i+Math.floor(shift))%4===0?1.11:1.10)*r],.32*(1-abs(x)/.9));
    }
    line(c,[-.76*r,1.087*r,.76*r,1.087*r],.16);
    imprint(c,r,phase,1);
    imprint(c,r,(phase+.5)%1,-1);
  };
  return model;
}
