(() => {
 'use strict';
 const hero=document.querySelector('.sketch-hero');if(!hero)return;
 const upper=hero.querySelector('.hand-upper'),lower=hero.querySelector('.hand-lower'),art=hero.querySelector('.entrance-art');
 const guides=[...hero.querySelectorAll('.construction-lines path')],curves=[...hero.querySelectorAll('.creation-lines path')],light=hero.querySelector('.creation-light');
 const lines=[...hero.querySelectorAll('.title-line')],star=hero.querySelector('h1 em'),eyebrow=hero.querySelector('.sketch-eyebrow'),english=hero.querySelector('.sketch-english'),note=hero.querySelector('.sketch-note'),entries=[...hero.querySelectorAll('.entrance-link')],skip=hero.querySelector('#skipIntro');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),duration=4900,omega=Math.sqrt(105);let frame=0,start=0,running=false;
 const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*x*(x*(x*6-15)+10);};
 const fade=(el,v)=>el.style.opacity=String(clamp(v));
 const draw=(paths,v)=>paths.forEach((el,i)=>{el.style.strokeDasharray='1';el.style.strokeDashoffset=String(1-clamp(v-i*.12));});
 function remember(){try{sessionStorage.setItem('mao-entrance-seen','1');}catch{}}
 function finish(){cancelAnimationFrame(frame);frame=0;running=false;hero.dataset.intro='complete';skip.hidden=true;upper.removeAttribute('transform');lower.removeAttribute('transform');art.style.opacity='';draw(guides,2);draw(curves,2);fade(light,0);lines.forEach(l=>{l.style.clipPath='';l.style.transform='';});[star,eyebrow,english,note,...entries].forEach(e=>{e.style.opacity='';e.style.transform='';});remember();}
 function render(ms){const t=ms/1000,approach=ease((t-.6)/1.55),returning=ease((t-2.5)/.85);const ux=(180+(25-180)*approach)*(1-returning),uy=(-45+(85+45)*approach)*(1-returning),lx=(-260+80*approach)*(1-returning),ly=(60-150*approach)*(1-returning);
  upper.setAttribute('transform',`translate(${ux} ${uy})`);lower.setAttribute('transform',`translate(${lx} ${ly})`);fade(art,.88*ease(t/.9));draw(guides,t/1.1);draw(curves,(t-2.4)/.8);fade(light,ease((t-2.25)/.25)*(1-ease((t-3.05)/.55)));
  lines.forEach((el,i)=>{const q=ease((t-2.65-i*.19)/.75);el.style.clipPath=`inset(${(1-q)*100}% 0 0)`;el.style.transform=`translateY(${(1-q)*15}px)`;});fade(star,ease((t-3.3)/.5));fade(eyebrow,ease((t-3.15)/.55));fade(english,ease((t-3.35)/.55));fade(note,ease((t-3.5)/.6));
  entries.forEach((el,i)=>{const s=Math.max(0,t-3.35-i*.2),residual=(1+omega*s)*Math.exp(-omega*s);fade(el,1-residual);el.style.transform=`translateY(${24*residual}px)`;});
 }
 function tick(now){if(!running)return;const elapsed=now-start;render(elapsed);if(elapsed>=duration)finish();else frame=requestAnimationFrame(tick);}
 function play(){finish();if(reduced.matches||document.body.classList.contains('motion-off'))return;running=true;hero.dataset.intro='playing';skip.hidden=false;render(0);start=performance.now();frame=requestAnimationFrame(tick);}
 skip.addEventListener('click',()=>{finish();hero.querySelector('#replayIntro').focus({preventScroll:true});});hero.querySelector('#replayIntro').addEventListener('click',()=>{hero.scrollIntoView({block:'start',behavior:'instant'});play();});
 // Any interaction or focus bypasses staging; the entrance never gates navigation.
 hero.addEventListener('focusin',e=>{if(running&&e.target!==skip&&e.target.id!=='replayIntro')finish();});hero.addEventListener('click',e=>{if(running&&e.target.closest('a'))finish();});document.querySelector('#mainNav')?.addEventListener('click',finish);
 reduced.addEventListener('change',()=>{if(reduced.matches)finish();});new MutationObserver(()=>{if(document.body.classList.contains('motion-off'))finish();}).observe(document.body,{attributes:true,attributeFilter:['class']});
 addEventListener('scroll',()=>{if(running&&scrollY>innerHeight*.3)finish();},{passive:true});addEventListener('pagehide',finish);addEventListener('pageshow',e=>{if(e.persisted)finish();});
 let seen=false;try{seen=sessionStorage.getItem('mao-entrance-seen')==='1';}catch{}
 if(seen||location.hash&&location.hash!=='#home'||reduced.matches)finish();else play();
})();
