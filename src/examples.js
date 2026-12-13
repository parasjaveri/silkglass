/*! Silkglass examples · MIT · Copyright (c) 2026 Paras Javeri */
(function(root){
  'use strict';
  function example(id,target,settings){
    const name=id[0].toUpperCase()+id.slice(1);
    const title=name+(id==='eclipse'?'Switch':id==='glide'?'Nav':'Text');
    const html=target==='HTML';
    const attr=html?'id="sg-'+id+'"':'ref={ref}';
    const editor=html?'document.getElementById("sg-'+id+'")':'ref.current';
    const settingsText=JSON.stringify(id==='glide'?{...settings,trackHash:true}:settings,null,2);
    const call='window.Silkglass'+name+(id==='eclipse'?'.page(':'.mount(')+editor+', '+settingsText+')';
    let css,markup;
    if(id==='eclipse'){
      css=':root { color-scheme: light; background: #fff; color: #151515 }\n:root[data-scheme="dark"] { color-scheme: dark; background: #151517; color: #fffaf6 }';
      markup='<button '+attr+' type="button" hidden></button>';
    }else if(id==='glide'){
      css='.sg-bar { display: inline-flex; padding: 5px; border-radius: 50px; background: #dedad6; --glide-fill: white }\n.sg-bar a { padding: 12px 20px; color: #211e1a; font: 500 16px system-ui; text-decoration: none }';
      markup='<nav '+attr+' '+(html?'class':'className')+'="sg-bar">\n  <a href="#work" aria-current="location">Work</a>\n  <a href="#writing">Writing</a>\n  <a href="#about">About</a>\n</nav>';
    }else{
      css='.sg-signature { display: inline-block; font: italic 64px Georgia, serif; letter-spacing: -.07em; --ink-color: #f36623 }';
      markup='<em '+attr+' '+(html?'class':'className')+'="sg-signature">Silkglass</em>';
    }
    if(html)return '<style>\n'+css+'\n</style>\n'+markup+'\n<script src="./'+id+'.js"><\/script>\n<script>\n'+call+';\n<\/script>';
    const indent=(s,n)=>s.replaceAll('\n','\n'+' '.repeat(n));
    const quote=String.fromCharCode(96);
    return (target==='Next.js'?'"use client";\n\n':'')+
      'import { useEffect, useRef } from "react";\nimport "silkglass/'+id+'.js";\n\n'+
      'export default function '+title+'() {\n  const ref = useRef(null);\n  useEffect(() => {\n    const control = '+indent(call,4)+';\n    return () => control.destroy();\n  }, []);\n  return (\n    <>\n      <style>{'+quote+indent(css,6)+quote+'}</style>\n      '+indent(markup,6)+'\n    </>\n  );\n}';
  }
  if(typeof module!=='undefined'&&module.exports)module.exports=example;
  else root.silkglassExample=example;
})(globalThis);
