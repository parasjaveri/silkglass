/*! Silkglass Resonance · MIT · Copyright (c) 2026 Paras Javeri */
(()=>{
  'use strict';
  const root=document.getElementById('resonance');
  const get=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)];
  const scene=get('.instrument'),canvas=get('canvas'),g=canvas.getContext('2d');
  const forms=all('.forms button'),slider=get('.depth input'),expand=get('.expand');
  const addLink=document.querySelector('a[href="index.html#resonance"]');
  const opening=Math.max(0,forms.findIndex(btn=>btn.textContent===root.dataset.shape));
  const order=[opening,(opening+1)%3,(opening+2)%3];
  const play=get('.listen'),status=get('[role=status]'),reset=get('.reset'),freeze=get('.freeze');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const {sin,cos,PI,min,max,hypot}=Math,tau=2*PI;
  const clamp=x=>max(0,min(1,x)),lerp=(a,b,t)=>a+(b-a)*t;
  let yaw=0,pitch=-.24,spin=0,phase=0,target=opening,form=opening,progress=0,depth=Number(root.dataset.depth??62);
  slider.value=depth;get('output').textContent=depth+'%';
  function syncLink(){
    if(addLink)addLink.href='index.html#resonance/'+forms[Math.round(target)].textContent+'/'+depth;
  }
  // Only manual edits set the opening view. Scrolling is for exploration.
  function sendSetting(key,value){
    if(window!==window.top)parent.postMessage({type:'silkglass-resonance',key,value},'*');
  }
  let w,h,raf=0,last=0,visible=false,frozen=false,drag=null,force=true;
  let ctx,analyser,bins,source,audio,url,loop,playing=false,loading=false,low=0,mid=0,high=0;
  let music,offset=0,started=0;
  const AudioEngine=window.AudioContext||window.webkitAudioContext;
  const scoreLabel='Original score · Audio stays on your device';
  if(!AudioEngine){
    play.hidden=true;get('.recording').hidden=true;
    status.textContent='Sound needs a browser with Web Audio.';
  }
  /*sculpture*/
  function schedule(repaint=true){
    if(repaint)force=true;
    if(!raf&&visible&&!document.hidden)raf=requestAnimationFrame(tick);
  }
  function tick(now){
    raf=0;
    const dt=last?min(.085,(now-last)/1000):.016;
    const moving=!frozen&&!reduced.matches;
    if(!force&&dt<.029){schedule(false);return}
    last=now;
    if(moving){
      phase+=dt*(.92+low*.9);
      if(!drag)spin+=dt*.19;
      if(playing&&analyser){
        analyser.getByteFrequencyData(bins);
        const band=(from,to)=>{
          let sum=0,n=0;
          for(let i=from;i<to;i++){sum+=bins[i];n++}
          return sum/(255*n);
        };
        low=band(1,6);mid=band(6,43);high=band(43,180);
      }else low=mid=high=0;
    }
    form=moving?lerp(form,target,1-Math.exp(-dt*10)):target;
    if(Math.abs(form-target)<.001)form=target;
    if(w&&h)sculpture(g,w,h);
    force=false;
    if(moving)schedule(false);
  }
  function resize(){
    w=canvas.clientWidth;h=canvas.clientHeight;
    if(!w||!h)return;
    const d=min(window.devicePixelRatio||1,2,2000/w,1600/h);
    canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
    g.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
    scrollScene(true);schedule();
  }
  function select(value){
    target=value;
    root.style.setProperty('--accent-light',['#ff9352','#61dcff','#ff91ea'][Math.round(value)]);
    forms.forEach((btn,i)=>btn.setAttribute('aria-pressed',i===Math.round(target)));
    syncLink();
    schedule();
  }
  function scrollScene(resized=false){
    if(root.classList.contains('immersive'))return;
    const rect=root.getBoundingClientRect(),distance=rect.height-scene.offsetHeight;
    root.classList.toggle('is-active',rect.top<55&&rect.bottom>84);
    if(distance<=1||reduced.matches)return;
    const next=clamp(-rect.top/distance);
    if(next===progress&&!resized)return;
    progress=next;
    scene.style.setProperty('--progress',progress);
    const x=clamp((progress-.22)/.20)+clamp((progress-.66)/.20);
    select(x<1?lerp(order[0],order[1],x):lerp(order[1],order[2],x-1));
  }
  forms.forEach((btn,i)=>btn.onclick=()=>{
    const span=root.offsetHeight-scene.offsetHeight;
    if(!reduced.matches&&span>1){
      window.scrollTo({top:scrollY+root.getBoundingClientRect().top+span*[0,.5,1][order.indexOf(i)],behavior:'instant'});
    }
    select(i);
    sendSetting('shape',btn.textContent);
  });
  slider.oninput=()=>{
    depth=Number(slider.value);
    get('output').textContent=depth+'%';syncLink();schedule();
    sendSetting('depth',depth);
  };
  function enlarge(on){
    root.classList.toggle('immersive',on);
    expand.setAttribute('aria-pressed',on);
    expand.title=on?'Exit artwork':'Expand artwork';
    expand.setAttribute('aria-label',expand.title);
    get('.expand path').setAttribute('d',on?'M9 3v6H3m12-6v6h6m-6 12v-6h6M9 21v-6H3':'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6');
    resize();
  }
  expand.onclick=()=>enlarge(!root.classList.contains('immersive'));
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&root.classList.contains('immersive'))enlarge(false);
  });
  canvas.onpointerdown=e=>{
    if(!e.isPrimary)return;
    drag={x:e.clientX,y:e.clientY,yaw,pitch};canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    if(!drag||!e.isPrimary)return;
    yaw=drag.yaw+(e.clientX-drag.x)*.009;pitch=drag.pitch-(e.clientY-drag.y)*.009;schedule();
  };
  canvas.onlostpointercapture=()=>{drag=null};
  canvas.onkeydown=e=>{
    if(!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key))return;
    e.preventDefault();
    if(e.key==='ArrowRight'||e.key==='ArrowLeft')yaw+=e.key==='ArrowRight'?.2:-.2;
    else pitch+=e.key==='ArrowUp'?.2:-.2;
    schedule();
  };
  freeze.onclick=()=>{frozen=!frozen;freeze.setAttribute('aria-pressed',frozen);freeze.textContent=frozen?'Resume':'Freeze';schedule()};
  get('.still').onclick=()=>{
    const art=document.createElement('canvas');art.width=2400;art.height=1800;
    sculpture(art.getContext('2d'),art.width,art.height,true);
    art.toBlob(blob=>{
      if(!blob)return;
      const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='resonance.png';a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),30000);
    });
  };
  // A sixteen-beat score synthesised locally, with a low pulse and plucked harmonics.
  function score(){
    const rate=24000,step=.72,len=Math.round(rate*16*step);
    const buffer=ctx.createBuffer(1,len,rate),samples=buffer.getChannelData(0);
    const notes=[0,7,14,19,3,10,15,22,-2,5,12,17,-5,2,10,14];
    for(let beat=0;beat<16;beat++){
      const start=Math.round(beat*step*rate),freq=164.814*Math.pow(2,notes[beat]/12);
      for(let i=0;i<rate*3;i++){
        const t=i/rate,a=tau*t*freq;
        let v=.23*(1-Math.exp(-t*170))*Math.exp(-t*2.5)*(sin(a)+.4*sin(2.002*a)+.15*sin(5.01*a));
        if(beat%2===0)v+=.42*Math.exp(-t*4.2)*sin(tau*(55*t+2.6*(1-Math.exp(-t*22))));
        samples[(start+i)%len]+=v;
      }
    }
    return buffer;
  }
  function state(on){
    playing=on;play.setAttribute('aria-pressed',on);
    get('.listen span').textContent=on?'Pause':audio?'Play file':'Play sound';
    get('.listen path').setAttribute('d',on?'M5 4h5v16H5zM14 4h5v16h-5z':'M6 3 21 12 6 21Z');
    schedule();
  }
  function stop(){
    if(loop){
      offset=(offset+ctx.currentTime-started)%music.duration;
      loop.stop();loop.disconnect();loop=null;
    }
    if(audio)audio.pause();
    state(false);
  }
  function release(){
    stop();
    if(source){source.disconnect();source=null}
    if(audio){audio.onended=audio.onerror=null;audio.removeAttribute('src');audio.load();audio=null}
    if(url){URL.revokeObjectURL(url);url=null}
    offset=0;reset.hidden=true;status.textContent=scoreLabel;state(false);
  }
  async function start(){
    if(loading)return;
    loading=true;
    const track=audio;
    try{
      if(!ctx){
        ctx=new AudioEngine();analyser=ctx.createAnalyser();analyser.fftSize=1024;
        analyser.smoothingTimeConstant=.72;bins=new Uint8Array(analyser.frequencyBinCount);analyser.connect(ctx.destination);
      }
      await ctx.resume();
      if(track!==audio)return;
      if(audio){
        if(!source){source=ctx.createMediaElementSource(audio);source.connect(analyser)}
        await audio.play();
        if(audio!==track||audio.paused)return;
      }else{
        if(!music)music=score();
        loop=ctx.createBufferSource();loop.buffer=music;loop.loop=true;loop.connect(analyser);
        started=ctx.currentTime;loop.start(0,offset);
        status.textContent=scoreLabel;
      }
      state(true);
    }catch{
      if(track===audio){stop();status.textContent=track?'Cannot play this file. Try MP3 or WAV.':'Audio unavailable in this browser.'}
    }finally{loading=false}
  }
  play.onclick=()=>playing?stop():start();
  get('.recording input').onchange=e=>{
    const file=e.target.files[0];if(!file)return;
    e.target.value='';release();
    audio=new Audio();url=URL.createObjectURL(file);
    audio.onended=()=>state(false);
    audio.onerror=()=>{stop();status.textContent='Cannot play this file. Try MP3 or WAV.'};
    status.textContent=file.name;reset.hidden=false;audio.src=url;
    state(false);start();
  };
  reset.onclick=release;
  function preference(){
    get('.inscription small').textContent=reduced.matches?'Drag to rotate · Choose a shape':'Drag to rotate · Scroll to reshape';
    resize();
  }
  reduced.addEventListener('change',preference);
  addEventListener('scroll',()=>scrollScene(),{passive:true});
  addEventListener('pagehide',()=>{stop();if(ctx)ctx.suspend()});
  new ResizeObserver(resize).observe(scene);
  new ResizeObserver(preference).observe(root);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if(!visible){cancelAnimationFrame(raf);raf=0;if(playing)stop()}
    else schedule();
  }).observe(scene);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else schedule()});
  select(opening);preference();
})();
