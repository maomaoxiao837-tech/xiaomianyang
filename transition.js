// Loaded synchronously in the head: native snapshots happen before deferred scripts.
(() => {
 const key='mao-gallery:'+new URL('writings/index.html',new URL('./',document.currentScript.src)).pathname;
 function select(){
  let state={};try{state=JSON.parse(sessionStorage.getItem(key))||{};}catch{}
  const track=document.querySelector('#exhibitTrack');
  if(track)track.scrollLeft=state.x||0;
  const active=document.querySelector('.article-shelf [aria-current]');
  const slug=active?.dataset.exhibit||state.slug;
  document.querySelectorAll('[data-surface]').forEach(el=>el.style.viewTransitionName=el.dataset.surface===slug?'selected-exhibit':'none');
  if(active)active.parentElement.scrollLeft=active.offsetLeft-active.parentElement.clientWidth/2+active.clientWidth/2;
 }
 for(const type of ['pageswap','pagereveal'])addEventListener(type,e=>{
  if(type==='pagereveal')select();
  if(e.viewTransition){e.viewTransition.ready.catch(()=>{});e.viewTransition.finished.catch(()=>{});e.viewTransition.updateCallbackDone.catch(()=>{});}
 });
})();
