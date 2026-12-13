/*! Silkglass Fold | MIT | Copyright (c) 2026 Paras Javeri */
const studio=(async()=>{
  const $=q=>document.querySelector(q);
  const {createSite,website}=SilkglassSite,{pack,unpack,fromHTML,clean,cardFields,makeCard}=SilkglassFold;
  const sample={name:'Paras Javeri',bio:'I build open-source tools for people who make things.',work:[
    {title:'Silkglass',url:'https://parasjaveri.github.io/silkglass/',description:'Build a personal website and take it with you in a single HTML file.'},
    {title:'FlawGate',url:'https://parasjaveri.github.io/flawgate/',description:'Check the numbers in a quote and find gaps in a draft before sending it.'}
  ],writing:[],layout:'gallery',type:'serif',colour:'ember',motion:'plain',glass:false};
  let data=clean({site:sample,url:'https://parasjaveri.com/'}),siteHTML=createSite(data.site);
  let origin='example',version=0,png,notice,loadID=0,hasOpened=false;
  const embedded=document.body.classList.contains('embedded');
  // Do not expose the preview until its card and its website agree.
  const main=$('main');
  main.inert=true;
  function updateMode(scheme,fromPreview=false){
    if(embedded)parent.postMessage({type:'fold-scheme',scheme},'*');
    // The scheme changes the embedded site, not the printed artwork.
    if(coverBytes){
      data=clean({...data,site:{...data.site,scheme}});
      siteHTML=createSite(data.site);
      paper.load(siteHTML,fromPreview);
      png=pack(coverBytes,data);
    }
  }
  const appearance=SilkglassEclipse.page($('#fold-theme'),{mode:'system',onChange:updateMode});
  addEventListener('message',e=>{
    if(e.source!==$('#viewer iframe')?.contentWindow||e.data?.type!=='silkglass-appearance'||!['dark','light'].includes(e.data.mode))return;
    appearance.set(e.data.mode);
    updateMode(e.data.mode,true);
  });
  let coverBytes,art,inside;
  const originalClue=$('#clue').textContent;
  const surface=$('#front canvas'),fmt=n=>n>=1e6?(n/1e6).toFixed(1)+' MB':Math.max(1,Math.round(n/1000))+' KB';
  const viewer='https://parasjaveri.github.io/silkglass/fold/#open';
  const paper=foldPaper(siteHTML,open=>{
    $('#detail').textContent=open?'Live preview · Web links open in a new tab':detail();
    if(open){
      hasOpened=true;
      (origin==='example'?$('#make'):$('#refold')).focus({preventScroll:true});
    }else if(hasOpened){
      hasOpened=false;$('#unfold').focus({preventScroll:true});
    }
  });
  const detail=()=>origin==='shared'?'Shared with Fold · Links open in a new tab':origin==='example'?'Works offline with Fold':(png?'PNG · '+fmt(png.length)+' · ':'')+'Works offline with Fold';
  function say(msg){
    clearTimeout(notice);$('#message').hidden=false;$('#message').textContent=msg;
    notice=setTimeout(()=>$('#message').hidden=true,6800);
  }
  const baseName=()=>data.site.name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,'').slice(0,70)||'site';
  function save(file,name){
    const el=document.createElement('a');const url=URL.createObjectURL(file);el.download=name;el.href=url;
    document.body.append(el);el.click();el.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
  }
  async function refresh(next,kind,editor=null){
    const n=++version;
    const canceled=()=>n!==version||(editor&&!editor.open);
    const draft=document.createElement('canvas');draft.width=1600;draft.height=1000;
    const photo=next.coverIndex===undefined?null:await decode(next.site.work[next.coverIndex].image);
    if(canceled())return false;
    const color=FoldPrint.draw(draft,next,photo,kind==='shared'),middle=FoldPrint.center(next);
    const image=await new Promise(done=>draft.toBlob(done,'image/png'));
    if(canceled())return false;
    if(!image)throw Error('Could not create the image. Try a smaller site.');
    const cover=new Uint8Array(await image.arrayBuffer());
    const result=pack(cover,next);
    if(canceled())return false;
    coverBytes=cover;inside=middle;art=photo;
    origin=kind;data=next;siteHTML=createSite(next.site);png=result;
    if(kind!=='example')appearance.set(next.site.scheme||'system',false);
    const example=kind==='example';
    $('#try').hidden=!example;
    $('#edit span').textContent=embedded?'Edit cover':example?'Make my card':'Edit card';
    if(embedded){
      $('h1').textContent='Your site, folded.';
      parent.postMessage({type:'fold-cover',url:next.url,ink:next.ink,coverIndex:next.coverIndex},'*');
    }
    $('#make').hidden=!example;
    $('#html span').textContent=example?'Save demo HTML':'Save website';
    $('#html').classList.toggle('primary',!example);
    $('#clue').textContent=example?originalClue:'Tap to unfold or share a link, animated HTML or PNG.';
    if(kind==='shared'){
      document.title=next.site.name+' · Fold';
      $('h1').textContent=next.site.name;
      $('#clue').textContent='Tap the card or drag its edge to open the website.';
    }
    surface.getContext('2d').drawImage(draft,0,0);
    document.documentElement.style.setProperty('--sheet',color);
    for(const poster of document.querySelectorAll('.poster'))poster.style.backgroundImage='url('+middle+')';
    $('#hit').setAttribute('aria-label','Unfold website for '+data.site.name);
    paper.load(siteHTML);
    paper.go(0,true);
    $('#detail').textContent=detail();
    $('#png').disabled=false;
    main.inert=false;
    return true;
  }
  for (const button of document.querySelectorAll('.x'))button.onclick=()=>button.closest('dialog').close();
  $('#unfold').onclick=()=>paper.go(1);
  $('#refold').onclick=()=>paper.go(0);
  $('#open').onclick=()=>$('#file').click();
  function receive(){
    $('#receiveError').hidden=true;
    if(!$('#receive').open)$('#receive').showModal();
  }
  // Local file links may navigate away even with the download attribute.
  if(location.protocol==='file:'){
    const kit=/\/Fold\.html$/i.test(location.pathname);
    $('#getSample').textContent='Choose Book-portfolio.png '+(kit?'beside Fold.html':'in the media folder beside this viewer')+' to open the sample portfolio with both book covers.';
  }
  $('#try').onclick=receive;
  $('#choose').onclick=()=>$('#file').click();
  $('#receive').onclose=()=>{if(location.hash==='#open')history.replaceState(null,'',location.href.split('#')[0])};
  addEventListener('hashchange',()=>{if(location.hash==='#open'&&!$('dialog[open]'))receive()});
  $('#explain').onclick=()=>$('#guide').showModal();
  addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!$('dialog[open]')&&paper.progress>0)paper.go(0);
  });
  let photoSrc='',photoRequest=0;
  async function decode(src){
    const img=new Image();img.src=src;
    try{await img.decode()}catch{throw Error('Could not read this picture. Try a JPEG, PNG or WebP.')}
    if(!img.naturalWidth||!img.naturalHeight)throw Error('This image is empty.');
    return img;
  }
  function usePhoto(src,alt='',cover=true){
    photoSrc=src;
    $('#photoFields').hidden=$('#removePhoto').hidden=$('#thumb').hidden=!src;
    $('#addPhoto span').textContent=src?'Change':'Add photo';
    $('#titleHint').textContent=src?'Required for a photo':'Optional';
    $('#alt').value=alt;
    $('#usePhoto').checked=cover;
    if(src)$('#thumb').src=src;else $('#thumb').removeAttribute('src');
    $('#photoInfo').hidden=!src;
    $('#photoInfo').textContent=src?'Your full picture appears on the site. The cover shows a square crop.':'';
    $('#apply').disabled=false;
  }
  $('#addPhoto').onclick=()=>$('#photo').click();
  $('#removePhoto').onclick=()=>{photoRequest++;usePhoto('')};
  let pendingSubmit;
  $('#editor').addEventListener('close',()=>{
    photoRequest++;
    if(pendingSubmit){version++;pendingSubmit()}
  });
  $('#photo').onchange=async e=>{
    const file=e.target.files[0];e.target.value='';if(!file)return;
    const id=++photoRequest;
    $('#apply').disabled=true;$('#photoInfo').hidden=false;$('#photoInfo').textContent='Preparing photo…';
    const uri=URL.createObjectURL(file);
    try{
      if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('Choose a JPEG, PNG or WebP.');
      if(file.size>20e6)throw Error('Choose a photo under 20 MB.');
      const img=await decode(uri);
      if(id!==photoRequest)return;
      const c=document.createElement('canvas'),scale=Math.min(1,1920/Math.max(img.naturalWidth,img.naturalHeight));
      c.width=Math.max(1,Math.round(scale*img.naturalWidth));c.height=Math.max(1,Math.round(scale*img.naturalHeight));
      const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);
      g.imageSmoothingQuality='high';g.drawImage(img,0,0,c.width,c.height);
      usePhoto(c.toDataURL('image/jpeg',.92));
    }catch(err){if(id===photoRequest)$('#photoInfo').textContent=err.message}
    finally{URL.revokeObjectURL(uri);if(id===photoRequest)$('#apply').disabled=false}
  };
  $('#make').onclick=$('#edit').onclick=()=>{
    const fresh=origin==='example';
    const fields=fresh?{}:embedded?null:cardFields(data);
    $('#editinfo').textContent=fresh?'Start with your name. Add a photo and title to turn a project into a postcard.':fields?'Your website appears on the page and in the QR code. Project links are separate.':'Your projects and contact details stay in the file. Edit them in Silkglass after saving the website.';
    $('#website-label').textContent=fields?'Your website and QR link':'QR link only';
    if(data.quick===undefined&&fields?.title==='My website'&&fields.link&&fields.link!==data.url){
      $('#editinfo').textContent='This older card has a separate “My website” project. Check its link below. To remove it, clear both the project name and the project link.';
    }
    $('#name').value=fresh?'':data.site.name;
    $('#bio').value=fresh?'':data.site.bio;
    $('#url').value=fresh?'':data.url;
    $('#personal').hidden=$('#storyLabel').hidden=!fields;
    $('#message').hidden=true;
    $('#photoTools').hidden=!fields;
    $('#email').value=fields?.email||'';
    $('#story').value=fields?.description||'';
    usePhoto(fields?.image||'',fields?.alt||'',data.coverIndex===0);
    const select=$('#coverChoice');
    select.replaceChildren(new Option('Chrome sculpture',''));
    if(!fields)data.site.work.forEach((r,i)=>{if(r.image)select.add(new Option(r.title,String(i)))});
    select.value=data.coverIndex===undefined?'':String(data.coverIndex);
    $('#importedCover').hidden=!!fields||select.options.length===1;
    $('#project').value=fields?.title||'';
    $('#projecturl').value=fields?.link||'';
    $('#form').elements.ink.value=data.ink;
    $('#warning').textContent='';
    if(embedded){
      $('#editTitle').textContent='Postcard cover';
      $('#editinfo').textContent='Change the paper or QR link here. Go back to the editor to change your site.';
      $('#apply').textContent='Update cover';
    }
    $('#editor').showModal();$('#editor').scrollTop=0;$(embedded?'#url':'#name').focus({preventScroll:true});
  };
  $('#form').onsubmit=async e=>{
    e.preventDefault();
    if(pendingSubmit||$('#apply').disabled)return;
    const editor=$('#editor');
    $('#apply').disabled=true;
    const text=$('#apply').textContent;
    $('#apply').textContent='Preparing…';
    const fields=[...$('#form').querySelectorAll('input,textarea,select,button:not(.x):not(#apply)')].filter(el=>!el.disabled);
    for(const field of fields)field.disabled=true;
    editor.setAttribute('aria-busy','true');
    function reset(){
      if(pendingSubmit!==reset)return;
      pendingSubmit=null;editor.removeAttribute('aria-busy');
      for(const field of fields)field.disabled=false;
      $('#apply').disabled=false;$('#apply').textContent=text;
    }
    pendingSubmit=reset;
    try{
      const simple=!$('#personal').hidden,name=$('#name').value.trim(),bio=$('#bio').value.trim();
      if(!name)throw Error('Enter your name.');
      const url=website($('#url').value),ink=$('#form').elements.ink.value;
      const next=simple
        ?makeCard({name,bio,url,ink,scheme:appearance.mode,title:$('#project').value,link:$('#projecturl').value,
          description:$('#story').value,email:$('#email').value,image:photoSrc,alt:$('#alt').value,showCover:$('#usePhoto').checked})
        :clean({site:{...data.site,name,bio},url,ink,quick:false,
          coverIndex:$('#coverChoice').value===''?undefined:Number($('#coverChoice').value)});
      if(await refresh(next,simple?'personal':'file',editor))editor.close();
    }catch(err){
      if(pendingSubmit!==reset||!editor.open)return;
      $('#warning').textContent=err instanceof TypeError?'Check the website and project addresses.':err.message||'Try a shorter address.';
      $('#warning').scrollIntoView({block:'center'});
    }
    finally{reset()}
  };
  $('#direct').onclick=$('#html').onclick=()=>save(new Blob([siteHTML],{type:'text/html;charset=utf-8'}),'index.html');
  $('#png').disabled=true;
  $('#copy').onclick=async()=>{
    const note='Save the attached PNG as a file. Open '+viewer+' and tap “Choose the PNG” to see the portfolio.';
    try{
      await navigator.clipboard.writeText(note);
      $('#copied').textContent='Message copied. Attach the PNG as a file.';
    }catch{
      const el=$('#manual');el.value=note;el.hidden=false;el.focus();el.select();
      $('#copied').textContent='Copy the message above and attach the original PNG.';
    }
  };
  $('#png').onclick=()=>{
    const button=$('#shareLink'),status=$('#linkStatus'),field=$('#linkText');
    field.hidden=true;field.value='';button.hidden=true;
    try{
      const url=SilkglassFold.cardLink(data);
      field.value=url;button.hidden=false;
      status.textContent='Opens the postcard directly. The link contains the site data. Keep the full link.';
      button.onclick=async()=>{
        try{
          await navigator.clipboard.writeText(url);
          status.textContent='Card link copied. Send the whole link to open this postcard.';
        }catch{
          field.hidden=false;field.focus();field.select();
          status.textContent='Copy the selected link to share the postcard.';
        }
      };
    }catch(error){status.textContent=error.message}
    $('#animated').classList.toggle('primary',button.hidden);
    $('#manual').hidden=true;$('#copied').textContent='';
    const info=data.site;
    const count=info.work.length-(data.websiteRow?1:0);
    $('#summary').textContent=[info.name,fmt(png.length)+' PNG',count?count+(count===1?' project':' projects'):'',info.writing.length?info.writing.length+(info.writing.length===1?' article':' articles'):''].filter(Boolean).join(' · ');
    const list=$('#list');list.replaceChildren();
    const row=t=>{const p=document.createElement('p');p.textContent=t;list.append(p)};
    if(data.url)row((data.websiteRow?'Website and QR code → ':'QR code → ')+data.url);
    else row('QR code → Fold file opener');
    if(info.email)row('Email → '+info.email);
    for(const entry of [...info.work.slice(0,count),...info.writing])row(entry.title+(entry.image?' + image':'')+(entry.url?' → '+entry.url:''));
    if(info.about)row('Includes your About section.');
    $('#message').hidden=true;
    $('#animationError').hidden=true;
    $('#review').showModal();
  };
  $('#animated').onclick=()=>{
    try{
      const front=document.createElement('canvas');front.width=1600;front.height=1000;
      FoldPrint.draw(front,data,art,true);
      const html=animatedCard(siteHTML,data,front.toDataURL('image/jpeg',.94),inside);
      const file=new Blob([html],{type:'text/html;charset=utf-8'});
      if(file.size>25e6)throw Error('This card exceeds 25 MB. Try a smaller photo or save plain HTML.');
      save(file,baseName()+'-fold.html');
      $('#review').close();say('Open the HTML file in a browser to unfold your card.');
    }catch(err){$('#animationError').hidden=false;$('#animationError').textContent=err.message}
  };
  $('#save').onclick=()=>{
    save(new Blob([png],{type:'image/png'}),baseName()+'-fold.png');
    $('#review').close();say('Send the PNG as a file with the Fold viewer link.');
  };
  async function open(file){
    if(embedded||!file||document.body.classList.contains('recipient')||$('dialog[open]:not(#receive)'))return;
    const key=++loadID;
    $('#message').hidden=true;
    try{
      if(file.size>32e6)throw Error('Use a PNG under 32 MB or Silkglass HTML up to 25 MB.');
      const isPNG=/\.png$/i.test(file.name)||file.type==='image/png';
      if(!isPNG&&file.size>25e6)throw Error('Choose a Silkglass export up to 25 MB.');
      let imported;
      if(isPNG)imported=unpack(new Uint8Array(await file.arrayBuffer()));
      else{
        if(file.type.startsWith('image/'))throw Error('This is a converted picture. Ask the sender for the original PNG as a file or the HTML website.');
        try{imported=fromHTML(await file.text())}catch{throw Error('Choose an original Fold PNG or a Silkglass HTML export.')}
      }
      if(key!==loadID)return;
      if(origin!=='example'&&origin!=='opened'&&!confirm('Replace the current card? Save a copy first if you want to keep it.'))return;
      if(await refresh(imported,isPNG?'opened':imported.quick?'personal':'file')){
        if($('#receive').open)$('#receive').close();
        if(isPNG)paper.go(1);
        else if(imported.quick)say('Card reopened. Choose Edit card to update your project.');
        else say('Site folded. Choose Edit card to change the cover or QR link.');
      }
    }catch(err){
      if(key!==loadID)return;
      const msg=err.message||'Unable to read that file. Use an original Fold PNG.';
      if($('#receive').open){$('#receiveError').hidden=false;$('#receiveError').textContent=msg}
      else say(msg);
    }
  }
  $('#file').onchange=e=>{const file=e.target.files[0];e.target.value='';open(file)};
  let count=0;
  const files=e=>!embedded&&!document.body.classList.contains('recipient')&&Array.from(e.dataTransfer?.types||[]).includes('Files');
  addEventListener('dragenter',e=>{if(files(e)){e.preventDefault();count++;if(!$('dialog[open]'))$('#drop').hidden=false}});
  addEventListener('dragover',e=>{if(files(e))e.preventDefault()});
  addEventListener('dragleave',()=>{count=Math.max(0,count-1);if(!count)$('#drop').hidden=true});
  addEventListener('drop',e=>{e.preventDefault();count=0;$('#drop').hidden=true;open(e.dataTransfer.files[0])});
  await document.fonts.load('580 160px Inter').catch(()=>{});await document.fonts.ready;
  if(embedded){
    addEventListener('message',async e=>{
      if(e.source!==parent||e.data?.type!=='fold-site'||version)return;
      try{
        const options=e.data.options;
        const model=fromHTML(e.data.html,options);
        if(!options.ink){
          const first=model.site.work.findIndex(row=>row.image);
          if(first>=0)model.coverIndex=first;
        }
        await refresh(model,'file');
        document.body.dataset.ready='true';
      }catch{parent.postMessage({type:'fold-error'},'*')}
    });
    parent.postMessage({type:'fold-ready'},'*');
    return {paper};
  }
  addEventListener('hashchange',e=>{
    if([e.oldURL,e.newURL].some(url=>new URL(url).hash.startsWith('#card')))location.reload();
  });
  if(location.hash.startsWith('#card')){
    try{await refresh(SilkglassFold.readLink(location.hash),'shared');paper.size()}
    catch(error){
      $('#sharedError p').textContent=error.message;
      $('#sharedError').hidden=false;
      return;
    }
  }else if(!version)await refresh(data,'example');
  document.body.dataset.ready='true';
  if(location.hash==='#open'&&!$('dialog[open]'))receive();
  return {paper};
})();
