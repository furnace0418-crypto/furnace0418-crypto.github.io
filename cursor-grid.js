(() => {
  if (!matchMedia('(hover:hover) and (pointer:fine)').matches || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const canvas=document.createElement('canvas');
  canvas.setAttribute('aria-hidden','true');
  Object.assign(canvas.style,{position:'fixed',inset:'0',width:'100%',height:'100%',pointerEvents:'none',zIndex:'80',opacity:'.7'});
  document.body.appendChild(canvas);
  const ctx=canvas.getContext('2d');
  const points=new Map(), step=36;
  let width=0,height=0,frame=0,last=null;
  let edge=null,hoverAt=0;
  function findEdge(event,now){
    const x=event.clientX,y=event.clientY;
    const node=event.target.closest?.('.ag-panel,.masonry-thumb,.index-glass-card,.motion-main,.glass,.nav-bar,.section-title');
    let candidates=[];
    if(node){const r=node.getBoundingClientRect();candidates=[{a:[r.left,r.top],b:[r.right,r.top],d:Math.abs(y-r.top)},{a:[r.left,r.bottom],b:[r.right,r.bottom],d:Math.abs(y-r.bottom)},{a:[r.left,r.top],b:[r.left,r.bottom],d:Math.abs(x-r.left)},{a:[r.right,r.top],b:[r.right,r.bottom],d:Math.abs(x-r.right)}];}
    const gx=Math.round(x/step)*step,gy=Math.round(y/step)*step;
    candidates.push({a:[Math.max(0,x-160),gy],b:[Math.min(width,x+160),gy],d:Math.abs(y-gy)},{a:[gx,Math.max(0,y-160)],b:[gx,Math.min(height,y+160)],d:Math.abs(x-gx)});
    const next=candidates.sort((a,b)=>a.d-b.d)[0];
    if(!next||next.d>9){edge=null;return;}
    if(!edge||Math.abs(edge.a[0]-next.a[0])+Math.abs(edge.a[1]-next.a[1])>24)hoverAt=now;
    edge=next;edge.seen=now;
  }
  function drawFlow(now){
    if(!edge||!last)return false;
    const strength=Math.min(1,Math.max(0,(now-hoverAt-180)/350));
    if(!strength)return true;
    const [x1,y1]=edge.a,[x2,y2]=edge.b,length=Math.hypot(x2-x1,y2-y1);
    if(length<1)return false;
    const phase=((now-hoverAt-180)%1900)/1900,head=phase*(length+160)-80;
    ctx.save();ctx.lineCap='round';
    for(let i=0;i<40;i++){
      const distance=head-i*2;if(distance<0||distance>length)continue;
      const alpha=strength*(1-i/40)*.75;
      ctx.strokeStyle=`rgba(241,238,232,${alpha})`;ctx.shadowColor=`rgba(241,238,232,${alpha*.65})`;ctx.shadowBlur=8;ctx.lineWidth=1.1;
      const t=distance/length,u=Math.min(1,(distance+3)/length);
      ctx.beginPath();ctx.moveTo(x1+(x2-x1)*t,y1+(y2-y1)*t);ctx.lineTo(x1+(x2-x1)*u,y1+(y2-y1)*u);ctx.stroke();
    }
    ctx.restore();return true;
  }
  function resize(){width=innerWidth;height=innerHeight;const dpr=Math.min(devicePixelRatio||1,2);canvas.width=width*dpr;canvas.height=height*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);points.clear();}
  resize();addEventListener('resize',resize,{passive:true});
  function stamp(x,y,now){
    const cx=Math.floor(x/step),cy=Math.floor(y/step);
    for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){
      const gx=cx+a,gy=cy+b,dist=Math.hypot(gx*step+step/2-x,gy*step+step/2-y);
      if(dist>98)continue;
      const key=gx+','+gy;points.set(key,{x:gx*step,y:gy*step,t:now,strength:1-dist/120});
    }
  }
  function draw(now){
    frame=0;ctx.clearRect(0,0,width,height);
    if(document.querySelector('dialog[open],.illustration-detail')||document.documentElement.classList.contains('is-loading')){points.clear();return;}
    for(const [key,p] of points){
      const age=(now-p.t)/950;if(age>=1){points.delete(key);continue;}
      const alpha=(1-age)*(1-age)*p.strength;
      ctx.strokeStyle=`rgba(241,238,232,${alpha*.25})`;ctx.lineWidth=.65;ctx.strokeRect(p.x+.5,p.y+.5,step,step);
      ctx.strokeStyle=`rgba(241,238,232,${alpha*.75})`;ctx.beginPath();ctx.moveTo(p.x-2,p.y);ctx.lineTo(p.x+2,p.y);ctx.moveTo(p.x,p.y-2);ctx.lineTo(p.x,p.y+2);ctx.stroke();
    }
    const flowing=drawFlow(now);
    if(points.size||flowing)frame=requestAnimationFrame(draw);
  }
  addEventListener('pointermove',e=>{
    if(e.pointerType==='touch')return;
    const now=performance.now();
    findEdge(e,now);
    if(last){const distance=Math.hypot(e.clientX-last.x,e.clientY-last.y),count=Math.min(12,Math.ceil(distance/18));for(let i=1;i<count;i++)stamp(last.x+(e.clientX-last.x)*i/count,last.y+(e.clientY-last.y)*i/count,now);}
    stamp(e.clientX,e.clientY,now);last={x:e.clientX,y:e.clientY};
    if(!frame)frame=requestAnimationFrame(draw);
  },{passive:true});
  document.addEventListener('pointerleave',()=>{last=null;edge=null;});
  addEventListener('scroll',()=>{edge=null;last=null;},{passive:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){points.clear();cancelAnimationFrame(frame);frame=0;ctx.clearRect(0,0,width,height);}});
})();
