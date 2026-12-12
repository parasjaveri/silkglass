/*! Silkglass Fold | MIT | Copyright (c) 2026 Paras Javeri */
const studio=(async()=>{
  const $=q=>document.querySelector(q);
  const {createSite,website}=SilkglassSite,{pack,unpack,fromHTML,clean}=SilkglassFold;
  const sample={name:'Paras Javeri',bio:'I build open-source tools for people who make things.',work:[
    {title:'Silkglass',url:'https://parasjaveri.github.io/silkglass/',description:'Build a personal website and take it with you in a single HTML file.'},
    {title:'FlawGate',url:'https://parasjaveri.github.io/flawgate/',description:'Check the numbers in a quote and find gaps in a draft before sending it.'}
  ],writing:[],layout:'gallery',type:'serif',colour:'ember',motion:'plain',glass:false};
  let data=clean({site:sample,url:'https://parasjaveri.com/'}),siteHTML=createSite(data.site);
  let origin='example',version=0,png,notice,loadID=0;
  const surface=$('canvas'),fmt=n=>n>=1e6?(n/1e6).toFixed(1)+' MB':Math.max(1,Math.round(n/1000))+' KB';
  const paper=foldPaper(siteHTML,open=>{
    $('#detail').textContent=open?'Live preview · Web links open in a new tab':detail();
    if(open)$('#refold').focus({preventScroll:true});
  });
  const detail=()=> (origin==='example'?'Example · ':'')+ (png?'PNG · '+fmt(png.length)+' · ':'')+'Works offline with Fold';
  function say(msg){
    clearTimeout(notice);$('#message').hidden=false;$('#message').textContent=msg;
    notice=setTimeout(()=>$('#message').hidden=true,6800);
  }
  const baseName=()=>data.site.name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,'').slice(0,70)||'site';
  function save(file,name){
    const el=document.createElement('a');const url=URL.createObjectURL(file);el.download=name;el.href=url;
    document.body.append(el);el.click();el.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
  }
  async function refresh(next,kind){
    const n=++version;
    const draft=document.createElement('canvas');draft.width=1600;draft.height=1000;
    const color=FoldPrint.draw(draft,next),middle=FoldPrint.center(next);
    const image=await new Promise(done=>draft.toBlob(done,'image/png'));
    if(!image)throw Error('Could not create the image. Try a smaller site.');
    const result=pack(new Uint8Array(await image.arrayBuffer()),next);
    if(n!==version)return false;
    origin=kind;data=next;siteHTML=createSite(next.site);png=result;
    surface.getContext('2d').drawImage(draft,0,0);
    document.documentElement.style.setProperty('--sheet',color);
    for(const poster of document.querySelectorAll('.poster'))poster.style.backgroundImage='url('+middle+')';
    $('#hit').setAttribute('aria-label','Unfold website for '+data.site.name);
    paper.load(siteHTML);
    paper.go(0,true);
    $('#detail').textContent=detail();
    $('#png').disabled=false;
    return true;
  }
  for (const button of document.querySelectorAll('.x'))button.onclick=()=>button.closest('dialog').close();
  $('#unfold').onclick=()=>paper.go(1);
  $('#refold').onclick=()=>paper.go(0);
  $('#open').onclick=()=>$('#file').click();
  $('#explain').onclick=()=>$('#guide').showModal();
  addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!$('dialog[open]')&&paper.progress>0)paper.go(0);
  });
  $('#edit').onclick=()=>{
    const fresh=origin==='example',simple=origin==='personal'||fresh;
    $('#editinfo').textContent=fresh?'Start fresh. None of the example projects will be included.':simple?'Edit the details printed on your card.':'Your existing projects, writing and contact details will remain inside the file.';
    $('#name').value=fresh?'':data.site.name;
    $('#bio').value=fresh?'':data.site.bio;
    $('#url').value=fresh?'':data.url;
    $('#personal').hidden=!simple;
    $('#project').value=fresh?'':data.site.work[0]?.title||'';
    $('#projecturl').value=fresh?'':data.site.work[0]?.url||'';
    $('#form').elements.ink.value=data.ink;
    $('#warning').textContent='';
    $('#editor').showModal();$('#name').focus();
  };
  $('#form').onsubmit=async e=>{
    e.preventDefault();$('#apply').disabled=true;
    try{
      const simple=!$('#personal').hidden,name=$('#name').value.trim(),bio=$('#bio').value.trim();
      if(!name)throw Error('Enter your name.');
      const url=website($('#url').value),ink=$('#form').elements.ink.value;
      let site={...data.site,name,bio};
      if(simple){
        const title=$('#project').value.trim(),link=website($('#projecturl').value);
        if(!title&&link)throw Error('Add a title for that project.');
        site={name,bio,layout:'signature',motion:'plain',type:'serif',work:title?[{title,url:link}]:[],writing:[]};
        if(url&&url!==link)site.work.push({title:'My website',url});
      }
      await refresh(clean({site,url,ink} ),simple?'personal':'file');
      $('#editor').close();
    }catch(err){$('#warning').textContent=err instanceof TypeError?'Check the website and project addresses.':err.message||'Try a shorter address.'}
    finally{$('#apply').disabled=false}
  };
  $('#html').onclick=()=>save(new Blob([siteHTML],{type:'text/html;charset=utf-8'}),'index.html');
  $('#png').disabled=true;
  $('#png').onclick=()=>{
    const info=data.site;
    $('#summary').textContent=info.name+' · '+fmt(png.length)+' · '+info.work.length+' projects · '+info.writing.length+' writing entries';
    const list=$('#list');list.replaceChildren();
    const row=t=>{const p=document.createElement('p');p.textContent=t;list.append(p)};
    if(data.url)row('QR code → '+data.url);
    if(info.email)row('Email → '+info.email);
    for(const entry of [...info.work,...info.writing])row(entry.title+(entry.image?' + image':'')+(entry.url?' → '+entry.url:''));
    if(info.about)row('Includes your About section.');
    $('#review').showModal();
  };
  $('#save').onclick=()=>{
    save(new Blob([png],{type:'image/png'}),baseName()+'-fold.png');
    $('#review').close();say('Drop the original PNG back here to open the site.');
  };
  async function open(file){
    if(!file||$('dialog[open]'))return;
    const key=++loadID;
    $('#message').hidden=true;
    try{
      if(file.size>32e6)throw Error('Use a PNG under 32 MB or Silkglass HTML up to 25 MB.');
      const isPNG=/\.png$/i.test(file.name)||file.type==='image/png';
      if(!isPNG&&file.size>25e6)throw Error('Choose a Silkglass export up to 25 MB.');
      let imported;
      if(isPNG)imported=unpack(new Uint8Array(await file.arrayBuffer()));
      else{
        try{imported=fromHTML(await file.text())}catch{throw Error('Choose an original Fold PNG or a Silkglass HTML export.')}
      }
      if(key!==loadID)return;
      if(origin!=='example'&&origin!=='opened'&&!confirm('Replace the current card? Save a copy first if you want to keep it.'))return;
      if(await refresh(imported,isPNG?'opened':'file')){
        if(isPNG)paper.go(1);
        else say('Site folded. Edit card to add a public QR link.');
      }
    }catch(err){say(err.message||'Unable to read that file. Use an original Fold PNG.')}
  }
  $('#file').onchange=e=>{const file=e.target.files[0];e.target.value='';open(file)};
  let count=0;
  const files=e=>Array.from(e.dataTransfer?.types||[]).includes('Files');
  addEventListener('dragenter',e=>{if(files(e)){e.preventDefault();count++;if(!$('dialog[open]'))$('#drop').hidden=false}});
  addEventListener('dragover',e=>{if(files(e))e.preventDefault()});
  addEventListener('dragleave',()=>{count=Math.max(0,count-1);if(!count)$('#drop').hidden=true});
  addEventListener('drop',e=>{e.preventDefault();count=0;$('#drop').hidden=true;open(e.dataTransfer.files[0])});
  await document.fonts.load('580 160px Inter').catch(()=>{});await document.fonts.ready;
  if(!version)await refresh(data,'example');
  document.body.dataset.ready='true';
  return {paper};
})();
