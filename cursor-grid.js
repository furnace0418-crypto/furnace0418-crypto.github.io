(() => {
  if (!matchMedia('(hover:hover) and (pointer:fine)').matches || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const canvas=document.createElement('canvas');
  canvas.setAttribute('aria-hidden','true');
  Object.assign(canvas.style,{position:'fixed',inset:'0',width:'100%',height:'100%',pointerEvents:'none',zIndex:'80',opacity:'.7'});
  document.body.appendChild(canvas);
  const ctx=canvas.getContext('2d');
  const points=new Map(), step=36;
  let width=0,height=0,frame=0,last=null;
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
    if(points.size)frame=requestAnimationFrame(draw);
  }
  addEventListener('pointermove',e=>{
    if(e.pointerType==='touch')return;
    const now=performance.now();
    if(last){const distance=Math.hypot(e.clientX-last.x,e.clientY-last.y),count=Math.min(12,Math.ceil(distance/18));for(let i=1;i<count;i++)stamp(last.x+(e.clientX-last.x)*i/count,last.y+(e.clientY-last.y)*i/count,now);}
    stamp(e.clientX,e.clientY,now);last={x:e.clientX,y:e.clientY};
    if(!frame)frame=requestAnimationFrame(draw);
  },{passive:true});
  document.addEventListener('pointerleave',()=>{last=null;});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){points.clear();cancelAnimationFrame(frame);frame=0;ctx.clearRect(0,0,width,height);}});
})();
