import land from './land.js';
export const TAU = 2*Math.PI;
const {cos,sin,sqrt,exp,abs,pow,max,min,floor,atan2,PI} = Math;
export function random(seed=512) {
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
}
export const clamp=(x,a=0,b=1)=>max(a,min(x,b));
export const smooth=x=>(x=clamp(x), x*x*(3-2*x));
function expandMask(){
  const bytes=atob(land), mask=new Uint8Array(2160*1080);
  let n=0, shift=0, ptr=0, on=0;
  for(let i=0;i<bytes.length;i++){
    let byte=bytes.charCodeAt(i);
    n|=(byte&127)<<shift;
    if(byte>127){shift+=7;continue;}
    if(on)mask.fill(1,ptr,ptr+n);
    ptr+=n;on^=1;n=shift=0;
  }
  return mask;
}
// All four forms use the same number of particles. The last component is radiance.
function earth(n){
  const mask=expandMask(),rand=random(7321),P=new Float32Array(4*n);
  let i=0, k=0;
  function add(x,y,z,b){P[i++]=x;P[i++]=y;P[i++]=z;P[i++]=b}
  const gridCount=floor(n*.105),coastCount=floor(n*.08);
  for(;k<gridCount;k++){
    let a=rand()*TAU, b=Math.asin(rand()*2-1);
    if(k%2)a=PI/12*floor(a*12/PI);else b=PI/12*Math.round(b*12/PI);
    add(sin(a)*cos(b),-sin(b),cos(a)*cos(b),.055+rand()*.16);
  }
  const edge=[];
  for(let k=2160;k<mask.length-2160;k++){
    if(mask[k] && (!mask[k-1]||!mask[k+1]||!mask[k-2160]||!mask[k+2160]))edge.push(k);
  }
  for(;k<gridCount+coastCount;k++){
    const p=edge[floor(rand()*edge.length)];
    const a=((p%2160+rand()*2-.5)/2160-.5)*TAU, b=(.5-(floor(p/2160)+rand()*2-.5)/1080)*PI;
    add(sin(a)*cos(b),-sin(b),cos(a)*cos(b),.38+rand()*.98);
  }
  for(;k<n;){
    const u=rand(), v=rand()*2-1,lat=Math.asin(v),a=(u-.5)*TAU;
    const isLand=mask[floor(u*2160)+2160*floor((.5-lat/PI)*1080)];
    if(!isLand && rand()>.145)continue;
    const cx=sin(a)*cos(lat), cz=cos(a)*cos(lat);
    const climate=.55+.17*cos(13*a+5*sin(lat*5))+.15*cos(33*lat+3*sin(a*7))+.12*sin(64*a+sin(43*lat));
    const b=isLand? (.12+pow(rand(),1.48)*1.9)*(.48+climate):.033+rand()*.21;
    add(cx,-v,cz,b);k++;
  }
  return P;
}

// A kinematic study of a prosthetic hand. Segment frames follow their parent
// bones through a power grasp. The thumb opposes the other four fingers.
function hand(n){
  const rnd=random(9089),P=new Float32Array(n*4);
  const pieces=[];
  function part(id,length,width,depth,weight,style){
    pieces.push({id,length,width,depth,weight,style});
  }
  const metacarpals=[[-.323,-.024,.37,.062,-.138],[-.105,-.081,.411,.008,-.042],[.108,-.046,.387,.019,.078],[.305,.044,.308,.075,.224]];
  let bones=[];
  for(let d=0;d<5;d++){
    const w=[.092,.096,.09,.076,.116][d];
    const lengths=d<4?[1,.71,.576].map(f=>f*metacarpals[d][2]):[.325,.295,.235];
    bones[d]=lengths;
    lengths.forEach((l,j)=>{
      const width=w*(1-.078*j),id=3*d+j;
      part(id,l,width,width*.89,1.9*l*width,j===2?'tip':'bone');
      part(id,l,width,width,.028*w/.094,'joint');
    });
    if(d<4)part(15+d,.58,w*1.045,w*1.35,.094,'palm');
  }
  part(19,.17,.28,.18,.13,'base');
  part(20,.32,.227,.19,.14,'wrist');
  part(21,.18,.296,.24,.085,'cuff');
  const frame=new Float32Array(22*12);
  // Local basis uses a longitudinal Y axis pointing toward the fingertip.
  function frameAt(id,x,y,z,spread,flex,turn=0){
    const k=id*12,c=cos(spread),s=sin(spread),cf=cos(flex),sf=sin(flex),ct=cos(turn),st=sin(turn);
    frame[k]=x;frame[k+1]=y;frame[k+2]=z;
    frame[k+3]=c*ct;frame[k+4]=s*ct;frame[k+5]=-st;
    frame[k+6]=s*cf+c*sf*st;frame[k+7]=-c*cf+s*sf*st;frame[k+8]=sf*ct;
    frame[k+9]=-s*sf+c*cf*st;frame[k+10]=c*sf+s*cf*st;frame[k+11]=cf*ct;
  }
  const total=pieces.reduce((a,c)=>a+c.weight,0), local=P.slice(),ids=new Uint8Array(n);
  let offset=0,done=0;
  for(const {id,length:l,width:w,depth:d,weight,style} of pieces){
    done+=weight;
    const end=Math.round(n*done/total);
    for(;offset<end;offset++){
      const i=offset,k=i*4,t=rnd(),a=rnd()*TAU,r=rnd();
      const sn=sin(a),cs=cos(a);
      let x,y,z,b;
      const metal=(.12+rnd()**2*1.01)*(.6+.4*max(0,-cs*.8+sn*.63));
      if(style==='joint'){
        const v=t*2-1,rad=w*(r>.78?sqrt(rnd()):.78);
        x=w*(r>.78?(v<0?-.97:.97):v);
        y=rad*cs;z=rad*sn;b=metal*.77;
        if(abs(v)>.81||abs(v)<.12)b+=.54;
      }else if(style==='palm'){
        const u=.65+.34*sin(t*1.7);
        x=w*cs*u;y=l*t;z=d*sn*u;
        b=metal*(abs(cs)<.2?.37:.8);
        if(r<.1){x=w*(r<.05?-.56:.56);z=d*.8*u;b=.58;}
        if(t<.03||t>.96)b+=.5;
      }else if(style==='wrist'||style==='base'||style==='cuff'){
        const rib=style==='wrist'&&(t<.12||t>.82||abs(t-.47)<.06);
        const u=style==='base'?.94+.38*t:rib?1.1:1;
        const ang=style==='wrist'&&!rib?Math.round(a*3.82)/3.82:a;
        x=w*cos(ang)*u;y=l*t;z=d*sin(ang)*u;
        b=metal*(style==='cuff'?(.88-t*.7):.77);
        if(t<.047||t>.96||rib)b+=.38;
      }else{
        const tip=style==='tip',u=tip?.2+.8*t:.18+.64*t;
        const rad=(.85+.105*sin(t*PI))*(tip&&t>.56?sqrt(1-((t-.56)/.44)**2):1);
        x=w*cs*rad;z=d*sn*rad;y=l*u;
        b=metal*1.12;
        if(t<.065||(!tip&&t>.938))b+=.66;
        if(!tip&&sn>.55&&abs(cs)<.45){z*=.67;b*=.4;}
        if(tip&&sn>.8)b+=.2;
      }
      local[k]=x;local[k+1]=y;local[k+2]=z;local[k+3]=b;ids[i]=id;
    }
  }
  frameAt(19,0,.667,0,0,0);frameAt(20,0,.968,0,0,0);frameAt(21,0,1.139,0,0,0);
  return function(t,grasp){
    for(let d=0;d<5;d++){
      let [x,y,l,z,s]=d<4?metacarpals[d]:[-.25,.444,0,.102,-.965];
      const g=clamp(grasp*(1+.06*d));
      const curl=.079+.041*d+.075*sin(t*1.1+d*.7);
      if(d<4){
        let a=atan2(.4*x,.588-y);
        frameAt(15+d,x*.6,.588,0,a,atan2(z,.588-y));
        s*=1.14-g*.8;
      }else s+=.52*g;
      for(let j=0;j<3;j++){
        let bend=d===4?[.28,.49,.56][j]+g*[.48,.94,1.31][j]:curl*(.68+j*.78)+g*[1.22,2.64,3.55][j];
        const angle=d===4?s+[0,.345,.69][j]:s;
        const id=3*d+j,k=id*12;
        frameAt(id,x,y,z,angle,bend,d===4?.12+g*.75:0);
        x+=frame[k+6]*bones[d][j];y+=frame[k+7]*bones[d][j];z+=frame[k+8]*bones[d][j];
      }
    }
    for(let i=0;i<n;i++){
      const k=i*4,h=ids[i]*12,x=local[k],y=local[k+1],z=local[k+2];
      P[k]=(frame[h]+x*frame[h+3]+y*frame[h+6]+z*frame[h+9]+.09)*1.06;
      P[k+1]=(frame[h+1]+x*frame[h+4]+y*frame[h+7]+z*frame[h+10]-.027-grasp*.23)*1.06;
      P[k+2]=(frame[h+2]+x*frame[h+5]+y*frame[h+8]+z*frame[h+11]-.08)*1.06;
      P[k+3]=local[k+3];
    }
    return P;
  }
}
import {terrain} from './terrain.js';
import {people,robotics} from './studies.js';
export const buildForm=[(n)=>{const earthData=earth(n);return ()=>earthData},people,terrain,n=>robotics(n,hand)];
