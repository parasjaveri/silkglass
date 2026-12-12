const fs=require('fs'),p=require('path');
const read=f=>fs.readFileSync(p.join(__dirname,f),'utf8');
const licenses=read('LICENSE')+'\n\n'+read('QR-LICENSE.txt')+'\n\n'+read('assets/OFL.txt');
const {css,eclipse}=require('./assets/theme.js');
const card=read('card.js').replace('/*paper*/',()=>read('paper.js'))
 .replace('/*stage*/',()=>JSON.stringify(read('stage.tpl')))
 .replace('/*style*/',()=>JSON.stringify(read('stage.css')+read('card.css')));
const body=read('index.tpl').replace('<!--stage-->',()=>read('stage.tpl').trimEnd())
.replace('/*css*/',()=>css.split('\n')[0]+'\n'+read('style.css').replace('/*stage*/',()=>read('stage.css')))
.replace('<!--scripts-->',()=>[eclipse,...['assets/theme.js','site.js','fold.js','node_modules/qrcode-generator/dist/qrcode.js','print.js','paper.js','studio.js'].map(read),card].map(code=>'<script>\n'+code.replace(/<\/script/gi,'<\\/script')+'\n</script>').join('\n')+'\n<!--\n'+licenses+'\n-->');
fs.writeFileSync(p.join(__dirname,'index.html'),body);
console.log('index.html',Buffer.byteLength(body));
