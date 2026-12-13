const $=selector=>document.querySelector(selector);
const release=/*version*/;
const home=document.body.classList.contains('home');
const parts=['eclipse','glide','ink'];
const names=['Eclipse','Glide','Ink'];
const descriptions=[
  ['Theme switch','Drag the sun into night. Pause halfway to catch the ring of light.'],
  ['Navigation','Move across the links. Watch the glass follow your cursor and settle on your choice.'],
  ['Signature','Move over the lettering to bend the stroke. Replay it to see the signature draw itself.']
];
let selected=0,ink,nav,preview,target='HTML';
const dialog=$('#custom'),surface=$('#preview');
const key='silkglass-demo-scheme';
const theme=SilkglassEclipse.page(el,{key,onFrame(p){
  night.style.opacity=Math.min(1,Math.max(0,p*2.2-.22));
  document.body.toggleAttribute('data-night',p>.45);
  document.body.style.color=p>.45?'#fff8f0':'#271e17';
  $('[name=theme-color]').content=p>.45?'#100f10':'#ede6dd';
}});
function glide(bar,options){
  for(const item of bar.querySelectorAll('button'))item.onclick=()=>{
    bar.querySelector('[aria-current]')?.removeAttribute('aria-current');
    item.setAttribute('aria-current','true');
  };
  return SilkglassGlide.mount(bar,options);
}
function choose(){
  selected=Math.max(0,parts.indexOf(location.hash.slice(1)));
  for(const [i,a] of [...document.querySelectorAll('header nav a')].entries()){
    if(selected===i)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
    $('#'+parts[i]).hidden=selected!==i;
  }
  $('h1').textContent=names[selected];
  $('#number').textContent='0'+(selected+1);
  $('#type').textContent=descriptions[selected][0];
  $('#caption').textContent=descriptions[selected][1];
  const second=$('#second');
  second.textContent=['Full screen','Reset selection','Replay stroke'][selected];
  second.href=selected?'#'+parts[selected]:'eclipse.html';
  second.onclick=selected?e=>{
    e.preventDefault();
    if(selected===2)ink.replay();else $('#glide button').click();
  }:null;
  if(selected===1)nav.refresh();
  if(selected===2)ink.replay();
  if(dialog.open)dialog.close();
  if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
    for(const item of [$('.stage'),$('.exhibit section')])item.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:470,easing:'cubic-bezier(.2,.82,.32,1)'});
  }
}
if(home){
  SilkglassGlide.mount($('header nav'));
  nav=glide($('#glide .bar'));ink=SilkglassInk.mount($('#ink em'));
  $('#prev').onclick=()=>location.hash=parts[(selected+2)%3];
  $('#next').onclick=()=>location.hash=parts[(selected+1)%3];
  addEventListener('hashchange',choose);
  choose();
}
function settings(){
  const duration=+$('#duration').value;
  if(selected)return {duration};
  const options={mode:$('#mode').value,width:+$('#width').value,duration,glass:+$('#glass').value/100};
  if($('#remember').checked)options.key='silkglass-scheme';
  return options;
}
function saveFile(text,name,type){
  const a=document.createElement('a'),object=URL.createObjectURL(new Blob([text],{type}));
  a.href=object;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(object),30000);
}
function source(){return $('#source-'+parts[selected]).textContent}
function code(){
  const id=parts[selected],setup=$('#setup');
  $('#snippet').value=silkglassExample(id,target,settings());
  $('#copyStatus').textContent='';
  if(target==='HTML'){
    const a=document.createElement('a');a.href='#';a.textContent=id+'.js';
    a.onclick=e=>{e.preventDefault();saveFile(source(),id+'.js','text/javascript')};
    setup.replaceChildren('Save ',a,' beside your HTML, then paste the code in the body.');
  }else{
    const install=document.createElement('button');
    install.type='button';install.textContent='Copy install command';
    const command='npm install https://parasjaveri.github.io/silkglass/releases/silkglass-'+release+'.tgz';
    install.onclick=async()=>{
      try{await navigator.clipboard.writeText(command);$('#copyStatus').textContent='Install command copied.'}
      catch{
        const field=setup.querySelector('textarea')||document.createElement('textarea');field.readOnly=true;field.value=command;
        field.setAttribute('aria-label','Install command');setup.append(field);field.focus();field.select();
      }
    };
    setup.replaceChildren(install,' for Silkglass '+release+' from GitHub Pages. Run it, then save the component as a .jsx file.');
  }
  if(!selected)setup.append(' Style your page with data-scheme.');
  if(selected===1)setup.append(' Match the three links to the section IDs on your page.');
}
function update(keepSelection=false){
  const options=settings(),mode=options.mode;
  for(const [id,unit] of [['duration',' ms'],['width',' px'],['glass','%']])$('output[for='+id+']').value=$('#'+id).value+unit;
  const dark=keepSelection&&!selected&&preview?preview.dark:
    mode==='system'?matchMedia('(prefers-color-scheme:dark)').matches:mode==='dark';
  const active=keepSelection?[...surface.querySelectorAll('button')].findIndex(b=>b.hasAttribute('aria-current')):-1;
  preview?.destroy();surface.replaceChildren();surface.classList.remove('moon');
  if(!selected){
    const button=document.createElement('button');surface.append(button);
    preview=SilkglassEclipse.mount(button,{...options,dark,onFrame:t=>surface.classList.toggle('moon',t>.45)});
  }else if(selected===1){
    const bar=document.createElement('div');bar.className='bar';
    bar.innerHTML='<button aria-current="true">Work</button><button>Writing</button><button>About</button>';
    if(active>0){bar.firstElementChild.removeAttribute('aria-current');bar.children[active].setAttribute('aria-current','true')}
    surface.append(bar);preview=glide(bar,options);
  }else{
    const em=document.createElement('em');em.textContent='Silkglass';surface.append(em);
    preview=SilkglassInk.mount(em,options);
  }
  code();
}
const durations=[1180,360,700];
$('#use').onclick=()=>{
  $('#customName').textContent=names[selected];
  for(const field of document.querySelectorAll('.eonly'))field.hidden=selected!==0;
  $('#duration').value=durations[selected];
  dialog.showModal();update();dialog.scrollTop=0;
};
$('#close').onclick=()=>dialog.close();
dialog.onclose=()=>{preview?.destroy();preview=null;surface.replaceChildren()};
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
$('#settings').oninput=e=>{durations[selected]=+$('#duration').value;update(e.target.id!=='mode')};
for(const button of document.querySelectorAll('#targets button'))button.onclick=()=>{
  $('#targets [aria-pressed=true]').setAttribute('aria-pressed','false');
  button.setAttribute('aria-pressed','true');target=button.textContent;code();
};
$('#copyCode').onclick=async()=>{
  const field=$('#snippet');
  try{await navigator.clipboard.writeText(field.value);$('#copyStatus').textContent='Code copied.'}
  catch{field.focus();field.select();$('#copyStatus').textContent='Copy the selected code.'}
};
$('#downloadDemo').onclick=()=>{
  const id=parts[selected];
  const example=silkglassExample(id,'HTML',settings()).replace('<script src="./'+id+'.js">',()=>'<script>'+source());
  const doc='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Silkglass '+names[selected]+'</title><style>body{margin:0;display:grid;min-height:100svh;place-items:center}</style><body>'+example+'<!--\n'+$('#license').textContent+'\n--></body></html>';
  saveFile(doc,id+'.html','text/html');
};
