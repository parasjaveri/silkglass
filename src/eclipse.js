/*! Silkglass Eclipse · MIT · Copyright (c) 2026 Paras Javeri */
(function(root){
  'use strict';
  const style=/*eclipse-styles*/;
  const clamp=x=>Math.max(0,Math.min(1,x));
  const ease=x=>(x=clamp(x),x*x*(3-2*x));
  // Draw the eclipse at a fixed resolution. Only the moving glyph is rasterized.
  function paint(g,t){
    const {PI,cos,sin}=Math;
    const night=ease((t-.50)/.35),eclipse=ease((t-.12)/.31)*(1-ease((t-.55)/.27));
    const rays=1-ease((t-.13)/.28);
    g.clearRect(0,0,320,320);
    g.save();g.translate(160,160);
    function disk(r,color,x=0,y=0){
      g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,2*PI);g.fill();
    }
    function halo(x,y,r,a,b){
      const light=g.createRadialGradient(x,y,0,x,y,r);
      light.addColorStop(0,a);light.addColorStop(1,b);disk(r,light,x,y);
    }
    let r=35+30*ease(t/.44)-3*night;
    if(rays>0){
      g.save();g.rotate((1-rays)*.55);
      g.lineCap='round';g.lineWidth=8.7*rays+.2;
      g.strokeStyle='#2b241f';g.globalAlpha=rays;
      for(let n=0;n<8;n++){
        g.rotate(PI/4);g.beginPath();g.moveTo(0,52+6*rays);g.lineTo(0,60+15*rays);g.stroke();
      }
      g.restore();
    }
    if(eclipse){
      g.globalAlpha=eclipse;
      halo(0,0,148,'#ffc45cc7','#ffb14700');
      g.shadowBlur=14;g.shadowColor='#ffd17d';disk(r+3.3,'#ffe8b4');g.shadowBlur=0;
      g.globalAlpha=1;
    }
    const sun=g.createLinearGradient(-40,-50,36,50);
    sun.addColorStop(0,'#55493f');sun.addColorStop(.48,'#2c2420');sun.addColorStop(1,'#100d0c');
    disk(r,sun);g.globalAlpha=eclipse;disk(r,'#110f11');g.globalAlpha=night;disk(r,'#fffaf2');g.globalAlpha=1;
    if(night){
      g.globalCompositeOperation='destination-out';
      disk(55*night,'black',41-3*night,-41+3*night);
      g.globalCompositeOperation='source-over';
    }
    if(eclipse){
      const a=-3.05+5.1*ease((t-.17)/.56);
      g.globalAlpha=eclipse;
      const x=cos(a)*(r+1),y=sin(a)*(r+1);
      halo(x,y,44,'#ffe6a9cc','#ffd38a00');halo(x,y,13,'#fffdf0','#ffd37500');disk(3.8,'white',x,y);
    }
    g.restore();
  }
  function mount(el,{dark=false,onChange=()=>{},onFrame=()=>{}}={}){
    if(!document.getElementById('sg-eclipse-style')){
      const sheet=document.createElement('style');sheet.id='sg-eclipse-style';sheet.textContent=style;document.head.append(sheet);
    }
    el.classList.add('sg-eclipse');el.type='button';el.setAttribute('role','switch');el.setAttribute('aria-label','Dark mode');
    el.innerHTML='<svg aria-hidden="true" viewBox="0 0 28 28" class="sg-symbol sg-day"><circle cx="14" cy="14" r="5.8"/><path d="M14 2v2.6M14 23.4V26M2 14h2.6m18.8 0H26M5.5 5.5l1.8 1.8m13.4 13.4 1.8 1.8M5.5 22.5l1.8-1.8M20.7 7.3l1.8-1.8"/></svg><svg aria-hidden="true" viewBox="0 0 28 28" class="sg-symbol sg-night"><path d="M15 2a8.8 8.8 0 0 0 11 11A12 12 0 1 1 15 2Z"/></svg><span aria-hidden="true" class="sg-lens"><canvas width="320" height="320"></canvas></span>';
    const lens=el.lastElementChild,g=lens.firstChild.getContext('2d'),day=el.firstElementChild,moon=day.nextElementSibling;
    const sky=document.createElement('span');sky.className='sg-sky';sky.setAttribute('aria-hidden','true');el.prepend(sky);
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    let current=+dark,frame=0;
    function show(t){
      current=t;
      const k=clamp(t),middle=Math.sin(k*Math.PI);
      lens.style.transform='translateX('+(98.72*t)+'%) scale('+(1+.042*middle)+','+(1-.044*middle)+')';
      lens.style.setProperty('--glint',(-16+31*k)+'%');
      day.style.opacity=.77*ease((k-.56)/.31);
      moon.style.opacity=.77*(1-ease((k-.13)/.31));
      el.style.setProperty('--night',ease((k-.17)/.58));
      paint(g,k);onFrame(k);
    }
    function set(value,animate=true){
      dark=!!value;
      cancelAnimationFrame(frame);
      el.setAttribute('aria-checked',String(dark));el.title=dark?'Switch to light mode':'Switch to dark mode';
      const from=current,to=+dark;
      if(reduce.matches||!animate||Math.abs(to-from)<.005){show(to);return}
      const start=performance.now(),duration=1180*Math.max(.4,Math.abs(to-from));
      function tick(now){
        const p=clamp((now-start)/duration);
        // Two accelerations leave time for the gold rim at the midpoint.
        const k=.46*ease(p/.46)+.10*ease((p-.26)/.48)+.44*ease((p-.55)/.4)+.012*Math.sin(clamp((p-.84)/.16)*Math.PI);
        show(from+(to-from)*k);
        if(p<1&&!reduce.matches)frame=requestAnimationFrame(tick);else show(to);
      }
      frame=requestAnimationFrame(tick);
    }
    el.onclick=()=>{set(!dark);onChange(dark)};
    set(dark,false);el.hidden=false;
    return {set,get dark(){return dark}};
  }
  // Reflect the current choice in the page, even if storage is unavailable.
  function page(el,{mode='system',key='',onChange=()=>{}}={}){
    const os=matchMedia('(prefers-color-scheme: dark)');
    const html=document.documentElement;
    const valid=value=>value==='dark'||value==='light';
    if(key)try{const saved=localStorage.getItem(key);if(valid(saved))mode=saved}catch{}
    let current;
    function apply(dark){
      if(current===dark)return;
      current=dark;
      html.dataset.scheme=dark?'dark':'light';
      const meta=document.querySelector('meta[name=theme-color]');
      if(meta)meta.content=dark?'#111114':'#ffffff';
      document.dispatchEvent(new CustomEvent('silkglass-scheme',{detail:dark}));
    }
    const active=()=>valid(mode)?mode==='dark':os.matches;
    const control=mount(el,{dark:active(),onFrame:t=>apply(t>=.45),onChange(dark){
      mode=dark?'dark':'light';
      if(key)try{localStorage.setItem(key,mode)}catch{}
      onChange(mode);
      if(el.id==='appearance'&&window!==parent)parent.postMessage({type:'silkglass-appearance',mode},'*');
    }});
    function set(next,animate=true){mode=next;control.set(active(),animate)}
    if(el.id==='appearance'&&window!==parent&&location.href==='about:srcdoc'){
      addEventListener('message',e=>{
        if(e.source===parent&&e.data?.type==='silkglass-preview'&&valid(e.data.mode))set(e.data.mode);
      });
    }
    os.addEventListener('change',()=>{if(!valid(mode))set('system',false)});
    return {set,get mode(){return mode}};
  }
  root.SilkglassEclipse={mount,page};
})(globalThis);
