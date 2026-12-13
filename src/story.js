/* Silkglass · project sequence */
(()=>{
  const cards=[...document.querySelectorAll('#work.story li')];
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const visible=new Set();
  const limit=n=>Math.min(1,Math.max(0,n));
  let pending=0;
  function update(){
    pending=0;
    const height=innerHeight;
    const bounds=[...visible].map(item=>[item,item.getBoundingClientRect()]);
    for(const [item,box] of bounds){
      const card=item.firstElementChild;
      const enter=limit((box.top-height*.52)/(.48*height));
      const leave=limit((height*.45-box.bottom)/(.55*height));
      const angle=(enter-leave)*22;
      const scale=1-.1*(enter+leave);
      card.style.setProperty('--read',limit((height-box.top)/(height+box.height)*1.35));
      card.style.transform=reduce.matches||item.matches(':focus-within')?'none':
        'perspective(1100px) translateY('+(enter*36-leave*22)+'px) rotateX('+angle+'deg) scale('+scale+')';
    }
  }
  function schedule(){if(!pending)pending=requestAnimationFrame(update)}
  const observer=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(isIntersecting)visible.add(target);
      else visible.delete(target);
    }
    schedule();
  },{rootMargin:'100px'});
  cards.forEach(item=>observer.observe(item));
  for(const event of ['scroll','resize','focusin','focusout'])addEventListener(event,schedule,{passive:true});
  reduce.addEventListener('change',schedule);
})();
