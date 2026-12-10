(() => {
 'use strict';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 // Native cross-document transitions may be skipped when the motion preference changes.
 // Handle their lifecycle promises without treating a deliberate skip as an error.
 for(const type of ['pageswap','pagereveal'])addEventListener(type,e=>{
   if(e.viewTransition){e.viewTransition.ready.catch(()=>{});e.viewTransition.finished.catch(()=>{});}
 });
 const site=new URL('./',document.currentScript.src);
 const base=new URL('writings/index.html',site).pathname;
 const key='mao-gallery:'+base;
 const read=()=>{try{return JSON.parse(sessionStorage.getItem(key))||{};}catch{return {};}};
 const save=data=>{try{sessionStorage.setItem(key,JSON.stringify({...read(),...data}));}catch{}};
 const track=document.querySelector('#exhibitTrack');
 const home=new URL('index.html',site).pathname;
 if(track)save({origin:new URL(track.dataset.galleryReturn||'./index.html',location.href).pathname+(track.dataset.galleryReturn?'#writings':'')});
 else {
   const origin=read().origin;
   if(origin===home+'#writings'||origin===base)document.querySelectorAll('a').forEach(a=>{if(new URL(a.href).pathname===base)a.href=origin;});
 }
 let stop=()=>{};
 function nameSurface(slug){
   document.querySelectorAll('[data-surface]').forEach(el=>el.style.viewTransitionName=el.dataset.surface===slug?'selected-exhibit':'none');
 }
 function restore(){
   const state=read();
   if(track){track.scrollLeft=state.x||0;nameSurface(state.slug);}
   else {const active=document.querySelector('.article-shelf [aria-current]');if(active){nameSurface(active.dataset.exhibit);const shelf=active.parentElement;shelf.scrollLeft=active.offsetLeft-shelf.clientWidth/2+active.clientWidth/2;}}
 }
 restore();addEventListener('pageshow',restore);
 if(track)stop=window.MaoSpringGallery(track,{reduced,save}).stop;
 document.addEventListener('click',e=>{
   const a=e.target.closest('a');if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
   const target=new URL(a.href);if(target.origin!==location.origin)return;
   const slug=a.dataset.exhibit || ((target.pathname===base||target.pathname===home)?document.querySelector('.article-shelf [aria-current]')?.dataset.exhibit:null);
   if(!slug)return;
   stop();nameSurface(slug);
   const surface=[...document.querySelectorAll('[data-surface]')].find(x=>x.dataset.surface===slug);
   const r=surface?.getBoundingClientRect();save({slug, ...(track?{x:track.scrollLeft}:{}),flight:r?{x:r.x,y:r.y,width:r.width,height:r.height,to:target.pathname,time:Date.now()}:null});
 });
 // Older browsers retain real static links; animate the matching exhibit on arrival.
 if(!('onpageswap' in window)&&!reduced.matches){
   const flight=read().flight,el=document.querySelector('[style*="selected-exhibit"]');
   if(flight&&flight.to===location.pathname&&Date.now()-flight.time<6000&&el){
     const r=el.getBoundingClientRect(),clone=el.cloneNode(true);clone.style.cssText=`position:fixed;left:${r.x}px;top:${r.y}px;width:${r.width}px;height:${r.height}px;z-index:1000;pointer-events:none;transform-origin:0 0;`;document.body.append(clone);el.style.opacity=0;
     clone.animate([{transform:`translate(${flight.x-r.x}px,${flight.y-r.y}px) scale(${flight.width/r.width},${flight.height/r.height})`},{transform:'none'}],{duration:600,easing:'cubic-bezier(.22,1,.36,1)'}).finished.finally(()=>{clone.remove();el.style.opacity='';});
   }
 }
 addEventListener('pagehide',stop);reduced.addEventListener('change',stop);
})();
