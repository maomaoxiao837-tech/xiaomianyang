(() => {
 const cards=[...document.querySelectorAll('.entrance-link,.exhibit,.work-card')];let active=null,frame=0,x=0,y=0;
 function paint(){frame=0;if(!active)return;const r=active.getBoundingClientRect();active.style.setProperty('--spot-x',`${x-r.left}px`);active.style.setProperty('--spot-y',`${y-r.top}px`);}
 const position=e=>{x=e.clientX;y=e.clientY;if(!frame)frame=requestAnimationFrame(paint);};
 cards.forEach(card=>{
  card.classList.add('spotlight');
  card.addEventListener('pointerenter',e=>{if(e.pointerType!=='mouse')return;active=card;position(e);card.classList.add('spot-hover');card.style.setProperty('--spot-on','1');});
  card.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){active=card;position(e);}}, {passive:true});
  card.addEventListener('pointerleave',()=>{card.classList.remove('spot-hover');card.style.removeProperty('--spot-on');if(active===card)active=null;});
  card.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;active=card;position(e);card.classList.add('spot-touch');},{passive:true});
  for(const event of ['pointerup','pointercancel','lostpointercapture'])card.addEventListener(event,()=>card.classList.remove('spot-touch'));
 });
 addEventListener('pagehide',()=>{cancelAnimationFrame(frame);frame=0;active=null;cards.forEach(c=>{c.classList.remove('spot-hover','spot-touch');c.style.removeProperty('--spot-on');});});
})();
