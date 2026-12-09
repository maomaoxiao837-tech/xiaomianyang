(() => {
 'use strict';
 const works=window.MAO_WORKS, gallery=document.querySelector('#gallery'), stage=document.querySelector('.stage');
 const clamp=x=>Math.max(0,Math.min(1,x)), smooth=x=>{x=clamp(x);return x*x*(3-2*x)}, mix=(a,b,t)=>a+(b-a)*t;
 const starts=[0,.25,.5,.75], cameraStops=[.08,.34,.60,.82];
 function cameraAt(work,p){let i=0;while(i<2&&p>cameraStops[i+1])i++;const t=smooth((p-cameraStops[i])/(cameraStops[i+1]-cameraStops[i]));const a=work.stages[i].camera,b=work.stages[i+1].camera;return {scale:mix(a.scale,b.scale,t),x:mix(a.x,b.x,t),y:mix(a.y,b.y,t)}}
 function node(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n}
 const scenes=works.map((work,index)=>{const scene=node('article','scene');scene.setAttribute('aria-label',work.title);const art=node('div','art-window'),img=node('img');img.src=work.image;img.alt=work.alt;img.width=1200;img.height=900;art.append(img,node('div','focus-mark'));const title=node('div','scene-title',work.english);title.append(node('strong','',work.title),node('small','',work.category+' · 概念素材'));const narrative=node('div','narrative');const copies=work.stages.map(s=>{const c=node('div','copy');c.append(node('h3','',s.title),node('p','',s.body));narrative.append(c);return c});const open=node('a','story-detail-link','进入互动');open.href='#work/'+work.id;title.append(open);scene.append(art,title,narrative);document.querySelector('#scenes').append(scene);
 const reading=node('article','reading-work');reading.append(node('h2','',work.title));const still=img.cloneNode();const link=node('a','text-link','进入互动');link.href='#work/'+work.id;reading.append(still,link);work.stages.forEach(s=>{const block=node('section','reading-step');block.append(node('small','',s.label),node('h3','',s.title),node('p','',s.body));reading.append(block)});document.querySelector('#reading').append(reading);return {scene,img,art,copies,mark:art.querySelector('.focus-mark')};});
 let current=0,raf=0,top=0,travel=1,staticMode=false;const media=matchMedia('(prefers-reduced-motion: reduce)');
 const buttons=works[0].stages.map((s,i)=>{const b=node('button','',s.label);b.type='button';b.onclick=()=>window.scrollTo({top:top+(current+cameraStops[i])*travel/works.length,behavior:'auto'});document.querySelector('#chapters').append(b);return b});
 function measure(){if(!staticMode){gallery.style.height=`${(works.length*4.8+1)*stage.clientHeight}px`;top=gallery.getBoundingClientRect().top+scrollY-document.querySelector('#siteHeader').offsetHeight;travel=gallery.offsetHeight-stage.clientHeight;}schedule()}
 function render(){raf=0;if(staticMode)return;const global=clamp((scrollY-top)/travel)*works.length;current=Math.min(works.length-1,Math.floor(global));const p=global-current;
 scenes.forEach((s,i)=>{const local=global-i;let opacity=0;if(local>=0&&local<=1)opacity=i===works.length-1?1:1-smooth((local-.9)/.1);else if(local<0&&local>-.1)opacity=smooth((local+.1)/.1);s.scene.style.opacity=opacity;s.scene.style.visibility=opacity>0?'visible':'hidden';s.scene.setAttribute('aria-hidden',i===current?'false':'true');s.scene.inert=i!==current;if(opacity===0)return;const q=clamp(local),cam=cameraAt(works[i],q),w=s.art.clientWidth,h=s.art.clientHeight;const aspect=s.img.naturalWidth/s.img.naturalHeight||4/3,fittedW=Math.min(w,h*aspect),fittedH=fittedW/aspect;s.img.style.transform=`translate3d(${(.5-cam.x)*fittedW*cam.scale}px,${(.5-cam.y)*fittedH*cam.scale}px,0) scale(${cam.scale})`;s.mark.style.opacity=smooth((q-.48)/.08)*(1-smooth((q-.68)/.06));
 s.copies.forEach((copy,j)=>{const enter=j===0?1:smooth((q-starts[j]+.045)/.09),leave=j===3?1:1-smooth((q-starts[j+1]+.045)/.09);const alpha=enter*leave;copy.style.opacity=alpha;copy.style.transform=`translateY(${(1-enter)*15-(1-leave)*15}px)`;copy.setAttribute('aria-hidden',j===Math.min(3,Math.floor(q*4))?'false':'true')});});
 const part=Math.min(3,Math.floor(p*4));buttons.forEach((b,i)=>b.setAttribute('aria-current',i===part?'true':'false'));document.querySelector('#work-count').textContent=`${works[current].title} / ${current+1} OF ${works.length}`;document.querySelector('#progress').style.transform=`scaleX(${global/works.length})`;stage.style.setProperty('--accent',works[current].color);
 }
 function schedule(){if(!raf)raf=requestAnimationFrame(render)}
 function setStatic(value){
   const wasInside=gallery.getBoundingClientRect().top<document.querySelector('#siteHeader').offsetHeight&&gallery.getBoundingClientRect().bottom>innerHeight;
   const reading=document.querySelector('#reading'),wasReading=staticMode&&reading.getBoundingClientRect().top<innerHeight&&reading.getBoundingClientRect().bottom>0;
   staticMode=value;document.body.classList.toggle('story-static',value);measure();
   if(wasInside&&value)reading.children[current].scrollIntoView();
   if(wasReading&&!value)scrollTo(0,top+(current+.08)*travel/works.length);
 }
 const sync=()=>{const value=document.body.classList.contains('motion-off')||innerHeight<620;if(value!==staticMode)setStatic(value)};
 new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class']});
 window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',()=>{sync();measure()});window.addEventListener('pageshow',measure);
 document.querySelector('#archive').addEventListener('toggle',measure);
 new ResizeObserver(measure).observe(stage);setStatic(document.body.classList.contains('motion-off')||innerHeight<620);document.fonts.ready.then(measure);
})();
