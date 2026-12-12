const fs=require('fs'),p=require('path');
const read=f=>fs.readFileSync(p.join(__dirname,f),'utf8');
const licenses=read('LICENSE')+'\n\n'+read('QR-LICENSE.txt')+'\n\n'+read('assets/OFL.txt');
const {css}=require('./assets/theme.js');
const body=read('index.tpl').replace('/*css*/',()=>css.split('\n')[0]+'\n'+read('style.css'))
.replace('<!--scripts-->',()=>['assets/theme.js','site.js','fold.js','node_modules/qrcode-generator/dist/qrcode.js','print.js','paper.js','studio.js'].map(f=>'<script>\n'+read(f).replace(/<\/script/gi,'<\\/script')+'\n</script>').join('\n')+'\n<!--\n'+licenses+'\n-->');
fs.writeFileSync(p.join(__dirname,'index.html'),body);
console.log('index.html',Buffer.byteLength(body));
