(() => {
  if(!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
  const canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true');
  Object.assign(canvas.style,{position:'fixed',inset:'0',width:'100%',height:'100%',pointerEvents:'none',zIndex:'112'});document.body.appendChild(canvas);
  const ctx=canvas.getContext('2d');let selected=null,queued=false,pointer=null,lastMove=0;
  function request(){if(!queued){queued=true;requestAnimationFrame(draw)}}
  function draw(now){
    queued=false;const w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio||1,2);
    if(canvas.width!==w*d||canvas.height!==h*d){canvas.width=w*d;canvas.height=h*d;}ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);
    if(document.documentElement.classList.contains('is-loading')||document.querySelector('dialog[open],.illustration-detail'))return;
    if(!pointer)return;const fade=Math.max(0,1-(now-lastMove)/1100);if(!fade)return;ctx.globalAlpha=fade;const top=88,left=18;
    ctx.font='9px monospace';ctx.lineWidth=.6;ctx.strokeStyle='rgba(241,238,232,.34)';ctx.fillStyle='rgba(241,238,232,.55)';
    ctx.beginPath();ctx.moveTo(left,top);ctx.lineTo(w,top);ctx.moveTo(left,top);ctx.lineTo(left,h);ctx.stroke();
    for(let x=left;x<w;x+=10){const major=Math.round((x-left)/10)%10===0;ctx.beginPath();ctx.moveTo(x,top);ctx.lineTo(x,top+(major?12:5));ctx.stroke();if(major)ctx.fillText(String(Math.round(x-left)),x+3,top+23);}
    const offset=scrollY%10;for(let y=top-offset;y<h;y+=10){const value=Math.round(scrollY+y-top);const major=Math.abs(value%100)<1;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(major?15:6,y);ctx.stroke();if(major)ctx.fillText(String(value),23,y+3);}
    if(selected?.isConnected) {
    const r=selected.getBoundingClientRect();
    const x=Math.round(r.left)-5,y=Math.round(r.top)-5,rw=Math.round(r.width)+10,rh=Math.round(r.height)+10;
    ctx.strokeStyle='rgba(241,238,232,.25)';ctx.beginPath();ctx.moveTo(left,y);ctx.lineTo(w,y);ctx.moveTo(left,y+rh);ctx.lineTo(w,y+rh);ctx.moveTo(x,top);ctx.lineTo(x,h);ctx.moveTo(x+rw,top);ctx.lineTo(x+rw,h);ctx.stroke();
    ctx.strokeStyle='rgba(241,238,232,.65)';ctx.strokeRect(x+.5,y+.5,rw,rh);
    for(const [cx,cy] of [[x,y],[x+rw,y],[x,y+rh],[x+rw,y+rh]]){ctx.fillStyle='#171819';ctx.fillRect(cx-3,cy-3,6,6);ctx.strokeRect(cx-3,cy-3,6,6);}
    ctx.fillStyle='rgba(241,238,232,.65)';ctx.fillText(Math.round(r.width)+' × '+Math.round(r.height),x,y+rh+15);
    }
    ctx.globalAlpha=1;ctx.globalCompositeOperation='destination-in';const mask=ctx.createRadialGradient(pointer.x,pointer.y,35,pointer.x,pointer.y,230);mask.addColorStop(0,'rgba(0,0,0,1)');mask.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=mask;ctx.fillRect(0,0,w,h);ctx.globalCompositeOperation='source-over';request();
  }
  addEventListener('pointermove',event=>{pointer={x:event.clientX,y:event.clientY};lastMove=performance.now();selected=event.target.closest?.('h1,h2,h3,.section-title,.directory-scene-copy p,.motion-caption,.masonry-caption');request();},{passive:true});
  document.addEventListener('pointerleave',()=>{lastMove=0;selected=null;request();});
  addEventListener('scroll',request,{passive:true});addEventListener('resize',request,{passive:true});
  new MutationObserver(request).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  request();
})();
