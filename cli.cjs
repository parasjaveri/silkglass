#!/usr/bin/env node
/*! Silkglass · MIT · Copyright (c) 2026 Paras Javeri */
'use strict';
const fs=require('node:fs'),path=require('node:path');
const example=require('./src/examples.js');
const [action,id,...flags]=process.argv.slice(2);
const usage='Usage: silkglass add <eclipse|glide|ink> [--dir folder] [--react|--next]';
function main(){
  if(!action||action==='--help'||action==='-h')return console.log(usage);
  if(action!=='add'||!['eclipse','glide','ink'].includes(id))throw Error(usage);
  let dir='.',target='HTML';
  while(flags.length){
    const flag=flags.shift();
    if(flag==='--dir'&&flags[0]&&!flags[0].startsWith('-'))dir=flags.shift();
    else if(['--react','--next'].includes(flag)&&target==='HTML')target=flag==='--react'?'React':'Next.js';
    else throw Error(usage);
  }
  const root=path.resolve(dir);
  const options=id==='eclipse'?{mode:'system',width:112,duration:1180,glass:1,key:'silkglass-scheme'}:{duration:id==='ink'?700:360};
  const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8');
  const code=example(id,target,options);
  const files={};
  if(target==='HTML'){
    files[id+'.js']=read(id+'.js');
    files[id+'.html']='<!doctype html>\n<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Silkglass '+id+'</title>\n<style>body{margin:0;display:grid;min-height:100svh;place-items:center}</style>\n<body>\n'+code+'\n</body></html>\n';
    files[id+'-LICENSE.txt']=read('LICENSE');
  }else files[{eclipse:'EclipseSwitch',glide:'GlideNav',ink:'InkText'}[id]+'.jsx']=code+'\n';
  for(const file in files)if(fs.existsSync(path.join(root,file)))throw Error('Already exists: '+file+'. Choose a different --dir.');
  fs.mkdirSync(root,{recursive:true});
  for(const [file,contents] of Object.entries(files))fs.writeFileSync(path.join(root,file),contents,{flag:'wx'});
  console.log('Created '+Object.keys(files).join(', ')+' in '+root);
  console.log(target==='HTML'?'Open '+id+'.html in your browser.':'Install silkglass in your project and import the component.');
}
try{main()}catch(error){console.error(error.message);process.exitCode=1}
