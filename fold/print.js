/*! Silkglass Fold | MIT | Copyright (c) 2026 Paras Javeri */
const FoldPrint=(()=>{
  const palettes={flare:['#ff5023','#f5310b'],ice:['#bbdeff','#879aff'],lime:['#ebff78','#b3ef28']};
  const {PI,cos,sin,min,max,abs,hypot}=Math,tau=PI*2;
  function hash(text){let h=1;for(const c of text)h=(Math.imul(h,31)+c.codePointAt(0))>>>0;return h}
  // Software rasterizer for a swept, fluted metal knot. A depth buffer resolves the crossings.
  const unit=([x,y,z],l=hypot(x,y,z))=>[x/l,y/l,z/l];
  const cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d];
  function knot(g,W,H,seed,ink,mode){
    const p=g.getImageData(0,0,W,H),data=p.data;
    const depth=new Float32Array(W*H).fill(-1e5);
    const freq=mode?4:3,offset=(seed%157)/167;
    const rot=((seed%430)-234)/136;
    function curve(t){
      const a=2*t,b=freq*t+offset,rad=2+.84*cos(b);
      const x=rad*cos(a),y=rad*sin(a),z=1.13*sin(b);
      return [x*cos(rot)-y*sin(rot),x*sin(rot)+y*cos(rot),z+.15*y];
    }
    function ring(t){
      const o=curve(t),l=curve(t-.0002),r=curve(t+.0002),T=unit(r.map((x,i)=>x-l[i]));
      const B=unit(cross(T,[0,0,1])),N=cross(B,T);
      const ring=[];
      for(let k=0;k<=84;k++){
        const a=tau*k/84,twist=t*2.5+offset;
        const w=.48+.13*cos(3*t),m=.31+.07*cos(t*5);
        const ss=sin(a),cc=cos(a),ca=cos(twist),sa=sin(twist);
        const u=B.map((x,i)=>x*ca+N[i]*sa),v=N.map((x,i)=>x*ca-B[i]*sa);
        const n=unit(u.map((x,i)=>x*cc/w+v[i]*ss/m));
        const pt=o.map((x,i)=>x+u[i]*cc*w+v[i]*ss*m);
        const angle=2.8*sin(t*3)+t*34;
        ring.push([pt[0],pt[1],pt[2],n[0],n[1],n[2],a*10+angle,t]);
      }
      return ring;
    }
    const mesh=Array.from({length:421},(_,i)=>ring(tau*i/420));
    let minX=20,minY=20,maxX=-20,maxY=-20;
    for(const row of mesh)for(const v of row){minX=min(minX,v[0]);maxX=max(maxX,v[0]);minY=min(minY,v[1]);maxY=max(maxY,v[1])}
    for(const row of mesh)for(const v of row){
      v[0]=(v[0]-minX)/(maxX-minX)*W*.735+W*.115;
      v[1]=(v[1]-minY)/(maxY-minY)*H*.566+H*.237;
    }
    function tri(a,b,c){
      const dx=b[0]-a[0],dy=b[1]-a[1],ex=c[0]-a[0],ey=c[1]-a[1],det=dx*ey-dy*ex;
      if(abs(det)<.0001)return;
      const x0=min(a[0],b[0],c[0])|0,y0=min(a[1],b[1],c[1])|0;
      const x1=max(a[0],b[0],c[0])|0,y1=max(a[1],b[1],c[1])|0;
      for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
        const u=((x-a[0])*ey-(y-a[1])*ex)/det,v=((y-a[1])*dx-(x-a[0])*dy)/det,f=1-u-v;
        if(u<0||v<0||f<0)continue;
        let id=y*W+x;
        const z=f*a[2]+u*b[2]+v*c[2];
        if(z<depth[id])continue;
        depth[id]=z;
        const nx=f*a[3]+u*b[3]+v*c[3],ny=f*a[4]+u*b[4]+v*c[4],nz=f*a[5]+u*b[5]+v*c[5];
        const phase=f*a[6]+u*b[6]+v*c[6],t=f*a[7]+u*b[7]+v*c[7];
        const refl=(2*nz*(ny*.84+nx*.21+nz*.18)+.08*sin(7*t)+.04*cos(phase));
        const band=abs(sin(refl*4.1+.19*cos(t*3)));
        const stripe=cos(phase*2);
        const light=(.07+.18*(1-nz)+.62*band**5+.18*(refl<-.2?1:0)+.69*band**80+.5*max(0,stripe)**10)*(.84+.14*z);
        const val=light*270*(stripe<-.7?.55:1),edge=max(0,1-abs(nz)*6);
        const tint=max(0,(refl-.3))*.5+edge*.44;
        id*=4;
        data[id]=val*.98+data[id]*tint;
        data[id+1]=val+data[id+1]*tint;
        data[id+2]=val*1.04+data[id+2]*tint;
      }
    }
    for(let j=1;j<mesh.length;j++)for(let k=1;k<85;k++){
      const a=mesh[j-1][k-1],b=mesh[j-1][k],c=mesh[j][k],d=mesh[j][k-1];
      tri(a,b,c);tri(c,d,a);
    }
    let s=seed;
    for(let i=0;i<data.length;i+=4){
      s=(Math.imul(s,1664525)+1013904223)>>>0;
      if(depth[i>>>2]===-1e5)continue;
      const q=((s>>>24)/255-.5)*11;
      data[i]=min(255,max(0,data[i]+q))&-4;data[i+1]=min(255,max(0,data[i+1]+q))&-4;data[i+2]=min(255,max(0,data[i+2]+q))&-4;
    }
    g.putImageData(p,0,0);
  }
  function drawQR(g,url,x,y,width){
    const qr=qrcode(0,'M');qr.addData(url);qr.make();
    const n=qr.getModuleCount(),s=Math.floor(width/(n+8)),margin=Math.floor((width-n*s)*.5);
    g.fillStyle='#fff';g.fillRect(x,y,width,width);
    g.fillStyle='#000';
    for(let a=0;a<n;a++)for(let b=0;b<n;b++)if(qr.isDark(a,b))g.fillRect(x+margin+b*s,y+margin+a*s,s,s);
  }
  function label(g,words,x,y,w,size,weight=530,spacing=-.04){
    g.font=weight+' '+size+'px Inter,Arial,sans-serif';g.letterSpacing=(size*spacing)+'px';
    if(g.measureText(words).width>w){
      size*=w/g.measureText(words).width;
      g.font=weight+' '+size+'px Inter,Arial,sans-serif';g.letterSpacing=(size*spacing)+'px';
    }
    g.fillText(words,x,y,w);return size;
  }
  const viewer='https://parasjaveri.github.io/silkglass/fold/#open';
  function fins(g,x,y){
    for(let i=0;i<3;i++,x+=52){
      g.beginPath();g.moveTo(x,y+33);g.lineTo(x+46,y);g.lineTo(x+46,y+88);g.lineTo(x,y+121);g.fill();
    }
  }
  function photoCard(g,photo,site,url,coverIndex,animated){
    // A nearly square window on the right. The unfolded site retains the entire picture.
    const scale=max(992/photo.naturalWidth,1000/photo.naturalHeight);
    const w=photo.naturalWidth*scale,h=photo.naturalHeight*scale;
    g.save();g.beginPath();g.rect(608,0,992,1000);g.clip();
    g.imageSmoothingQuality='high';g.drawImage(photo,608+(992-w)/2,(1000-h)/2,w,h);g.restore();
    g.fillStyle='#12120f';fins(g,54,53);
    const name=site.name.split(/\s+/),pivot=Math.max(1,Math.floor(name.length/2));
    const lines=[name.slice(0,pivot).join(' '),name.slice(pivot).join(' ')].filter(Boolean);
    g.font='590 108px Inter,Arial,sans-serif';g.letterSpacing='-7px';
    const fs=min(108,108*500/max(1,...lines.map(t=>g.measureText(t).width)));
    lines.forEach((t,i)=>label(g,t,47,337+i*fs,508,fs,590,-.065));
    let title=Array.from(site.work[coverIndex].title);
    if(title.length>34)title=title.slice(0,31).concat('…');
    label(g,title.join(''),53,520,505,46,540,-.04);
    g.fillRect(54,561,500,2);
    if(animated&&!url){
      label(g,'Unfold website  ↗',54,800,500,56,580);
    }else{
      drawQR(g,url||viewer,54,604,237);
      label(g,url?'Visit my site':'Open Fold',315,713,245,38,600);
      label(g,url?new URL(url).host:'Select this PNG',315,757,247,31,470);
    }
    if(animated)label(g,'Drag left or tap to open',54,936,508,35,490);
    else{
      label(g,'Open the original PNG in Fold',54,912,508,35,590);
      label(g,'parasjaveri.github.io/silkglass/fold/',54,956,508,31,490);
    }
  }
  function draw(canvas,{site,url,ink,coverIndex},photo,animated=false){
    const g=canvas.getContext('2d',{willReadFrequently:true}),s=hash(site.name),colors=palettes[ink];
    const gradient=g.createLinearGradient(0,0,0,1000);
    gradient.addColorStop(0,colors[0]);gradient.addColorStop(1,colors[1]);
    g.fillStyle=gradient;g.fillRect(0,0,1600,1000);
    if(photo){photoCard(g,photo,site,url,coverIndex,animated);return colors[0]}
    knot(g,1600,1000,s,ink,false);
    g.fillStyle='#11110f';
    const name=Array.from(site.name);
    if(name.length<24)label(g,site.name,51,175,1250,178,580,-.079);
    else{const center=name.length>>1;let split=name.slice(0,center+6).lastIndexOf(' ');if(split<center-7)split=center;
      [name.slice(0,split).join(''),name.slice(split).join('').trim()].forEach((line,i)=>label(g,line,58,99+i*85,1260,88,600,-.053))}
    // Three registration fins.
    fins(g,1399,58);
    const w=1175;
    let bio=site.bio||site.work.map(x=>x.title).slice(0,3).join('   /   ')||'Portfolio';
    bio=bio.replace(/\s+/g,' ');
    if(Array.from(bio).length>75)bio=Array.from(bio).slice(0,72).join('').replace(/\s+\S*$/,'')+'…';
    label(g,bio,61,874,w,44,550,-.042);
    g.fillRect(64,901,1190,2);
    label(g,animated?'Drag left or tap to open':'Open PNG at parasjaveri.github.io/silkglass/fold/',63,954,735,31,510,-.032);
    g.textAlign='right';
    label(g,url?new URL(url).host:(animated?'Unfold website':'Open Fold →'),1253,954,460,31,610,-.032);
    g.textAlign='left';
    if(url||!animated)drawQR(g,url||viewer,1276,696,264);
    else{
      g.lineWidth=11;g.lineJoin=g.lineCap='round';g.strokeStyle='#171614';
      g.beginPath();g.moveTo(1356,906);g.lineTo(1515,747);g.lineTo(1390,747);g.moveTo(1515,747);g.lineTo(1515,872);g.stroke();
    }
    g.letterSpacing='0px';
    return colors[0];
  }
  function center({site,ink}){
    const c=document.createElement('canvas');c.width=2200;c.height=688;
    const g=c.getContext('2d');
    g.fillStyle=palettes[ink][0];g.fillRect(0,0,c.width,c.height);
    g.fillStyle='#151512';label(g,site.name,72,327,2050,315,590,-.073);
    g.fillRect(78,405,2044,3);
    const entries=[...site.work,...site.writing].slice(0,2);
    label(g,entries.map(e=>e.title).join('   /   ')||site.bio||'Portfolio',78,564,2000,94,550,-.056);
    return c.toDataURL('image/jpeg',.94);
  }
  return {draw,center};
})();
