/*! Silkglass · MIT · Copyright (c) 2026 Paras Javeri */
(function () {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;
  const theme = node ? require('./assets/theme.js') : window.SilkglassTheme;
  const text = value => String(value ?? '').trim();
  const imageData = /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/;
  const image = value => typeof value==='string' && imageData.test(value) ? value : '';
  function readSite(html) {
    const saved=html.match(/<meta name="silkglass" content="([^"]+)">/);
    if(!saved)throw new Error('Missing site settings');
    const data=JSON.parse(decodeURIComponent(saved[1]));
    if(!Array.isArray(data.work)||!Array.isArray(data.writing)||!data.name||data.work.length+data.writing.length>500)throw new Error('Invalid site settings');
    // Read only our data URLs, never run or load the imported document.
    const photos=new Map();
    for(const m of html.matchAll(/<img data-cover="(\d+)" src="([^"]+)"/g))photos.set(m[1],image(m[2]));
    data.work.forEach((row,i)=>{
      if(!row.cover)return;
      row.image=photos.get(String(i));
      if(!row.image)throw new Error('Missing project image');
    });
    return data;
  }
  const escape = value => text(value).replace(/[&<>"']/g, c => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  })[c]);
  function website(value) {
    const raw = text(value);
    if (!raw) return '';
    const hostWithPort=/^(?:localhost|[^\s/:?#]+\.[^\s/:?#]+):\d+(?:[/?#]|$)/i.test(raw);
    const hasScheme=!hostWithPort&&/^[a-z][a-z\d+.-]*:/i.test(raw);
    const address=hasScheme?raw:'https://'+raw;
    // Some browsers accept whitespace in hostnames and turn it into an unusable %20.
    const authority=address.replace(/^https?:\/\//i,'').split(/[/?#]/,1)[0];
    if(!authority||/\s|%20/i.test(authority))throw new Error('Check the website address.');
    const url = new URL(address);
    if (!['http:','https:'].includes(url.protocol) || !url.hostname || /%20/i.test(url.hostname) || url.username || url.password)
      throw new Error('Use a public website address.');
    return url.href;
  }
  const arrow = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>';
  const underline = '<svg aria-hidden="true" viewBox="0 0 250 28" preserveAspectRatio="none"><path pathLength="1" d="M2 23C48 7 152 0 246 8C218 8 184 12 162 17"/></svg>';
  function createSite(data = {}) {
    const name = text(data.name);
    if (!name) throw new Error('Add your name first.');
    const words = name.split(/\s+/u);
    const last = words.pop();
    const initials = Array.from([words[0],last].filter(Boolean).map(w=>Array.from(w)[0]).join('')).join('').toUpperCase();
    const email = text(data.email);
    if (email && !/^[^\s@?&#%]+@[^\s@?&#%]+\.[^\s@?&#%]+$/.test(email)) throw new Error('Check the email address.');
    const mail = email ? 'mailto:' + encodeURIComponent(email).replace('%40','@') : '';
    const intro = escape(data.bio);
    const about = escape(data.about);
    const palette = ['ink','cobalt','ember','iris'].includes(data.colour) ? data.colour : 'ink';
    const motion = ['still','plain'].includes(data.motion) ? data.motion : 'flow';
    const href = (url,label,cls='') => '<a class="'+cls+'" href="'+escape(url)+'">'+label+'</a>';
    const layout=['journal','gallery'].includes(data.layout)?data.layout:'signature';
    const sections = [];
    const settings = {name,bio:text(data.bio),about:text(data.about),email};
    const scene=data.scene==='resonance';
    if(scene){
      settings.scene='resonance';
      settings.sceneShape=['Ember','Current','Iris'].includes(data.sceneShape)?data.sceneShape:'Ember';
      settings.sceneDepth=Number.isInteger(data.sceneDepth)?Math.min(100,Math.max(0,data.sceneDepth)):62;
    }
    const story=data.story==='cards';
    if(story)settings.story='cards';
    for (const [key,label] of [['work','Work'],['writing','Writing']]) {
      settings[key]=[];
      const rows = (data[key] || []).filter(row=>text(row.title)).map((row,index)=>{
        const title = '<h3>'+escape(row.title)+'</h3>';
        const summary = text(row.description) ? '<p>'+escape(row.description)+'</p>' : '';
        const url = website(row.url);
        const entry={title:text(row.title),description:text(row.description),url};
        let cover='';
        if(key==='work' && row.image){
          const photo=image(row.image);
          if(!photo)throw new Error('Use a JPEG, WebP or PNG data URL.');
          entry.cover=true;
          entry.alt=text(row.alt);
          cover='<img data-cover="'+index+'" src="'+photo+'" alt="'+escape(entry.alt)+'" loading="'+(index===0?'eager':'lazy')+'">';
        }
        settings[key].push(entry);
        const body = '<div>'+cover+title+summary+'</div>';
        return '<li>'+(url ? href(url,body+arrow,'entry outward') : '<div class="entry">'+body+'</div>')+'</li>';
      });
      if (rows.length) sections.push({key,label,heading:key==='work'?'Selected work':'Writing',body:'<ul>'+rows.join('')+'</ul>'});
    }
    if(layout==='journal' && sections[1]?.key==='writing')sections.reverse();
    if (about) sections.push({key:'about',label:'About',heading:'About me',body:'<p class="about">'+about+'</p>'});
    const links = sections.map(s=>href('#'+s.key,s.label));
    const contact = mail ? href(mail,'Get in touch '+arrow,'outward') : '';
    const first = sections[0] || (scene ? {key:'resonance'} : null);
    const actions = first ? href('#'+first.key,({work:'See my work',writing:'Read my writing',about:'About me',resonance:'Explore in 3D'})[first.key]+arrow,'primary') : '';
    const style = (data.type==='serif'?'book ':'')+(data.glass===false?'solid':'glass')+' '+layout+(!first?' brief':'');
    const desc = intro || about || escape(name);
    Object.assign(settings,{colour:palette,motion,glass:data.glass!==false,type:data.type==='serif'?'serif':'sans',layout});
    const scheme=['dark','light'].includes(data.scheme)?data.scheme:'system';
    if(scheme!=='system')settings.scheme=scheme;
    const heading=layout==='signature'?'<span>Hi, I’m </span>'+(words.length?escape(words.join(' '))+' ':'')+'<span class="signed">'+escape(last)+'.'+underline+'</span>':escape(name);
    const art = motion==='plain' ? '' : '<canvas aria-hidden="true"></canvas>';
    const pause = motion==='flow' ? '<button id="motion" hidden type="button" aria-label="Pause animation" aria-pressed="false"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M8 5v14m8-14v14"/><path d="m6 4 13 8-13 8z"/></svg></button>' : '';
    return [
      '<!doctype html>','<html lang="en" id="top" data-scheme="'+scheme+'">','<head>',
      '<meta charset="utf-8">','<meta name="viewport" content="width=device-width, initial-scale=1">',
      '<title>'+escape(name)+'</title>','<meta name="description" content="'+desc+'">',
      '<meta property="og:title" content="'+escape(name)+'">','<meta property="og:description" content="'+desc+'">',
      '<meta property="og:type" content="website">','<meta name="theme-color" content="'+(scheme==='dark'?'#111114':'#ffffff')+'">',
      '<meta name="silkglass" content="'+encodeURIComponent(JSON.stringify(settings))+'">',
      '<link rel="icon" href="data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#111"/><text text-anchor="middle" x="32" y="42" font-size="29" font-family="Arial,sans-serif" fill="white">'+escape(initials)+'</text></svg>')+'">',
      '<style>'+theme.css+(scene?'\n'+theme.sceneCss:'')+(story?'\n'+theme.storyCss:'')+'</style>','</head>',
      '<body class="'+style+'" data-tone="'+palette+'" data-motion="'+motion+'">',
      first?'<a href="#main" class="skip">Skip to content</a>':'',
      first?'<header><nav aria-label="Main"><a class="monogram" href="#top" aria-label="Back to top">'+escape(initials)+'</a>'+links.join(' ')+(mail ? href(mail,'Email '+arrow,'outward') : '')+'</nav></header>':'',
      '<main id="main"><section class="hero"><button hidden id="appearance" type="button" aria-label="Dark mode"></button>'+art+'<div class="intro">',
      '<h1 dir="auto"'+(Array.from(name).length>23?' class="long"':'')+'>'+heading+'</h1>',
      intro ? '<p dir="auto">'+intro+'</p>' : '',
      (actions || contact) && (layout==='signature'||!first) ? '<div class="actions">'+actions+contact+'</div>' : '',
      '</div>'+pause+'</section>',
      ...(scene?[theme.scene.replace('id="resonance"','id="resonance" data-shape="'+settings.sceneShape+'" data-depth="'+settings.sceneDepth+'"')]:[]),
      ...sections.map(s=>'<section class="section'+(story&&s.key==='work'?' story':'')+'" id="'+s.key+'"><h2>'+s.heading+'</h2>'+s.body+'</section>'),
      '</main>',first?'<footer>'+(mail?href(mail,escape(email)):escape(name))+' '+href('#top','Back to top '+arrow,'up')+'</footer>':'',
      '<script>'+theme.eclipse+'\nSilkglassEclipse.page(document.getElementById("appearance"),{mode:document.documentElement.dataset.scheme,key:window===window.top?"silkglass-view:"+location.pathname:""});<\/script>',
      motion==='plain' ? '' : '<script>'+theme.motion+'<\/script>',
      ...(scene?['<script>'+theme.sceneScript+'<\/script>']:[]),
      ...(story&&settings.work.length?['<script>'+theme.storyScript+'<\/script>']:[]),
      '<!--\n'+theme.licences+'\n-->','</body>','</html>',''
    ].join('\n');
  }
  const api = {createSite,readSite,website};
  if (node) module.exports=api;
  else window.SilkglassSite=api;
})();
