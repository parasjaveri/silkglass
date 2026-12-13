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
  function mount(el,{dark=false,width,duration=1180,glass=1,onChange=()=>{},onFrame=()=>{}}={}){
    const originalNodes=[...el.childNodes];
    const hadClass=el.classList.contains('sg-eclipse');
    const attrs=['type','role','aria-label','aria-checked','title','hidden','data-dragging'].map(k=>[k,el.getAttribute(k)]);
    const styles=['--sg-w','--sg-glass','--night'].map(k=>[k,el.style.getPropertyValue(k),el.style.getPropertyPriority(k)]);
    if(!document.getElementById('sg-eclipse-style')){
      const sheet=document.createElement('style');sheet.id='sg-eclipse-style';sheet.textContent=style;document.head.append(sheet);
    }
    el.classList.add('sg-eclipse');el.type='button';el.setAttribute('role','switch');el.setAttribute('aria-label','Dark mode');
    el.innerHTML='<svg aria-hidden="true" viewBox="0 0 28 28" class="sg-symbol sg-day"><circle cx="14" cy="14" r="5.8"/><path d="M14 2v2.6M14 23.4V26M2 14h2.6m18.8 0H26M5.5 5.5l1.8 1.8m13.4 13.4 1.8 1.8M5.5 22.5l1.8-1.8M20.7 7.3l1.8-1.8"/></svg><svg aria-hidden="true" viewBox="0 0 28 28" class="sg-symbol sg-night"><path d="M15 2a8.8 8.8 0 0 0 11 11A12 12 0 1 1 15 2Z"/></svg><span aria-hidden="true" class="sg-lens"><canvas width="320" height="320"></canvas></span>';
    const lens=el.lastElementChild,g=lens.firstChild.getContext('2d'),day=el.firstElementChild,moon=day.nextElementSibling;
    const sky=document.createElement('span');sky.className='sg-sky';sky.setAttribute('aria-hidden','true');el.prepend(sky);
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    const events=new AbortController(),listen=(name,fn)=>el.addEventListener(name,fn,{signal:events.signal});
    let current=+dark,frame=0,drag,swallow=false;
    if(Number.isFinite(width))el.style.setProperty('--sg-w',Math.max(48,width)+'px');
    el.style.setProperty('--sg-glass',clamp(glass));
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
      if(events.signal.aborted)return;
      if(drag?.active){swallow=true;drag=null;el.removeAttribute('data-dragging')}
      dark=!!value;
      cancelAnimationFrame(frame);
      el.setAttribute('aria-checked',String(dark));el.title=dark?'Switch to light mode':'Switch to dark mode';
      const from=current,to=+dark;
      if(reduce.matches||!animate||duration<=0||Math.abs(to-from)<.005){show(to);return}
      const start=performance.now(),length=duration*Math.max(.24,Math.abs(to-from));
      function tick(now){
        const p=clamp((now-start)/length);
        // Two accelerations leave time for the gold rim at the midpoint.
        const k=.46*ease(p/.46)+.10*ease((p-.26)/.48)+.44*ease((p-.55)/.4)+.012*Math.sin(clamp((p-.84)/.16)*Math.PI);
        show(from+(to-from)*k);
        if(p<1&&!reduce.matches)frame=requestAnimationFrame(tick);else show(to);
      }
      frame=requestAnimationFrame(tick);
    }
    listen('pointerdown',e=>{
      if(e.button!==0||!e.isPrimary||drag)return;
      swallow=false;
      drag={id:e.pointerId,x:e.clientX,last:e.clientX,at:e.timeStamp,speed:0,travel:el.getBoundingClientRect().width*.464};
      el.setPointerCapture(e.pointerId);
    });
    listen('pointermove',e=>{
      if(!drag||drag.id!==e.pointerId)return;
      const dx=e.clientX-drag.x;
      if(!drag.active){
        if(Math.abs(dx)<3)return;
        drag.active=true;drag.start=current;cancelAnimationFrame(frame);
        el.setAttribute('data-dragging','');
      }
      const t=clamp(drag.start+dx/drag.travel);
      drag.speed=(e.clientX-drag.last)/Math.max(8,e.timeStamp-drag.at)/drag.travel;
      drag.at=e.timeStamp;drag.last=e.clientX;
      // A soft detent lets the ring stay visible while the pointer is still.
      const delta=t-.5;
      show(.5+delta*ease((Math.abs(delta)-.035)/.095));
    });
    function finish(e){
      if(!drag||e.pointerId!==drag.id)return;
      const d=drag;drag=null;
      el.removeAttribute('data-dragging');
      if(!d.active)return;
      swallow=true;
      const velocity=e.timeStamp-d.at<80?d.speed:0;
      const projected=current+Math.max(-.22,Math.min(.22,velocity*85));
      const next=e.type==='pointerup'?projected>=.5:dark;
      const changed=next!==dark;
      set(next);
      if(changed)onChange(dark);
    }
    for(const name of ['pointerup','pointercancel','lostpointercapture'])listen(name,finish);
    listen('click',e=>{
      if(swallow&&e.detail){swallow=false;e.preventDefault();return}
      set(!dark);onChange(dark);
    });
    set(dark,false);el.hidden=false;
    function destroy(){
      if(events.signal.aborted)return;
      cancelAnimationFrame(frame);events.abort();
      if(drag&&el.hasPointerCapture(drag.id))el.releasePointerCapture(drag.id);
      el.replaceChildren(...originalNodes);el.classList.toggle('sg-eclipse',hadClass);
      for(const [name,value] of attrs){
        if(value===null)el.removeAttribute(name);else el.setAttribute(name,value);
      }
      for(const [name,value,priority] of styles)el.style.setProperty(name,value,priority);
    }
    return {set,destroy,get dark(){return dark}};
  }
  // Reflect the current choice in the page, even if storage is unavailable.
  function page(el,{mode='system',key='',onChange=()=>{},onFrame=()=>{},...options}={}){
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
    const control=mount(el,{...options,dark:active(),onFrame:t=>{apply(t>=.45);onFrame(t)},onChange(dark){
      mode=dark?'dark':'light';
      if(key)try{localStorage.setItem(key,mode)}catch{}
      onChange(mode);
      if(el.id==='appearance'&&window!==parent)parent.postMessage({type:'silkglass-appearance',mode},'*');
    }});
    function set(next,animate=true){mode=next;control.set(active(),animate)}
    function preview(e){
      if(e.source===parent&&e.data?.type==='silkglass-preview'&&valid(e.data.mode))set(e.data.mode);
    }
    if(el.id==='appearance'&&window!==parent&&location.href==='about:srcdoc')addEventListener('message',preview);
    function follow(){if(!valid(mode))set('system',false)}
    os.addEventListener('change',follow);
    function destroy(){control.destroy();os.removeEventListener('change',follow);removeEventListener('message',preview)}
    return {set,destroy,get mode(){return mode}};
  }
  root.SilkglassEclipse={mount,page};
})(globalThis);
