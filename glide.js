/*! Silkglass Glide · MIT · Copyright (c) 2026 Paras Javeri */
(function(root){
  'use strict';
  function mount(nav,{duration=360}={}){
    const events=new AbortController();
    const items=[...nav.querySelectorAll('a,button')];
    const pill=document.createElement('span');
    pill.setAttribute('aria-hidden','true');
    pill.style.cssText='position:absolute;pointer-events:none;z-index:-1;top:0;left:0;border-radius:inherit;background:var(--glide-fill,#fff9);box-shadow:inset 0 1px 1px #fffd,0 2px 7px #24140916';
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    const before=nav.style.cssText;
    Object.assign(nav.style,{position:'relative',isolation:'isolate'});
    nav.prepend(pill);
    const selected=()=>items.find(item=>item.matches('[aria-current]:not([aria-current=false]),[aria-selected=true]'))||items[0];
    function move(item=selected(),animate=true,bias=0){
      if(!item)return;
      const box=item.getBoundingClientRect(),base=nav.getBoundingClientRect();
      pill.style.transition=animate&&!motion.matches?'transform '+duration+'ms cubic-bezier(.18,.85,.25,1.12),width '+duration+'ms':'none';
      const x=box.left-base.left-nav.clientLeft+nav.scrollLeft;
      const y=box.top-base.top-nav.clientTop+nav.scrollTop;
      pill.style.width=box.width+'px';pill.style.height=box.height+'px';
      pill.style.transform='translate3d('+(x+bias)+'px,'+y+'px,0)';
    }
    function listen(el,name,fn){el.addEventListener(name,fn,{signal:events.signal})}
    for(const item of items){
      listen(item,'pointermove',e=>{
        if(e.pointerType==='touch'||motion.matches)return;
        const box=item.getBoundingClientRect();
        move(item,true,(e.clientX-box.left-.5*box.width)*.13);
      });
      listen(item,'focus',()=>move(item));
    }
    listen(nav,'pointerleave',()=>move());
    listen(nav,'focusout',()=>move());
    const size=new ResizeObserver(()=>move(selected(),false));
    for(const item of [nav,...items])size.observe(item);
    const state=new MutationObserver(()=>move());
    state.observe(nav,{subtree:true,attributes:true,attributeFilter:['aria-current','aria-selected']});
    move(selected(),false);
    return {refresh:()=>move(),destroy(){
      size.disconnect();state.disconnect();events.abort();pill.remove();nav.style.cssText=before;
    }};
  }
  root.SilkglassGlide={mount};
})(globalThis);
