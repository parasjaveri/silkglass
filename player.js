/*!
 * Silkglass 1.1.0 | MIT | Copyright (c) 2026 Paras Javeri
 * The horizontal glass playhead is a real range input. Audio stays on the device.
 */
(() => {
  'use strict';
  if (typeof customElements === 'undefined' || customElements.get('silk-player')) return;
  const {sin, cos, PI, min, max, floor, round, sqrt, hypot} = Math;
  const clamp=(v,a,b)=>min(b,max(a,v));
  const pretty=t=>floor(t/60)+':'+String(floor(t%60)).padStart(2,'0');
  const css=`
    :host{display:block;width:100%;font:500 16px/1.25 Inter,Arial,sans-serif;color:#f8faff;letter-spacing:-.02em;color-scheme:dark}
    :host([hidden]), [hidden]{display:none!important}
    *{box-sizing:border-box}
    .player{container-type:inline-size;position:relative;isolation:isolate;border-radius:32px;overflow:hidden;background:#060913;user-select:none}
    .content{padding:clamp(21px,5cqw,65px);height:clamp(470px,62cqw,690px);display:flex;flex-direction:column}
    header,footer,.group,.icon,.file,.actions,.transport{display:flex;align-items:center}
    header,footer{justify-content:space-between;gap:12px}
    button,.file{font:inherit;color:inherit;background:none;cursor:pointer;border:0;letter-spacing:inherit}
    button:focus-visible,.file:focus-within{outline:2px solid white;outline-offset:4px}
    .group{font-size:clamp(20px,2.6cqw,31px);font-weight:590;letter-spacing:-.066em;gap:10px}
    .group svg{width:1.4em;height:1.15em}
    svg{display:block;width:1.3em;height:1.3em;fill:none;stroke:currentColor;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round;flex:none}
    .file,.icon{position:relative;justify-content:center;border:1px solid #ffffff45;background:#ffffff0d;box-shadow:inset 0 2px 4px #fff1,0 6px 18px #030a231a;backdrop-filter:blur(12px);border-radius:50px}
    .file{font-size:clamp(13px,1.62cqw,18px);height:clamp(41px,5.2cqw,56px);padding:0 1.1em;gap:8px}
    .file:hover,.icon:hover{background:#ffffff23}
    .file input{position:absolute;inset:0;cursor:pointer;opacity:0;max-width:100%}
    .title{position:relative;margin-top:clamp(30px,4cqw,50px);pointer-events:none}
    h2,p{margin:0}
    h2{font-size:clamp(41px,7.4cqw,94px);font-weight:540;letter-spacing:-.075em;line-height:1.16;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;padding-right:.12em}
    .by{font-size:clamp(15px,1.95cqw,23px);color:#c1cef3;letter-spacing:-.032em;font-weight:420;margin-top:.41em}
    .scene{position:absolute;inset:0;z-index:-1;width:100%;height:100%;pointer-events:none}
    .rail{position:absolute;inset:42% 0 18%;border-radius:20px}
    .rail input{margin:0;position:absolute;inset:0;width:100%;height:100%;cursor:ew-resize;opacity:0;touch-action:none}
    .rail:has(input:focus-visible){outline:2px solid #fff;outline-offset:-6px}
    .time{display:flex;align-items:center;gap:.4em;font-variant-numeric:tabular-nums;font-weight:460;letter-spacing:-.035em;font-size:clamp(15px,1.94cqw,23px)}
    .end{color:#afbbdd}
    .transport{gap:11px}
    .icon{width:clamp(44px,5.5cqw,58px);aspect-ratio:1;padding:0}
    .play{background:white;color:#080c1d;width:clamp(54px,7.3cqw,76px);font-size:clamp(18px,2.4cqw,26px)}
    .play:hover{background:#dae9ff}
    .play svg{fill:currentColor}
    .play[aria-pressed=false] .bars,.play[aria-pressed=true] .triangle{display:none}
    .motion[aria-pressed=true] svg{opacity:.52}
    .timeline{height:3px;width:100%;border-radius:8px;background:#c1cfff33;margin-top:auto;margin-bottom:clamp(18px,2.7cqw,32px);overflow:hidden}
    .progress{width:100%;height:100%;background:#f4faff;transform:scaleX(0);transform-origin:left}
    .error{font-size:14px;position:absolute;left:5%;bottom:30%;max-width:90%;padding:10px;background:#0b1839}
    @container(max-width:460px){.content{height:454px}.group{gap:6px}.file{padding:0 .8em}.icon{width:41px}.play{width:50px}.transport{gap:7px}.time{font-size:14px}.by{font-size:15px}}
    @container(max-width:325px){.group{font-size:17px}.file{font-size:12px}.transport{gap:5px}.time{font-size:13px}.icon{width:38px}.play{width:43px}.content{padding:17px}.file svg{display:none}}
    @media (prefers-reduced-motion:reduce){.motion{display:none}}
  `;
  const content=`
    <div class="player">
      <canvas class="scene" aria-hidden="true"></canvas>
      <div class="content">
        <header>
          <div class="group"><svg aria-hidden="true" viewBox="0 0 54 50" stroke-width="2.6"><path d="M3 19C16 -9 36 47 51 15 M3 25C16 -3 36 53 51 21 M3 31C16 3 36 59 51 27 M3 37C16 9 36 65 51 33"/></svg>Silkglass</div>
          <label class="file"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V3m-5 5 5-5 5 5M4 15v5h16v-5"/></svg>Open audio<input type="file" accept="audio/*" aria-label="Open local audio"></label>
        </header>
        <div class="title"><h2></h2><p class="by"></p></div>
        <div class="rail"><input type="range" min="0" max="1000" value="0" step="1" aria-label="Seek through the track"></div>
        <div class="timeline" aria-hidden="true"><div class="progress"></div></div>
        <footer>
          <div class="time"><span class="now">0:00</span><span class="end">/ 0:00</span></div>
          <div class="transport">
            <button type="button" class="icon motion" title="Freeze waves" aria-label="Freeze waves" aria-pressed="false">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 10v4m5-9v14m5-17v20m5-15v10m5-7v4"/></svg>
            </button>
            <button type="button" class="icon restart" title="Replay from start" aria-label="Replay from start">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10a8 8 0 1 1 1.3 7 M4 4v6h6"/></svg>
            </button>
            <button type="button" class="icon play" aria-label="Play" aria-pressed="false">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path class="triangle" d="M7 4.5Q7 3 8.4 4L20 11Q21 12 20 13L8.4 20Q7 21 7 19Z"/><path class="bars" d="M6 5H10V19H6ZM14 5H18V19H14Z"/></svg>
            </button>
          </div>
        </footer>
        <p class="error" role="status" hidden></p>
      </div>
    </div>`;

  // A sphere samples only its own footprint. Cache the red, green and blue
  // ray offsets until the viewport changes. The narrow rim folds back on itself.
  function lensMap(d) {
    const map=new Uint32Array(d*d*3);
    const r=d/2;
    for(let i=0;i<d*d;i++){
      const u=i%d+.5-r,v=floor(i/d)+.5-r;
      const h=hypot(u,v)/r;
      const z=sqrt(max(0,1-h*h));
      const bend=.74-.5*h**10+.83*h**65+.034*z;
      for(let c=0;c<3;c++){
        const f=bend+(c-1)*(.006+.02*h**6);
        const x=clamp(floor(r+u*f),0,d-1), y=clamp(floor(r+v*f),0,d-1);
        map[3*i+c]=(y*d+x)*4+c;
      }
    }
    return map;
  }

  class SilkPlayer extends HTMLElement {
    constructor(){
      super();
      const root=this.attachShadow({mode:'open'});
      const template=document.createElement('template');
      template.innerHTML=content;
      root.append(template.content);
      if('adoptedStyleSheets' in root && 'replaceSync' in CSSStyleSheet.prototype){
        const s=new CSSStyleSheet();
        s.replaceSync(css);
        root.adoptedStyleSheets=[s];
      }else{
        const s=document.createElement('style');
        s.textContent=css;
        root.append(s);
      }
      const $=q=>root.querySelector(q);
      this.canvas=$('canvas');
      this.g=this.canvas.getContext('2d',{alpha:false,willReadFrequently:true});
      this.stamp=document.createElement('canvas');
      this.stampCtx=this.stamp.getContext('2d');
      this.media=new Audio();
      this.media.preload='metadata';
      this.titleEl=$('h2');
      this.artist=$('.by');
      this.now=$('.now');
      this.end=$('.end');
      this.fill=$('.progress');
      this.playBtn=$('.play');
      this.rail=$('.rail input');
      this.rail.disabled=true;
      this.message=$('.error');
      this.reduced=matchMedia('(prefers-reduced-motion: reduce)');
      this.visible=true;
      this.frozen=false;
      this.level=0;
      this.high=0;
      this.last=0;
      this.tick=this.tick.bind(this);
      this.update=this.update.bind(this);
      this.refresh=this.refresh.bind(this);
      this.playBtn.addEventListener('click',()=>this.media.paused?this.play():this.pause());
      $('.restart').addEventListener('click',()=>{if(this.media.src){this.media.currentTime=0;this.play()}});
      $('.motion').addEventListener('click',e=>{
        this.frozen=!this.frozen;
        e.currentTarget.setAttribute('aria-pressed',this.frozen);
        const label=this.frozen?'Resume waves':'Freeze waves';
        e.currentTarget.setAttribute('aria-label',label);
        e.currentTarget.title=label;
        this.refresh();
      });
      const input=$('input[type=file]');
      input.addEventListener('change',()=>{
        const file=input.files[0];
        if(!file)return;
        this.loadFile(file);
        input.value='';
        this.play();
      });
      this.rail.addEventListener('input',()=>{
        if(Number.isFinite(this.media.duration)){
          this.media.currentTime=Number(this.rail.value)*.001*this.media.duration;
          this.update();
          this.paint();
        }
      });
      this.rail.addEventListener('keydown',e=>{
        if (!['ArrowRight','ArrowLeft'].includes(e.key))return;
        e.preventDefault();
        this.media.currentTime=clamp(this.media.currentTime+(e.key==='ArrowRight'?1:-1),0,this.media.duration);
        this.update();
        this.paint();
      });
      for(const event of ['loadedmetadata','timeupdate','seeked','durationchange']){
        this.media.addEventListener(event,()=>{this.update();if(this.media.paused||this.frozen||this.reduced.matches)this.paint()});
      }
      for(const event of ['playing','pause','ended'])this.media.addEventListener(event,this.refresh);
      this.media.addEventListener('error',()=>{if(this.media.getAttribute('src'))this.fail()});
    }
    connectedCallback(){
      if(!this.media.getAttribute('src')){
        this.titleEl.textContent=this.getAttribute('track')||'Choose a track';
        this.artist.textContent=this.getAttribute('artist')||'Audio stays on this device';
        if(this.getAttribute('src')){
          const url=new URL(this.getAttribute('src'),document.baseURI);
          if(location.protocol==='file:' || url.origin===location.origin)this.setTrack(url);
          else this.fail();
        }
      }
      this.ro=new ResizeObserver(()=>this.resize());
      this.ro.observe(this.canvas);
      this.io=new IntersectionObserver(([e])=>{this.visible=e.isIntersecting;this.refresh()});
      this.io.observe(this);
      this.reduced.addEventListener('change',this.refresh);
      document.addEventListener('visibilitychange',this.refresh);
      this.resize();this.update();this.refresh();
    }
    disconnectedCallback(){
      this.pause();
      this.io.disconnect();
      this.ro.disconnect();
      this.reduced.removeEventListener('change',this.refresh);
      document.removeEventListener('visibilitychange',this.refresh);
      cancelAnimationFrame(this.frame);
      this.fetching?.abort();
      this.media.removeAttribute('src');
      this.media.load();
      if(this.url)URL.revokeObjectURL(this.url);
      this.url=null;
      this.context?.suspend().catch(()=>{});
    }
    async setTrack(url){
      if(url.protocol==='file:'){this.media.src=url.href;return}
      // A small demo track must be seekable even on static servers that
      // ignore Range. Keep normal streaming for large or ranged media.
      const abort=this.fetching=new AbortController();
      this.playBtn.disabled=true;
      try{
        const response=await fetch(url,{signal:abort.signal});
        if(!response.ok)throw new Error();
        const n=Number(response.headers.get('Content-Length'));
        if(n>0 && n<=4000000 && !response.headers.get('Accept-Ranges')?.includes('bytes')){
          const data=await response.blob();
          if(abort.signal.aborted)return;
          this.url=URL.createObjectURL(data);
          this.media.src=this.url;
        }else{
          response.body?.cancel();
          this.media.src=url.href;
        }
      }catch(e){
        if(!abort.signal.aborted)this.media.src=url.href;
      }finally{
        if(!abort.signal.aborted)this.playBtn.disabled=false;
      }
    }
    loadFile(file){
      this.pause();
      this.fetching?.abort();
      this.playBtn.disabled=false;
      if(this.url)URL.revokeObjectURL(this.url);
      this.url=URL.createObjectURL(file);
      this.media.src=this.url;
      this.titleEl.textContent=file.name.replace(/\.[^.]*$/,'');
      this.artist.textContent='Playing from your device';
      this.message.hidden=true;
    }
    fail(){
      this.message.hidden=false;
      this.message.textContent='Choose a supported audio file from this device.';
      this.refresh();
    }
    async play(){
      if(!this.media.src){this.shadowRoot.querySelector('input').click();return}
      this.message.hidden=true;
      try{
        // Local files opened through file:// can play but may be silent to
        // Web Audio. A user-selected file always uses a local blob URL.
        if(!this.context && window.AudioContext && (location.protocol!=='file:' || this.url)){
          this.context=new AudioContext();
          this.analyser=this.context.createAnalyser();
          this.analyser.fftSize=1024;
          this.analyser.smoothingTimeConstant=.55;
          this.bins=new Uint8Array(this.analyser.frequencyBinCount);
          this.source=this.context.createMediaElementSource(this.media);
          this.source.connect(this.analyser).connect(this.context.destination);
        }
        if(this.context?.state==='suspended')await this.context.resume();
        await this.media.play();
      }catch(e){if(e.name!=='AbortError')this.fail()}
    }
    pause(){this.media.pause()}
    update(){
      const t=this.media.currentTime||0;
      const d=this.media.duration;
      const ok=Number.isFinite(d)&&d>0;
      this.rail.disabled=!ok;
      this.fraction=ok?clamp(t/d,0,1):0;
      this.now.textContent=pretty(t);
      this.end.textContent='/ '+pretty(ok?d:0);
      this.fill.style.transform='scaleX('+this.fraction+')';
      this.rail.value=round(this.fraction*1000);
      this.rail.setAttribute('aria-valuetext',pretty(t)+' of '+pretty(ok?d:0));
    }
    refresh(){
      cancelAnimationFrame(this.frame);
      const playing=!this.media.paused;
      this.playBtn.setAttribute('aria-label',playing?'Pause':'Play');
      this.playBtn.setAttribute('aria-pressed',playing);
      if(!this.visible||document.hidden||!this.isConnected)return;
      if(!playing||this.frozen||this.reduced.matches)this.paint();
      else this.frame=requestAnimationFrame(this.tick);
    }
    tick(t){
      if(t-this.last>=1000/40){
        this.last=t;
        if(this.analyser){
          this.analyser.getByteFrequencyData(this.bins);
          const bass=max(this.bins[1],this.bins[2],this.bins[3]);
          // Compress the noise floor so a kick has a visible leading edge.
          const level=clamp((bass-185)/69,0,1)**3;
          this.level+=(level-this.level)*(level>this.level ? .9 : .23);
          let sum=0;
          for(let j=18;j<97;j++)sum+=this.bins[j];
          this.high+=(min(1,sum/12900)-this.high)*.6;
        }
        this.update();
        this.paint();
      }
      this.frame=requestAnimationFrame(this.tick);
    }
    resize(){
      const w=this.canvas.clientWidth,h=this.canvas.clientHeight;
      if(!w||!h||!this.g)return;
      const k=this.scale=min(devicePixelRatio||1,2,1600/w);
      this.w=this.canvas.width=round(w*k);
      this.h=this.canvas.height=round(h*k);
      this.d=2*round(min(w*.145,h*.124)*k);
      const inset=max(0,this.d*.64/k-8);
      this.rail.parentElement.style.left=inset+'px';
      this.rail.parentElement.style.right=inset+'px';
      if(!this.d)return;
      this.stamp.width=this.stamp.height=this.d;
      this.pixels=this.stampCtx.createImageData(this.d,this.d);
      this.map=lensMap(this.d);
      this.paint();
    }
    paint(){
      const {g,w,h,d}=this;
      if(!g||!d||!this.isConnected)return;
      const still=this.frozen||this.reduced.matches;
      const pos=this.fraction||0;
      const t=still?0:this.media.currentTime||0;
      const beat=still?0:this.level,high=still?0:this.high;
      const x=round(d*.64+(w-1.28*d)*pos);
      const y=round(h*(.602+.029*sin(t*.92)));
      const night=g.createLinearGradient(0,0,0,h);
      night.addColorStop(0,'#060913');
      night.addColorStop(.44,'#0b1537');
      night.addColorStop(.66,'#102670');
      night.addColorStop(1,'#05091a');
      g.fillStyle=night;g.fillRect(0,0,w,h);
      g.globalCompositeOperation='lighter';
      const bloom=g.createRadialGradient(x,y,1,x,y,h*(.36+beat*.12));
      bloom.addColorStop(0,'rgba(30,72,170,'+(.6+beat*.38)+')');
      bloom.addColorStop(1,'rgba(14,32,122,0)');
      g.fillStyle=bloom;g.fillRect(0,0,w,h);
      const stops=['#4f67fd','#2696ff','#8ae9ff','#d7faff','#8471ff','#4b43fc'];
      const grad=g.createLinearGradient(0,0,w,0);
      stops.forEach((c,i)=>grad.addColorStop(i/5,c));
      g.strokeStyle=grad;
      // Frequency bands control the two folded ribbons independently.
      const n=clamp(round(w/8),65,155);
      const spread=.135+beat*.116;
      for(let j=0;j<2;j++){
        for(let i=0;i<n;i++){
          const v=i/(n-1),q=v-.5;
          const a=.33+.085*sin(t*.68+j*2);
          const b=.68+.1*cos(t*.54+j);
          const m=.582+.036*sin(t+j*3)+q*.07;
          const delta=(q*.87+.29)*spread;
          const start=.60+spread*.55*cos(t*.83+v*2+j*2.7);
          const h1=.51+spread*q+.083*sin(t*.84+v+j);
          const h2=.62+q*spread+.072*cos(t*.67+j*2+v*1.8);
          g.beginPath();
          g.moveTo(-w*.13,h*(start-.15*q));
          g.bezierCurveTo(w*.04,h*(m+q*.55),w*(a-.17),h*(h1-delta),w*a,h*h1);
          g.bezierCurveTo(w*(a+.17),h*(h1+delta),w*(b-.14),h*(h2+(.12+high*.11)*sin(3.8*v+t*.87+j*2)),w*b,h*h2);
          g.bezierCurveTo(w*(b+.14),h*(h2-(.12+high*.11)*sin(3.8*v+t*.87+j*2)),w*.92,h*(m+.36*q+.14*sin(j*4+t)),w*1.18,h*(.64-q*.35));
          g.lineWidth=this.scale*(j ? .68 : .83);
          g.globalAlpha=(j ? .156 : .35)*(.24+.76*sin(v*PI))*(i%5===0?1.7:1);
          g.stroke();
        }
      }
      g.globalAlpha=1;
      for(let i=0;i<100;i++){
        const u=(.618034*i+.009*t)%1,py=.6+.14*sin(i*62.59+t*.4);
        g.fillStyle='rgba(148,205,255,'+(.18+.28*high)+')';
        g.fillRect(w*u,h*py,1.25*this.scale,1.25*this.scale);
      }
      g.globalCompositeOperation='source-over';
      this.lens(x,y);
    }
    lens(x,y){
      const {g,d,map,pixels}=this;
      const r=d/2;
      const src=g.getImageData(x-r,y-r,d,d).data, dst=pixels.data;
      for(let i=0,k=0;i<dst.length;i+=4){
        dst[i]=src[map[k++]];
        dst[i+1]=src[map[k++]];
        dst[i+2]=src[map[k++]];
        dst[i+3]=255;
      }
      this.stampCtx.putImageData(pixels,0,0);
      g.save();
      g.translate(x,y);
      g.beginPath();g.arc(0,0,r,0,2*PI);g.clip();
      g.drawImage(this.stamp,-r,-r);
      const rim=g.createRadialGradient(0,0,r*.37,0,0,r);
      for(const [offset,color] of [[0,'#09155011'],[.55,'#adccff11'],[.8,'#01073e65'],[.92,'#97deff60'],[.98,'#e5faffab'],[1,'#fffffffe']])rim.addColorStop(offset,color);
      g.fillStyle=rim;g.fillRect(-r,-r,d,d);
      const shine=g.createLinearGradient(-r,-r,r*.2,r);
      shine.addColorStop(.05,'#fffffff7');shine.addColorStop(.44,'#ffffff05');shine.addColorStop(.83,'#273dbc0c');shine.addColorStop(1,'#86f8ff90');
      g.fillStyle=shine;g.fillRect(-r,-r,d,d);
      g.strokeStyle='#fffd';g.lineWidth=r*.033;
      g.beginPath();g.arc(0,0,.93*r,3.77,4.82);g.stroke();
      g.beginPath();g.arc(0,0,.946*r,.72,1.52);g.stroke();
      g.lineCap='round';g.lineWidth=r*.039;g.shadowColor='#041539';g.shadowBlur=4;
      for(const dir of [-1,1]){
        g.beginPath();g.moveTo(r*.14*dir,-.085*r);g.lineTo(.23*r*dir,0);g.lineTo(.14*r*dir,.085*r);g.stroke();
      }
      g.restore();
    }
  }
  customElements.define('silk-player',SilkPlayer);
})();
