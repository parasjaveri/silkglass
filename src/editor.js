(() => {
  'use strict';
  const {createSite,website}=window.SilkglassSite;
  const find=q=>document.querySelector(q);
  const form=find('form'), inputs=form.elements, preview=find('iframe');
  const body=document.body, sections=['work','writing'];
  const fields=['name','bio','email','about','motion','type','colour','layout','scheme','scene','story'];
  const appearance=SilkglassEclipse.page(find('#studio-theme'),{mode:'system',onChange(mode){
    inputs.scheme.value=mode;changed=true;save();
    preview.contentWindow.postMessage({type:'silkglass-preview',mode},'*');
    find('#size').textContent=size(bytes(createSite(visibleModel(read()))));
  }});
  let cardOptions={};
  // Scale the actual site to fit the compact preview. A tap opens the same
  // frame at phone width with working links and the visitor's theme switch.
  const mobile=matchMedia('(max-width:800px)');
  const frame=find('.frame');
  function fitPreview(){
    const compact=mobile.matches&&!body.classList.contains('mobile-preview');
    preview.inert=compact;
    if(compact)frame.style.setProperty('--scale',frame.clientWidth/1120);
  }
  new ResizeObserver(fitPreview).observe(frame);
  fitPreview();
  const status=find('[role=status]'),review=find('#review');
  const sampleArt=new Map();
  // Two original example book covers. Only the demonstration uses them.
  function bookCover(index){
    if(sampleArt.has(index))return sampleArt.get(index);
    const art=document.createElement('canvas');
    art.width=1080;art.height=744;
    const g=art.getContext('2d');
    const bg=g.createLinearGradient(0,0,950,700);
    bg.addColorStop(0,index?'#c6c9be':'#1933a5');bg.addColorStop(1,index?'#ede7d8':'#6571ec');
    g.fillStyle=bg;g.fillRect(0,0,1080,744);
    g.translate(540,372);g.rotate(index?.17:-.16);
    g.shadowColor='#09102168';g.shadowBlur=40;g.shadowOffsetX=-26;g.shadowOffsetY=27;
    g.fillStyle=index?'#fa6526':'#faf8ef';g.fillRect(-193,-268,386,536);
    g.shadowColor='transparent';
    g.fillStyle=index?'#260f06':'#172593';
    if(index){
      g.font='bold 48px Arial';
      g.fillText('The pocket',-158,-189);g.fillText('library',-158,-141);
      g.lineWidth=4;g.strokeStyle='#200d06';
      g.save();
      g.beginPath();g.rect(-162,-105,324,330);g.clip();
      for(let i=0;i<25;i++){
        g.beginPath();g.ellipse(-93,53,55+i*12,36+i*9,.76,0,Math.PI*2);g.stroke();
      }
      g.restore();
      g.font='bold 13px Arial';g.fillText('FIELD GUIDES     /     VOL. 01',-158,246);
    }else{
      g.font='italic 98px Georgia,serif';g.fillText('Margin',-152,-151);
      g.font='17px Georgia,serif';g.fillText('Notes on the art of reading',-146,-111);
      for(let i=0;i<22;i++){
        g.save();g.translate(-3,111);g.rotate((i-11)*.115);
        g.fillRect(-5,-146,10,244);g.restore();
      }
    }
    const spine=g.createLinearGradient(-193,0,-159,0);
    for(const [n,c] of [[0,'#0006'],[.24,'#0001'],[.35,'#fff5'],[.44,'#0002'],[.65,'#fff1'],[1,'transparent']])spine.addColorStop(n,c);
    g.fillStyle=spine;g.fillRect(-193,-268,34,536);
    const image=art.toDataURL('image/jpeg',.9);
    sampleArt.set(index,image);
    return image;
  }
  const storageKey='silkglass-draft-1:'+location.pathname.replace(/(?:studio|index)\.html$/,'');
  const legacyKey=storageKey+'index.html';
  const val=el=>el.value.trim();
  const bytes=s=>new Blob([s]).size;
  const size=n=>n<1000000?Math.ceil(n/1000)+' KB':(n/1000000).toFixed(1)+' MB';
  let timer,saveTimer,edited=false,changed=false,paused=false,busy=0,toastTimer;
  function tell(message,action,label='Undo'){
    clearTimeout(toastTimer);
    status.textContent=message;
    if(action){
      const button=document.createElement('button');
      button.textContent=label;
      button.onclick=()=>{action();status.replaceChildren()};
      status.append(button);
    }
    toastTimer=setTimeout(()=>status.replaceChildren(),action?15000:4600);
  }
  function updateRows(key){
    const items=find('#'+key+' .items');
    for (const row of items.children){
      row.querySelector('.up').disabled=!row.previousElementSibling;
      row.querySelector('.down').disabled=!row.nextElementSibling;
    }
    const count=items.childElementCount;
    find('#'+key+' summary').dataset.count=count>1?count:'';
  }
  function showPhoto(field,photo,alt){
    field.photo=photo;
    const thumb=field.querySelector('img');
    if(photo)thumb.src=photo;
    else thumb.removeAttribute('src');
    field.querySelector('.cover').hidden=!photo;
    field.querySelector('.alt').value=alt||'';
    field.querySelector('.pick').textContent=photo?'Replace image':'+ Add image';
  }
  async function convert(file){
    if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>25e6)
      throw new Error('Choose a JPEG, PNG or WebP up to 25 MB.');
    const src=URL.createObjectURL(file);
    const photo=new Image();
    try{
      photo.src=src;
      await photo.decode();
      const canvas=document.createElement('canvas');
      const ratio=Math.min(1,1920/Math.max(photo.naturalWidth,photo.naturalHeight));
      canvas.width=Math.max(1,Math.round(photo.naturalWidth*ratio));
      canvas.height=Math.max(1,Math.round(photo.naturalHeight*ratio));
      const g=canvas.getContext('2d');
      g.fillStyle='white';g.fillRect(0,0,canvas.width,canvas.height);
      g.drawImage(photo,0,0,canvas.width,canvas.height);
      return canvas.toDataURL('image/jpeg',.88);
    }finally{URL.revokeObjectURL(src)}
  }
  function add(key,row={}){
    const field=document.createElement('div');
    field.className='item';
    const title=key==='work'?'Project name':'Title';
    const id=key==='work'?'project':'piece';
    field.innerHTML='<label>'+title+'<input class="title" maxlength="160"></label>'+
      '<label>Link <span>Optional</span><input class="url" inputmode="url" placeholder="https://" maxlength="2000"></label>'+
      '<label>Description <span>Optional</span><textarea class="description" rows="2" maxlength="3000"></textarea></label>'+
      (key==='work'?'<input type="file" class="file" accept="image/jpeg,image/png,image/webp" hidden>'+
        '<button type="button" class="pick">+ Add image</button>'+
        '<div class="cover" hidden><img alt=""><button class="erase" type="button">Remove image</button>'+
        '<label>Image description<textarea rows="2" maxlength="420" class="alt" placeholder="Describe the image for people who can’t see it."></textarea></label></div>':'')+
      '<div class="manage"><button class="up" type="button" aria-label="Move '+id+' up">↑</button>'+
      '<button class="down" type="button" aria-label="Move '+id+' down">↓</button>'+
      '<button type="button" class="remove">Remove</button></div>';
    const get=q=>field.querySelector('.'+q);
    for(const prop of ['title','url','description'])get(prop).value=row[prop]||'';
    const items=find('#'+key+' .items');
    if(key==='work'){
      showPhoto(field,row.image||'',row.alt);
      get('pick').onclick=()=>get('file').click();
      get('file').onchange=async e=>{
        const file=e.target.files[0];e.target.value='';
        if(!file)return;
        busy++;
        get('pick').disabled=true;
        try{
          const photo=await convert(file);
          if(!field.isConnected)return;
          showPhoto(field,photo,'');
          commit(key);get('alt').focus();
        }catch(err){tell(err.name==='Error'?err.message:'Could not read that image. Try another JPEG, PNG or WebP.')}
        finally{busy--;get('pick').disabled=false}
      };
      get('erase').onclick=()=>{
        const old=field.photo,alt=get('alt').value;
        showPhoto(field,'','');commit(key);get('pick').focus();
        tell('Image removed.',()=>{showPhoto(field,old,alt);commit(key)});
      };
    }
    for(const dir of ['up','down']){
      get(dir).onclick=()=>{
        const prev=field.previousElementSibling, next=field.nextElementSibling;
        if(dir==='up'&&prev)items.insertBefore(field,prev);
        if(dir==='down'&&next)items.insertBefore(next,field);
        updateRows(key);commit(key);get('title').focus();
      };
    }
    get('remove').onclick=()=>{
      const next=field.nextElementSibling;
      field.remove();updateRows(key);commit(key);find('#'+key+' .add').focus();
      tell(key==='work'?'Project removed.':'Piece removed.',()=>{
        items.insertBefore(field,next?.isConnected?next:null);
        updateRows(key);commit(key);get('title').focus();
      });
    };
    items.append(field);
    updateRows(key);
    return get('title');
  }
  for(const key of sections){
    find('#'+key+' .add').onclick=()=>add(key).focus();
    find('#'+key).addEventListener('toggle',e=>{
      if(e.target.open&&!e.target.querySelector('.item'))add(key);
    });
  }

  // Preserve half-written text and incomplete addresses in the tab draft.
  // Only validated, visible content is ever passed to the export.
  function draft(){
    const data=Object.fromEntries(fields.map(k=>[k,inputs[k].value]));
    data.sceneShape=inputs.sceneShape.value;
    data.sceneDepth=inputs.sceneDepth.valueAsNumber;
    data.glass=inputs.glass.value!=='solid';
    for(const key of sections){
      data[key]=Array.from(find('#'+key+' .items').children,row=>{
        const value=prop=>row.querySelector('.'+prop)?.value||'';
        return {title:value('title'),description:value('description'),url:value('url'),image:row.photo||'',alt:value('alt')};
      });
    }
    return data;
  }
  function read(){
    const data=draft();
    data.name=val(inputs.name);data.email=val(inputs.email);
    inputs.name.setCustomValidity(data.name?'':'Enter your name to download your site.');
    inputs.email.setCustomValidity('');
    if(data.email && (!inputs.email.validity.valid||!/^[^\s@?&#%]+@[^\s@?&#%]+\.[^\s@?&#%]+$/.test(data.email))){
      inputs.email.setCustomValidity('Enter a valid contact email or leave this blank.');
      data.email='';
    }
    for(const key of sections){
      const rows=find('#'+key+' .items').children;
      data[key].forEach((item,i)=>{
        const url=rows[i].querySelector('.url'),title=rows[i].querySelector('.title');
        url.setCustomValidity('');
        title.setCustomValidity((item.description.trim()||item.url.trim()||item.image)&&!item.title.trim()?'Add a title to include this item.':'');
        try{item.url=website(item.url)}catch{url.setCustomValidity('Use an address like https://example.com.');item.url=''}
      });
      data[key]=data[key].filter(row=>row.title.trim());
    }
    return data;
  }
  function save(){
    clearTimeout(saveTimer);
    find('#clear').hidden=false;
    const label=find('#local-state');
    try{
      const json=JSON.stringify({data:draft(),edited,card:options()});
      // Replace an old draft in place. Copying it first can double the storage needed.
      const key=sessionStorage.getItem(storageKey)===null&&sessionStorage.getItem(legacyKey)!==null?legacyKey:storageKey;
      sessionStorage.setItem(key,json);
      if(key===storageKey)sessionStorage.removeItem(legacyKey);
      label.textContent='Draft saved in this tab';
    }catch{
      // A failed write is atomic. Keep the last good draft for recovery.
      label.textContent='Latest edits not saved. Download before leaving.';
    }
  }
  function commit(section){
    changed=true;
    if(section!=='design')edited=true;
    save();render(section);
  }
  function options(){
    const {url,ink,cover}=cardOptions;
    const coverIndex=cover?.isConnected&&cover.photo?Array.from(find('#work .items').children).filter(row=>row.querySelector('.title').value.trim()).indexOf(cover):-1;
    return {url,ink,coverIndex:coverIndex<0?undefined:coverIndex};
  }
  function populate(data,card={}){
    for(const key of fields)inputs[key].value=data[key]||'';
    inputs.sceneShape.value=data.sceneShape||'Ember';
    inputs.sceneDepth.value=data.sceneDepth??62;
    inputs.scheme.value=data.scheme||'system';
    appearance.set(inputs.scheme.value,false);
    inputs.glass.value=data.glass?'glass':'solid';
    for(const key of sections){
      const items=find('#'+key+' .items');
      items.replaceChildren();
      for(const row of data[key])add(key,row);
      find('#'+key).open=!!data[key].length;
      updateRows(key);
    }
    find('#about').open=!!data.about;
    cardOptions={url:card.url,ink:card.ink,cover:Array.from(find('#work .items').children).filter(row=>row.querySelector('.title').value.trim())[card.coverIndex]};
    status.replaceChildren();
  }
  function exampleSite(data){
    const model={...example,colour:data.colour,motion:data.motion,type:data.type,glass:data.glass,layout:data.layout,scheme:data.scheme,scene:data.scene,story:data.story};
    model.sceneShape=data.sceneShape;model.sceneDepth=data.sceneDepth;
    if(data.layout==='gallery'||data.story==='cards'){
      model.work=example.work.map((r,i)=>({...r,image:bookCover(i),alt:i?'Orange field guide with contour lines':'Ivory reading journal with a blue geometric fan'}));
    }
    return model;
  }
  function isExample(data){
    return !edited&&!data.name&&!data.bio&&!data.email&&!data.about&&!data.work.length&&!data.writing.length;
  }
  function visibleModel(data){
    return isExample(data)?exampleSite(data):{...data,name:data.name||'Your name'};
  }
  function render(section=''){
    clearTimeout(timer);
    const data=read(),sample=isExample(data),model=visibleModel(data);
    find('#mode').textContent=sample?'Example site':'Your site';
    find('.hint').textContent=sample?'Type your name to replace the example.':'Your site fits in one HTML file.';
    const doc=createSite(model);
    find('#size').textContent=size(bytes(doc));
    find('.example-link').href=model.layout==='signature'?'portfolio.html':model.layout+'.html';
    if(model.story==='cards')find('.example-link').href='story.html#work';
    find('.example-link').hidden=!sample||!!model.scene;
    find('.story-note').hidden=!model.story||!!model.work.length;
    find('#scene-settings').hidden=!model.scene;
    find('#depth-value').textContent=data.sceneDepth+'%';
    const jump=section==='scene'&&model.scene?'resonance':['work','writing','about'].includes(section)?section:'top';
    const bridge='function go(id,behavior){const el=document.getElementById(id);if(el)scrollTo({top:Math.max(0,scrollY+el.getBoundingClientRect().top-(id==="resonance"?0:92)),behavior})}document.addEventListener("click",e=>{const a=e.target.closest("a");if(a&&a.hash){e.preventDefault();go(a.hash.slice(1),"auto")}if(e.target.closest("#motion"))parent.postMessage({paused:document.querySelector("#motion").getAttribute("aria-pressed")==="true"},"*")});go("'+jump+'","instant");'+(paused?'document.getElementById("motion")?.click();':'');
    preview.srcdoc=doc.replace('</head>','<style>*{animation:none!important}</style></head>')
      .replace(/href="(?:mailto:|https?:)[^"]*"/g,'aria-disabled="true" title="Links work in the downloaded site"')
      .replace('</body>','<script>'+bridge+'<\/script></body>');
  }
  window.addEventListener('message',e=>{
    if(e.source!==preview.contentWindow)return;
    if(e.data?.type==='silkglass-resonance'&&inputs.scene.value==='resonance'){
      const {key,value}=e.data;
      if(key==='shape'&&['Ember','Current','Iris'].includes(value))inputs.sceneShape.value=value;
      else if(key==='depth'&&Number.isInteger(value)&&value>=0&&value<=100){
        inputs.sceneDepth.value=value;
        find('#depth-value').textContent=value+'%';
      }else return;
      changed=true;
      clearTimeout(saveTimer);
      saveTimer=setTimeout(save,120);
    }
    if(typeof e.data?.paused==='boolean')paused=e.data.paused;
    if(e.data?.type==='silkglass-appearance'&&['dark','light'].includes(e.data.mode)){
      inputs.scheme.value=e.data.mode;
      appearance.set(e.data.mode);
      changed=true;save();
    }
  });
  form.addEventListener('input',e=>{
    if(e.target.type==='file')return;
    e.target.setCustomValidity('');
    const section=e.target.closest('details')?.id;
    const isStyle=section==='design'||section==='scene'||e.target.name==='layout';
    if(e.target.name==='scheme')appearance.set(inputs.scheme.value);
    if(!isStyle)edited=true;
    changed=true;clearTimeout(timer);clearTimeout(saveTimer);
    saveTimer=setTimeout(save,120);
    const destination=e.target.name==='story'?'work':section;
    if(e.target===inputs.sceneDepth){
      find('#depth-value').textContent=inputs.sceneDepth.value+'%';
      timer=setTimeout(()=>render(mobile.matches?'':'scene'),165);
      return;
    }
    timer=setTimeout(()=>render(section==='scene'&&mobile.matches?'':destination),isStyle?0:160);
  });
  window.addEventListener('pagehide',()=>{if(changed)save()});
  document.addEventListener('visibilitychange',()=>{if(changed&&document.hidden)save()});
  const switchView=on=>{
    body.classList.toggle('mobile-preview',on);
    find('#switch').textContent=on?'Edit site':'Preview';
    find('aside').inert=on;
    fitPreview();
    if(on)render();
  };
  find('#switch').onclick=()=>switchView(!body.classList.contains('mobile-preview'));
  find('#mobile-card').onclick=()=>switchView(true);
  find('.scene-preview').onclick=()=>{
    if(mobile.matches)switchView(true);
    render('scene');
  };
  const zoom=on=>{
    body.classList.toggle('large',on);
    find('#expand').firstChild.textContent=on?'Exit full screen ':'Full screen ';
    find('aside').inert=on||body.classList.contains('mobile-preview');
    find('header').inert=on;
  };
  find('#expand').onclick=()=>zoom(!body.classList.contains('large'));
  mobile.addEventListener('change',()=>{
    zoom(false);switchView(false);
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'){
      if(body.classList.contains('large'))zoom(false);
      else if(body.classList.contains('mobile-preview'))switchView(false);
    }
  });
  for(const id of ['phone','wide']){
    find('#'+id).onclick=()=>{
      body.classList.toggle('phone',id==='phone');
      for(const button of document.querySelectorAll('.sizes button'))button.setAttribute('aria-pressed',button.id===id);
    };
  }
  form.noValidate=true;
  let exportText='';
  const cardDialog=find('#card-studio');
  let embedded,sourceSite,exampleCard=false;
  function showCard(html,sample=false){
    exampleCard=sample;
    sourceSite=html;
    embedded=document.createElement('iframe');
    embedded.title='Fold preview and downloads';
    embedded.allow='clipboard-write';
    embedded.setAttribute('sandbox','allow-scripts allow-forms allow-downloads allow-popups allow-popups-to-escape-sandbox');
    embedded.srcdoc=foldStudio;
    find('#fold-state').textContent='Preparing your card…';
    cardDialog.append(embedded);
    cardDialog.showModal();
  }
  find('#back').onclick=()=>cardDialog.close();
  cardDialog.onclose=()=>{embedded?.remove();embedded=null;sourceSite=''};
  window.addEventListener('message',e=>{
    if(!embedded||e.source!==embedded.contentWindow||!cardDialog.open)return;
    if(e.data?.type==='fold-ready'){
      embedded.contentWindow.postMessage({type:'fold-site',html:sourceSite,options:exampleCard?{}:options()},'*');
    }
    if(e.data?.type==='fold-error')find('#fold-state').textContent='Could not prepare a card. Try a smaller project image.';
    if(e.data?.type==='fold-scheme'){
      const mode=e.data.scheme;
      if(mode!=='light'&&mode!=='dark')return;
      inputs.scheme.value=mode;appearance.set(mode,false);commit('design');
    }
    if(e.data?.type==='fold-cover'){
      const {ink,url,coverIndex}=e.data;
      const rows=Array.from(find('#work .items').children).filter(row=>row.querySelector('.title').value.trim());
      if(!exampleCard)cardOptions={url,ink,cover:rows[coverIndex]};
      find('#fold-state').textContent=exampleCard?'Example card':'Your draft stays here';
      if(changed)save();
    }
  });
  form.onsubmit=e=>{
    e.preventDefault();
    if(changed)save();
    if(busy){tell('Wait for the image to finish processing.');return}
    const data=read();
    const fold=e.submitter===find('#fold-site');
    if(fold&&isExample(data)){
      // Let visitors explore using the visible example without touching the draft.
      showCard(createSite(exampleSite(data)),true);return;
    }
    const invalid=form.querySelector(':invalid');
    if(invalid){
      switchView(false);
      const group=invalid.closest('details');
      if(group)group.open=true;
      invalid.focus();invalid.reportValidity();return;
    }
    render();
    exportText=createSite(data);
    const bytesTotal=bytes(exportText);
    if(bytesTotal>25e6||data.work.length+data.writing.length>500){
      tell('To keep the site editable, use up to 500 entries and 25 MB. Remove a file or shorten the list.');
      return;
    }
    if(fold){showCard(exportText);return}
    const rows=[...data.work,...data.writing], list=find('#review-links');
    const links=rows.filter(r=>r.url);
    const missing=data.work.filter(r=>r.image&&!r.alt.trim()).length;
    list.replaceChildren();
    const note=t=>{const p=document.createElement('p');p.textContent=t;list.append(p)};
    const link=(label,dest)=>{
      const row=document.createElement('div'),title=document.createElement('b'),detail=document.createElement('span');
      title.textContent=label;detail.textContent=dest;
      row.append(title,detail);list.append(row);
    };
    find('#review-summary').textContent=data.name+' · '+size(bytesTotal)+' · One HTML file';
    if(!data.bio.trim()&&!rows.length&&!data.about.trim())note('Your page has no introduction or work yet. A sentence about what you do would help visitors.');
    if(!links.length&&!data.email)note('Visitors have no external links or contact address. Add one if you want them to take a next step.');
    if(missing)note(missing===1?'One project image has no description.':missing+' images have no description.');
    if(links.length||data.email)note('These addresses will be public. Check each one before sharing.');
    for(const row of links)link(row.title,row.url);
    if(data.email)link('Contact',data.email);
    review.showModal();
  };
  find('#dismiss').onclick=()=>review.close();
  const shareDialog=find('#site-links'),send=find('#send-site');
  send.hidden=location.origin!=='https://parasjaveri.github.io';
  if(send.hidden){find('#download').firstChild.textContent='Download';find('#download span').textContent='HTML'}
  send.onclick=()=>{
    const frame=document.createElement('iframe');
    frame.allow='clipboard-write; web-share';
    frame.title='Share website';
    frame.src='stories/index.html#site';
    shareDialog.append(frame);review.close();shareDialog.showModal();
  };
  find('#return').onclick=()=>shareDialog.close();
  shareDialog.onclose=()=>shareDialog.querySelector('iframe')?.remove();
  addEventListener('message',e=>{
    if(e.origin!==location.origin || e.source!==shareDialog.querySelector('iframe')?.contentWindow)return;
    if(e.data?.type==='close-share')shareDialog.close();
    if(e.data?.type==='ready-share')e.source.postMessage({
      type:'share-site',site:window.SilkglassSite.readSite(exportText)
    },location.origin);
  });
  find('#confirm').onclick=()=>{
    const link=document.createElement('a');
    const url=URL.createObjectURL(new Blob([exportText],{type:'text/html;charset=utf-8'}));
    link.href=url;link.download='index.html';
    document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
    review.close();
    tell('Check your downloaded site.',()=>{
      switchView(false);
      const guide=find('#guide');
      guide.open=true;
      guide.querySelector('summary').focus({preventScroll:true});
      guide.scrollIntoView({block:'start'});
    },'How to publish');
  };
  find('#clear').onclick=()=>{
    if(!confirm('Clear the draft in this tab? Downloaded files will stay on your device.'))return;
    clearTimeout(timer);clearTimeout(saveTimer);
    try{sessionStorage.removeItem(storageKey);sessionStorage.removeItem(legacyKey)}catch{}
    changed=edited=paused=false;
    form.reset();populate({...example,name:'',email:'',bio:'',work:[],writing:[],about:'',layout:'signature'});
    find('#clear').hidden=true;
    find('#local-state').textContent='Edits stay in this tab';
    render();inputs.name.focus();
  };
  find('#reopen').onclick=()=>find('#saved').click();
  find('#saved').onchange=async e=>{
    const file=e.target.files[0];e.target.value='';
    if(!file)return;
    try{
      const png=/\.png$/i.test(file.name)||file.type==='image/png';
      if(file.size>(png?32e6:25e6))throw Error();
      const card=png?SilkglassFold.unpack(new Uint8Array(await file.arrayBuffer())):SilkglassFold.fromHTML(await file.text());
      const data=card.site;
      if(changed&&!confirm('Replace the current edits with this saved website?'))return;
      paused=false;populate(data,card);commit();inputs.name.focus();tell('Site reopened. You can keep editing.');
    }catch{tell('Choose a Silkglass HTML file up to 25 MB or an original Fold PNG up to 32 MB. Your draft is unchanged.')}
  };
  try{
    const restored=JSON.parse(sessionStorage.getItem(storageKey)??sessionStorage.getItem(legacyKey));
    if(restored?.data){
      populate(restored.data,restored.card);
      edited=restored.edited;changed=true;
      find('#clear').hidden=false;
      find('#local-state').textContent='Draft restored in this tab';
    }
  }catch{find('#local-state').textContent='Download before leaving.'}
  const sceneLink=location.hash.match(/^#resonance(?:\/(Ember|Current|Iris)\/(100|\d{1,2}))?$/);
  if(sceneLink){
    try{history.replaceState(null,'',location.href.split('#')[0])}catch{}
    find('#scene').open=true;
    inputs.scene.value='resonance';
    if(sceneLink[1]){
      inputs.sceneShape.value=sceneLink[1];
      inputs.sceneDepth.value=sceneLink[2];
    }
    commit('design');
    if(mobile.matches)switchView(true);
    render('scene');
  }else render();
})();
