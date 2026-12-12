(() => {
  const {createSite,website}=window.SilkglassSite;
  const find=q=>document.querySelector(q);
  const form=find('form'), inputs=form.elements;
  const preview=find('iframe');
  const body=document.body;
  const sections=['work','writing'];
  const tell=message=>{
    const status=find('[role=status]');
    clearTimeout(tell.timer);
    status.textContent=message;
    tell.timer=setTimeout(()=>status.textContent='',4300);
  };
  function add(key, row={}){
    const field=document.createElement('div');
    field.className='item';
    const title=key==='work'?'Project name':'Title';
    field.innerHTML='<label>'+title+'<input class="title" maxlength="160"></label>'+
      '<label>Link <span>Optional</span><input class="url" inputmode="url" placeholder="https://" maxlength="2000"></label>'+
      '<label>Description <span>Optional</span><textarea class="description" rows="2" maxlength="3000"></textarea></label>'+
      '<button type="button" class="remove">Remove</button>';
    for(const prop of ['title','url','description'])field.querySelector('.'+prop).value=row[prop]||'';
    const remove=field.querySelector('button');
    remove.addEventListener('click',()=>{
      field.remove();
      find('#'+key+' .add').focus();
      render();
    });
    find('#'+key+' .items').append(field);
    return field.querySelector('input');
  }
  for(const key of sections){
    find('#'+key+' .add').addEventListener('click',()=>add(key).focus());
    find('#'+key).addEventListener('toggle',e=>{
      if(e.target.open && !e.target.querySelector('.item'))add(key);
    });
  }
  const val=el=>el.value.trim();
  function read(){
    const data={};
    for(const field of ['name','email','bio','about','motion','type','colour'])data[field]=val(inputs[field]);
    data.glass=inputs.glass.value!=='solid';
    inputs.name.setCustomValidity(data.name?'':'Enter your name to download your site.');
    inputs.email.setCustomValidity('');
    if(data.email && (!inputs.email.validity.valid||!/^[^\s@?&#%]+@[^\s@?&#%]+\.[^\s@?&#%]+$/.test(data.email))){
      inputs.email.setCustomValidity('Enter a valid contact email or leave this blank.');
      data.email='';
    }
    for(const key of sections){
      data[key]=Array.from(find('#'+key).querySelectorAll('.item'),row=>{
        const get=prop=>row.querySelector('.'+prop);
        const url=get('url'),title=get('title'),description=val(get('description'));
        url.setCustomValidity('');
        title.setCustomValidity((description||val(url))&&!val(title)?'Add a title to include this item.':'');
        let link='';
        try{link=website(val(url))}catch{url.setCustomValidity('Use an address like https://example.com.')}
        return {title:val(title),url:link,description};
      }).filter(row=>row.title);
    }
    return data;
  }
  let timer,edited=false;
  function render(section=''){
    clearTimeout(timer);
    const data=read();
    const sample=!edited&&!data.name&&!data.bio&&!data.email&&!data.about&&!data.work.length&&!data.writing.length;
    const model=sample?{...example,colour:data.colour,motion:data.motion,type:data.type,glass:data.glass}:{...data,name:data.name||'Your name'};
    find('#mode').textContent=sample?'Example site':'Your site';
    find('.hint').textContent=sample?'Start typing to replace the example. Empty sections stay out of your site.':'Your download includes the font, styling and any animation you choose.';
    const doc=createSite(model);
    const jump=['work','writing','about'].includes(section)?section:'top';
    // Preview links stay in this tab. The download uses the original links.
    preview.srcdoc=doc.replace('</head>','<style>*{animation:none!important}</style></head>')
      .replace(/href="(?:mailto:|https?:)[^"]*"/g,'aria-disabled="true" title="Links work in the downloaded site"')
      .replace('</body>','<script>document.addEventListener("click",e=>{const a=e.target.closest("a");if(a&&a.hash){e.preventDefault();document.querySelector(a.hash).scrollIntoView()}});document.getElementById("'+jump+'")?.scrollIntoView({behavior:"instant"})<\/script></body>');
  }
  form.addEventListener('input',e=>{
    e.target.setCustomValidity('');
    if(!e.target.closest('#design'))edited=true;
    clearTimeout(timer);
    const section=e.target.closest('details')?.id;
    timer=setTimeout(()=>render(section),section==='design'?0:145);
  });
  const switchView=on=>{
    body.classList.toggle('mobile-preview',on);
    find('#switch').textContent=on?'Edit site':'Preview';
    find('aside').inert=on;
    if(on)render();
  };
  find('#switch').onclick=()=>switchView(!body.classList.contains('mobile-preview'));
  matchMedia('(max-width:800px)').addEventListener('change',()=>switchView(false));
  const zoom=on=>{
    body.classList.toggle('large',on);
    find('#expand').firstChild.textContent=on?'Exit full screen ':'Full screen ';
    find('aside').inert=on||body.classList.contains('mobile-preview');
    find('header').inert=on;
  };
  find('#expand').onclick=()=>zoom(!body.classList.contains('large'));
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
  form.onsubmit=e=>{
    e.preventDefault();
    const data=read();
    const invalid=form.querySelector(':invalid');
    if(invalid){
      switchView(false);
      const group=invalid.closest('details');
      if(group)group.open=true;
      invalid.focus();invalid.reportValidity();return;
    }
    const link=document.createElement('a');
    const url=URL.createObjectURL(new Blob([createSite(data)],{type:'text/html;charset=utf-8'}));
    link.href=url;
    link.download='index.html';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
    tell('Open index.html to check your site. Upload it to your host when ready.');
  };
  find('#reopen').onclick=()=>find('#saved').click();
  find('#saved').onchange=async e=>{
    const file=e.target.files[0];e.target.value='';
    if(!file)return;
    try{
      if(file.size>6000000)throw Error();
      const header=(await file.text()).match(/<meta name="silkglass" content="([^"]+)">/);
      if(!header)throw Error();
      const raw=JSON.parse(decodeURIComponent(header[1]));
      if(!Array.isArray(raw.work)||!Array.isArray(raw.writing)||!raw.name||raw.work.length+raw.writing.length>500)throw Error();
      const cleaned=createSite(raw);
      const data=JSON.parse(decodeURIComponent(cleaned.match(/<meta name="silkglass" content="([^"]+)">/)[1]));
      if(edited&&!confirm('Replace the current edits with this saved website?'))return;
      for(const field of ['name','email','bio','about','colour','motion','type'])inputs[field].value=data[field];
      inputs.glass.value=data.glass?'glass':'solid';
      for(const key of sections){
        find('#'+key+' .items').replaceChildren();
        for(const row of data[key])add(key,row);
        find('#'+key).open=!!data[key].length;
      }
      edited=true;render();inputs.name.focus();tell('Site reopened. You can keep editing.');
    }catch{tell('Choose an HTML file downloaded from this editor.')}
  };
  render();
})();
