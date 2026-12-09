// Small progressive enhancements; all article content and links work without JS.
(() => {
  const menu=document.querySelector('#menuToggle'), nav=document.querySelector('#mainNav');
  menu?.addEventListener('click',()=>{
    const open=nav.classList.toggle('open');
    menu.setAttribute('aria-expanded',String(open));
    menu.setAttribute('aria-label',open?'关闭导航':'展开导航');
  });
  nav?.addEventListener('click',e=>{if(e.target.closest('a')){nav.classList.remove('open');menu?.setAttribute('aria-expanded','false');}});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav?.classList.contains('open')){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.focus();}});
  const body=document.querySelector('#article-body');
  if(!body)return;
  const bar=document.querySelector('#articleProgress'),label=document.querySelector('#readPercent');
  const links=[...document.querySelectorAll('.article-toc a')];
  const toc=document.querySelector('.article-toc');
  if(toc && matchMedia('(max-width: 1000px)').matches)toc.open=false;
  let frame=0;
  function update(){
    frame=0;
    const start=body.getBoundingClientRect().top+scrollY-innerHeight*.25;
    const end=body.getBoundingClientRect().bottom+scrollY-innerHeight;
    const progress=Math.max(0,Math.min(1,(scrollY-start)/Math.max(1,end-start)));
    bar.style.transform=`scaleX(${progress})`;label.textContent=`${Math.round(progress*100)}%`;
    let current=null;
    for(const link of links){const section=document.getElementById(link.hash.slice(1));if(section?.getBoundingClientRect().top<=innerHeight*.35)current=link;}
    links.forEach(link=>{if(link===current)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');});
  }
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(update);};
  addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);addEventListener('pageshow',schedule);
  new ResizeObserver(schedule).observe(body);update();
})();
