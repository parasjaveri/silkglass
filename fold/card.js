/*! Silkglass Fold · MIT · Copyright (c) 2026 Paras Javeri */
function animatedCard(html,card,front,middle){
  // Save one normal HTML document, plus a removable cover. All project images
  // stay in their original positions for readers, search and later editing.
  function play(){
    if(location.hash)return;
    /*paper*/
    const stage=/*stage*/,css=/*style*/;
    const details=document.querySelector('meta[name="silkglass-card"]');
    const {ink}=JSON.parse(decodeURIComponent(details.content));
    const poster=document.getElementById('sg-art');
    const [face,center]=poster.textContent.split('|');
    const host=document.createElement('div');
    const root=host.attachShadow({mode:'open'});
    root.innerHTML='<style>'+css+'</style><main><div class="headline"></div>'+stage+
      '<div id="controls"><div id="closedActions"><button id="unfold">Unfold website →</button></div><div id="openActions" hidden></div></div></main>';
    const $=s=>root.querySelector(s);
    $('.headline').textContent=document.title;
    host.style.setProperty('--sheet',({flare:'#ff5023',ice:'#bbdeff',lime:'#ebff78'})[ink]);
    host.toggleAttribute('data-night',document.documentElement.dataset.scheme==='dark');
    for(const panel of root.querySelectorAll('.poster'))panel.style.backgroundImage='url('+center+')';
    const image=new Image();
    image.src=face;
    const button=$('#unfold');
    const content=[...document.body.children].filter(x=>x.matches('main,header,footer,a'));
    const scroll=document.documentElement.style.overflow;
    let finished=false,paper;
    function finish(){
      if(finished)return;
      finished=true;
      paper?.dispose();
      document.documentElement.style.overflow=scroll;
      for(const el of content)el.inert=false;
      host.remove();
      const main=document.querySelector('main');
      main.tabIndex=-1;main.focus({preventScroll:true});
      window.dispatchEvent(new Event('resize'));
    }
    const page=document.documentElement.cloneNode(true);
    page.querySelectorAll('script').forEach(s=>s.remove());
    const html='<!doctype html>'+page.outerHTML;
    image.decode().then(()=>{
      if(location.hash)return;
      $('canvas').getContext('2d').drawImage(image,0,0);
      document.body.append(host);
      paper=foldPaper(html,open=>{if(open)finish()},root);
      button.onclick=()=>paper.go(1);
      host.addEventListener('keydown',e=>{if(e.key==='Escape')finish()});
      document.documentElement.style.overflow='hidden';
      for(const el of content)el.inert=true;
      button.focus({preventScroll:true});
    }).catch(finish);
  }
  const {ink,url,coverIndex,quick,websiteRow}=card;
  const metadata=encodeURIComponent(JSON.stringify({ink,url,coverIndex,quick,websiteRow}));
  const body='<script type="text/plain" id="sg-art">'+front+'|'+middle+'<\/script>\n<script>('+play.toString()+')();<\/script>\n';
  return html.replace('</head>',()=>'<meta name="silkglass-card" content="'+metadata+'">\n</head>')
    .replace('</body>',()=>body+'</body>');
}
