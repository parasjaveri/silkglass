/*!
 * Silkglass 1.2.0 | Copyright (c) 2026 Paras Javeri | MIT
 * https://github.com/parasjaveri/silkglass
 */
(() => {
  'use strict';
  if (typeof customElements === 'undefined' || customElements.get('silk-glass')) return;

  const {sin, cos, PI, abs, sqrt, round, min, max} = Math;
  const clamp = (v, a, b) => min(max(v, a), b);
  const palettes = {
    cobalt: ['#123ee8', '#1763ff', '#4261f7', '#0c39cf', '#629aff'],
    ink: ['#0e1118', '#252834', '#06090e', '#181b23', '#596579'],
    iris: ['#6824dd', '#9365ff', '#ab5cf6', '#5733d9', '#ee76d2'],
    ember: ['#e63305', '#ff681a', '#fa4310', '#ec2143', '#ffae42']
  };

  function draw(g, width, height, phase, palette, layout) {
    const quiet = layout === 'hero';
    const ink = g.createLinearGradient(0, 0, width, height * .12);
    palette.forEach((color, i) => ink.addColorStop(i / 4, color));
  function surface(t, back) {
    const a=sin(t), b=cos(t), c=sin(2*t+.6), d=cos(2*t-.5);
    const count=Math.min(186,Math.max(93,Math.round(width*.125)));
    // Each fibre runs through three smooth spans of a twisting sheet.
    const start=.50 + .14*a;
    const x1=.276+.054*b, y1=.65+.095*c;
    const x2=.61+.065*a, y2=.51+.15*b;
    const thru=.28+.11*c;
    const end=.53+.19*d;
    const x3=.85+.065*sin(t-.9);
    const vOffset=back ? .13 : 0;
    for(let i=0;i<=count;i++){
      const v=i/count;
      const u=v-.5;
      const fold=sin(v*PI);
      const sheen=cos(PI*2*(v+.12*b));
      const warp=.085*fold*sin(t+v*2.5);
      const curl=.022*fold*sin(v*PI*2+t);
      const p1=y1-.22*u+.04*fold*b;
      const p2=y2+.37*u+.1*fold*a;
      const control=thru-.60*u+warp;
      const cross=x2+.09*u;
      g.beginPath();
      g.moveTo(-.10*width,height*(start-.61*u+vOffset));
      g.bezierCurveTo(
        width*.105,height*(start+.76*u+.09*c+vOffset),
        width*(x1-.113),height*(p1+.24*u-.10*a+vOffset),
        width*x1,height*(p1+vOffset)
      );
      g.bezierCurveTo(
        width*(x1+.113),height*(p1-.24*u+.10*a+vOffset),
        width*(cross-.114),height*(p2+control+vOffset),
        width*cross,height*(p2+vOffset)
      );
      g.bezierCurveTo(
        width*(cross+.114),height*(p2-control+vOffset),
        width*(x3+.14*u),height*(.14+.93*u-.19*d+curl+vOffset),
        width*1.08,height*(end-.71*u+.16*b+vOffset)
      );
      const strength= Math.pow(.98*fold+.02,.56)*(.76+.24*sheen);
      g.lineWidth = quiet ? (back ? 1.28 : .76) : back ? .88 : (i % 5 === 0 ? 1.2 : .8);
      g.strokeStyle=ink;
      g.globalAlpha = quiet ? (back ? .088 : .39)*strength*(i%4===0 ? 1 : .77) :
        Math.min(1,(back ? .21 : .76)*strength*(i%5 === 0 ? 1.25 : .86));
      g.stroke();
    }
  }
    g.clearRect(0,0,width,height);
    g.save();
    // Leave the headline on clear paper. The original portfolio layout
    // opens up at the centre, while the demo puts a fold under the lens.
    if (quiet && width<=720) {
      g.translate(-.22*width,height*.46);
      g.scale(1.44,.52);
    } else {
      g.translate(0, height * .146);
      g.scale(1, .74);
    }
    g.save();
    g.translate(width, height*.16);
    g.scale(-1,.92);
    surface(phase+2.1,true);
    g.restore();
    surface(phase,false);
    g.restore();
    // Mask the drawing before sampling it, so glass sees exactly the same
    // white space as the reader, even on top of the headline.
    if (quiet) {
      g.save();
      g.globalCompositeOperation='destination-in';
      const fade=g.createLinearGradient(0,0,0,height);
      const stops=width<=720?[[.54,0],[.7,.2],[.85,1],[.93,1],[1,0]]:[[.01,0],[.23,1],[.89,1],[1,0]];
      stops.forEach(([offset,alpha])=>fade.addColorStop(offset,'rgba(0,0,0,'+alpha+')'));
      g.fillStyle=fade;
      g.fillRect(0,0,width,height);
      if(width>720){
        g.scale(width*.51,height*.56);
        const center=g.createRadialGradient(.5/.51,.42/.56,0,.5/.51,.42/.56,1);
        center.addColorStop(.12,'transparent');
        center.addColorStop(.53,'#0001');
        center.addColorStop(.99,'#000');
        g.fillStyle=center;
        g.fillRect(0,0,2,2);
      }
      g.restore();
    }
  }

  // Build the inverse optical map once for a given lens, not per frame.
  // At the centre a mild magnification keeps details. Along the curved lip,
  // rays turn steeply toward the interior, then sweep back to the rim.
  function optics(w,h,r,power) {
    const map = new Int32Array(w*h*3);
    const radius = min(w,h)/2;
    let offset=0;
    for (let y=0;y<h;y++) {
      for (let x=0;x<w;x++) {
        const dx=x+.5-w/2, dy=y+.5-h/2;
        const a=max(0,abs(dx)-w/2+r), b=max(0,abs(dy)-h/2+r);
        const depth=max(0,r-sqrt(a*a+b*b));
        const lip=clamp(1-depth/(radius*.34),0,1);
        const bend=power*(.185 + .465*Math.pow(lip,2.5) - .72*Math.pow(lip,15));
        const split=power*.024*lip;
        for (let k=-1;k<=1;k++) {
          const f=1-bend+split*k;
          const sx=clamp(round(x+(f-1)*dx),0,w-1);
          const sy=clamp(round(y+(f-1)*dy),0,h-1);
          map[offset++]=(sy*w+sx)*4;
        }
      }
    }
    return map;
  }

  const styles = `
    :host{display:block;position:relative;isolation:isolate;overflow:hidden;height:360px;min-height:80px;background:#fff}
    :host([hidden]),[hidden]{display:none!important}
    canvas{display:block;width:100%;height:100%;pointer-events:none}
    .field{position:absolute;inset:0}
    .lens{box-sizing:border-box;position:absolute;padding:0;border:0;background:white;color:#151720;
      user-select:none;touch-action:none;cursor:grab;-webkit-tap-highlight-color:transparent;
      box-shadow:0 2px 3px #0f21592b,0 9px 21px -7px #132a653b,0 21px 44px -14px #0f277337}
    .lens:active{cursor:grabbing}
    .lens:focus-visible{outline:3px solid #134fff;outline-offset:5px}
    .lens canvas{border-radius:inherit}
    .lens::before,.lens::after{content:"";position:absolute;inset:0;pointer-events:none;border-radius:inherit}
    .lens::before{
      box-shadow:inset 0 0 0 1px #fff9,inset 0 0 3px 1px white,inset 0 0 0 4px #ffffff52,
        inset 0 0 12px 6px #50629540,inset 0 0 24px 8px #ffffff70;
      background:linear-gradient(134deg,#fff8 1%,#fff2 28%,#eff6ff08 49%,#375e9d12 77%,#fff9)}
    .lens::after{
      inset:1px;border:2px solid transparent;
      background:conic-gradient(from 30deg,#fff0,white 14%,#25316a52 21%,#fff1 24%,white 36%,#fff4 48%,#0f224c52 61%,#fff0 62%,#fff 74%,white 85%,#6674ab63 91%,#fff0) border-box;
      -webkit-mask:linear-gradient(#fff 0 0) padding-box,linear-gradient(#fff 0 0);
      -webkit-mask-composite:xor;mask-composite:exclude}
    .lens svg{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:26px;height:26px;fill:#151924;filter:drop-shadow(0 1px 2px #fffd);pointer-events:none}
    .lens:active svg{opacity:.35}
    @media (forced-colors:active){.lens{outline:1px solid ButtonText}.lens svg{fill:ButtonText}}
  `;

  class SilkGlass extends HTMLElement {
    static get observedAttributes() {
      return ['palette','speed','size','strength','shape','paused','layout','x','y'];
    }
    constructor() {
      super();
      const root=this.attachShadow({mode:'open'});
      // Prefer a local stylesheet object so strict hosts do not need inline CSS.
      if ('adoptedStyleSheets' in root && 'replaceSync' in CSSStyleSheet.prototype) {
        const sheet = new CSSStyleSheet();
        sheet.replaceSync(styles);
        root.adoptedStyleSheets = [sheet];
      } else {
        const style = document.createElement('style');
        style.textContent = styles;
        root.append(style);
      }
      const ui = document.createElement('template');
      ui.innerHTML = `
        <canvas class="field" aria-hidden="true"></canvas>
        <button type="button" class="lens" aria-label="Move glass with arrow keys. Press Home to reset." title="Drag to move. Click to reset.">
          <canvas aria-hidden="true"></canvas>
          <svg viewBox="0 0 26 26" aria-hidden="true">
            <circle cx="9.5" cy="6" r="1.85"/><circle cx="16.5" cy="6" r="1.85"/>
            <circle cx="9.5" cy="13" r="1.85"/><circle cx="16.5" cy="13" r="1.85"/>
            <circle cx="9.5" cy="20" r="1.85"/><circle cx="16.5" cy="20" r="1.85"/>
          </svg>
        </button>`;
      root.append(ui.content);
      this.field=root.querySelector('.field');
      this.lens=root.querySelector('button');
      this.glass=this.lens.querySelector('canvas');
      this.ctx=this.field.getContext('2d',{willReadFrequently:true});
      this.out=this.glass.getContext('2d',{alpha:false});
      this.phase=0;
      this.media=matchMedia('(prefers-reduced-motion: reduce)');
      this.tick=this.tick.bind(this);
      this.refresh=this.refresh.bind(this);
      this.lens.addEventListener('pointerdown',e=>{
        if (!e.isPrimary || e.button !== 0) return;
        this.lens.setPointerCapture(e.pointerId);
        this.drag={id:e.pointerId,x:e.clientX,y:e.clientY,u:this.u,v:this.v};
        this.moved=false;
      });
      this.lens.addEventListener('pointermove',e=>{
        if(this.drag?.id!==e.pointerId) return;
        const dx=e.clientX-this.drag.x, dy=e.clientY-this.drag.y;
        if(!this.moved && abs(dx)+abs(dy)<3)return;
        this.moved=true;
        this.place(this.drag.u+dx/this.clientWidth,this.drag.v+dy/this.clientHeight);
      });
      this.lens.addEventListener('lostpointercapture',()=>{this.drag=null});
      this.lens.addEventListener('click',e=>{
        if(!this.moved || e.detail===0)this.reset();
        this.moved=false;
      });
      this.lens.addEventListener('keydown',e=>{
        const d=e.shiftKey ? 32 : 8;
        const delta={ArrowLeft:[-d,0],ArrowRight:[d,0],ArrowUp:[0,-d],ArrowDown:[0,d]};
        if (e.key==='Home') {e.preventDefault(); this.reset();}
        else if (delta[e.key]){
          e.preventDefault();
          const [dx,dy]=delta[e.key];
          this.place(this.u+dx/this.clientWidth,this.v+dy/this.clientHeight);
        }
      });
    }
    number(key,fallback,lo,hi) {
      const value=this.getAttribute(key);
      const n=Number(value);
      return value===null || !Number.isFinite(n) ? fallback : clamp(n,lo,hi);
    }
    connectedCallback() {
      if(!this.ctx || !this.out){this.lens.hidden=true;return}
      this.ready=true;
      this.inView=true;
      this.ro=new ResizeObserver(()=>this.layout());
      this.ro.observe(this);
      this.io=new IntersectionObserver(([entry])=>{
        this.inView=entry.isIntersecting;
        this.refresh();
      });
      this.io.observe(this);
      this.media.addEventListener('change',this.refresh);
      document.addEventListener('visibilitychange',this.refresh);
      this.layout();
      this.refresh();
    }
    disconnectedCallback() {
      this.ready=false;
      this.ro?.disconnect();
      this.io?.disconnect();
      this.media.removeEventListener('change',this.refresh);
      document.removeEventListener('visibilitychange',this.refresh);
      cancelAnimationFrame(this.frame);
    }
    attributeChangedCallback(key,old,value) {
      if (!this.ready || old===value) return;
      if (key==='x'||key==='y') this.reset();
      else if (key==='paused'||key==='speed') this.refresh();
      else this.layout();
    }
    get position() {return {x:this.u,y:this.v}}
    reset() {this.place(this.number('x',.5,0,1),this.number('y',.57,0,1))}
    place(u,v) {
      if (!this.field.width || !this.clientWidth || !this.clientHeight) return;
      const x=this.glass.width/(2*this.field.width), y=this.glass.height/(2*this.field.height);
      this.u=clamp(u,x,1-x);
      this.v=clamp(v,y,1-y);
      const left=this.u-x, top=this.v-y;
      this.lens.style.left=100*left+'%';
      this.lens.style.top=100*top+'%';
      this.sample();
    }
    layout(){
      const w=this.clientWidth,h=this.clientHeight;
      if(!w || !h) return;
      const scale=min(window.devicePixelRatio||1,2,2400/w,1850/h);
      const a=this.field.width=max(1,round(w*scale));
      const b=this.field.height=max(1,round(h*scale));
      this.ctx.setTransform(a/w,0,0,b/h,0,0);
      const shape=this.getAttribute('shape');
      this.lens.hidden=shape==='none';
      const pill=shape==='pill', square=shape==='square';
      const size=min(this.number('size',168,56,320),w*.66,h*.8);
      const lw=this.glass.width=clamp(round(size*scale*(pill ? 1.42 : 1)),1,a);
      const lh=this.glass.height=clamp(round(size*scale*(pill ? .72 : 1)),1,b);
      const r=min(lw,lh)*(square ? .26 : .5);
      this.lens.style.width=100*lw/a+'%';
      this.lens.style.height=100*lh/b+'%';
      this.lens.style.borderRadius=r/scale+'px';
      if(!this.lens.hidden){
        this.map=optics(lw,lh,r,this.number('strength',1,0,1.5));
        this.pixels=this.out.createImageData(lw,lh);
      }
      this.color=palettes[this.getAttribute('palette')] || palettes.cobalt;
      if (!Array.isArray(this.color)) this.color=palettes.cobalt;
      this.paint();
      if(this.u===undefined)this.reset();
      else this.place(this.u,this.v);
    }
    paint(){
      draw(this.ctx,this.clientWidth,this.clientHeight,this.phase,this.color,this.getAttribute('layout'));
      this.sample();
    }
    sample(){
      if (this.lens.hidden || !this.pixels || this.u===undefined) return;
      const {width:w,height:h}=this.glass;
      const x=clamp(round(this.u*this.field.width-w/2),0,this.field.width-w);
      const y=clamp(round(this.v*this.field.height-h/2),0,this.field.height-h);
      const src=this.ctx.getImageData(x,y,w,h).data;
      const dst=this.pixels.data, map=this.map;
      // Composite the sampled lines over white. Only read the lens footprint.
      for(let i=0,j=0;i<dst.length;i+=4){
        for(let k=0;k<3;k++){
          const p=map[j++];
          dst[i+k]=255-(255-src[p+k])*(src[p+3]/255);
        }
        dst[i+3]=255;
      }
      this.out.putImageData(this.pixels,0,0);
    }
    get paused(){
      return this.hasAttribute('paused') || this.media.matches;
    }
    refresh(){
      cancelAnimationFrame(this.frame);
      this.last=0;
      this.speed=this.number('speed',1,.1,3);
      if (this.ready && !this.paused && this.inView && !document.hidden)
        this.frame=requestAnimationFrame(this.tick);
    }
    tick(time){
      if (!this.last)this.last=time;
      if(time-this.last>=1000/32){
        this.phase=(this.phase+min(time-this.last,96)*2*PI*this.speed/22500)%(2*PI);
        this.last=time;
        this.paint();
      }
      this.frame=requestAnimationFrame(this.tick);
    }
  }
  customElements.define('silk-glass', SilkGlass);
})();
