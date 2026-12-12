// Pause controls work independently for each wave on the page.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const lens=document.querySelector('.lens-switch');
  if(lens && customElements.get('silk-glass')){
    const wave=document.getElementById(lens.getAttribute('aria-controls'));
    lens.hidden=false;
    lens.addEventListener('click',()=>{
      const on=wave.getAttribute('shape')==='none';
      wave.setAttribute('shape',on?'circle':'none');
      wave.setAttribute('aria-hidden',String(!on));
      lens.setAttribute('aria-pressed',String(on));
      if(on)wave.reset();
    });
  }
  for(const button of document.querySelectorAll('.playback')){
    const wave=document.getElementById(button.getAttribute('aria-controls'));
    if(!wave || !customElements.get('silk-glass')) continue;
    function update(){
      button.hidden=reduce.matches;
      const paused=wave.hasAttribute('paused');
      button.setAttribute('aria-pressed',paused);
      button.setAttribute('aria-label',paused?'Play waves':'Pause waves');
    }
    button.addEventListener('click',()=>{
      wave.toggleAttribute('paused');
      update();
    });
    button.addEventListener('sync',update);
    reduce.addEventListener('change',update);
    update();
  }
})();
