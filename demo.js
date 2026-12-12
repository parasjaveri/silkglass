(() => {
  const find=selector=>document.querySelector(selector);
  const sample=find('#sample');
  const button=find('#copy');
  const status=find('.feedback');
  const snippet=find('#snippet');
  const shape=find('#shape');
  const speed=find('#speed');
  const bend=find('#strength');
  const pause=find('.stage .playback');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let timer;
  function code() {
    const {x,y}=sample.position || {x:.5,y:.61};
    const attr=key=>key+'="'+sample.getAttribute(key)+'"';
    const attrs=['palette','shape','strength','speed','size'].map(attr);
    attrs.push('x="'+x.toFixed(3)+'"','y="'+y.toFixed(3)+'"');
    if (sample.hasAttribute('paused')) attrs.push('paused');
    snippet.textContent='<script defer src="https://cdn.jsdelivr.net/npm/silkglass@1.1.0/silkglass.js"></script>\n'+
      '<silk-glass '+attrs.join(' ')+' style="display:block;height:360px"></silk-glass>';
  }
  function update(){
    const hide=shape.value==='none';
    sample.setAttribute('palette',find('[name="palette"]:checked').value);
    sample.setAttribute('shape',shape.value);
    sample.setAttribute('speed',speed.value);
    sample.setAttribute('strength',Number(bend.value)/100);
    bend.disabled=hide;
    speed.disabled=reduce.matches;
    find('output[for="strength"]').textContent=hide?'Off':bend.value+'%';
    find('output[for="speed"]').textContent=reduce.matches?'Still':speed.value+'×';
    find('#tip').textContent=(reduce.matches?'Your reduced motion setting keeps the waves still. ':'')+
      (hide?'Choose a glass shape to bring the lens back.':'Drag the lens or use the arrow keys. Click the lens to return it to its starting point.');
    code();
  }
  document.querySelectorAll('.options input,.options select').forEach(el=>el.addEventListener('input',update));
  pause.addEventListener('click',code);
  reduce.addEventListener('change',update);
  ['pointerup','click','keyup'].forEach(event=>sample.addEventListener(event,code));
  find('#source').addEventListener('toggle',code);
  find('#reset').addEventListener('click',()=>{
    find('[value="ink"]').checked=true;
    shape.value='circle';
    speed.value=1;
    bend.value=100;
    sample.removeAttribute('paused');
    pause.dispatchEvent(new Event('sync'));
    update();
    sample.reset();
    code();
  });
  button.addEventListener('click',async()=>{
    code();
    clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(snippet.textContent);
      status.textContent='HTML copied';
    } catch {
      find('#source').open=true;
      const range=document.createRange();
      range.selectNodeContents(snippet);
      const selection=window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent='HTML selected. Use your device’s copy command.';
    }
    timer=setTimeout(()=>{status.textContent=''},3500);
  });
  update();
})();

document.getElementById('copy-player').addEventListener('click', async e=>{
  const button=e.currentTarget;
  const code=document.getElementById('player-html');
  const status=document.querySelector('.feedback');
  try{
    await navigator.clipboard.writeText(code.textContent);
    status.textContent='Player HTML copied';
  }catch{
    code.closest('details').open=true;
    const range=document.createRange();
    range.selectNodeContents(code);
    const selection=getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    status.textContent='Code selected. Use your device’s copy command.';
  }
  setTimeout(()=>{status.textContent=''},2800);
});
