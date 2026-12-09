(function () {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const reducedPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  let motionEnabled = !reducedPreference.matches;
  const motionToggle = $('#motionToggle');

  function setMotion(enabled) {
    motionEnabled = enabled;
    document.body.classList.toggle('motion-off', !enabled);
    motionToggle.classList.toggle('is-off', !enabled);
    motionToggle.setAttribute('aria-label', enabled ? '关闭动态效果' : '打开动态效果');
    $('#motionLabel').textContent = enabled ? 'MOTION ON' : 'MOTION OFF';
  }
  setMotion(motionEnabled);
  motionToggle.addEventListener('click', () => setMotion(!motionEnabled));
  reducedPreference.addEventListener?.('change', e => setMotion(!e.matches));

  const menuToggle = $('#menuToggle');
  const mainNav = $('#mainNav');
  menuToggle.addEventListener('click', () => {
    const opened = mainNav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(opened));
  });
  $$('a', mainNav).forEach(a => a.addEventListener('click', () => {
    mainNav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
  }));

  const progress = $('#readingProgress');
  function updateProgress() {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.width = (max > 0 ? window.scrollY / max * 100 : 0) + '%';
    const middle = window.scrollY + innerHeight * .35;
    let active = '';
    for (const id of ['works', 'lab', 'writings', 'about']) {
      const el = $('#' + id);
      if (el.offsetTop <= middle && el.offsetTop + el.offsetHeight > middle) active = id;
    }
    $$('.main-nav a').forEach(a => a.classList.toggle('active', a.dataset.nav === active));
  }
  window.addEventListener('scroll', updateProgress, {passive:true});
  window.addEventListener('resize', updateProgress);
  updateProgress();

  function setupCanvas(canvas, draw) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return {ctx:null};
    let cssWidth = 0, cssHeight = 0;
    function size() {
      const rect = canvas.getBoundingClientRect();
      cssWidth = Math.max(1, rect.width);
      cssHeight = Math.max(1, rect.height);
      const dpr = Math.min(2, devicePixelRatio || 1);
      canvas.width = Math.round(cssWidth * dpr);
      canvas.height = Math.round(cssHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    size();
    if ('ResizeObserver' in window) new ResizeObserver(size).observe(canvas);
    else window.addEventListener('resize', size);
    let t = 0;
    function frame() {
      t += .016;
      const rect = canvas.getBoundingClientRect();
      if (!document.hidden && rect.bottom > 0 && rect.top < innerHeight) draw(ctx, cssWidth, cssHeight, t);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    return {ctx, size};
  }

  // Filters preserve the uneven editorial grid but hide unrelated studies.
  $$('#workFilters button').forEach(button => button.addEventListener('click', () => {
    const value=button.dataset.filter;
    $$('#workFilters button').forEach(b=>{const yes=b===button;b.classList.toggle('active',yes);b.setAttribute('aria-pressed',String(yes));});
    $$('.work-card').forEach(card => card.classList.toggle('is-hidden',value!=='all'&&card.dataset.category!==value));
  }));

  const barHolder = $('#frequencyBars');
  for(let i=0;i<50;i++){
    const bar=document.createElement('span');
    bar.style.height=(14+Math.abs(Math.sin(i*.6)*Math.cos(i*.29))*68)+'%';
    barHolder.appendChild(bar);
  }

  // Lab: attracted/scattered particles. The art is generated locally, not an external embed.
  const labVisual=$('#labVisual');
  const labPointer={x:-999,y:-999,active:false};
  let labMode='scatter';
  const labParticles=Array.from({length:128},(_,i)=>({angle:i*2.399963,dist:Math.sqrt((i+.5)/128),noise:Math.random()*1000,x:0,y:0}));
  labVisual.addEventListener('pointermove',e=>{const r=labVisual.getBoundingClientRect();labPointer.x=e.clientX-r.left;labPointer.y=e.clientY-r.top;labPointer.active=true;});
  labVisual.addEventListener('pointerleave',()=>{labPointer.active=false;});
  labVisual.addEventListener('click',()=>setLabMode(labMode==='scatter'?'gather':'scatter'));
  function setLabMode(mode){
    labMode=mode;
    $('#labScatter').classList.toggle('active',mode==='scatter');
    $('#labGather').classList.toggle('active',mode==='gather');
  }
  $('#labScatter').addEventListener('click',()=>setLabMode('scatter'));
  $('#labGather').addEventListener('click',()=>setLabMode('gather'));
  setupCanvas($('#labCanvas'),(ctx,w,h,t)=>{
    ctx.clearRect(0,0,w,h);
    const centerX=w*.5,centerY=h*.5,r=Math.min(w,h)*.44;
    labParticles.forEach((p,i)=>{
      const desired=labMode==='scatter'?(p.dist*r):p.dist*r*.31;
      let tx=centerX+Math.cos(p.angle)*desired;
      let ty=centerY+Math.sin(p.angle)*desired;
      if(motionEnabled){tx+=Math.sin(t*.9+p.noise)*4;ty+=Math.cos(t*.7+p.noise)*4;}
      if(!p.x){p.x=tx;p.y=ty;}
      const speed=motionEnabled?.055:1;
      p.x+=(tx-p.x)*speed;p.y+=(ty-p.y)*speed;
      let x=p.x,y=p.y;
      if(labPointer.active){const dx=x-labPointer.x,dy=y-labPointer.y,dist=Math.hypot(dx,dy);const push=Math.max(0,1-dist/110)*33;x+=dx/(dist||1)*push;y+=dy/(dist||1)*push;}
      const dot= i%14===0?3.4:1.6;
      ctx.beginPath();ctx.arc(x,y,dot,0,Math.PI*2);
      ctx.fillStyle=i%8===0?'#dfff92':`rgba(174,218,165,${.4+(1-p.dist)*.5})`;ctx.fill();
    });
    ctx.strokeStyle='rgba(196,226,179,.17)';ctx.lineWidth=.5;
    for(let i=0;i<120;i+=8){const a=labParticles[i],b=labParticles[i+8];ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}
  });

  const works = [
    {id:'distance', title:'靠近的误差', english:'THE DISTANCE BETWEEN US', kind:'INTERACTIVE STUDY / 01',
      description:'距离不只是一段长度。它可以是犹豫、期待，也可以是两个独立个体之间尚未被说出的联系。这件概念实验用两个会移动的光体，观察“靠近”带来的视觉变化。',
      instructions:'拖动底部滑块，让两端靠近或分离。试着找到那个“几乎触碰”的位置。'},
    {id:'gravity',title:'失重语法',english:'LANGUAGE WITHOUT GRAVITY',kind:'TYPOGRAPHIC STUDY / 02',
      description:'平时我们习惯文字安静地排成一行。如果字母像物体一样拥有重量、方向与惯性，阅读是否也会变成一种身体经验？',
      instructions:'移动鼠标到文字附近，看看字母如何偏离原来的位置。手机上可以使用手指拖动。'},
    {id:'afterimage',title:'余像档案',english:'THE THINGS WE LEFT BEHIND',kind:'VISUAL STUDY / 03',
      description:'有些画面明明已经消失，却像曝光过度的底片一样留在记忆里。用模糊、重影与微弱的光，制作一种介于具体与抽象之间的视觉。',
      instructions:'点击画面，切换两个不同的视觉状态，比较轮廓与色彩带来的感受。'},
    {id:'frequency',title:'静默频率',english:'A FREQUENCY OF SILENCE',kind:'MOTION STUDY / 04',
      description:'一种不靠语言描述的情绪：蓝色、余晖、缓慢移动的光与安静的频率。这里的图像是程序生成的概念画面，而不是已经拍摄完成的影像。',
      instructions:'点击画面改变光的位置和色彩。这是互动的情绪视觉草稿，尚未包含音频或正式视频。'}
  ];
  const detailView=$('#detailView');
  const detailExperience=$('#detailExperience');
  let currentWork=null,lastFocus=null,returnScroll=0;
  function experienceFor(id){
    switch(id){
      case 'distance': return '<div class="experience-ui exp-distance"><span class="exp-counter">01 / DISTANCE FIELD</span><div class="exp-line" id="expLine"></div><div class="exp-orb" id="expOrbA"></div><div class="exp-orb" id="expOrbB"></div><input id="distanceSlider" type="range" min="5" max="90" value="57" aria-label="两球之间的距离"/><span class="exp-help">DRAG TO CHANGE THE DISTANCE ↔</span></div>';
      case 'gravity': return '<div class="experience-ui exp-gravity"><span class="exp-counter">02 / LETTER FIELD</span><div class="gravity-word" id="gravityWord" aria-label="FLOATING"><span class="gravity-letter">F</span><span class="gravity-letter">L</span><span class="gravity-letter">O</span><span class="gravity-letter">A</span><span class="gravity-letter">T</span></div><span class="exp-help">MOVE YOUR CURSOR / TOUCH & DRAG</span></div>';
      case 'afterimage': return '<div class="experience-ui exp-afterimage" id="artSwitch"><span class="exp-counter">03 / MEMORY STUDY</span><div class="afterimage-art"></div><div class="exp-center-label">AFTER<br/>IMAGE</div><span class="exp-help">CLICK TO SHIFT THE MEMORY ↗</span></div>';
      default: return '<div class="experience-ui exp-frequency" id="artSwitch"><span class="exp-counter">04 / SILENCE STUDY</span><div class="exp-sun"></div><div class="exp-center-label">SILENCE</div><span class="exp-help">CLICK TO CHANGE THE ATMOSPHERE ↗</span></div>';
    }
  }
  function wireExperience(id){
    if(id==='distance'){
      const slider=$('#distanceSlider'),a=$('#expOrbA'),b=$('#expOrbB'),line=$('#expLine');
      const update=()=>{
        const gap=Number(slider.value)*.58;
        const left=50-gap/2,right=50+gap/2;
        a.style.left=left+'%';b.style.left=right+'%';line.style.left=left+'%';line.style.width=gap+'%';
      };
      slider.addEventListener('input',update);update();
    }else if(id==='gravity'){
      const panel=$('.exp-gravity');
      const letters=$$('.gravity-letter',panel);
      function move(e){
        const r=panel.getBoundingClientRect();
        letters.forEach((letter,i)=>{
          const p=letter.getBoundingClientRect(),dx=e.clientX-(p.left+p.width/2),dy=e.clientY-(p.top+p.height/2);
          const dist=Math.hypot(dx,dy),influence=Math.max(0,1-dist/290);
          letter.style.transform=`translate(${(-dx*influence*.12).toFixed(1)}px,${(-dy*influence*.22).toFixed(1)}px) rotate(${(influence*(i%2?13:-13)).toFixed(1)}deg)`;
        });
      }
      panel.addEventListener('pointermove',move);
      panel.addEventListener('pointerleave',()=>letters.forEach(letter=>letter.style.transform=''));
    }else{
      $('#artSwitch')?.addEventListener('click',e=>e.currentTarget.classList.toggle('variation'));
    }
  }
  function showWork(id){
    const work=works.find(w=>w.id===id);
    if(!work)return;
    if(!currentWork){lastFocus=document.activeElement;returnScroll=scrollY;}
    currentWork=id;
    $('#mainContent').inert=true;$('#siteHeader').inert=true;
    $('#detailHeaderTitle').textContent=work.kind;
    $('#detailKicker').textContent=work.kind;
    $('#detailTitle').textContent=work.title;
    $('#detailSubtitle').textContent=work.english;
    $('#detailDescription').textContent=work.description;
    $('#detailInstructions').textContent=work.instructions;
    detailExperience.innerHTML=experienceFor(id);
    wireExperience(id);
    detailView.inert=false;
    detailView.setAttribute('aria-hidden','false');
    detailView.classList.add('open');
    document.body.classList.add('detail-open');
    $('#detailScroll').scrollTop=0;
    document.title=work.title+' — MAO / Experimental Gallery';
    $('#detailClose').focus({preventScroll:true});
  }
  function hideWork(){
    if(!currentWork)return;
    currentWork=null;
    $('#mainContent').inert=false;$('#siteHeader').inert=false;
    if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true});
    requestAnimationFrame(()=>scrollTo(0,returnScroll));
    detailView.classList.remove('open');
    detailView.setAttribute('aria-hidden','true');
    detailView.inert=true;
    document.body.classList.remove('detail-open');
    document.title='MAO — 未完成的世界 / Experimental Gallery';
  }
  function route(){
    const hash=decodeURIComponent(location.hash||'');
    if(hash.startsWith('#work/')){if(!works.some(w=>w.id===hash.slice(6))){hideWork();return}showWork(hash.slice(6));}else hideWork();
  }
  $$('.work-card').forEach(card=>card.addEventListener('click',()=>{location.hash='work/'+card.dataset.id;}));
  $('#detailClose').addEventListener('click',()=>{location.hash='works';});
  $('#detailNext').addEventListener('click',()=>{
    const idx=works.findIndex(w=>w.id===currentWork);
    location.hash='work/'+works[(idx+1)%works.length].id;
  });
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&currentWork)location.hash='works';});
  window.addEventListener('hashchange',route);
  route();
})();
