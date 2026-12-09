(() => {
const hero=document.querySelector('.sketch-hero');
document.querySelector('#replayIntro').addEventListener('click',()=>{
 if(document.body.classList.contains('motion-off')||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 hero.classList.add('intro-static');void hero.offsetWidth;hero.classList.remove('intro-static');
});
const view=document.querySelector('#detailView');
view.setAttribute('role','dialog');view.setAttribute('aria-modal','true');
document.addEventListener('keydown',e=>{if(e.key!=='Tab'||!view.classList.contains('open'))return;
 const nodes=[...view.querySelectorAll('a,button,input,[tabindex="0"]')].filter(x=>x.getClientRects().length);const first=nodes[0],last=nodes.at(-1);
 if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
});
})();
