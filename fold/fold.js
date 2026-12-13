/*! Silkglass Fold | MIT | Copyright (c) 2026 Paras Javeri */
(function (root, factory) {
  if(typeof module==='object'&&module.exports)module.exports=factory(require('./site.js'));
  else root.SilkglassFold=factory(root.SilkglassSite);
})(globalThis,function(api){
  'use strict';
  const {createSite,readSite,website}=api;
  const enc=new TextEncoder(),dec=new TextDecoder('utf-8',{fatal:true});
  const tag=enc.encode("Silkglass Fold\0\0\0\0\0");
  const signature=[137,80,78,71,13,10,26,10];
  const table=Uint32Array.from({length:256},(_,i)=>{
    for(let k=0;k<8;k++)i=i&1?0xedb88320^(i>>>1):i>>>1;
    return i>>>0;
  });
  function crc(bytes){
    let r=0xffffffff;
    for(let i=0;i<bytes.length;i++) r=table[(r^bytes[i])&255]^(r>>>8);
    return (r^0xffffffff)>>>0;
  }
  function join(...parts){
    const arr=new Uint8Array(parts.reduce((n,x)=>n+x.length,0));
    let at=0;for(const p of parts){arr.set(p,at);at+=p.length}return arr;
  }
  const fail=msg=>{throw new Error(msg)};
  const starts=(data,prefix)=>prefix.every((c,i)=>data[i]===c);
  function inspect(bytes){
    if(!(bytes instanceof Uint8Array)||!starts(bytes,signature))fail('Choose an original Fold PNG or a Silkglass HTML file.');
    if(bytes.length>32000000)fail('Use a PNG smaller than 32 MB.');
    let start=8,payload=null,seenIDAT=false;
    const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
    while(start+12<=bytes.length){
      const size=view.getUint32(start),end=start+8+size;
      if(end+4>bytes.length||crc(bytes.subarray(start+4,end))!==view.getUint32(end))break;
      const key=String.fromCharCode(...bytes.subarray(start+4,start+8));
      const content=bytes.subarray(start+8,end);
      if(start===8&&(key!=='IHDR'||size!==13))break;
      if(key==='iTXt'&&starts(content,tag)){
        if(payload)fail('More than one portfolio found. Use the original PNG.');
        payload=content.subarray(tag.length);
      }
      if(key==='IDAT')seenIDAT=true;
      if(key==='IEND'&&seenIDAT&&size===0&&end+4===bytes.length)return {start,payload};
      start=end+4;
    }
    fail('Damaged PNG. Ask for the original file.');
  }
  function clean(input){
    const model=input?.site;
    if(!model||!Array.isArray(model.work)||!Array.isArray(model.writing)||model.work.length+model.writing.length>500)
      fail('Choose a Silkglass site with at most 500 entries.');
    const url=website(input.url||'');
    if(url.length>400)fail('Shorten the public address to 400 characters or fewer.');
    const html=createSite(model);
    if(enc.encode(html).length>25e6)fail('Use a Silkglass site under 25 MB.');
    const site=readSite(html);
    // Keep the portable format declarative. There is no arbitrary HTML or executable payload.
    const result={version:1,site,url,ink:['flare','ice','lime'].includes(input.ink)?input.ink:'flare'};
    if(Number.isInteger(input.coverIndex)&&site.work[input.coverIndex]?.image)result.coverIndex=input.coverIndex;
    if(input.quick===false)result.quick=false;
    // Only a simple card can own a generated website row. Preserve imported content verbatim.
    if(input.quick===true&&simpleShape(site,true)){
      result.quick=true;
      if(input.websiteRow===true&&linkedRow(site,url))result.websiteRow=true;
    }
    return result;
  }
  function simpleShape(site,modern){
    const photo=modern&&!!site.work[0]?.image;
    return !site.scene&&!site.story&&site.layout===(photo?'gallery':'signature')&&site.motion==='plain'&&site.type==='serif'&&site.colour==='ink'&&site.glass
      &&!site.about&&(!site.email||modern)&&!site.writing.length&&site.work.length<=2
      &&site.work.every((r,i)=>(!r.image||(i===0&&photo))&&(!r.description||(i===0&&modern)));
  }
  function linkedRow(site,url){
    const row=site.work.at(-1);
    return !!url&&row?.title==='My website'&&row.url===url&&!row.image&&!row.description;
  }
  function cardFields(card){
    const {site,url}=card;
    if(card.quick===false||!simpleShape(site,card.quick===true))return null;
    // The first alpha didn't mark generated links. Only recognise its exact card layout.
    const linked=linkedRow(site,url)&&(card.quick?card.websiteRow===true:true);
    const rows=linked?site.work.slice(0,-1):site.work;
    if(rows.length>1)return null;
    const project=rows[0],fields={title:project?.title||'',link:project?.url||''};
    if(project?.image)Object.assign(fields,{image:project.image,alt:project.alt||''});
    if(project?.description)fields.description=project.description;
    if(site.email)fields.email=site.email;
    return fields;
  }
  function makeCard({name,bio,url,ink,title,link,description,email,image,alt,scheme,showCover=true}){
    title=String(title||'').trim();
    url=website(url);link=website(link);
    if(!title&&(link||image||String(description||'').trim()))fail('Add a title for that project.');
    const work=title?[{title,url:link,description,image,alt}]:[];
    const websiteRow=!!url&&url!==link;
    if(websiteRow)work.push({title:'My website',url});
    return clean({quick:true,websiteRow,coverIndex:image&&showCover?0:undefined,site:{name,bio,email,scheme,layout:image?'gallery':'signature',motion:'plain',type:'serif',work,writing:[]},url,ink});
  }
  function pack(png,model){
    const {start,payload}=inspect(png);
    if(payload)fail('Use a fresh cover, not an existing Fold.');
    const data=join(tag,enc.encode(JSON.stringify(clean(model))));
    const chunk=new Uint8Array(data.length+12),view=new DataView(chunk.buffer);
    view.setUint32(0,data.length);
    chunk.set(enc.encode('iTXt'),4);chunk.set(data,8);
    view.setUint32(data.length+8,crc(chunk.subarray(4,data.length+8)));
    if(png.length+chunk.length>32e6)fail('This card exceeds 32 MB. Reduce your project images.');
    return join(png.subarray(0,start),chunk,png.subarray(start));
  }
  function unpack(png){
    const {payload}=inspect(png);
    if(!payload)fail('No portfolio in this image. Ask for the original PNG as a file. Screenshots and some messaging apps remove the site.');
    let obj;
    try{obj=JSON.parse(dec.decode(payload))}catch{fail('Could not read the site. Ask for the original PNG.')}
    if(obj?.version!==1)fail('Unsupported Fold version.');
    return clean(obj);
  }
  function fromHTML(html,options={}){
    const saved=html.match(/<meta name="silkglass-card" content="([^"]+)">/);
    const {url,ink,coverIndex,quick,websiteRow}=saved?JSON.parse(decodeURIComponent(saved[1])):{};
    // Older HTML has no provenance for a "My website" row. Never infer ownership.
    return clean({url,ink,coverIndex,quick:quick===true,websiteRow:websiteRow===true,...options,site:readSite(html)});
  }
  const linkPrefix='https://parasjaveri.github.io/silkglass/fold/#card=';
  const maxToken=2000-linkPrefix.length;
  const checksum=bytes=>crc(bytes).toString(16).padStart(8,'0');
  function cardLink(input){
    const model=clean(input);
    if([...model.site.work,...model.site.writing].some(row=>row.image))
      fail('This card has photos. Send the animated HTML to keep every image.');
    const bytes=enc.encode(JSON.stringify(model));
    if(4*Math.ceil(bytes.length/3)+9>maxToken)fail('Too much text for one link. Send the animated HTML to keep everything.');
    const text=btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
    return linkPrefix+text+'.'+checksum(bytes);
  }
  function readLink(hash){
    const message='This card link is incomplete or unsupported. Ask for the full link or the animated HTML.';
    const token=hash.startsWith('#card=')?hash.slice(6):'';
    if(token.length>maxToken||!/^[-_a-zA-Z0-9]+\.[0-9a-f]{8}$/.test(token))fail(message);
    try{
      const [text,sum]=token.split('.');
      const bytes=Uint8Array.from(atob(text.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
      if(checksum(bytes)!==sum)fail(message);
      const obj=JSON.parse(dec.decode(bytes));
      if(obj.version!==1||[...obj.site.work,...obj.site.writing].some(row=>row.image))fail(message);
      return clean(obj);
    }catch{fail(message)}
  }
  return Object.freeze({pack,unpack,fromHTML,clean,makeCard,cardFields,cardLink,readLink});
});
