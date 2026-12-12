/*! Silkglass Fold | MIT | Copyright (c) 2026 Paras Javeri */
function foldPaper(rendered,change,scope=document){
  const $=s=>scope.querySelector(s), reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const ground=$('#ground'),paper=$('#paper'),top=$('#top'),west=$('#west'),hit=$('#hit'),view=$('#viewer'),world=$('#world');
  let t=0,frame=null,W,H,cw,ch,off,gravity=0,ry=0,rx=0,drag=null,next=0;
  const clamp=n=>Math.max(0,Math.min(1,n)),ramp=n=>{n=clamp(n);return n*n*(3-2*n)};
  function surface(where,asPage){
    const el=document.createElement('iframe');
    el.title=asPage?'Unfolded website':'Print surface';
    if(!asPage){el.tabIndex=-1;el.setAttribute('aria-hidden','true')}
    el.setAttribute('sandbox',asPage?'allow-scripts allow-popups allow-popups-to-escape-sandbox':'');
    $(where).replaceChildren(el);
    return el;
  }
  const live=scope===document?surface('#viewer',true):null, upper=surface('#inside'),lower=surface('#bottom');
  function load(html,keepLive=false){
    const stable=html.replace(/<script>[\s\S]*?<\/script>/g,'').replace('</head>','<style>html{scroll-behavior:auto}*{animation:none!important;transition:none!important}</style></head>');
    upper.srcdoc=lower.srcdoc=stable;
    if(live&&!keepLive)live.srcdoc=html.replace(/href="(https?:[^"]+)"/g,'href="$1" rel="noopener noreferrer" target="_blank"');
  }
  function draw(progress){
    t=clamp(progress);
    const side=ramp(t/.51),up=ramp((t-.407)/.593),growth=ramp((t-.18)/.76);
    const float=4*Math.sin(t*Math.PI);
    const s0=2*cw/W, sy=2*ch/H;
    const safeWidth=.945-.115*Math.sin(t*Math.PI);
    const sx=Math.min((1-growth)*s0+growth,(innerWidth*safeWidth)/(W*(.5+side*.5)));
    const sh=(1-growth)*sy+growth;
    const dx=(1-side)*W*.25,dy=(1-up)*H*.25;
    const xTilt=reduce.matches?0:(-5+rx)*(1-growth)+float*2.5;
    const yTilt=reduce.matches?0:ry*(1-growth)+Math.sin(Math.PI*side)*-10;
    const angle=reduce.matches?0:(-5.4+gravity)*(1-growth)+Math.sin(t*6.28)*3;
    paper.style.transform='translateY('+(growth*off)+'px) rotateZ('+angle+'deg) rotateY('+yTilt+'deg) rotateX('+xTilt+'deg) scale3d('+sx+','+sh+','+Math.min(sx,sh)+') translate('+(-dx)+'px,'+(-dy)+'px)';
    top.style.transform='translateZ(.5px) rotateX('+(-180*(1-up))+'deg)';
    west.style.transform='translateZ(.8px) rotateY('+(180*(1-side))+'deg)';
    $('#bottom').hidden=up===0;
    $('#east').hidden=side===0||up>=.5;
    $('#inside').hidden=up<.5;
    $('#outside').hidden=up>=.5;
    $('#front').hidden=side>=.5;
    $('#print').hidden=side<.5;
    paper.style.setProperty('--shade',.22*Math.sin(Math.PI*up));
    paper.style.setProperty('--side',.38*Math.sin(Math.PI*side));
    paper.style.setProperty('--crease',1-up);
    const extentX=Math.max(0,Math.cos(Math.PI*(1-side)));
    const extentY=Math.max(0,Math.cos(Math.PI*(1-up)));
    ground.style.width=(W*sx*(.5+extentX*.5)*.95)+'px';
    ground.style.height=(H*sh*(.5+extentY*.5)*.93)+'px';
    ground.style.opacity=.6+float*.068-growth*.34;
    ground.style.transform='translate3d(calc(-50% + '+((side-extentX)*W*sx*.25)+'px),calc(-44% + '+(off*growth+float*3+(up-extentY)*H*sh*.25)+'px),-36px) rotateZ('+angle+'deg)';
    const complete=t>=1;
    view.hidden=!complete;
    paper.style.visibility=complete?'hidden':'visible';
    view.style.transform='translateY('+off+'px)';
    hit.hidden=complete;
    $('.headline').style.opacity=String(1-ramp(t*4.2));
    $('#controls').style.opacity=String(1-Math.sin(Math.PI*t)**2);
    $('#controls').inert=t>0&&t<1;
    if(live)document.body.classList.toggle('viewing',t>.7);
    $('#closedActions').hidden=t>.7;
    $('#openActions').hidden=t<=.7;
  }
  function size(){
    const area=$('#stage').getBoundingClientRect(), main=$('main').getBoundingClientRect();
    W=live?Math.round(Math.min(1200,innerWidth*(innerWidth<710?.943:.89))/2)*2:innerWidth;
    const extra=innerWidth<710||innerHeight<665?74:101;
    H=Math.round((main.height-extra-15)/2)*2;
    H=live?Math.max(190,H):Math.max(190,main.height);
    cw=Math.min(innerWidth*.827,area.height*(innerHeight<=525?1.22:1.38),innerWidth*.49+145,800);
    ch=cw*.625;
    off=main.top+5+H*.5-area.top-area.height*.5;
    world.style.width=W+'px';world.style.height=H+'px';world.style.perspective=Math.round(Math.max(W,H)*2.4)+'px';
    hit.style.width=cw+'px';hit.style.height=ch+'px';
    draw(t);
  }
  function go(target,instant=false){
    next=target;cancelAnimationFrame(frame);
    const origin=t,start=performance.now(),duration=instant||reduce.matches?0:Math.max(240,1540*Math.abs(target-t));
    function tick(now){
      const k=duration?clamp((now-start)/duration):1;
      gravity*=.84;rx*=.84;ry*=.84;
      draw(origin+(target-origin)*k);
      if(k<1)frame=requestAnimationFrame(tick);
      else {frame=null;draw(target);change(target)}
    }
    tick(start);
  }
  hit.onpointerdown=e=>{
    if(e.button!==0||frame||t!==0)return;
    hit.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,id:e.pointerId,distance:0};
  };
  hit.onpointermove=e=>{
    if(frame||reduce.matches)return;
    if(drag&&e.pointerId===drag.id){
      const d=Math.max(0,drag.x-e.clientX,(drag.y-e.clientY)*.85);
      drag.distance=Math.max(d,drag.distance);
      draw(Math.min(.988,d/Math.min(cw*.69,innerWidth*.37)));
    } else if(e.pointerType==='mouse'&&!drag){
      const box=hit.getBoundingClientRect();
      const x=(e.clientX-box.left)/box.width-.5,y=(e.clientY-box.top)/box.height-.5;
      rx=-y*13;ry=x*15;gravity=x*3;draw(0);
    }
  };
  hit.onpointerleave=()=>{if(!drag&&!frame&&t===0){rx=ry=gravity=0;draw(0)}};
  hit.onpointerup=e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const open=drag.distance<6||t>.17;
    drag=null;go(open?1:0);
  };
  hit.onpointercancel=()=>{if(drag){drag=null;go(0)}};
  hit.onclick=e=>{if(e.detail===0&&!frame)go(1)};
  const preference=()=>go(next,true);
  addEventListener('resize',size);
  reduce.addEventListener('change',preference);
  function dispose(){
    cancelAnimationFrame(frame);
    removeEventListener('resize',size);
    reduce.removeEventListener('change',preference);
  }
  size();load(rendered);
  return {load,go,size,dispose,seek:n=>{cancelAnimationFrame(frame);frame=null;draw(n)},get progress(){return t}};
}
