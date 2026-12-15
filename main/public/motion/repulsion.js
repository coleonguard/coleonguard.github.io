// Offsets are relative to each particle's moving track. The field acts on
// its displaced position, so grains can flow around a resting pointer.
export class Repulsion {
  constructor(count){
    this.motion = new Float32Array(count*4);
    this.reset();
  }
  reset(){
    this.pointer = this.previous = null;
    this.motion.fill(0);
    this.active = false;
  }
  move(x,y){
    this.pointer = {x,y};
    this.active = true;
  }
  leave(){
    this.pointer = this.previous = null;
  }
  apply(points,seconds){
    if(!this.active)return;
    const end=this.pointer, start=this.previous||end;
    this.previous=end;
    const radius=.38;
    // Sample along fast sweeps, with a bounded time step for the spring.
    const dt=Math.min(seconds,.067);
    const distance=end?Math.hypot(end.x-start.x,end.y-start.y):0;
    const steps=Math.min(12,Math.max(1,Math.ceil(dt*100),Math.ceil(distance/.1)));
    const h=dt/steps, drag=Math.exp(-21*h);
    // Skip untouched grains outside the swept area.
    const left=end&&Math.min(start.x,end.x)-radius;
    const right=end&&Math.max(start.x,end.x)+radius;
    const top=end&&Math.min(start.y,end.y)-radius;
    const bottom=end&&Math.max(start.y,end.y)+radius;
    const m=this.motion;
    let moving=false;
    for(let k=0;k<points.length;k+=4){
      const x=points[k],y=points[k+1];
      let dx=m[k],dy=m[k+1],vx=m[k+2],vy=m[k+3];
      if(!dx&&!dy&&!vx&&!vy&&(!end||x<left||x>right||y<top||y>bottom))continue;
      for(let s=1;s<=steps;s++){
        let ax=-148*dx,ay=-148*dy;
        if(end){
          const rx=x+dx-start.x-(end.x-start.x)*s/steps;
          const ry=y+dy-start.y-(end.y-start.y)*s/steps;
          const d2=rx*rx+ry*ry;
          if(d2<radius*radius){
            const d=Math.sqrt(d2),falloff=1-d/radius;
            // Slight variation softens the edge of the opening.
            const push=(51+(k%31)*.85)*falloff*falloff/(d+.006);
            ax+=rx*push;
            ay+=ry*push;
          }
        }
        vx=vx*drag+ax*h;
        vy=vy*drag+ay*h;
        dx+=vx*h;
        dy+=vy*h;
      }
      if(Math.abs(dx)+Math.abs(dy)+.08*(Math.abs(vx)+Math.abs(vy))<.0001){
        m[k]=m[k+1]=m[k+2]=m[k+3]=0;
        continue;
      }
      moving=true;
      m[k]=dx;m[k+1]=dy;m[k+2]=vx;m[k+3]=vy;
      points[k]+=dx;
      points[k+1]+=dy;
    }
    this.active=!!end||moving;
  }
}
