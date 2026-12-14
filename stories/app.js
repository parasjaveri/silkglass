(() => {
'use strict';
const $=id=>document.getElementById(id);
const origin='https://parasjaveri.github.io';
const home=origin+'/silkglass/stories/';
const service='https://silkglass-stories.parasjaveri.workers.dev/v1';
const base='silkglass-stories-1';
const draftKey=['#preview','#edit-example'].includes(location.hash)?base+'-example':base;
const sample={title:'A day in the Alps',frames:[
  ['First light','We reached the lake before the first boat left.','A lone boat below snowy peaks in the morning light.'],
  ['Into the pines','By noon, we had lost the path twice.','A forest path overlooking the water.'],
  ['Above the clouds','The last train down could wait.','Pink sunset above a sea of clouds.']
].map(([heading,caption,alt],i)=>({heading,caption,alt,photo:i+'.jpg',whole:false}))};
const source=document.documentElement.cloneNode(true);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let data=sample, index=0, busy=false, reading=false, shared=false, editing=false, timer;
let saved=$('payload').textContent.trim()!=='null';
let frames=[], buttons=[];
let site=null;
const element=(tag,txt)=>{const el=document.createElement(tag);el.textContent=txt;return el};
const image=(frame)=>{const el=new Image();el.src=frame.photo;el.alt=frame.alt;return el};
function say(text){
  $('notice').textContent=text;
  clearTimeout(timer);
  timer=setTimeout(()=>$('notice').textContent='',4500);
}
function parse(data){
  if(!data || data.frames?.length!==3 || !Array.isArray(data.frames)) throw Error();
  function str(s,n){if(typeof s!=='string'||s.length>n)throw Error();return s}
  return {title:str(data.title,65),frames:data.frames.map(f=>{
    if(!/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+=*$/.test(f.photo)) throw Error();
    return {heading:str(f.heading,48),caption:str(f.caption,180),alt:str(f.alt,180),
            photo:f.photo,whole:!!f.whole};
  })};
}
function remember(){
  if(shared)return;
  try{sessionStorage.setItem(draftKey,JSON.stringify(data))}
  catch{say('Draft storage is full. Download a copy before closing.')}
}
function fit(){
  if(!frames.length)return;
  const top=shared?18:document.querySelector('header').getBoundingClientRect().bottom;
  for(const {article,title} of frames){
    article.style.fontSize='';article.style.maxHeight='';
    title.style.fontSize='';
    const caption=article.querySelector('p');
    caption.style.fontSize='';
    let size=parseFloat(getComputedStyle(title).fontSize);
    while(article.getBoundingClientRect().top<top && size>24){
      size-=3;title.style.fontSize=size+'px';
    }
    if(article.getBoundingClientRect().top<top)caption.style.fontSize='13px';
    if(article.getBoundingClientRect().top<top){
      article.style.maxHeight=Math.max(80,article.getBoundingClientRect().bottom-top)+'px';
    }
  }
}
function draw(){
  const main=document.querySelector('main');
  main.replaceChildren();$('strip').replaceChildren();buttons=[];
  document.title=(data.title||data.frames[0].heading||'Photo story')+' · Silkglass';
  frames=data.frames.map((frame,i)=>{
    const section=element('section',''), photo=image(frame), article=element('article','');
    const title=element(i?'h2':'h1',frame.heading);
    if(frame.heading.length>17)title.className='long';
    const kicker=element('div',data.title);
    kicker.className='kicker';
    if(frame.whole)photo.className='whole';
    article.append(kicker,title,element('p',frame.caption));
    if(i===2&&reading){
      const link=element('a','Make your own story ↗');
      link.id='remix';link.href=home;link.rel='noreferrer';article.append(link);
    }
    section.append(photo,article);main.append(section);
    const button=element('button','');button.append(image(frame));
    button.setAttribute('aria-label','Go to frame '+(i+1));
    button.onclick=()=>jump(i);$('strip').append(button);buttons.push(button);
    return {section,photo,article,title};
  });
  document.body.classList.remove('loading');
  fit();jump(index,true);paint();
}
function jump(i,instant=false){
  index=(i+3)%3;
  frames[index].section.scrollIntoView({behavior:instant||reduced.matches?'instant':'smooth'});
}
function paint(){
  if(!frames.length)return;
  const height=frames[0].section.clientHeight||1;
  index=Math.max(0,Math.min(2,Math.round(scrollY/height)));
  $('counter').textContent='0'+(index+1)+' / 03';
  $('next').textContent=index===2?'↺':'↓';
  $('next').setAttribute('aria-label',index===2?'Back to first photo':'Next photo');
  frames.forEach(({section,photo,article},i)=>{
    const y=Math.max(-1,Math.min(1,section.getBoundingClientRect().top/height));
    const d=Math.abs(y);
    buttons[i].setAttribute('aria-current',String(i===index));
    photo.style.transform=reduced.matches||data.frames[i].whole?'none':
      'translateY('+(-18*y)+'%) scale('+(1.025+d*.10)+')';
    article.style.opacity=reduced.matches?1:Math.max(0,1-d*1.8);
    article.style.transform=reduced.matches?'none':'translateY('+(y*64)+'px)';
  });
}
let pending=false;
addEventListener('scroll',()=>{
  if(!pending)requestAnimationFrame(()=>{paint();pending=false});
  pending=true;
},{passive:true});
addEventListener('resize',()=>{fit();paint()});
reduced.addEventListener('change',paint);
$('prev').onclick=()=>jump(index-1);
$('next').onclick=()=>jump(index+1);
function mode(read){
  reading=read;
  document.body.classList.toggle('reading',read);
  document.body.classList.toggle('shared',shared);
  draw();
}
$('preview').onclick=()=>{index=0;mode(true)};
function editStory(){
  if(location.hash==='#preview')history.replaceState(null,'','#edit-example');
  mode(false);
}
$('exit').onclick=editStory;
addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]')||!frames.length)return;
  if(e.key==='Escape'&&!shared&&!site)editStory();
  if(['ArrowDown','ArrowRight','ArrowLeft','ArrowUp'].includes(e.key)){
    e.preventDefault();jump(index+(['ArrowDown','ArrowRight'].includes(e.key)?1:-1));
  }
});
function edit(){
  const f=data.frames[index];
  $('details').querySelector('h2').textContent='Frame 0'+(index+1);
  $('title').value=data.title;
  for(const key of ['heading','caption','alt'])$(key).value=f[key];
  $('contain').checked=f.whole;
  $('earlier').disabled=!index;$('later').disabled=index===2;
  $('details').returnValue='cancel';
  if(!$('details').open)$('details').showModal();
}
$('edit').onclick=edit;
function commit(){
  if(data===sample)data=structuredClone(sample);
  data.title=$('title').value;
  for(const key of ['heading','caption','alt'])data.frames[index][key]=$(key).value;
  data.frames[index].whole=$('contain').checked;
  remember();
}
$('details').onclose=()=>{if($('details').returnValue==='done'){commit();draw()}};
function move(delta){
  commit();
  const [f]=data.frames.splice(index,1);
  index+=delta;data.frames.splice(index,0,f);
  remember();draw();edit();
}
$('earlier').onclick=()=>move(-1);$('later').onclick=()=>move(1);
function pick(single){
  if(busy)return;
  editing=single;
  $('photos').multiple=!single;
  $('photos').value='';$('photos').click();
}
$('replace').onclick=()=>{commit();$('details').close();draw();pick(true)};
$('choose').onclick=()=>pick(false);
async function encode(input,side,quality){
  const img=new Image();
  const url=typeof input==='string'?input:URL.createObjectURL(input);
  try{
    img.src=url;await img.decode();
    const canvas=document.createElement('canvas');
    const scale=Math.min(1,side/Math.max(img.naturalHeight,img.naturalWidth));
    canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));
    canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(img,0,0,canvas.width,canvas.height);
    const result=canvas.toDataURL('image/jpeg',quality);
    if(!result.startsWith('data:image/jpeg;'))throw Error();
    return result;
  }finally{if(typeof input!=='string')URL.revokeObjectURL(url)}
}
async function local(files,single=false){
  if(busy||shared||reading)return;
  if(files.length!==(single?1:3))return say(single?'Choose one photo.':'Choose three photos together.');
  if(files.some(f=>!/^image\/(jpeg|png|webp)$/.test(f.type)||f.size>25e6))
    return say('Use JPEG, PNG or WebP files up to 25 MB each.');
  busy=true;
  try{
    const list=[];
    for(const f of files)list.push(await encode(f,1920,.89));
    if(single){
      data.frames[index].photo=list[0];data.frames[index].alt='';
    }else{
      index=0;
      data={title:'',frames:list.map(photo=>({photo,heading:'',caption:'',alt:'',whole:false}))};
    }
    remember();draw();edit();
  }catch{say('Could not read a photo. Choose three JPEG, PNG or WebP images.')}
  finally{busy=false}
}
$('photos').onchange=e=>local([...e.target.files],editing);
addEventListener('dragover',e=>{
  e.preventDefault();
  if(!reading&&!document.querySelector('dialog[open]'))document.body.classList.add('dragging');
});
addEventListener('dragleave',e=>{if(!e.relatedTarget)document.body.classList.remove('dragging')});
addEventListener('drop',e=>{
  e.preventDefault();document.body.classList.remove('dragging');
  if(!document.querySelector('dialog[open]'))local([...e.dataTransfer.files]);
});
async function materialize(){
  const copy=structuredClone(data);
  if(location.protocol==='file:' && copy.frames.some(f=>!f.photo.startsWith('data:')) && !window.storySamples){
    await new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src='samples.js';script.onload=resolve;script.onerror=reject;document.head.append(script);
    });
  }
  for(const f of copy.frames){
    if(window.storySamples?.[f.photo])f.photo=window.storySamples[f.photo];
    if(!f.photo.startsWith('data:'))f.photo=await encode(f.photo,1920,.90);
  }
  return parse(copy);
}
async function download(){
  if(busy)return;
  busy=true;
  try{
    const clone=source.cloneNode(true);
    const story=await materialize();
    clone.querySelector('#payload').textContent=JSON.stringify(story).replaceAll('<','\\u003c');
    clone.querySelector('#brand').href=origin+'/silkglass/';
    clone.querySelector('title').textContent=document.title;
    const url=URL.createObjectURL(new Blob(['<!doctype html>\n',clone.outerHTML],{type:'text/html;charset=utf-8'}));
    const a=element('a','');a.download='story.html';a.href=url;a.click();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
    $('sharing').close();say('Open story.html to read or edit your copy.');
  }catch{say('Could not save these photos. Open Stories online and try again.')}
  finally{busy=false}
}
$('save').onclick=$('offline').onclick=download;
$('open').onclick=()=>{$('project').value='';$('project').click()};
$('project').onchange=async e=>{
  const file=e.target.files[0];
  if(!file||busy)return;
  busy=true;
  try{
    if(file.size>25000000)throw Error();
    const match=(await file.text()).match(/<script id="payload" type="application\/json">([^<]+)<\/script>/);
    data=parse(JSON.parse(match[1]));index=0;remember();draw();
  }catch{say('Open a story.html downloaded from Silkglass Stories.')}
  finally{busy=false}
};
const format=n=>new Date(n).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'});
function historyList(){
  try{return JSON.parse(localStorage.getItem(base)||'[]').filter(x=>x.expires>Date.now())}
  catch{return []}
}
function storeLinks(list){
  try{localStorage.setItem(base,JSON.stringify(list));$('manage').hidden=!list.length;return true}
  catch{return false}
}
function result(item){
  $('consent').hidden=true;$('complete').hidden=false;$('feedback').textContent='';
  $('expiry').textContent='Anyone with the link can view until '+format(item.expires)+'.';
  $('address').value=$('visit').href=item.url;
  const qr=qrcode(0,'M');qr.addData(item.url);qr.make();
  $('qr').innerHTML=qr.createSvgTag(4,16);
  $('send').hidden=!navigator.share;
  if(!$('sharing').open)$('sharing').showModal();
}
$('copy').onclick=async()=>{
  try{await navigator.clipboard.writeText($('address').value);$('feedback').textContent='Link copied.'}
  catch{$('address').select();$('feedback').textContent='Copy the selected link.'}
};
$('send').onclick=()=>navigator.share({url:$('address').value}).catch(()=>{});
$('manage').onclick=()=>{
  const list=$('entries');list.replaceChildren();
  for(const item of historyList()){
    const row=element('div',''),show=element('button','Show link'),remove=element('button','Delete link');
    const actions=element('div','');actions.className='row';
    actions.append(show,remove);
    row.append(element('p',item.title+' · expires '+format(item.expires)),actions);
    show.onclick=()=>{$('links').close();result(item)};
    remove.onclick=async()=>{
      if(!confirm('Remove this shared story now? This link will stop working.'))return;
      remove.disabled=true;
      try{
        const response=await fetch(service+'/'+item.id,{method:'DELETE',headers:{'X-Remove':item.remove}});
        if(!response.ok)throw Error();
        storeLinks(historyList().filter(x=>x.id!==item.id));
        row.remove();if(!list.children.length)$('links').close();say('Link deleted.');
      }catch{remove.textContent='Retry delete';remove.disabled=false}
    };
    list.append(row);
  }
  if(!list.children.length){$('manage').hidden=true;return say('All links expired.')}
  $('links').showModal();
};
for(const button of document.querySelectorAll('dialog>.close'))button.onclick=()=>button.closest('dialog').close();
// Approval is specific to the current upload. Never carry it across previews.
let uploadAvailable=false;
function reviewTerms(online){
  uploadAvailable=online;
  $('agreement').hidden=!online;
  $('accept-terms').checked=false;
  $('publish').hidden=!online;
  $('publish').disabled=true;
}
function canPublish(){
  return uploadAvailable && $('accept-terms').checked && !busy;
}
$('accept-terms').onchange=()=>{$('publish').disabled=!canPublish()};
$('share').onclick=()=>{
  if(busy)return;
  $('consent').hidden=false;$('complete').hidden=true;$('feedback').textContent='';
  $('review').replaceChildren(...data.frames.map(image));
  $('summary').textContent=[data.title,...data.frames.map(f=>f.heading)].filter(Boolean).join(' · ')||'3 photos';
  const online=location.origin===origin&&storeLinks(historyList());
  reviewTerms(online);
  if(!online){
    $('feedback').textContent='For links, allow browser storage and open your saved HTML in ';
    const link=element('a','Silkglass Stories ↗');link.href=home;link.target='_blank';link.rel='noopener';
    $('feedback').append(link);
  }
  $('sharing').showModal();
};
function base64(bytes){return btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')}
function unbase64(s){return Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))}
async function compact(){
  const story=site?{site:structuredClone(site)}:await materialize();
  const bytes=()=>new TextEncoder().encode(JSON.stringify(story));
  let raw=bytes();
  for(const [side,q] of [[1600,.83],[1280,.78],[1024,.73],[800,.70]]){
    if(raw.length<1799900)break;
    if(site){
      for(const row of story.site.work)if(row.image)row.image=await encode(row.image,side,q);
    }else for(const f of story.frames)f.photo=await encode(f.photo,side,q);
    raw=bytes();
  }
  if(raw.length>=1799900)throw Error('Photos are too large for a link. Download HTML instead.');
  return raw;
}
async function readLink(hash){
  const parts=hash.match(/^#s=([a-f0-9-]{36})\.([A-Za-z0-9_-]{43})$/);
  if(!parts)throw Error('This link is incomplete. Ask for the full link.');
  const res=await fetch(service+'/'+parts[1],{cache:'no-store'});
  if(res.status===404)throw Error('This link has expired or was removed.');
  if(!res.ok)throw Error('Story unavailable. Try again later.');
  const bytes=new Uint8Array(await res.arrayBuffer());
  const key=await crypto.subtle.importKey('raw',unbase64(parts[2]),'AES-GCM',false,['decrypt']);
  const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12)},key,bytes.slice(12));
  const decoded=JSON.parse(new TextDecoder().decode(plain));
  return decoded.site?{site:decoded.site}:parse(decoded);
}
$('publish').onclick=async()=>{
  if(!canPublish())return;
  $('accept-terms').disabled=true;
  busy=true;$('publish').disabled=true;$('feedback').textContent='Preparing your link…';
  const dialog=$('sharing');
  const lock=e=>e.preventDefault();
  dialog.addEventListener('cancel',lock);
  dialog.querySelector('.close').disabled=true;$('offline').disabled=true;
  try{
    const raw=await compact();
    const key=await crypto.subtle.generateKey({name:'AES-GCM',length:256},true,['encrypt']);
    const iv=crypto.getRandomValues(new Uint8Array(12));
    const encrypted=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,raw);
    const payload=new Uint8Array(iv.length+encrypted.byteLength);
    payload.set(iv);payload.set(new Uint8Array(encrypted),iv.length);
    const res=await fetch(service,{method:'POST',headers:{'Content-Type':'application/octet-stream'},
      body:payload,signal:AbortSignal.timeout(120000)});
    if(res.status===429)throw Error('The sharing limit has been reached. Try later or download HTML.');
    if(!res.ok)throw Error('Upload failed. Download HTML or try later.');
    const {id,expires,remove}=await res.json();
    const url=home+'#s='+id+'.'+base64(new Uint8Array(await crypto.subtle.exportKey('raw',key)));
    const item={id,expires,remove,url,title:site?.name||data.title||data.frames[0].heading||'Photo story'};
    if(!storeLinks([item,...historyList()])){
      await fetch(service+'/'+id,{method:'DELETE',headers:{'X-Remove':remove}});
      throw Error('Could not save link controls. Allow storage and try again.');
    }
    $('feedback').textContent='Checking the recipient’s copy…';
    await readLink(new URL(url).hash);
    result(item);
  }catch(err){$('feedback').textContent=err.message+' Check My links before retrying.'}
  finally{
    busy=false;$('accept-terms').disabled=false;
    $('accept-terms').checked=false;$('publish').disabled=true;
    dialog.removeEventListener('cancel',lock);
    dialog.querySelector('.close').disabled=false;$('offline').disabled=false;
  }
};
function shareSite(){
  if(parent===window){location.replace('../index.html');return}
  const close=()=>parent.postMessage({type:'close-share'},origin);
  $('sharing').onclose=close;
  $('offline').textContent='Back to editor';$('offline').onclick=()=>$('sharing').close();
  addEventListener('message',e=>{
    if(e.source!==parent||e.origin!==origin||e.data?.type!=='share-site'||site)return;
    site=e.data.site;
    $('loading').textContent='';
    $('sharing').querySelector('h2').textContent='Share your website';
    const pictures=site.work.filter(row=>row.image);
    $('review').replaceChildren(...pictures.slice(0,3).map(row=>image({photo:row.image,alt:row.alt})));
    $('summary').textContent=[site.name,site.email,pictures.length+' photos',
      site.work.length+' projects',site.writing.length+' articles'].filter(Boolean).join(' · ');
    $('summary').nextElementSibling.textContent='Upload an encrypted copy of the whole site, including contact details, text, links and photos. Images may be compressed. Anyone with the link can view and save it for seven days.';
    $('summary').nextElementSibling.nextElementSibling.textContent='To remove it early, open Photo Stories → My links in this browser. Clearing browser data loses this control.';
    const available=location.origin===origin&&storeLinks(historyList());
    reviewTerms(available);
    if(!available)$('feedback').textContent='Use the hosted editor and enable browser storage to keep your link controls.';
    $('sharing').showModal();
  });
  parent.postMessage({type:'ready-share'},origin);
}
function reportLink(){
  const link=element('a','Terms & report');
  link.href='../terms.html#contact';
  link.target='_blank';
  link.rel='noopener noreferrer';
  link.id='report-link';
  return link;
}
async function showSite(model){
  for(const src of ['../assets/theme.js','../site.js']){
    await new Promise((resolve,reject)=>{
      const el=document.createElement('script');el.src=src;el.onload=resolve;el.onerror=reject;
      document.head.append(el);
    });
  }
  const frame=document.createElement('iframe');
  frame.title='Shared Silkglass website';
  frame.setAttribute('sandbox','allow-scripts allow-popups allow-popups-to-escape-sandbox allow-downloads');
  frame.style.cssText='position:fixed;inset:36px 0 0;width:100%;height:calc(100% - 36px);border:0;background:white';
  frame.srcdoc=SilkglassSite.createSite(model);
  document.title=String(model.name)+' · Silkglass';
  // Keep the reporting link outside the shared, sandboxed page.
  document.body.classList.add('hosted-site');
  document.body.replaceChildren(reportLink(),frame);
}
async function start(){
  if(location.hash==='#site')return shareSite();
  shared=location.hash.startsWith('#s=');
  try{
    if(shared){
      data=await readLink(location.hash);
      if(data.site)return await showSite(data.site);
      document.body.append(reportLink());
    }
    else if(saved)data=parse(JSON.parse($('payload').textContent));
    else if(location.hash!=='#preview'){
      try{
        const draft=JSON.parse(sessionStorage.getItem(draftKey));
        if(draft?.frames?.length===3)data=draft;
      }catch{}
    }
    if(!shared)$('manage').hidden=!historyList().length;
    mode(shared||saved||location.hash==='#preview');
  }catch(err){
    $('loading').replaceChildren(element('p',err.name==='Error'?err.message:'This story could not open. Check the link and connection.'));
    const back=element('a','Open Silkglass Stories ↗');back.href=home;$('loading').append(back);
  }
}
addEventListener('hashchange',()=>location.reload());
start();
})();
