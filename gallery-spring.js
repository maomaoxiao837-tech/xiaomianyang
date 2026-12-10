(() => {
 'use strict';
 // Units: px, seconds, mass. c = 2 ζ sqrt(k m); edit all tuning here.
 const config=Object.freeze({mass:1,stiffness:105,dampingRatio:1,
   boundaryRestitution:.45,maxOverscrollGapRatio:.26,
   dragThreshold:6,velocityWindowMs:80,releaseStaleMs:90,
   restPosition:.08,restVelocity:1,wheelSettleMs:120});
 const omega=Math.sqrt(config.stiffness/config.mass);
 const dampingCoefficient=2*config.dampingRatio*Math.sqrt(config.stiffness*config.mass);
 if(config.dampingRatio!==1)throw new Error('This gallery solver requires critical damping (ratio = 1).');
 window.MAO_GALLERY_PHYSICS=Object.freeze({...config,dampingCoefficient});
 // Exact solution of m x'' + c x' + k(x-target) = 0 for critical damping.
 function advance(x,v,target,dt){const y=x-target,b=v+omega*y,e=Math.exp(-omega*dt);return {x:target+(y+b*dt)*e,v:(v-omega*b*dt)*e};}
 window.MaoSpringGallery=(track,{reduced,save})=>{
  const cards=[...track.querySelectorAll('.exhibit')],prev=document.querySelector('#galleryPrev'),next=document.querySelector('#galleryNext');
  let x=track.scrollLeft,v=0,target=x,max=0,limit=0,points=[],raf=0,last=0,drag=null,wheelTimer=0,suppress=false,samples=[];
  track.classList.add('spring-enabled');
  const clamp=n=>Math.max(0,Math.min(max,n));
  function measure(){const style=getComputedStyle(track),gap=parseFloat(style.columnGap)||0;max=Math.max(0,cards.reduce((n,c)=>n+c.offsetWidth,0)+gap*Math.max(0,cards.length-1)+parseFloat(style.paddingLeft)+parseFloat(style.paddingRight)-track.clientWidth);limit=gap*config.maxOverscrollGapRatio;let pos=0;points=[0];cards.forEach(c=>{points.push(clamp(pos));pos+=c.offsetWidth+gap;});points.push(max);points=[...new Set(points)].sort((a,b)=>a-b);}
  const nearest=n=>points.reduce((a,b)=>Math.abs(b-n)<Math.abs(a-n)?b:a,0);
  function render(){const legal=clamp(x),extra=x-legal;track.scrollLeft=legal;cards.forEach(c=>c.style.translate=`${-extra}px 0`);prev.disabled=x<=.1&&target<=.1;next.disabled=x>=max-.1&&target>=max-.1;const index=points.indexOf(nearest(legal));document.querySelector('#galleryPosition').textContent=String(Math.min(cards.length,index+1)).padStart(2,'0')+' / '+String(cards.length).padStart(2,'0');save({x:legal});}
  function stop(){cancelAnimationFrame(raf);raf=0;clearTimeout(wheelTimer);wheelTimer=0;}
  function settle(to,velocity=v){stop();target=clamp(to);v=velocity;if(reduced.matches){x=target;v=0;render();return;}last=performance.now();raf=requestAnimationFrame(tick);}
  function tick(now){raf=0;const dt=Math.min(.064,Math.max(0,(now-last)/1000));last=now;const state=advance(x,v,target,dt);x=state.x;v=state.v;
   // Restitution is applied only at the finite safety boundary, not every frame.
   if(x < -limit){x=-limit;if(v<0)v=-v*config.boundaryRestitution;}
   if(x > max+limit){x=max+limit;if(v>0)v=-v*config.boundaryRestitution;}
   if(Math.abs(x-target)<config.restPosition&&Math.abs(v)<config.restVelocity){x=target;v=0;render();return;}
   render();raf=requestAnimationFrame(tick);
  }
  const rubber=d=>limit?limit*d/(limit+Math.abs(d)):0;
  const unRubber=d=>limit?d*limit/Math.max(.001,limit-Math.abs(d)):0;
  function resist(raw){if(reduced.matches)return clamp(raw);return raw<0?rubber(raw):raw>max?max+rubber(raw-max):raw;}
  function record(now){samples.push({t:now,x});while(samples.length>2&&samples[0].t<now-config.velocityWindowMs)samples.shift();const first=samples[0],end=samples.at(-1);v=end.t>first.t?(end.x-first.x)*1000/(end.t-first.t):0;}
  track.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;stop();suppress=false;
   // Invert the rubber mapping so interrupting a stretched boundary never jumps.
   const raw=x<0?unRubber(x):x>max?max+unRubber(x-max):x;
   drag={id:e.pointerId,startX:e.clientX,startY:e.clientY,raw,moved:false,time:performance.now(),touch:e.pointerType!=='mouse'};samples=[{t:drag.time,x}];v=0;
  });
  track.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.startX,dy=e.clientY-drag.startY;
   if(!drag.moved){if(drag.touch&&Math.abs(dy)>config.dragThreshold&&Math.abs(dy)>Math.abs(dx)){drag=null;settle(nearest(clamp(x)),0);return;}if(Math.abs(dx)<config.dragThreshold)return;drag.moved=true;track.setPointerCapture(e.pointerId);track.classList.add('dragging');}
   e.preventDefault();x=resist(drag.raw-dx);drag.time=performance.now();record(drag.time);render();
  });
  function release(e){if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;suppress=d.moved;track.classList.remove('dragging');if(track.hasPointerCapture(d.id))track.releasePointerCapture(d.id);
   if(e.type!=='pointerup'||performance.now()-d.time>config.releaseStaleMs)v=0;
   if(d.moved||x<0||x>max){const destination=x<0?0:x>max?max:nearest(clamp(x+v/omega));settle(destination,v);}
  }
  track.addEventListener('pointerup',release);track.addEventListener('pointercancel',release);track.addEventListener('lostpointercapture',e=>{if(e.target===track&&!track.hasPointerCapture(e.pointerId))release(e);});
  // A click without capture can finish outside the track.
  addEventListener('pointerup',release);addEventListener('pointercancel',release);
  track.addEventListener('dragstart',e=>e.preventDefault());
  track.addEventListener('click',e=>{if(suppress){e.preventDefault();e.stopImmediatePropagation();suppress=false;}},true);
  track.addEventListener('wheel',e=>{if(e.ctrlKey||drag)return;const delta=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*(e.deltaMode===1?16:e.deltaMode===2?track.clientWidth:1);
   if(!delta)return;const dest=clamp(x+delta);
   // At either end, allow the page's normal vertical scrolling to continue.
   if(dest===clamp(x)){if(x<0||x>max)settle(clamp(x),0);return;}
   e.preventDefault();const now=performance.now();stop();if(!samples.length||now-samples.at(-1).t>config.wheelSettleMs)samples=[{t:now-16,x}];x=dest;record(now);target=x;render();wheelTimer=setTimeout(()=>settle(nearest(x),0),config.wheelSettleMs);
  },{passive:false});
  function step(dir){const anchor=raf?target:clamp(x);const candidates=points.filter(p=>dir>0?p>anchor+.1:p<anchor-.1);settle(candidates.length?(dir>0?candidates[0]:candidates.at(-1)):clamp(anchor),v);}
  prev.onclick=()=>step(-1);next.onclick=()=>step(1);
  track.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();if(e.key==='Home'||e.key==='End')settle(e.key==='Home'?0:max,0);else step(e.key==='ArrowRight'?1:-1);}});
  // Native scrollbar / keyboard focus scrolling remains usable.
  track.addEventListener('scroll',()=>{if(!raf&&!drag&&!wheelTimer&&Math.abs(track.scrollLeft-clamp(x))>1){x=track.scrollLeft;target=x;v=0;render();}},{passive:true});
  new ResizeObserver(()=>{stop();measure();x=clamp(x);target=x;v=0;drag=null;track.classList.remove('dragging');render();}).observe(track);
  reduced.addEventListener('change',()=>{drag=null;track.classList.remove('dragging');settle(nearest(clamp(x)),0);});
  addEventListener('pageshow',()=>{stop();measure();x=clamp(track.scrollLeft);target=x;v=0;render();});
  addEventListener('pagehide',()=>{stop();x=clamp(x);render();});
  measure();target=x=clamp(x);render();
  // Read-only diagnostics for interaction tests and parameter tuning.
  track.springState=()=>({x,velocity:v,target,max,limit,points:[...points],running:!!raf,dragging:!!drag});
  return {stop};
 };
})();
