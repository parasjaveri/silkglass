// Silkglass Resonance. Project a ruled surface as fine, additive filaments.
const sculpture=(()=>{
  const haze=document.createElement('canvas'),glow=haze.getContext('2d');
  const colours=[
    [[250,8,3],[255,34,4],[255,126,12],[255,222,94]],
    [[57,34,244],[32,107,255],[2,211,255],[141,255,255]],
    [[100,23,240],[232,31,254],[255,85,161],[255,210,109]]
  ];
  const sample=(r,u)=>{
    const f=clamp(u)*2.999,j=Math.floor(f);
    return r[j].map((a,i)=>lerp(a,r[j+1][i],f-j));
  };
  const ease=x=>x*x*(3-2*x);
  const resolution=264;
  const coords=new Float32Array(224*(resolution+1)*2);
  const trig=Array.from({length:resolution+1},(_,i)=>{
    const u=i/resolution*tau;
    return [u,sin(u),cos(u),sin(2*u),cos(2*u),sin(3*u),cos(3*u),sin(5*u),cos(5*u)];
  });
  return (c,W,H,poster=false)=>{
    const expanded=poster||root.classList.contains('immersive');
    const compact=W<700;
    const top=expanded?0:Math.min(H*.21,compact?112:124);
    const bottom=expanded?0:Math.min(H*.37,compact?191:162);
    const height=H-top-bottom,cy=top+height*.5;
    const n=poster?212:compact?97:151;
    const d=depth*.01,t=phase,theta=yaw+.17*sin(spin),phi=pitch+.14*sin(t*.57);
    const ct=cos(theta),st=sin(theta),cp=cos(phi),sp=sin(phi);
    const f=ease(min(form,1)),k=ease(max(0,form-1));
    const a=1-f,b=f-k;
    const u0=t*.83,wt=.65+.85*d+low*.15;
    const hue=form;
    const rgb=(s)=>{
      const j=Math.min(1,Math.floor(hue)),v=sample(colours[j],s),w=sample(colours[j+1],s);
      return v.map((x,i)=>Math.round(lerp(x,w[i],hue-j))).join(',');
    };
    c.globalCompositeOperation='source-over';c.globalAlpha=1;
    c.fillStyle='#050509';c.fillRect(0,0,W,H);
    const mist=c.createRadialGradient(W*.5,cy,0,W*.5,cy,max(W*.56,H*.5));
    mist.addColorStop(0,'rgba('+rgb(.26)+',.052)');mist.addColorStop(.7,'rgba('+rgb(.12)+',.01)');mist.addColorStop(1,'#08080e00');
    c.fillStyle=mist;c.fillRect(0,0,W,H);
    c.fillStyle='rgba(240,240,255,.28)';
    for(let i=1;i<=Math.ceil(W*H/4300);i++){
      const x=W*((i*.618033989)%1),y=H*((i*7.513291+i*i*.01487)%1);
      c.fillRect(x,y,.7,.7);
    }
    let left=Infinity,right=-Infinity,up=Infinity,down=-Infinity,index=0;
    // Two angles per sample. v crosses the fabric and u runs along it.
    for(let j=0;j<n;j++){
      const v=2*j/(n-1)-1;
      const q=t*.64+v*1.13,sw=sin(q),cw=cos(q);
      const sinA=sin(u0+v*.84),cosA=cos(u0+v*.84);
      const q2=t*.36+v*1.17,s2=sin(q2),c2=cos(q2);
      const r0=.63+.34*v+.055*sin(2*q);
      for(let i=0;i<=resolution;i++){
        const [u,s,co,ss,cc,s3,c3,s5,c5]=trig[i];
        let x=0,y=0,z=0;
        if(a>0){
          // A closed, folded band with unequal travelling crests.
          const fold=s3*cw+c3*sw, roll=ss*cosA+cc*sinA;
          const r=.78+.087*fold+.304*v+.056*roll+.05*low;
          x=a*(r*co+.14*v*(ss*cw+cc*sw)+.08*roll);
          y=a*(.67*r*s+wt*(.26*roll+.168*v*(c3*cw-s3*sw)+.051*fold));
          z=a*wt*(.55*(cc*cosA-ss*sinA)+.32*v+.12*c3);
        }
        if(b>0){
          // Staggered wave trains unroll across the width of the screen.
          const l=u/PI-1,envelope=.23+.77*(1-l*l);
          const wave=ss*cosA+cc*sinA;
          const drift=s*c2-co*s2;
          x+=b*(1.57*l+.18*v+.053*wave);
          y+=b*(.108*l+.255*v*envelope+wt*envelope*(.314*wave+.12*drift+.036*(s3*cw-c3*sw)));
          z+=b*(.64*v+.29*(cc*cosA-ss*sinA)+.08*drift);
        }
        if(k>0){
          // A five-fold vortex. Outer fibres lead the inner ones in phase.
          const petal=s5*cw+c5*sw,r=r0+.206*petal+.06*low;
          x+=k*(r*(co*c2-s*s2)+.055*ss);
          y+=k*(.84*r*(s*c2+co*s2)+wt*.105*(c5*cw-s5*sw));
          z+=k*wt*(.42*(c5*cw-s5*sw)+.17*v+.16*s);
        }
        const flutter=.012*mid+.006*high;
        y+=flutter*(s5*cw-c5*sw)*c3;
        const X=x*ct+z*st,Z=z*ct-x*st,Y=y*cp-Z*sp;
        const lens=4.9/(4.9-Z*cp-y*sp);
        const px=X*lens,py=-Y*lens;
        left=min(left,px);right=max(right,px);up=min(up,py);down=max(down,py);
        coords[index++]=px;coords[index++]=py;
      }
    }
    const widthBudget=W*(expanded?.93:compact?.94:.79);
    const heightBudget=height*(expanded?.93:.91);
    const scale=min(widthBudget/(right-left),heightBudget/(down-up),heightBudget/(1.48-.18*b))*(.93+low*.075);
    const cx=W*.5-scale*(left+right)/2,oy=cy-scale*(up+down)/2;
    const factor=min(1.6,max(.75,min(W,H)/760));
    c.globalCompositeOperation='lighter';
    const base=(.37+.1*high)*Math.sqrt(factor);
    for(let j=0;j<n;j++){
      const p=j/(n-1),edge=Math.abs(p*2-1);
      const colour=rgb(.045+.90*p+.055*sin(p*6+phase*.7));
      c.strokeStyle='rgb('+colour+')';
      c.lineWidth=(.78+.15*edge)*Math.sqrt(factor);
      c.globalAlpha=min(.8,base*(.73+.37*sin(PI*p)+.96*edge**12));
      c.beginPath();
      let start=j*(resolution+1)*2;
      for(let i=0;i<=resolution;i++){
        const x=cx+coords[start++]*scale,y=oy+coords[start++]*scale;
        if(!i)c.moveTo(x,y);else c.lineTo(x,y);
      }
      c.stroke();
    }
    // A low-resolution light pass keeps fine strands visible under the halo.
    const w2=Math.max(1,Math.round(W/5)),h2=Math.max(1,Math.round(H/5));
    if(haze.width!==w2||haze.height!==h2){haze.width=w2;haze.height=h2}
    glow.drawImage(c.canvas,0,0,w2,h2);
    c.globalAlpha=.31;c.drawImage(haze,0,0,W,H);
    c.globalAlpha=.13;
    for(const [x,y] of [[-6,0],[6,0],[0,-6],[0,6]])c.drawImage(haze,x,y,W,H);
    c.globalCompositeOperation='source-over';c.globalAlpha=1;
  };
})();
